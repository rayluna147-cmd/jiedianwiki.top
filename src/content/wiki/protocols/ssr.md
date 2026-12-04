---
title: "ShadowsocksR (SSR) 协议历史归档：混淆机制、淘汰原因与迁移路径"
shortTitle: "ShadowsocksR (SSR · 历史归档)"
description: "回顾 ShadowsocksR（SSR）的历史背景、协议插件（protocol）与混淆插件（obfs）工作原理，客观剖析其被现代代理生态淘汰的技术与维护原因，并提供从 SSR 向 SS-2022、Trojan 与 VLESS 的平滑迁移路径。"
category: "protocols"
sectionCode: "04"
entryCode: "PRO-02"
primaryKeyword: "SSR机场"
secondaryKeywords:
  - "ShadowsocksR"
  - "SSR协议"
  - "SSR淘汰原因"
  - "SSR混淆"
  - "SSR迁移"
answerFirst: "ShadowsocksR（SSR）是 2015 年基于 Shadowsocks 分叉衍生出的代理协议，曾以自定义协议插件（protocol）与流量混淆（obfs）风靡一时。但原项目早在 2017 年便停止维护，协议底层仍依赖已被淘汰的流加密体系且存在严重特征识别与安全缺陷。目前所有主流新架构客户端均已逐步弃用或边缘化 SSR，用户不应再将其作为主力协议或新部署方案。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "historical"
maintenanceNote: "ShadowsocksR 原项目已长期停止维护，仅作协议演进历史归档，不建议新部署或作为主力选择。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "ShadowsocksR 协议设计历史文档归档"
    url: "https://github.com/shadowsocksrr/shadowsocks-rss"
    type: "third_party"
    note: "社区维护的 ShadowsocksR 历史代码与协议文档镜像。"
  - title: "sing-box Unsupported / Deprecated Protocols Policy"
    url: "https://sing-box.sagernet.org/"
    type: "official"
    note: "新一代通用代理平台 sing-box 明确不再将 SSR 作为核心支持协议。"
  - title: "Shadowsocks AEAD & SIP022 Specification"
    url: "https://shadowsocks.org/doc/aead.html"
    type: "official"
    note: "说明原版 SS 阵营为何转向认证加密（AEAD）而非自定义混淆。"
faqs:
  - question: "现在市面上还有叫“SSR机场”的网站，它们真的还在用 SSR 协议吗？"
    answer: "绝大多数已经不再使用 SSR 协议。由于“SSR”在中文搜索习惯中长期被用作代理服务的代名词，许多机场在文案或 SEO 标题中仍保留“SSR机场”字样，但实际下发的订阅协议多为 Shadowsocks AEAD、Trojan、VMess 或 VLESS。"
  - question: "为什么不建议继续使用旧版 SSR 客户端（如纸飞机/酸酸乳客户端）？"
    answer: "原版 Windows/Android SSR 客户端已停更多年，不仅无法解析现代机场常用的 Clash YAML、SS-2022、Trojan 或 VLESS 订阅，还存在未修复的内存安全漏洞、缺乏现代 TUN 虚拟网卡支持以及与新版本操作系统兼容性差等问题。"
  - question: "SSR 的 auth_aes128_md5 和 tls1.2_ticket_auth 混淆现在还有用吗？"
    answer: "在现代深度包检测（DPI）体系下已基本失效。tls1.2_ticket_auth 只是在首包拼接了一个简陋的伪造 TLS ClientHello，缺乏真实的证书交换与标准 TLS 1.3 状态机，极易被主动探测与指纹比对直接识别。"
  - question: "手里还有极少数老旧订阅只提供 SSR 节点，应该用什么客户端兼容？"
    answer: "如果仅作临时兼容，可使用支持 Mihomo 内核的 Clash Verge Rev（需确认订阅转换或节点字段合规）或 Shadowrocket 等仍保留遗留 SSR 解析器的客户端，但长期来看应尽快更换为支持现代协议的服务商。"
  - question: "从 SSR 迁移到新协议，最省心的替代方案是什么？"
    answer: "若是购买商业机场服务，优先选择提供 Shadowsocks (AEAD/SS-2022)、Trojan 或 VLESS-Reality 节点的服务商，客户端迁移至 Clash Verge Rev（桌面端）或 Shadowrocket/FlClash（移动端）；若是自建节点，直接部署 VLESS + Reality 或 Hysteria2。"
relatedPaths:
  - "/protocols/"
  - "/protocols/ss/"
  - "/protocols/trojan/"
  - "/protocols/vless/"
  - "/clients/clash-verge/"
featured: false
order: 21
---

> **历史归档提示**：ShadowsocksR（SSR）原项目（作者 breakwa11）已于 2017 年彻底停止开发与维护。本文仅作为中文代理协议演进史的技术档案，帮助读者理解 SSR 的设计思路、淘汰原因及向现代协议的迁移方式，**不建议任何个人或服务商在 2026 年继续新部署 SSR 节点或将其作为主力工具**。

---

## 历史背景：SSR 为何诞生

2015 年前后，早期 [Shadowsocks（SS）](/protocols/ss/) 尚处于第一代流加密阶段（如 `rc4-md5`、`aes-256-cfb`），缺乏认证加密（AEAD）与抗主动探测机制。原版 SS 社区主张保持协议极简、不内置伪装层，而部分开发者希望通过在协议内部引入自定义封装与流量伪装，抵抗当时日益严苛的流量特征识别，同时满足商用多用户面板的流量统计与单端口多用户需求。

正是在这一分歧下，开发者 breakwa11 基于原版 Shadowsocks 分叉出 **ShadowsocksR**（中文社区俗称“酸酸乳”或“粉飞机”）。在 2016–2019 年间，凭借与 SS-Panel 面板的深度绑定，SSR 曾一度占据中文机场市场的主导地位，也使得“SSR”成为许多人对跨境代理服务的统称。

---

## 核心架构：协议插件与混淆插件

与原版 SS 仅关注加密层不同，SSR 在原有流加密之外硬编码了两层可配置插件机制：**协议（Protocol）**与**混淆（Obfs）**。

### 1. 协议插件（Protocol）

协议插件位于加密层内部，负责对原始负载进行二次封包、添加校验信息、时间戳与多用户识别字段：

- `origin`：与原版 SS 完全兼容，不做额外封包。
- `auth_sha1_v4`：早期防重放协议，后续被证实存在特征漏洞。
- `auth_aes128_md5` / `auth_aes128_sha1`：SSR 时期商用机场最常用的协议插件，在数据头部嵌入用户 ID 与 HMAC 校验，实现了**单端口多用户（Mu）**与基础防重放。
- `auth_chain_a` ~ `auth_chain_f`：引入随机长度分包与伪随机字节流，试图打乱数据包长度分布特征，但实现复杂且缺乏严格密码学同行评审。

### 2. 混淆插件（Obfs）

混淆插件位于加密层外部，试图将加密字节流伪装成常见明文或加密协议：

- `plain`：无混淆。
- `http_simple` / `http_post`：在首个 TCP 包前强行拼接一段伪造的 HTTP GET/POST 请求头（如伪装 `Host: cloudfront.com`），后续数据包则退化为裸密文。
- `tls1.2_ticket_auth`：在握手阶段构造伪造的 TLS 1.2 ClientHello 与 SessionTicket 字段，试图欺骗仅检查首包特征的审查设备。

---

## 为什么 SSR 会被现代生态彻底淘汰

SSR 的衰落并非偶然，而是**密码学陈旧、伪装机制脆弱、生态停止演进**三重因素叠加的必然结果：

| 维度 | ShadowsocksR (SSR) 的结构性缺陷 | 现代替代协议的解决方案 |
| :--- | :--- | :--- |
| **底层加密安全性** | 核心仍建立在 CFB/CTR 等无认证流加密上，缺乏标准 AEAD 体系 | SS-2022、VLESS、Trojan 全面基于 AES-GCM / ChaCha20-Poly1305 与 TLS 1.3 |
| **伪装真实性** | `http_simple` 与 `tls1.2_ticket_auth` 均为静态模板伪造，无真实协议状态机 | [Trojan](/protocols/trojan/) 使用真实 TLS 1.3 与 Web 回落；[Reality](/protocols/vless/) 借用真实外部站点证书链 |
| **抗主动探测能力** | 伪造握手经不起审查侧主动回连（Active Probing），极易暴露异常响应 | Reality、AnyTLS 等具备严格防探测与真实业务回落机制 |
| **代码维护状态** | 原作者 2017 年删除仓库并停更，后续社区分支零散且缺乏安全审计 | Xray-core、sing-box、Mihomo 持续高频迭代，紧跟 uTLS 与传输层演进 |
| **现代内核兼容性** | **sing-box 原生不支持 SSR**；Xray-core 不支持 SSR；仅 Mihomo 等保留有限兼容 | 全平台现代客户端（Clash Verge Rev、v2rayN、Shadowrocket）原生一致支持 |
| **性能与多核优化** | 早期 Python/C# 生态遗留设计，缺乏现代异步 IO 与零拷贝优化 | Go/Rust 实现充分释放多核与 AES-NI/ARMv8 硬件加速 |

此外，SSR 的“自定义密码学拼装”思路本身违背了现代网络安全工程的黄金法则——**不要自行发明未经同行评审的加密与伪装协议（Don't roll your own crypto）**。当防火长城升级至全流统计分析、TLS 指纹识别（JA3/JA4）与主动探测阶段后，SSR 的静态模板混淆非但无法隐藏流量，反而成了最显著的识别特征。

---

## 从 SSR 迁移到现代协议的实操路径

### 1. 普通机场用户的迁移步骤

1. **辨别“名义 SSR”与“真实协议”**：检查你当前机场的订阅链接或面板节点列表。如果节点实际已经是 SS (AEAD)、Trojan 或 VMess，只需更换客户端即可，无需更换套餐。
2. **淘汰老旧 SSR 客户端**：彻底卸载早已停更的 `ShadowsocksR-dotnet`（Windows 纸飞机）、`ShadowsocksX-NG-R`（macOS 旧版）与老旧 Android SSR APK。
3. **升级现代主力客户端**：
   - Windows / macOS / Linux 桌面端：迁移至 [Clash Verge Rev](/clients/clash-verge/) 或 [v2rayN](/clients/v2rayn/)；
   - Android 移动端：迁移至 FlClash、Clash Meta for Android 或 [v2rayNG](/clients/v2rayng/)；
   - iOS / iPadOS：迁移至 [Shadowrocket](/clients/shadowrocket/)、[Stash](/clients/stash/) 或 [Quantumult X](/clients/quantumult-x/)。
4. **切换协议优先级**：
   - **专线 / 优质中转机场**：优先选择 **Shadowsocks (AEAD / SS-2022)** 或 **Trojan** 节点；
   - **公网直连或复杂网络环境**：优先选择 **VLESS + Reality**、**Hysteria2** 或 **AnyTLS** 节点。

### 2. 自建节点用户的迁移对照

| 原 SSR 部署场景 | 推荐现代替代方案 | 核心收益 |
| :--- | :--- | :--- |
| 拥有独立域名 + 常规海外 VPS | **VLESS + XTLS-Vision** 或 **Trojan + Nginx 回落** | 完整标准 TLS 1.3 握手，抗主动探测能力强 |
| 无域名、追求极简免证书部署 | **VLESS + Reality** | 免购买域名与证书，直接借用真实 TLS 1.3 指纹 |
| 跨境丢包高、晚高峰 TCP 拥塞严重 | **Hysteria2** 或 **TUIC v5** | 基于 QUIC/UDP 传输与激进拥塞控制，弱网吞吐翻倍 |
| 中转机 / 专线内部点对点加密 | **Shadowsocks 2022 (`2022-blake3-aes-128-gcm`)** | 0-RTT 低延迟、单端口多用户、极低 CPU 开销 |

---

## 常见认知误区澄清

- **误区一：“机场名字带 SSR，说明这家机场很落后。”**  
  不一定。许多运营多年的老牌机场为了承接历史用户习惯，仍保留了“SSR”品牌称呼或旧订阅入口，判断机场技术栈是否现代，应当查看其是否提供 **Clash Meta / sing-box 订阅**以及是否支持 **SS-2022 / Trojan / VLESS / Hysteria2**。
- **误区二：“SSR 混淆选 `plain` 和原版 SS 一样安全。”**  
  即便把 SSR 的 protocol 设为 `origin`、obfs 设为 `plain`，由于大多数旧 SSR 服务端仍使用 `aes-256-cfb` 或 `rc4-md5` 流加密，依然不具备 AEAD 认证保护，安全性远低于现代 [Shadowsocks AEAD / SS-2022](/protocols/ss/)。
- **误区三：“我在开源社区还能搜到 SSR 新提交，说明它还活着。”**  
  目前 GitHub 上的部分 SSR 衍生仓库仅为兼容极老旧路由器固件或历史存档的零星维护，没有任何一线协议研究者在 SSR 架构上做前沿对抗更新。新架构的学习与投入应全面转向 [VLESS / Reality / Hysteria2 / AnyTLS](/protocols/vless/) 与现代内核生态。
