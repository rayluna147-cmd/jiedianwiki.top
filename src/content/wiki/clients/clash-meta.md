---
title: "Clash Meta 与 Mihomo 知识百科：Sniffer 域名嗅探、Fake-IP 与规则集机制"
shortTitle: "Clash Meta / Mihomo 百科"
description: "深度解析 Clash Meta 更名为 Mihomo 后的核心架构演进，拆解 Sniffer 域名嗅探原理、Fake-IP 与 Redir-Host 差异、MRS 二进制规则集（Rule-Providers）及现代协议支持全景。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-08"
primaryKeyword: "Mihomo内核"
secondaryKeywords:
  - "Clash Meta是什么"
  - "Mihomo Sniffer域名嗅探"
  - "Fake-IP和Redir-Host区别"
  - "Mihomo MRS规则集"
  - "Clash内核演进"
answerFirst: "Mihomo（原名 Clash.Meta）是原版 Clash 与 Clash Premium 于 2023 年底停止维护后，由 MetaCubeX 社区接棒维护的主力开源代理内核（Go 语言编写）。它不是图形客户端，而是 Clash Verge Rev、CMFA、FlClash 等全平台 GUI 软件的底层引擎。Mihomo 的核心价值在于全面补齐了 VLESS-Reality、Hysteria2、TUIC、AnyTLS 等现代协议，并引入了 Sniffer 域名嗅探、高效 Fake-IP DNS 引擎以及 MRS 二进制规则集机制。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Mihomo 处于活跃迭代中，部分实验性特性与配置字段可能在版本间演进，生产环境建议锁定稳定版（Stable Release）并参考官方 Wiki。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "MetaCubeX / mihomo 官方 GitHub 仓库"
    url: "https://github.com/MetaCubeX/mihomo"
    type: "official"
    note: "Mihomo 核心源码、发布版本（Releases）与变更日志。"
  - title: "虚空终端 Docs（Mihomo 官方文档）"
    url: "https://wiki.metacubex.one/"
    type: "official"
    note: "Mihomo 配置规范、Sniffer、DNS、TUN 与 Rule-Providers 官方权威文档。"
faqs:
  - question: "Clash Meta 和 Mihomo 是同一个东西吗？为什么要改名？"
    answer: "是的，Mihomo 就是原 Clash.Meta 的正式新名称。2023 年底原版 Clash 生态集中归档删库后，MetaCubeX 团队为了与旧品牌切割并持续维护开源社区，将内核更名为 Mihomo。现在所有主流 Clash 系客户端（如 Clash Verge Rev、FlClash、CMFA）内置的均为 Mihomo 内核。"
  - question: "Mihomo 是客户端软件吗？下载后为什么没有图形界面？"
    answer: "Mihomo 本身是一个命令行核心内核（Core / CLI），默认没有图形界面，仅提供运行时的配置解析、流量转发以及 RESTful 控制 API（可配合 Metacubexd、Yacd 等 Web 面板管理）。普通桌面或手机用户通常通过封装了 Mihomo 内核的 GUI 客户端（如 Clash Verge Rev、FlClash、CMFA）来使用它。"
  - question: "开启 Sniffer（域名嗅探）有什么作用？会不会影响性能？"
    answer: "当某些应用（如部分手机 App、游戏或使用自建 DoH 的浏览器）绕过本地 DNS 直接向目标 IP 发起连接时，代理内核原本只能看到一个纯 IP 地址，无法命中基于域名的分流规则。Sniffer 可以在握手阶段嗅探 TLS 的 SNI 字段、HTTP 的 Host 头或 QUIC 握手包，还原出真实域名再进行规则匹配。它仅检查连接建立时的前几个数据包，对吞吐量几乎没有感知损耗。"
  - question: "DNS 模式里的 Fake-IP 和 Redir-Host 该怎么选？"
    answer: "绝大多数场景推荐 Fake-IP。Fake-IP 会在客户端请求 DNS 时立即返回一个 198.18.0.0/16 段的虚假内网 IP，消除本地 DNS 解析等待，同时彻底规避本地 DNS 污染，将真实解析推迟到远程代理节点执行。只有在极少数依赖真实 IP 做本地校验的特殊软件（如部分 P2P 下载、内网联机或特定游戏反作弊）中，才需要通过 fake-ip-filter 将特定域名排除，或切回 Redir-Host。"
relatedPaths:
  - "/clients/"
  - "/clients/clash/"
  - "/clients/clash-verge/"
  - "/clients/android/"
  - "/clients/sing-box/"
  - "/protocols/vless/"
---

## 一、历史脉络与实体定位：为什么必须区分 Mihomo 与 GUI 客户端

在中文网络代理生态中，“Clash”一词常被笼统地指代所有采用 YAML 规则分流的软件。但在工程架构上，**节点志 (NODE CODEX)** 强调必须清晰区分三个不同维度的实体：

1. **历史已归档内核**：原版 Clash（开源）与 Clash Premium（闭源，支持 TUN）。两者均已于 2023 年底停止维护，不支持 VLESS、Hysteria2、AnyTLS 等现代协议。
2. **现代主力开源内核 — Mihomo**：原名 `Clash.Meta`，由 MetaCubeX 组织基于 Go 语言持续演进。它是目前 Clash YAML 生态的事实标准内核，承担协议编解码、TUN 虚拟网卡、DNS 解析、规则路由与策略组调度。
3. **上层 GUI 客户端（外壳）**：如桌面端的 [Clash Verge Rev](/clients/clash-verge/)、Android 端的 `CMFA` 与 `FlClash`、路由器端的 `OpenClash` / `Nikki`。它们负责提供图形界面，而底层真正干活的正是 Mihomo 内核。

---

## 二、协议支持全景：相比旧版 Clash 的代际跨越

原版 Clash 生态停更时，新一代抗审查与高性能传输协议正处于爆发期。Mihomo 之所以成为不可替代的继任者，核心原因在于它打通了几乎全部主流现代协议：

| 协议类别 | 旧版 Clash Premium（已归档） | Mihomo（原 Clash.Meta） | 技术说明 |
| :--- | :---: | :---: | :--- |
| **Shadowsocks / SS-2022** | 仅旧版 SS | 完整支持（含 SS-2022） | 支持 AEAD-2022 现代加密套件与 UDP over TCP |
| **VMess / Trojan** | 支持 | 完整支持 | 兼容 WebSocket、gRPC、HTTPUpgrade 等多种传输层 |
| **VLESS + Reality** | 不支持 | **原生支持** | 支持 XTLS-Vision 流控与 Reality 无证书伪装 |
| **Hysteria / Hysteria2** | 不支持 | **原生支持** | 基于 QUIC/UDP 的弱网高吞吐协议，支持端口跳跃（Ports Hopping） |
| **TUIC v5** | 不支持 | **原生支持** | 基于 QUIC 的低延迟 0-RTT 代理协议 |
| **AnyTLS** | 不支持 | **原生支持** | 新一代缓解 TLS-in-TLS 长度特征的现代协议（需较新版本内核） |
| **WireGuard / SSH** | 仅部分支持 | **原生支持** | 可直接将 WireGuard 作为代理出站节点纳入策略组或链式代理 |

---

## 三、核心机制一：Sniffer（域名嗅探）如何拯救分流失效

在传统代理架构中，规则引擎严重依赖系统向内核发起 DNS 请求来获知“用户正在访问哪个域名”。但在现代网络环境中，以下三种情况会让传统 DNS 分流彻底失灵：

- 浏览器或 App 内置了独立的 DoH（DNS over HTTPS）并绕过了系统 DNS；
- 客户端缓存了旧的 IP 地址，直接向 IP 发起连接；
- 系统处于 `Redir-Host` 模式且上游返回了被污染的 IP，导致 `GEOIP` 误判。

**Mihomo 的 Sniffer（域名嗅探）机制**通过在连接建立的初始阶段深度检视应用层明文握手元数据来解决这一痛点：
- **TLS 流量（如 HTTPS）**：读取 ClientHello 报文中的 **SNI（Server Name Indication）** 扩展字段；
- **HTTP 流量**：读取请求头中的 **Host** 字段；
- **QUIC 流量（如 HTTP/3、YouTube 视频流）**：解包 QUIC Initial 报文提取 SNI 域名。

一旦嗅探到真实域名，Mihomo 会用该域名覆写本次连接的目标元数据，重新交由 `rules` 规则引擎匹配。这意味着即使某个 App 强行使用自带 DNS 拿到了 IP，Mihomo 依然能精准识别它访问的是海外流媒体还是国内服务。

---

## 四、核心机制二：Fake-IP 与 Redir-Host 的本质区别

Mihomo 内置了功能强大的 DNS 服务器，提供 `fake-ip` 与 `redir-host` 两种增强模式。理解两者的工作流差异，是排查 DNS 泄露与网页加载缓慢的关键：

| 对比维度 | Fake-IP 模式（推荐默认） | Redir-Host 模式 |
| :--- | :--- | :--- |
| **DNS 响应方式** | 立即返回一个保留段虚拟 IP（默认 `198.18.0.1/16`），并在内存中建立 `虚拟IP <-> 域名` 映射表 | 必须先向上游 DNS 查询真实 IP 并返回给客户端 |
| **首包延迟** | **极低**（本地内存毫秒级返回，省去一次本地 DNS 往返） | 较高（需等待本地/远端 DNS 响应后才建立 TCP 连接） |
| **防 DNS 污染能力** | **极强**（本地压根不解析海外域名，直接把域名发给远端节点解析） | 依赖复杂的 `fallback` 分流与 `geoip` 过滤，配置不当易泄露或被污染 |
| **常见副作用** | 少数软件（如某些局域网发现协议、STUN/NTP、部分游戏或需要校验真实 IP 的 App）遇到 `198.18.x.x` 会异常 | 几乎无应用兼容性问题 |
| **调优手段** | 通过 `fake-ip-filter` 将特定域名（如 `*.lan`、`+.stun.*.*`、`ntp.*.com`）排除，让其走真实解析 | 合理配置 `nameserver`（国内 DNS）与 `fallback`（海外 DoH/DoT） |

---

## 五、核心机制三：Rule-Providers 与 MRS 二进制规则集

传统 Clash 配置文件往往把几千上万条 `DOMAIN-SUFFIX`、`IP-CIDR` 规则直接硬编码写在单个 YAML 文件里。这会导致两个严重问题：一是订阅文件动辄数 MB，下载和解析缓慢；二是路由器或移动设备内存占用飙升。

Mihomo 通过 **Rule-Providers（规则提供者）** 与 **MRS（Mihomo Rule Set）二进制格式** 彻底重构了规则管理：

1. **按需远程更新**：规则集与节点订阅解耦，可独立按小时/天自动从 GitHub 或 CDN 拉取更新，机场无需每次都重新生成庞大 YAML。
2. **MRS 二进制压缩**：类似于 [sing-box 的 SRS 格式](/clients/sing-box/)，Mihomo 支持将纯文本域名/IP 规则预编译为 `.mrs` 二进制文件。相比纯文本 YAML，MRS 体积缩小 70% 以上，加载耗时从秒级降至毫秒级，且在内存中采用紧凑数据结构存储，极大缓解了 OpenWrt 软路由和移动端设备的内存压力。

---

## 六、标准 Mihomo 生产级核心配置片段示例

以下配置展示了 Mihomo 中 `sniffer`、`dns (fake-ip)`、`tun` 以及 `rule-providers (mrs)` 的标准组合方式，适用于桌面端覆写或 Linux/路由器原生部署：

```yaml
mixed-port: 7890
allow-lan: false
mode: rule
unified-delay: true         # 统一延迟计算，剔除握手额外开销，更贴近真实体感
tcp-concurrent: true        # 开启 TCP 并发连接，同时尝试多个解析 IP 取最快响应

tun:
  enable: true
  stack: mixed              # mixed 栈兼顾 system 栈的高性能与 gvisor 栈的 UDP 兼容性
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  auto-route: true
  auto-detect-interface: true

sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "+.stun.*.*"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query

rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./ruleset/private_domain.mrs
    interval: 86400
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn_domain.mrs
    interval: 86400

rules:
  - RULE-SET,private_domain,DIRECT
  - RULE-SET,cn_domain,DIRECT
  - GEOIP,CN,DIRECT,no-resolve
  - MATCH,PROXY
```

> **细节解析**：注意倒数第二行的 `GEOIP,CN,DIRECT,no-resolve`。加上 `no-resolve` 参数至关重要——如果前面的域名规则没有命中，遇到纯域名请求时不要为了匹配 `GEOIP` 而强行在本地发起一次 DNS 解析，直接跳过交由最后的 `MATCH,PROXY` 发往远端节点解析，从而彻底杜绝本地 DNS 泄露。

---

## 七、Mihomo 与 sing-box 的定位对比

如果你在构建长期网络架构时犹豫该选 Mihomo 还是 [sing-box](/clients/sing-box/)，可以参考以下核心分野：

- **生态与机场兼容性**：当前绝大多数中文机场仍将 Clash / Mihomo YAML 作为默认主力订阅格式，因此 Mihomo 拥有最高的“开箱即用”覆盖率。
- **配置可读性**：Mihomo 使用 YAML 语法，支持注释，对人工阅读和局部覆写更友好；sing-box 使用严格 JSON，更适合程序化生成与自动化编排。
- **跨平台一致性**：sing-box 从底层设计之初就统一了全平台（含官方 iOS/Android/macOS 客户端）的代码库，内存占用极具优势；Mihomo 则高度依赖社区优秀的第三方 GUI 生态（Clash Verge Rev、FlClash、CMFA、Stash 兼容层）。

---

## 八、延伸阅读与相关条目

- 桌面端使用 Mihomo 内核的主流 GUI：请阅读 [Clash Verge Rev 百科](/clients/clash-verge/) 与 [Clash 生态完整指南](/clients/clash/)。
- Android 端使用 Mihomo 内核的客户端对比：请阅读 [Android 机场客户端完整指南](/clients/android/)。
- 下一代统一内核对比：请阅读 [sing-box 完整指南](/clients/sing-box/)。
- 订阅格式兼容性深度分析：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
