---
title: "VLESS、Reality、Hysteria2 与 AnyTLS 新一代代理协议完整百科"
shortTitle: "VLESS / Reality / Hy2 / AnyTLS"
description: "旗舰级新一代代理协议全景百科：深度拆解 VLESS 无加密轻量架构、XTLS-Vision 防 TLS-in-TLS 流控、Reality 借壳证书伪装、Hysteria2 Brutal QUIC 弱网加速与 AnyTLS 动态填充抗识别机制，附完整选型矩阵与 Mihomo/sing-box 实战配置。"
category: "protocols"
sectionCode: "04"
entryCode: "PRO-05"
primaryKeyword: "VLESS协议"
secondaryKeywords:
  - "VLESS Reality"
  - "XTLS Vision"
  - "Hysteria2"
  - "AnyTLS"
  - "新一代代理协议"
answerFirst: "2023–2026 年的新一代代理协议围绕两大核心痛点演进：一是以 VLESS + XTLS-Vision + Reality 和 AnyTLS 为代表的“消除 TLS-in-TLS 指纹与免证书抗探测”路线；二是以 Hysteria2（及 TUIC v5）为代表的“基于 QUIC/UDP 突破跨国高丢包弱网瓶颈”路线。它们已成为现代公网直连自建与新一代多协议机场的绝对主力，需要搭配 Mihomo、sing-box 或 Xray-core 等现代内核使用。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "XTLS/Xray-core Official VLESS & XTLS-Vision Documentation"
    url: "https://xtls.github.io/config/outbounds/vless.html"
    type: "official"
    note: "Xray 官方 VLESS 协议与 XTLS-Vision 流控设计文档。"
  - title: "XTLS/REALITY Protocol Specification"
    url: "https://github.com/XTLS/REALITY"
    type: "official"
    note: "REALITY 协议官方仓库，阐明无域名借用真实 TLS 1.3 证书链与防主动探测机制。"
  - title: "Hysteria 2 Official Protocol Specification"
    url: "https://v2.hysteria.network/docs/developers/Protocol/"
    type: "official"
    note: "Hysteria2 官方协议规范，包含 HTTP/3 伪装、Brutal 拥塞控制与 Salamander 混淆说明。"
  - title: "anytls/anytls-go Official Repository"
    url: "https://github.com/anytls/anytls-go"
    type: "official"
    note: "AnyTLS 协议官方仓库与填充方案（Padding Scheme）规范。"
  - title: "MetaCubeX/mihomo & SagerNet/sing-box Protocol Support"
    url: "https://wiki.metacubex.one/config/proxies/"
    type: "official"
    note: "Mihomo 与 sing-box 对 VLESS、Reality、Hysteria2 与 AnyTLS 的客户端配置标准。"
faqs:
  - question: "VLESS、Reality 和 XTLS-Vision 之间是什么关系？为什么经常一起出现？"
    answer: "三者处于不同协议层级：VLESS 是无内层加密的轻量级代理协议（负责 UUID 鉴权与目标转发）；Reality 是传输层安全方案（取代传统 TLS 证书，免域名借用真实目标网站证书链）；XTLS-Vision 是流控算法（flow: xtls-rprx-vision），负责消除 TLS-in-TLS 双层握手特征并在安全前提下减少加解密损耗。三者组合（VLESS + Vision + Reality）构成了当前公网直连 TCP 代理的标杆。"
  - question: "Hysteria2 速度那么快，为什么不能完全替代 VLESS 或 Shadowsocks？"
    answer: "Hysteria2 底层基于 UDP/QUIC，在跨境高丢包线路上通过 Brutal 拥塞控制可以实现极高的单线程拉满速度；但部分国内宽带运营商、校园网或企业防火墙会对 UDP 实施严苛的 QoS 限速甚至彻底丢弃 UDP 流量，导致 Hysteria2 断流或延迟暴涨。因此最稳健的策略是同时保留 TCP 协议（VLESS/AnyTLS/SS）与 Hysteria2 互为备份。"
  - question: "AnyTLS 是什么新协议？它和 Trojan、VLESS-Vision 相比有什么优势？"
    answer: "AnyTLS 是 2025 年兴起的轻量级代理协议，专门针对 TLS-in-TLS 长度特征识别与连接复用性能进行优化。它通过服务端下发可编程的动态填充规则（Padding Scheme）抹平内层 TLS 握手包长指纹，并内置高效的空闲连接池复用机制，在保持极低协议复杂度的同时，兼顾了抗识别能力与多并发低延迟，已被 Mihomo、sing-box 与 Shadowrocket 迅速采纳。"
  - question: "使用 VLESS-Reality、Hysteria2 或 AnyTLS 需要更换什么客户端？"
    answer: "已停更的原版 Clash 内核与旧版 v2ray-core 均不支持这些新协议。桌面端请使用内置最新 Mihomo 内核的 Clash Verge Rev，或支持 Xray/sing-box 内核的 v2rayN；移动端推荐使用 FlClash、v2rayNG、Shadowrocket、Stash 或 sing-box 官方客户端。"
  - question: "Hysteria2 的上行/下行带宽（up / down）参数可以随便填很大吗？"
    answer: "绝对不要虚标过大的带宽值。Hysteria2 的 Brutal 拥塞控制会按你设定的速率强行发包，如果把 up/down 填得远超实际宽带物理上限，会导致严重的缓冲区膨胀（Bufferbloat）、高丢包和反向降速，甚至引发运营商或机房对 UDP 泛洪的限速封禁。应严格按实际物理带宽的 80%~90% 填写。"
relatedPaths:
  - "/protocols/"
  - "/protocols/trojan/"
  - "/protocols/v2ray/"
  - "/protocols/ss/"
  - "/clients/clash-verge/"
  - "/clients/sing-box/"
  - "/clients/v2rayn/"
featured: true
order: 24
---

## 为什么代理协议进入了“新一代”分水岭？

回顾代理协议的演进史，第一代 [Shadowsocks](/protocols/ss/) 解决了轻量加密转发问题，第二代 [VMess](/protocols/v2ray/) 与 [Trojan](/protocols/trojan/) 解决了传输层解耦与标准 HTTPS 伪装问题。但在 2023–2026 年的网络对抗与商用环境下，传统协议面临三大结构性瓶颈：

1. **TLS-in-TLS 统计指纹暴露**：Trojan 与 VMess+TLS 在承载内层 HTTPS 流量时，会暴露明显的双层握手包长与时序特征；
2. **证书与域名运维风险**：传统 TLS 节点必须绑定自有域名并申请 CA 证书，一旦域名被列入 SNI 阻断或泄露，整组节点即失效；
3. **跨国弱网下的 TCP 拥塞崩溃**：在晚高峰丢包率达到 3%~10% 的普通公网直连线路上，传统 TCP 代理（即便开启 BBR）单线程吞吐仍会断崖式下跌。

**VLESS + XTLS-Vision + Reality**、**Hysteria2** 与 **AnyTLS** 正是为逐一击破上述三大难题而诞生的现代协议家族。

---

## 一、VLESS 与 XTLS-Vision：极简无冗余与消除 TLS-in-TLS

### 1. VLESS 的核心设计

**VLESS** 由 Xray-core 团队推出，字面含义为“更少（Less）”。它彻底剥离了 VMess 中饱受诟病的内层加密与复杂头部：
- **零内层加密**：VLESS 本身不执行对称加密，强制要求运行在安全传输层（TLS 1.3 或 Reality）之上，消除了 VMess+TLS 的双重加解密 CPU 损耗；
- **无时间依赖的 UUID 鉴权**：不再依赖 ±90 秒时间戳校验，彻底告别因本地时钟偏移导致的断连；
- **原生扩展字段（Addons）**：协议头预留可扩展字段，为 `xtls-rprx-vision` 等现代流控算法提供无缝载体。

### 2. XTLS-Vision 流控机制

为什么 VLESS 搭配标准 TLS 1.3 时，通常强烈建议启用 `flow: xtls-rprx-vision`？

当客户端通过 VLESS 隧道发起内层 HTTPS 连接时，**Vision 流控会精准识别内层 TLS 握手数据包**：
- **握手阶段智能填充**：对内层 TLS 握手包注入随机长度的填充字节（Padding），彻底打乱外层密文的长度分布与交互节奏，使统计分析模型无法分辨“代理隧道里的 HTTPS”与“普通浏览器的 HTTPS”；
- **数据传输阶段直通转发**：当内层 TLS 1.3 握手完成进入应用数据阶段后，Vision 停止额外封装干预，减少内存拷贝与 CPU 开销，实现接近原生的转发吞吐。

---

## 二、Reality：免域名、零指纹的下一代 TLS 伪装

**REALITY**（由 Xray-core 提出）是近年来抗封锁领域最具颠覆性的传输层技术，其核心目标是**彻底消除服务端 TLS 证书特征与域名运维门槛**。

### 1. 工作原理：“借壳”真实高信誉网站

部署传统 Trojan/VLESS+TLS 时，服务端必须向审查者出示**自己的域名证书**。而部署 Reality 时，你**不需要购买域名，也不需要申请任何 TLS 证书**：

1. 服务端只需挑选一个**支持 TLS 1.3 + X25519 + H2、且不被封锁的真实大型外部网站**作为伪装目标（`dest` / `sni`，如微软、苹果或主流云厂商的合规站点，且通常要求延迟低、支持真实回源）；
2. 服务端生成一对 **X25519 非对称密钥**（私钥留存服务端，公钥 `pbk` 与短标识 `sid` 分发给客户端）；
3. **合法客户端连接时**：使用 `uTLS` 模拟真实 Chrome/Firefox 指纹发起 TLS 1.3 ClientHello，将经过私钥体系验证的加密凭据隐蔽嵌入 `SessionId` 字段。服务端验证通过后，以“临时信任模式”与客户端建立加密隧道；
4. **审查者或陌生流量探测时**：由于请求中不包含合法的 Reality 认证凭据，服务端会将该连接**直接透明转发给真实的目标网站（如 `www.example-target.com:443`）**。探测者收到的 TLS 证书、证书链、ALPN 与网页内容 **100% 来自真实目标服务器**，没有任何破绽可循。

### 2. Reality 的安全边界与选靶原则

- **防主动探测接近满分**：由于不持有自签证书，中间人无法伪造目标站点证书，也无法通过主动回连区分 Reality 节点与真实目标站点的反向代理；
- **SNI 选靶注意**：不应选择套用了 Cloudflare 等可能触发 CDN 回环或拦截的站点，应优先选择与 VPS 同区域、低延迟、支持 TLS 1.3 且无重定向异常的目标域名；
- **不支持套 CDN**：Reality 依赖端到端 TLS 握手字段透传，因此无法像 VMess+WS+TLS 那样挂载 Cloudflare CDN。

---

## 三、Hysteria2：基于 QUIC 的弱网暴力加速协议

在晚高峰丢包严重的普通直连线路（如 163 骨干网直连美西/欧洲 VPS）上，无论 TCP 协议伪装得多完美，都会受制于 TCP 队头阻塞（Head-of-Line Blocking）与保守拥塞控制算法。**Hysteria2** 正是为此而生的现代 UDP 代理协议。

### 1. 核心技术机制

- **HTTP/3 (QUIC) 真实伪装**：与初代 Hysteria 易被识别的自定义 UDP 头部不同，Hysteria2 将控制信令与代理会话完整封装在标准 **HTTP/3（QUIC）** 之上。当遭遇主动探测或认证失败时，服务端可透明反代真实网站或返回标准 HTTP/3 404/伪装响应；
- **Brutal 激进拥塞控制**：允许用户在客户端与服务端协商明确的上行/下行目标带宽（`up` / `down`）。与传统 Cubic/BBR 一旦丢包就大幅降速不同，Brutal 会根据当前丢包率动态提高发送速率以补偿丢包（例如 10% 丢包时以 `1 / 0.9` 倍率发包），从而在高达 10%~20% 丢包的恶劣跨国链路上依然跑出百兆级单线程速度；
- **Salamander 混淆（可选）**：在部分针对 QUIC 特征实施精准 QoS 限速的网络中，可开启 `salamander` 混淆层对 UDP 负载进行全随机加密（但开启后将不再表现为标准 HTTP/3 流量，需视运营商策略权衡）；
- **端口跳跃（Port Hopping）**：由于运营商常对单端口长时间大流量 UDP 连接进行动态限速，Hysteria2 配合服务端 iptables/nftables 规则支持客户端在指定端口范围（如 `20000-40000`）内定期无缝切换端口，有效规避单端口 UDP QoS。

### 2. 适用边界

Hysteria2 并非万能药。在严格禁止 UDP 出境的企业内网、部分高校校园网，或晚高峰全段封锁 UDP 国际出口的宽带环境下，Hysteria2 会出现断连或无法握手。因此生产环境与机场订阅中，Hysteria2 最适合与 TCP 协议（VLESS-Reality / AnyTLS / SS）互补共存。

---

## 四、AnyTLS：面向未来的动态填充与高并发协议

**AnyTLS** 是 2025 年迅速进入 Mihomo、sing-box 与 Shadowrocket 主流支持列表的新锐代理协议。它的诞生源于开发者对现有协议两难困境的反思：Trojan 简单高效但怕 TLS-in-TLS；VLESS-Vision 解决了 TLS-in-TLS，但深度耦合 Xray 内部状态机、跨内核移植复杂且缺乏灵活的连接复用。

### 核心创新点

1. **可编程动态填充方案（Padding Scheme）**：AnyTLS 服务端可下发细粒度的填充规则，对连接建立初期的前若干个数据包按区间随机补齐长度，直接消除内层 TLS 握手包长指纹，且不依赖复杂的内层协议拆包解析；
2. **原生空闲连接池复用（Session Multiplexing & Pooling）**：传统代理每次打开新网页或并发请求时都需要经历完整的 TCP + TLS 握手。AnyTLS 客户端可在后台维持可配置数量的预热空闲 TLS 连接（`idle-session-check-interval` / `min-idle-session`），新请求到达时直接复用已有安全通道，极大降低日常网页浏览与短连接 API 的首字节延迟（TTFB）；
3. **极简认证与高可移植性**：采用 SHA-256 密码认证，不绑定单一内核生态，目前已被 [Clash Verge Rev（Mihomo）](/clients/clash-verge/)、[sing-box](/clients/sing-box/) 与 [Shadowrocket](/clients/shadowrocket/) 原生支持，正快速成为新一代机场的新宠。

---

## 五、新一代协议全景选型矩阵

| 协议组合 | 底层传输 | 抗 DPI / 防探测 | 弱网高丢包表现 | 需要域名证书 | 客户端生态 | 最佳适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **VLESS + Vision + Reality** | TCP + TLS 1.3 | 极强（借壳真实证书） | 中等（依赖线路 BBR） | **不需要** | 极广（Xray/Mihomo/sing-box） | **公网直连 TCP 首选主力** |
| **VLESS + XHTTP / WS + TLS** | TCP + HTTP/WS | 强（可套 CDN） | 中等 | 需要 | 广（XHTTP 需新内核） | 需要套 Cloudflare CDN 或过企业代理 |
| **Hysteria2** | UDP (QUIC/H3) | 强（标准 H3 伪装） | **极强（Brutal 抗丢包）** | 需要（支持自签但推荐正规） | 极广（现代内核全支持） | **普通直连弱网、晚高峰高丢包提速** |
| **AnyTLS** | TCP + TLS 1.3 | 强（动态 Padding） | 中等（连接池降 TTFB） | 需要 | 快速普及（Mihomo/sing-box/小火箭） | **新一代机场、多并发低延迟办公/开发** |
| **Shadowsocks 2022** | TCP / UDP | 中（高熵流，适合专线） | 取决于线路 | 不需要 | 极广 | **IEPL/IPLC 专线与成熟 BGP 中转** |

---

## 六、标准客户端配置示例

### 1. Mihomo (Clash Meta) 综合配置（VLESS-Reality + Hysteria2 + AnyTLS）

以下配置可直接用于 [Clash Verge Rev](/clients/clash-verge/) 或 Linux 下的 [Mihomo](/clients/linux/) 服务：

```yaml
proxies:
  # 1. VLESS + XTLS-Vision + Reality（直连 TCP 标杆）
  - name: "日本直连 VLESS-Reality"
    type: vless
    server: 203.0.113.10
    port: 443
    uuid: 9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "YourRealityPublicKeyBase64UrlEncoded"
      short-id: "1a2b3c4d"

  # 2. Hysteria2（弱网 QUIC 加速，支持端口跳跃）
  - name: "美西弱网 Hysteria2"
    type: hysteria2
    server: us-hy2.example.com
    port: 443
    ports: 20000-40000
    password: "your-hy2-password"
    # 请按本地物理宽带真实带宽的 80%~90% 填写，切勿虚标
    up: "50 Mbps"
    down: "300 Mbps"
    sni: us-hy2.example.com
    skip-cert-verify: false

  # 3. AnyTLS（动态填充 + 连接池低延迟）
  - name: "新加坡 AnyTLS"
    type: anytls
    server: sg-any.example.com
    port: 443
    password: "your-anytls-password"
    client-fingerprint: chrome
    sni: sg-any.example.com
    udp: true
    idle-session-check-interval: 30
    idle-session-timeout: 30
    min-idle-session: 2
```

### 2. sing-box 综合出站配置（JSON）

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "vless-reality",
      "server": "203.0.113.10",
      "server_port": 443,
      "uuid": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.microsoft.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        },
        "reality": {
          "enabled": true,
          "public_key": "YourRealityPublicKeyBase64UrlEncoded",
          "short_id": "1a2b3c4d"
        }
      }
    },
    {
      "type": "hysteria2",
      "tag": "hy2-out",
      "server": "us-hy2.example.com",
      "server_port": 443,
      "up_mbps": 50,
      "down_mbps": 300,
      "password": "your-hy2-password",
      "tls": {
        "enabled": true,
        "server_name": "us-hy2.example.com"
      }
    },
    {
      "type": "anytls",
      "tag": "anytls-out",
      "server": "sg-any.example.com",
      "server_port": 443,
      "password": "your-anytls-password",
      "idle_session_check_interval": "30s",
      "idle_session_timeout": "30s",
      "min_idle_session": 2,
      "tls": {
        "enabled": true,
        "server_name": "sg-any.example.com",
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

## 七、常见部署与使用排障指南

1. **VLESS-Reality 节点测速全部超时，但服务器端口开放**  
   - 检查 `client-fingerprint` 是否已显式填写（如 `chrome`、`firefox` 或 `safari`），Reality **强制要求启用 uTLS 指纹模拟**，缺失时无法完成握手；
   - 核对 `public-key`（公钥）与 `short-id` 是否与服务端完全一致，注意不要误把服务端私钥填入客户端；
   - 确认所选伪装域名（`servername`）在节点所在 VPS 机房能够正常以 TLS 1.3 直连访问。
2. **Hysteria2 刚开始跑很快，几分钟后速度骤降或断流**  
   - 典型表现为运营商对单一目标端口的大流量 UDP 会话实施动态限速。建议检查是否开启了**端口跳跃（`ports: 20000-40000`）**，并核查 `up/down` 速率是否设置过高导致本地宽带上行拥塞。
3. **订阅导入后提示 `unsupported proxy type: anytls` 或 `hysteria2`**  
   - 说明客户端或内核版本过旧。请将 [Clash Verge Rev](/clients/clash-verge/) 内的 Mihomo 内核更新至最新稳定版（AnyTLS 需 Mihomo v1.19.2+ / sing-box 1.12+），或使用最新版 [v2rayN](/clients/v2rayn/)。
4. **机场同时提供 SS、Trojan、VLESS、Hysteria2 时如何组合策略组？**  
   - 建议在 [Clash 策略组](/clients/clash/) 中将日常主力组设为“手动选择 / 延迟最低”，在宽带正常时优先使用专线 SS/Trojan 或 AnyTLS/VLESS-Reality 保证低抖动；当遇到晚高峰流媒体缓冲或大文件下载变慢时，手动切至 Hysteria2 节点拉满带宽。
