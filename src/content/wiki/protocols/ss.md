---
title: "Shadowsocks (SS / SS-2022) 协议完整百科：AEAD 加密演进与专线适配原理"
shortTitle: "Shadowsocks (SS / SS-2022)"
description: "系统解析 Shadowsocks 从流加密、AEAD 到 Shadowsocks 2022 的协议演进，深入拆解密钥派生、抗重放机制、UDP 转发与 IEPL/IPLC 专线机场为何仍将 SS 作为主力承载协议。"
category: "protocols"
sectionCode: "04"
entryCode: "PRO-01"
primaryKeyword: "SS机场"
secondaryKeywords:
  - "Shadowsocks"
  - "Shadowsocks 2022"
  - "SS-2022"
  - "AEAD 加密"
  - "专线协议"
answerFirst: "Shadowsocks（SS）是一种基于 SOCKS5 语义衍生的轻量级加密代理协议。原版流加密与早期 AEAD 在公网直连环境下已具备较明显流量特征，但经由 Shadowsocks 2022 规范重构后，引入了时间戳校验、固定长度协议头与全随机化填充；同时由于 SS 开销极低、无二次 TLS 握手开销，在 IEPL/IPLC 专线与成熟中转机场中依然是吞吐效率最高的主力承载协议之一。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Shadowsocks SIP004 / SIP007 AEAD Specification"
    url: "https://shadowsocks.org/doc/aead.html"
    type: "official"
    note: "Shadowsocks 官方 AEAD 加密规范与数据包结构说明。"
  - title: "Shadowsocks 2022 Edition Protocol Specification (SIP022)"
    url: "https://github.com/Shadowsocks-NET/shadowsocks-specs/blob/main/2022-1-shadowsocks-2022-edition.md"
    type: "official"
    note: "SS-2022 协议规范，涵盖 PSK、时间戳防重放与 BLAKE3 密钥派生。"
  - title: "shadowsocks-rust Official Repository"
    url: "https://github.com/shadowsocks/shadowsocks-rust"
    type: "official"
    note: "当前最活跃的 Rust 语言 Shadowsocks 参考实现。"
  - title: "SagerNet sing-shadowsocks Implementation"
    url: "https://github.com/SagerNet/sing-shadowsocks"
    type: "official"
    note: "sing-box 与 Mihomo 广泛引用的现代 SS / SS-2022 Go 实现。"
faqs:
  - question: "为什么很多高端 IEPL/IPLC 专线机场依然默认使用 Shadowsocks 协议？"
    answer: "IEPL/IPLC 专线属于点对点私有二层/三层链路，出境流量经过入口中转机进入内网专线，不直接暴露在公网防火墙审查路径下。在此前提下，SS 极低的协议封装开销、零 TLS-in-TLS 嵌套损耗以及成熟的多核加密卸载性能，反而能带来更低的延迟抖动与更高的单线程吞吐。"
  - question: "Shadowsocks AEAD 和 Shadowsocks 2022 的核心区别是什么？"
    answer: "传统 AEAD（如 aes-256-gcm）仅提供认证加密，缺乏严格的时间戳防重放、头部填充随机化与规范化的多用户密钥隔离；SS-2022 改用固定长度的 Base64 预共享密钥（PSK），在头部强制加入 64 位时间戳、固定结构盐值与可变长度随机填充，并利用 BLAKE3 替代传统 HKDF-SHA1，显著增强了抗主动探测与抗重放能力。"
  - question: "公网直连服务器现在还可以直接部署原版 SS 吗？"
    answer: "不建议在公网直连环境下裸奔传统 SS（无论是流加密还是传统 AEAD）。由于完全随机化的高熵字节流特征极易被深度包检测识别，公网直连场景更推荐 VLESS + Reality、Hysteria2 或 AnyTLS 等具备外层伪装或现代传输层设计的协议。"
  - question: "aes-128-gcm、aes-256-gcm 与 chacha20-ietf-poly1305 应该怎么选？"
    answer: "在支持 AES-NI 或 ARMv8 Crypto 指令集的现代 x86/Apple Silicon/中高端手机上，aes-128-gcm 性能最高且安全性足以满足代理场景；若服务端或路由器（如无硬件加速的 OpenWrt MIPS/低端 ARM 设备）缺乏 AES 硬件指令集，优先选择 chacha20-ietf-poly1305。"
  - question: "SS 节点支持 UDP 转发吗？游戏和语音通话受影响吗？"
    answer: "Shadowsocks 协议原生支持 UDP Relay（UDP 转发），但是否可用取决于机场服务端与中转节点是否放行 UDP 以及是否支持 Full Cone NAT。在客户端侧，还需在 Clash/Mihomo 节点配置中显式开启 udp: true。"
relatedPaths:
  - "/protocols/"
  - "/protocols/ssr/"
  - "/protocols/vless/"
  - "/routes/iepl/"
  - "/routes/relay/"
  - "/clients/clash-verge/"
featured: true
order: 20
---

## 协议定位与历史演进

Shadowsocks（简称 **SS**）最初由开发者 clowwindy 于 2012 年发布，设计初衷是打造一种极简、无状态、低开销的加密代理隧道，用以替代传统 SSH 端口转发与 VPN 方案。与后来强调全栈路由和复杂传输层伪装的 [V2Ray / VMess](/protocols/v2ray/) 不同，Shadowsocks 在十余年的演进中始终坚持**单一职责原则**：只负责将客户端与服务端之间的 TCP/UDP 负载安全地加密封装并转发。

从密码学与协议设计角度看，Shadowsocks 经历了三个明确代际：

1. **第一代：流加密时代（Stream Ciphers，已彻底淘汰）**  
   采用 `rc4-md5`、`aes-256-cfb`、`chacha20` 等传统流密码或未认证分组模式。由于缺乏完整性校验（MAC），攻击者可以实施**比特翻转攻击（Bit-flipping Attack）**与**主动重放探测**，通过篡改密文并观察服务端返回行为即可精准识别 SS 节点。目前所有主流内核（Mihomo、sing-box、Xray）均已弃用或移除流加密支持。
2. **第二代：AEAD 认证加密时代（SIP004 / SIP007）**  
   引入 `aes-128-gcm`、`aes-256-gcm` 与 `chacha20-ietf-poly1305` 三大认证加密算法。每次 TCP 会话随机生成 Salt，结合主密钥通过 `HKDF-SHA1` 派生会话子密钥，并将数据切分为带长度前缀和 16 字节认证标签（Tag）的独立分块（Chunk）。服务端若校验 Tag 失败则静默丢弃或断连，阻断了篡改攻击。
3. **第三代：Shadowsocks 2022 时代（SIP022）**  
   针对传统 AEAD 在抗重放、多用户隔离和流量长度特征上的不足，社区于 2022 年提出全新规范。SS-2022 强制要求使用标准长度的 Base64 预共享密钥（PSK），引入 **64 位 Unix 时间戳校验**、**BLAKE3 密钥派生**、**头部随机填充（Padding）**以及统一的 **UDP 独立会话头**，成为现代专线与中转架构中最稳健的 SS 形态。

---

## 核心协议机制与加密结构

### 1. 传统 AEAD 与 SS-2022 关键差异

| 对比维度 | 传统流加密（已淘汰） | Shadowsocks AEAD | Shadowsocks 2022 (SIP022) |
| :--- | :--- | :--- | :--- |
| **典型算法** | `aes-256-cfb`、`rc4-md5` | `aes-128-gcm`、`chacha20-ietf-poly1305` | `2022-blake3-aes-128-gcm`、`2022-blake3-chacha20-poly1305` |
| **密钥格式** | 任意字符串（EVP_BytesToKey） | 任意字符串派生主密钥 | 强制 16/32 字节 Base64 PSK |
| **完整性校验** | 无（易遭篡改与探测） | 16 字节 AEAD Tag | 16 字节 AEAD Tag + 固定协议头校验 |
| **防重放机制** | 无 | 依赖服务端全局 Salt 缓存 | 强制时间戳窗口（±30 秒）+ Salt 缓存 |
| **多用户原生支持** | 需多端口隔离 | 需多端口隔离 | 支持单端口多用户（`iPSK:uPSK` 冒号拼接） |
| **UDP 头部封装** | 无状态明文地址头加密 | 单包独立 Salt + AEAD | 含 64 位 Session ID 与递增 Packet ID |
| **客户端生态支持** | 主流内核已移除 | 几乎 100% 全平台支持 | Mihomo、sing-box、Xray、Shadowrocket、v2rayN 全面支持 |

### 2. 数据包封装与 Zero-RTT 特性

Shadowsocks 的最大性能优势源于其 **0-RTT 建连模型**。与 [Trojan](/protocols/trojan/) 或 V2Ray+TLS 需要先完成 TCP 三次握手再进行 TLS 握手（1~2 RTT）不同，Shadowsocks 在客户端完成与代理节点的 TCP 握手后，**第一个数据包即直接携带加密后的目标地址与首个应用层载荷**。

在 SS-2022 的 TCP 请求中，首包结构分为两段：
- **固定长度头部（Fixed-length Header）**：包含请求类型（Type）、64 位时间戳（Timestamp）与可变头部长度字段，经 AEAD 加密并附带认证标签。
- **可变长度头部（Variable-length Header）**：包含 SOCKS5 风格的目标地址（ATYP + Address + Port）、随机长度填充（0~900 字节）以及首批业务载荷。

服务端收到首包后，先验证时间戳是否落在允许漂移窗口内（通常为 ±30 秒），若系统时钟偏差过大或 Salt 命中重放过滤器则直接拒绝。这也是使用 SS-2022 时必须确保本地设备开启 NTP 自动对时的根本原因。

### 3. 为什么专线机场依然首选 Shadowsocks？

许多初学者存在一个误区：认为“协议越新、嵌套越多就一定越快越安全”。但在实际生产环境中，[IEPL 国际以太网专线](/routes/iepl/)、[IPLC 私有专线](/routes/iplc/) 与国内 BGP 入口中转架构遵循完全不同的安全边界：

- **传输边界隔离**：用户设备先连接国内合法备案的 BGP 入口机，流量随后经由运营商私有二层/三层专线直达香港、日本或新加坡落地机。公网 GFW 的全流量特征识别并不直接作用于专线内部链路。
- **避免 TLS-in-TLS 双重封装**：现代互联网 95% 以上流量本身已是 HTTPS（TLS 1.3）。如果在专线中叠加 Trojan 或 VMess+WS+TLS，外层 TLS 会与内层业务 TLS 形成嵌套，不仅增加握手延迟，还会加剧 TCP 拥塞控制冲突（TCP Meltdown 效应）。
- **极致吞吐与低 CPU 占用**：在 1Gbps~10Gbps 级别的商用节点服务器上，SS/SS-2022 的加解密几乎可完全跑满现代 CPU 的 AES-NI 指令集，单核转发能力显著高于带复杂传输层的协议，也便于机场计费面板通过单端口多用户（SS-2022）或端口映射实现高效流控。

> 相反，如果节点采用**公网直连**（如普通海外 VPS、CN2 GIA 直连机器），传统 SS 会因“全随机高熵流量”特征极易触发阻断。直连环境应优先考虑 [VLESS + Reality、Hysteria2 或 AnyTLS](/protocols/vless/)。

---

## 典型配置示例

### 1. Mihomo (Clash Meta) 节点配置

以下示例分别展示传统 AEAD 与 SS-2022 单端口多用户的标准 YAML 写法（适用于 [Clash Verge Rev](/clients/clash-verge/) 等客户端）：

```yaml
proxies:
  # 传统 AEAD 节点（专线/中转机场最常见）
  - name: "香港 IEPL 01"
    type: ss
    server: hk-entry.example.com
    port: 24431
    cipher: aes-128-gcm
    password: "your-strong-password"
    udp: true
    # 可选：开启 UDP over TCP 应对部分丢弃原生 UDP 的入口网络
    udp-over-tcp: false

  # Shadowsocks 2022 节点（支持单端口多用户，服务端与用户 PSK 用冒号分隔）
  - name: "日本 SS2022 01"
    type: ss
    server: jp-entry.example.com
    port: 34431
    cipher: 2022-blake3-aes-128-gcm
    password: "serverPSKBase64==:userPSKBase64=="
    udp: true
```

### 2. sing-box 客户端出站配置

```json
{
  "outbounds": [
    {
      "type": "shadowsocks",
      "tag": "ss2022-out",
      "server": "jp-entry.example.com",
      "server_port": 34431,
      "method": "2022-blake3-aes-128-gcm",
      "password": "serverPSKBase64==:userPSKBase64==",
      "udp_over_tcp": false
    }
  ]
}
```

### 3. SIP003 插件与 obfs 混淆说明

在早期公网直连时代，Shadowsocks 曾借助 SIP003 插件体系挂载 `simple-obfs`（伪装为明文 HTTP/TLS）或 `v2ray-plugin`（伪装为 WebSocket+TLS）。需注意：
- **`simple-obfs` 已长期停止维护**，其伪造的 TLS 握手特征极易被识别，如今仅偶尔用于兼容部分老旧国内中转面板的端口复用；
- 若确实需要 WebSocket+TLS 或伪装传输，直接使用现代原生支持该传输层的内核协议（如 VLESS/Trojan）比在 SS 外层套用 SIP003 插件更稳定且易于跨平台维护。

---

## 常见故障与排查要点

1. **SS-2022 节点全部超时，但传统 AEAD 节点正常**  
   - **原因一：客户端内核过旧**。原版 Clash 内核（已停更）不支持 SS-2022，必须升级至 Mihomo、sing-box 或 Xray-core。  
   - **原因二：本地系统时间偏差超过 30 秒**。SS-2022 严格校验时间戳，请在 Windows/macOS/Linux 中开启 NTP 自动同步。
2. **订阅导入后报错 `invalid key length` 或 `cipher not supported`**  
   - SS-2022 要求 `2022-blake3-aes-128-gcm` 使用 16 字节 Base64 密钥，`2022-blake3-aes-256-gcm` 和 `2022-blake3-chacha20-poly1305` 使用 32 字节 Base64 密钥。若机场订阅转换工具（Subconverter）版本过老，可能会截断或错误编码冒号分隔的多用户密钥，建议直接使用机场原生提供的 Clash Meta/Mihomo 订阅链接。
3. **网页正常但游戏、Discord 语音或 QUIC 无法连接**  
   - 检查节点配置是否包含 `udp: true`，并在客户端开启 TUN 模式以接管非 HTTP 应用的 UDP 流量；若机场中转入口禁用了 UDP，可尝试在支持的客户端与服务端上开启 `UDP over TCP (UoT)`。
4. **移动网络可用，宽带环境下直连 SS 断流**  
   - 若确认节点为海外直连而非国内中转，大概率触发了运营商针对高熵无特征流量的阻断策略，建议更换具备中转/专线架构的线路，或切换至 [VLESS + Reality](/protocols/vless/) 协议节点。更多通用排障步骤可参阅 [机场故障排查完整指南](/troubleshooting/)。
