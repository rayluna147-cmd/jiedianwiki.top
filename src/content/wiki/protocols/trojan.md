---
title: "Trojan 协议完整百科：标准 HTTPS 伪装、Fallback 回落与 TLS-in-TLS 局限"
shortTitle: "Trojan 协议"
description: "深度剖析 Trojan 代理协议的核心设计：为什么用真实 TLS 1.3 与 Web Fallback 回落替代自研混淆，拆解 SHA-224 认证协议头、TLS-in-TLS 特征局限，以及 Trojan 在商用中转机场与自建场景中的演进定位。"
category: "protocols"
sectionCode: "04"
entryCode: "PRO-04"
primaryKeyword: "Trojan机场"
secondaryKeywords:
  - "Trojan协议"
  - "Trojan-Go"
  - "HTTPS伪装"
  - "TLS-in-TLS"
  - "Fallback回落"
answerFirst: "Trojan 是一种以“直接复用标准 HTTPS（TLS 1.3）协议而非自研混淆”为核心哲学的轻量级代理协议。它通过 56 字节十六进制 SHA-224 密码哈希进行极简认证，并将所有非授权或主动探测请求透明回落（Fallback）至真实的 Web 服务器，因此抗主动探测能力极强且客户端兼容度接近 100%。但在公网直连环境下，传统 Trojan 存在明显的 TLS-in-TLS 双层加密特征与必须自备域名证书的门槛，因此在直连抗封锁场景正逐步被 VLESS-Vision/Reality 与 AnyTLS 超越。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Trojan-GFW Protocol Specification"
    url: "https://trojan-gfw.github.io/trojan/protocol"
    type: "official"
    note: "Trojan 官方协议规范，定义请求头格式、SHA-224 哈希认证与回落流程。"
  - title: "trojan-gfw/trojan Official Repository"
    url: "https://github.com/trojan-gfw/trojan"
    type: "official"
    note: "原版 C++ Trojan 实现仓库（现已进入低活跃维护状态，协议本身被各大现代内核原生集成）。"
  - title: "XTLS/Xray-core Trojan & Fallback Documentation"
    url: "https://xtls.github.io/config/inbounds/trojan.html"
    type: "official"
    note: "Xray-core 对 Trojan 协议与多层 Fallback 回落机制的现代实现说明。"
  - title: "USENIX Security: Detecting Proxy Traffic via TLS-in-TLS Fingerprinting"
    url: "https://www.usenix.org/conference/usenixsecurity24"
    type: "third_party"
    note: "关于双层 TLS 嵌套流量统计特征与长度分析的学术研究背景。"
faqs:
  - question: "Trojan 协议现在过时了吗？商业机场里的 Trojan 节点还能放心用吗？"
    answer: "在商业中转/专线机场中，Trojan 依然非常稳定且高度可靠。虽然原版 trojan-gfw C++ 程序已基本停止更新，但 Trojan 协议规范本身已被 Mihomo、sing-box、Xray、Shadowrocket 等几乎所有现代客户端原生实现。在中转入口保护下，Trojan 兼具低解析开销与极佳的全平台兼容性。"
  - question: "什么是 Trojan 的 Fallback（回落）机制？为什么它能防主动探测？"
    answer: "当审查设备或普通浏览器直接访问 Trojan 节点的 443 端口时，由于请求首包中没有合法的 SHA-224 密码哈希，Trojan 服务端不会直接断开连接，而是将这段 TLS 解密后的明文 HTTP 流量无缝转发给后端真实运行着的 Nginx/Caddy 网站。从探测者视角看，这台服务器与普通 HTTPS 网站完全一致。"
  - question: "什么是 TLS-in-TLS 问题？为什么会限制 Trojan 的直连表现？"
    answer: "当用户通过 Trojan 访问外部 HTTPS 网站时，客户端外层已经建立了一条 TLS 隧道，内部又封装了访问目标网站的另一条 TLS 握手。内层 TLS 的 ClientHello/ServerHello 记录长度与交互节奏会透过外层 TLS 密文包长暴露出可被统计模型识别的“双层握手”特征，同时还会引入额外的 TCP 拥塞与延迟损耗。"
  - question: "Trojan 配置中看到 skip-cert-verify: true 是什么意思？安全吗？"
    answer: "这表示客户端跳过对服务端 TLS 证书域名和有效期的校验。部分低成本机场为了省去为每个中转域名申请正规证书的运维成本，会使用自签名证书并要求客户端开启 skip-cert-verify。这虽然能连通，但会彻底暴露于中间人攻击（MITM）风险之下，对安全敏感的场景应尽量避免。"
  - question: "Trojan 和 VLESS 应该如何选择？"
    answer: "如果使用成熟的中转机场，Trojan 与 VLESS 在日常体验上差异不大，优先看线路质量；如果是海外 VPS 公网直连自建，优先选择 VLESS + XTLS-Vision（解决 TLS-in-TLS）或 VLESS + Reality（同时免去域名证书并消除特征）。"
relatedPaths:
  - "/protocols/"
  - "/protocols/vless/"
  - "/protocols/v2ray/"
  - "/protocols/ss/"
  - "/clients/clash-verge/"
  - "/routes/relay/"
featured: false
order: 23
---

## 设计哲学：以真实 HTTPS 取代自研混淆

在 [ShadowsocksR（SSR）](/protocols/ssr/) 的自定义混淆相继失效、早期 [VMess](/protocols/v2ray/) 配置复杂且存在特征隐患的背景下，**Trojan** 于 2018 年提出了一种极具启发性的极简设计哲学：**不要试图自己发明加密或伪装成 TLS，而是直接使用互联网上最普遍、最不可阻断的真实 HTTPS（TLS 1.3）作为外壳**。

Trojan 自身**不包含任何对称加密算法**，其全部机密性与完整性完全委托给标准 TLS 层。服务端监听 443 端口，完成正规的 TLS 握手后，仅根据隧道内的首个数据包决定去向：
- **合法代理客户端**：首包以正确的密码哈希开头 → 服务端接管该连接并按指令转发至目标网站；
- **任何其他流量（浏览器访问、搜索引擎爬虫、防火墙主动探测）**：首包校验失败 → 服务端将连接透明**回落（Fallback）**至本机 Nginx/Caddy 托管的真实网站。

这一“极简身份头 + 真实 TLS + 透明回落”的范式彻底改变了后续代理协议的演进方向，直接催生了 [VLESS](/protocols/vless/) 与 Xray 的 Fallback 架构。

---

## 协议报文结构与工作流程

### 1. 极简的 TCP / UDP 请求格式

建立标准 TLS 连接后，Trojan 客户端立即在加密通道内发送如下请求头：

```text
+-----------------------+---------+----------------+---------+----------+
| hex(SHA224(password)) |  CRLF   | Trojan Request |  CRLF   | Payload  |
+-----------------------+---------+----------------+---------+----------+
|        56 bytes       | 2 bytes |    Variable    | 2 bytes | Variable |
+-----------------------+---------+----------------+---------+----------+
```

其中 `Trojan Request` 直接沿用 SOCKS5 语义：
- `CMD`（1 字节）：`0x01` 代表 TCP CONNECT，`0x03` 代表 UDP ASSOCIATE；
- `ATYP` + `DST.ADDR` + `DST.PORT`：目标域名或 IPv4/IPv6 地址与端口；
- 紧随第二个 `CRLF`（`\r\n`）之后即可直接附带业务载荷，实现 **TLS 握手完成后零额外 RTT** 的快速数据转发。

### 2. 为什么使用 SHA-224 哈希？

Trojan 将用户密码计算 `SHA-224` 后转为 56 字节定长小写十六进制字符串放在首包头部。这种设计的优点是**解析成本极低且完全无状态**——服务端无需维护复杂的时间戳校验（与 VMess、SS-2022 不同，Trojan 对客户端本地系统时间误差不敏感，仅要求证书未过期），同时允许服务端通过哈希表 O(1) 复杂度实现**单端口多用户鉴权**，非常契合商用机场面板接入。

### 3. Fallback 回落机制的工程价值

当审查系统尝试通过发送伪造 HTTP 请求、重放历史数据包或直接访问 IP:443 来探测代理节点时，Trojan 服务端不会返回异常的 TCP RST 或静默黑洞，而是交由真实 Web 服务器返回正常的 `200 OK` 网页或 `400 Bad Request` 响应。这让 Trojan 节点在被动观察与主动探测下都表现出与普通 HTTPS 站点高度一致的行为特征。

---

## 局限性分析：TLS-in-TLS 与证书运维门槛

尽管 Trojan 在设计上极为优雅，但随着深度包检测（DPI）技术进入机器学习与流量统计阶段，传统 Trojan 在**公网直连**场景下的两大局限逐渐凸显：

### 1. TLS-in-TLS 双层嵌套特征

如今互联网绝大多数网页与 App 通信本身已采用 HTTPS（TLS 1.3）。使用 Trojan 访问 HTTPS 站点时，流量会呈现**外层 Trojan TLS 包裹内层业务 TLS**的嵌套结构：
- **握手特征暴露**：内层 TLS 握手阶段固定存在若干小包交互（ClientHello 约 517 字节、ServerHello + 证书链约 2~4KB），经过外层 TLS 加密后，数据包长度序列与往返时序仍会被完整保留。统计模型可以高准确率识别出“TLS 隧道内部跑着另一套 TLS 握手”。
- **双重加密与流控损耗**：服务端与客户端必须为同一份数据执行两套完整的 TLS 记录层封装，且当网络出现丢包时，外层 TCP 重传会阻塞内层多条连接。

> 正是为了解决 Trojan/VLESS 的 TLS-in-TLS 特征，Xray 推出了 **XTLS-Vision** 流控（对内层 TLS 握手进行智能填充并在握手结束后直接拷贝转发），而新一代 **[AnyTLS](/protocols/vless/)** 协议则专门引入了动态数据包填充（Padding Scheme）以抹平 TLS-in-TLS 的长度指纹。

### 2. 域名与正规证书的硬性依赖

部署规范的 Trojan 节点必须拥有独立域名、配置 DNS 解析并定期续签 Let's Encrypt 等受信任 CA 的 TLS 证书。一旦域名被 SNI 阻断或 IP 被封，运维成本高于免域名的 VLESS-Reality 方案。部分机场为规避证书管理，采用自签名证书配合客户端 `skip-cert-verify: true`，但这不仅破坏了防中间人攻击的安全边界，在公网直连中自签名证书本身也是极强的异常特征。

---

## 横向对比：Trojan 与主流协议定位

| 对比维度 | Trojan | Shadowsocks (AEAD/2022) | VMess (WS+TLS) | VLESS + Reality |
| :--- | :--- | :--- | :--- | :--- |
| **外层伪装** | 标准 TLS 1.3 + Web 回落 | 无外层协议（全随机流） | WebSocket + TLS | 借用真实外部站点 TLS 1.3 |
| **内层加密** | 无（完全依赖外层 TLS） | AEAD / BLAKE3-AEAD | 内层 AEAD（可设 none） | 无（完全依赖外层 TLS） |
| **时间同步要求** | 低（仅需证书在有效期内） | SS-2022 需 ±30 秒内 | 严格（±90 秒内） | 常规 TLS 要求 |
| **TLS-in-TLS 缓解** | 原版无缓解 | 不适用 | 无缓解 | XTLS-Vision 完整缓解 |
| **域名与证书要求** | **必需** | 不需要 | 必需 | **无需自备域名与证书** |
| **客户端生态覆盖** | 极广（近乎 100%） | 极广（SS-2022 需新内核） | 极广 | 现代内核全面支持 |
| **最佳适用场景** | 中转/专线机场、兼容老设备 | IEPL/IPLC 专线高速承载 | 套 CDN 救活被墙 IP | 公网直连抗封锁主力 |

---

## 标准配置示例

### 1. Mihomo (Clash Meta) 节点配置

```yaml
proxies:
  - name: "香港中转 Trojan 01"
    type: trojan
    server: hk-node.example.com
    port: 443
    password: "your-trojan-password"
    sni: hk-node.example.com
    # 建议保持 false，仅在明确知晓机场使用自签证书且处于中转环境时按需调整
    skip-cert-verify: false
    # 使用现代浏览器 TLS 指纹，降低被 JA3/JA4 指纹识别的风险
    client-fingerprint: chrome
    udp: true
    # 可选：若机场在 Trojan 上叠加了 WebSocket 传输（Trojan-Go / Xray 风格）
    # network: ws
    # ws-opts:
    #   path: "/trojan-ws"
    #   headers:
    #     Host: hk-node.example.com
```

### 2. sing-box 客户端出站配置

```json
{
  "outbounds": [
    {
      "type": "trojan",
      "tag": "trojan-out",
      "server": "hk-node.example.com",
      "server_port": 443,
      "password": "your-trojan-password",
      "tls": {
        "enabled": true,
        "server_name": "hk-node.example.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        }
      }
    }
  ]
}
```

---

## 常见故障排查要点

1. **连接报 `tls: failed to verify certificate: x509: certificate signed by unknown authority`**  
   - 机场服务端使用了自签名证书，或域名证书已过期未续签。优先联系服务商更新订阅或切换其他正常节点；若机场明确公告该中转入口采用自签证书，确认订阅中已由服务端按需下发对应配置，不建议在公网直连自建节点中手动放行未知证书。
2. **部分老旧客户端导入 Trojan 订阅后无法使用 UDP**  
   - 检查节点配置是否开启 `udp: true`。原版 Clash（已停更）在早期版本中对 Trojan UDP 与 `client-fingerprint` 支持不完整，建议统一升级至基于 Mihomo 内核的 [Clash Verge Rev](/clients/clash-verge/) 或 [sing-box](/clients/sing-box/)。
3. **直连自建 Trojan 节点延迟突然升高或频繁断流**  
   - 排查是否因未配置 `uTLS`（`client-fingerprint`）导致 Go/C++ 默认 TLS 指纹暴露，或者触发了 TLS-in-TLS 识别策略。直连环境下建议将服务端升级为 [VLESS + Reality 或 AnyTLS](/protocols/vless/)。
