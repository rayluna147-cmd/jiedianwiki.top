---
title: "sing-box 完整指南：新一代全平台统一内核、JSON 架构与 SRS 二进制规则集"
shortTitle: "sing-box 完整指南"
description: "全面解析新一代通用代理平台 sing-box 的核心设计哲学：全平台统一 Go 内核架构、声明式 JSON 配置结构、SRS 二进制规则集内存优势、全协议矩阵（含 VLESS-Reality / Hysteria2 / AnyTLS）、生态客户端与 Mihomo 对比。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-14"
primaryKeyword: "sing-box"
secondaryKeywords:
  - "sing-box配置教程"
  - "sing-box SRS规则集"
  - "sing-box和Mihomo对比"
  - "sing-box客户端有哪些"
  - "sing-box JSON架构"
answerFirst: "sing-box 是由 SagerNet 团队打造的开源新一代通用代理平台（Go 语言核心内核），旨在用一套高度模块化的底层架构统一 Windows、macOS、Linux、Android、iOS 乃至 tvOS 全平台代理体验。与 Mihomo（原 Clash.Meta）相比，sing-box 采用严谨的声明式 JSON 配置与极度轻量的 SRS 二进制规则集，内存占用显著更低（尤其契合 iOS 50MB 内存墙与低配软路由），并原生支持 VLESS-Reality、Hysteria2、TUIC、WireGuard 与 AnyTLS 等全系现代协议。但 sing-box 不原生解析机场 Clash YAML，普通用户需搭配支持 sing-box 订阅的机场，或通过 Hiddify、v2rayN、Sub-Store 等工具进行格式转换。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "sing-box 处于高速演进期，大版本间（如 1.10 -> 1.11 -> 1.12）存在较严格的废弃字段清理策略（如旧版 geoip/geosite 全面迁移至 rule_set SRS、inbound sniff 迁移至 route action）。生产环境升级内核前务必查阅官方 Migration Guide。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "SagerNet / sing-box 官方 GitHub 仓库"
    url: "https://github.com/SagerNet/sing-box"
    type: "official"
    note: "sing-box 核心源码、全平台发行包与版本破坏性变更（Migration）日志。"
  - title: "sing-box 官方权威文档"
    url: "https://sing-box.sagernet.org/"
    type: "official"
    note: "完整配置规范、SRS 二进制规则集定义、DNS 路由与官方图形客户端（SFA / SFI / SFM）说明。"
faqs:
  - question: "sing-box 是客户端软件还是底层内核？普通人怎么用它？"
    answer: "sing-box 本质上是一个命令行代理核心内核（Core / CLI），但官方团队同时基于同一套核心推出了原生图形客户端：SFA（Android）、SFI（iOS/tvOS）和 SFM（macOS）。此外，大量流行的第三方开源 GUI 客户端底层也内置了 sing-box，例如全平台的 Hiddify、桌面端的 v2rayN（可选内核）、Karing 以及路由器上的 homeproxy。"
  - question: "sing-box 可以直接导入机场的 Clash YAML 订阅吗？"
    answer: "原生 sing-box 内核以及官方客户端（SFA/SFI/SFM）不能直接解析 Clash YAML，只认标准 sing-box JSON 配置。如果你的机场尚未直接提供 sing-box 订阅格式，有两种解决路径：一是选用内置了自动转换器的第三方 sing-box 客户端（如 Hiddify）；二是通过 Sub-Store 等订阅转换工具将 Clash / Base64 订阅转换为 sing-box JSON。"
  - question: "为什么 sing-box 要废弃传统的 geosite.db / geoip.db 而全面转向 SRS 二进制规则集？"
    answer: "传统全量 geosite/geoip 数据库文件庞大，每次启动都会占用几十 MB 内存，极易导致 iOS Network Extension 触发 50MB 内存墙闪退或低内存路由器 OOM。SRS（sing-box rule-set）允许只按需下载和加载你真正用到的分类规则（例如只加载 cn 域名与 cn IP 两个极小的二进制文件），加载耗时缩短至毫秒级，内存占用通常可压低至数 MB。"
  - question: "sing-box 和 Mihomo（原 Clash.Meta）相比，哪个更值得长期投入？"
    answer: "两者并非绝对替代关系，而是定位不同。如果你以使用中文商业机场为主、追求“拿到 Clash 订阅粘贴即用”的零折腾生态，Mihomo（配合 Clash Verge Rev / FlClash / CMFA）依然是最省心的选择；如果你注重极低内存占用（如 iOS 免费官方客户端、OpenWrt 低配软路由）、习惯自建节点或通过自动化脚本生成全平台一致的配置，sing-box 的架构先进性与长期潜力极具优势。"
  - question: "为什么我从网上复制的旧版 sing-box JSON 配置，在新版内核里启动报错？"
    answer: "sing-box 开发团队坚持“不背负历史包袱”的激进迭代原则，在 1.11 / 1.12 等版本中陆续移除了旧版直接引用 geoip/geosite 的字段，以及旧版入站（inbound）里的 sniff 开关（改为在 route.rules 中使用 action: sniff 路由动作），并重构了部分 DNS 字段。遇到报错时，请核对本机 sing-box 版本号，并对照官方文档的 Migration 页面更新对应语法。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-meta/"
  - "/clients/android/"
  - "/clients/ios/"
  - "/clients/v2rayn/"
  - "/protocols/vless/"
  - "/research/subscription-compatibility/"
---

## 一、诞生背景与架构哲学：为什么社区需要 sing-box

在 `sing-box` 出现之前，开源代理内核世界长期处于割裂状态：
- **Xray-core / V2Ray**：协议创新能力强（首创 VLESS、XTLS、Reality），配置极其灵活，但在透明代理 TUN 栈、多协议统一策略组（如 urltest 选优）以及移动端内存优化上并不以“全能终端网关”见长；
- **Clash / Mihomo**：YAML 规则分流与策略组体验极佳，但在早期并未提供官方跨平台移动端与苹果生态统一代码库，且全量规则与多协程模型在低配设备上内存开销偏高。

**sing-box**（由 SagerNet 团队使用 Go 语言从零重构）的目标是打造“**通用代理平台（The universal proxy platform）**”：
1. **一套核心覆盖全平台**：从 Linux 服务器、OpenWrt 软路由、Windows/macOS 桌面端，到官方原生维护的 `SFA (Android)`、`SFI (iOS / tvOS)` 与 `SFM (macOS)`，全部共享同一套 Go 核心与配置语义。
2. **极致的模块化与低内存设计**：原生内建高性能 `TUN` 虚拟网卡、细粒度 `DNS` 路由、`SRS` 二进制规则集以及清晰的入站/路由/出站流水线，专为突破 iOS **50MB 内存墙**与低配嵌入式路由器而优化。
3. **一站式协议大一统**：从传统协议到最前沿的传输层创新，几乎全部原生内置，无需拼凑多个二进制文件。

---

## 二、协议支持全景：原生覆盖全代际现代协议

在 **节点志 (NODE CODEX)** 的全平台兼容矩阵中，sing-box 是目前协议覆盖最完整、对新一代抗审查与低延迟协议响应最快的开源内核之一：

| 协议类别 | sing-box 支持状态 | 技术亮点说明 |
| :--- | :---: | :--- |
| **Shadowsocks / SS-2022** | 原生完整支持 | 完整支持 AEAD-2022 加密套件与 UDP-over-TCP (UoT) |
| **VMess / Trojan** | 原生完整支持 | 兼容 WebSocket、gRPC、HTTPUpgrade、TLS/uTLS 指纹伪装 |
| **VLESS + Reality** | **原生完整支持** | 支持 XTLS-Vision 流控与 Reality 无证书伪装 |
| **Hysteria / Hysteria2** | **原生完整支持** | 原生支持基于 QUIC 的高速拥塞控制与端口跳跃 |
| **TUIC v5** | **原生完整支持** | 低延迟 QUIC 代理，支持 0-RTT 与 BBR |
| **AnyTLS** | **原生完整支持** | 1.12+ 原生集成，有效缓解 TLS-in-TLS 流量长度特征 |
| **WireGuard / Tailscale** | **原生完整支持** | 可直接作为出站节点纳入分流路由或实现链式代理（detour） |
| **ShadowsocksR (SSR)** | **不支持** | 明确放弃历史淘汰协议，保持代码库精简与安全 |

---

## 三、核心架构解析：声明式 JSON 与路由动作（Route Actions）

与 Mihomo 的 YAML 不同，sing-box 采用严格的 **JSON** 配置文件，顶层由六大清晰模块组成：
- `log`：日志级别与输出控制；
- `dns`：独立的 DNS 服务器列表与 DNS 分流规则（支持 DoH、DoT、DoQ、FakeIP）；
- `inbounds`：流量入口（如 `tun` 虚拟网卡、`mixed` 本地 HTTP/SOCKS5 代理端口）；
- `outbounds`：流量出口（包含具体代理节点、`selector` 手动策略组、`urltest` 自动测速组、`direct` 直连）；
- `route`：核心分流引擎，包含 `rules`（路由规则与动作）以及 `rule_set`（SRS 二进制规则集定义）；
- `experimental`：缓存文件（`cache_file`，持久化 FakeIP 与规则集）与 Clash API 兼容面板接口（可接入 `Yacd` / `Metacubexd` / `Zashboard` 控制界面）。

### 现代 sing-box（1.11+ / 1.12+）精简核心配置示例

以下示例展示了现代 sing-box 推荐的配置范式——使用 **`route.rules` 中的 `action: "sniff"`（协议嗅探动作）** 与 **`rule_set` 远程 SRS 二进制规则集**，避免使用已被废弃的旧版 `geoip/geosite` 字段：

```json
{
  "log": {
    "level": "warn",
    "timestamp": true
  },
  "dns": {
    "servers": [
      {
        "tag": "dns_remote",
        "address": "https://1.1.1.1/dns-query",
        "detour": "proxy"
      },
      {
        "tag": "dns_local",
        "address": "https://223.5.5.5/dns-query",
        "detour": "direct"
      },
      {
        "tag": "dns_fakeip",
        "address": "fakeip"
      }
    ],
    "rules": [
      {
        "outbound": "any",
        "server": "dns_local"
      },
      {
        "rule_set": "geosite-cn",
        "server": "dns_local"
      },
      {
        "query_type": ["A", "AAAA"],
        "server": "dns_fakeip"
      }
    ],
    "fakeip": {
      "enabled": true,
      "inet4_range": "198.18.0.0/15"
    },
    "final": "dns_remote",
    "strategy": "ipv4_only"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    }
  ],
  "outbounds": [
    {
      "type": "selector",
      "tag": "proxy",
      "outbounds": ["auto", "node-hk-01", "direct"]
    },
    {
      "type": "urltest",
      "tag": "auto",
      "outbounds": ["node-hk-01"],
      "url": "https://www.gstatic.com/generate_204",
      "interval": "5m"
    },
    {
      "type": "vless",
      "tag": "node-hk-01",
      "server": "example.node.invalid",
      "server_port": 443,
      "uuid": "00000000-0000-0000-0000-000000000000",
      "flow": "xtls-rprx-vision",
      "tls": {
        "enabled": true,
        "server_name": "www.microsoft.com",
        "utls": { "enabled": true, "fingerprint": "chrome" },
        "reality": {
          "enabled": true,
          "public_key": "YOUR_REALITY_PUBLIC_KEY",
          "short_id": "YOUR_SHORT_ID"
        }
      }
    },
    {
      "type": "direct",
      "tag": "direct"
    }
  ],
  "route": {
    "auto_detect_interface": true,
    "final": "proxy",
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy"
      }
    ]
  },
  "experimental": {
    "cache_file": {
      "enabled": true,
      "store_fakeip": true
    }
  }
}
```

---

## 四、核心杀手锏：SRS 二进制规则集为何如此高效

在 sing-box 生态中，**SRS（sing-box Rule-Set）** 是一项里程碑式的工程优化：

1. **按需拆分加载**：传统的 `geosite.dat` 把全球数百家网站与国家的域名打包在一个大文件里，哪怕你只需要“中国直连”和“广告拦截”，内核也必须把整座数据库解析进内存。SRS 将每个类别独立编译为微型二进制文件（如 `geosite-cn.srs`、`geoip-cn.srs`），按需拉取，杜绝无效内存浪费。
2. **高度压缩的匹配数据结构**：SRS 内部采用前缀树（Trie）与高效压缩编码存储域名和 CIDR 网段，在 iPhone 50MB 内存墙和 128MB 内存的嵌入式路由器上运行时，加载速度极快且几乎不引发 GC 内存尖峰。
3. **支持本地编译**：开发者或进阶用户可以通过命令行 `sing-box rule-set compile source.json -o custom.srs`，将自己的纯文本规则编译成二进制 `.srs` 文件托管在 GitHub 或内网服务器上，供全平台设备统一订阅更新。

---

## 五、围绕 sing-box 的主流客户端生态

如果你不想手写 JSON 或操作命令行，完全可以通过以下活跃维护的图形客户端享受 sing-box 的底层红利：

| 客户端名称 | 支持平台 | 定位与特点 | 订阅格式适配 |
| :--- | :--- | :--- | :--- |
| **sing-box 官方客户端 (SFA / SFI / SFM)** | Android / iOS / tvOS / macOS | 官方原生编写，零多余依赖，完全免费开源，极低内存占用 | 仅支持标准 sing-box JSON |
| **Hiddify** | Windows / macOS / Linux / Android / iOS | Flutter 跨平台开源界面，开箱即用，新手最友好 | **自动转换 Clash YAML / Base64** 为 sing-box 配置 |
| **v2rayN** | Windows / Linux / macOS | 桌面硬核多核调度工具，开启 TUN 或使用 Hy2/AnyTLS 时自动驱动 sing-box | 自动将内部节点与路由编译为 sing-box JSON |
| **Karing** | 全平台（含 iOS / Android / 桌面） | 轻量化全平台客户端，兼容多格式订阅与规则集 | 兼容 Clash / Base64 / sing-box 订阅 |
| **HomeProxy** | OpenWrt 软路由 | 专为 OpenWrt 设计的现代 sing-box 透明代理插件 | 支持远程 sing-box 订阅与自定义规则集 |

---

## 六、DNS 分流流水线与大版本迁移避坑指南

在生产环境中落地 sing-box，最容易踩坑的两个环节是 **DNS 分流逻辑** 与 **版本升级时的破坏性变更（Breaking Changes）**。

### 1. 理解 sing-box 的双阶段解析模型
sing-box 将 DNS 解析彻底独立为一个子系统，与主路由表（`route`）协同运作：
- **节点域名自举（Bootstrap）**：代理节点本身的域名（例如机场下发的 `hk01.example.com`）必须走直连国内 DNS 解析，否则会陷入“解析代理服务器域名需要先走代理”的死循环。上文配置中的 `{"outbound": "any", "server": "dns_local"}`（或新版对应规则）正是用于保障所有出站节点域名优先通过本地 DNS 解析。
- **FakeIP 与真实 IP 的协同**：当 `dns.rules` 命中 `geosite-cn` 时，直接返回国内真实 IP，保障国内 CDN 就近调度；其余未命中的海外域名返回 `198.18.0.0/15` 段的 FakeIP，配合 `route` 中的 `action: "sniff"` 还原真实域名后交由代理节点在远端解析，彻底消除本地 DNS 污染与泄露风险。

### 2. 版本演进与 Migration 检查清单
与注重长期向后兼容的 Mihomo 不同，sing-box 倾向于在大版本迭代中迅速移除过时语法以保持代码纯净。从社区获取旧配置模板时，请重点核对以下四项历史变更：
1. **废弃 `geoip` / `geosite` 内置数据库**：统一改为 `rule_set` 引用 `.srs` 二进制文件，不再需要下载动辄数十 MB 的 `geosite.db` 与 `geoip.db`。
2. **废弃 `inbound` 内的 `sniff` 布尔开关**：旧版在 `inbounds` 中配置 `"sniff": true`，新版统一迁移为在 `route.rules` 顶部显式声明 `{ "action": "sniff" }` 路由动作，逻辑更清晰且支持按条件精细控制。
3. **废弃 `dns` 类型的出站（`outbound: dns-out`）**：新版不再需要单独定义一个 `type: "dns"` 的出站，而是直接在 `route.rules` 中使用 `{ "protocol": "dns", "action": "hijack-dns" }` 完成 DNS 劫持。
4. **验证配置再重启**：在 Linux 服务器或软路由更新配置前，务必先执行 `sing-box check -c config.json` 进行静态校验，确认无 `FATAL` 或 `DEPRECATED` 警告后再重载服务。

---

## 七、sing-box vs Mihomo（Clash.Meta）选型对照

| 对比维度 | sing-box | Mihomo (原 Clash.Meta) |
| :--- | :--- | :--- |
| **配置格式** | 严格 JSON（适合程序化生成、Schema 校验严谨） | YAML（支持注释、人工阅读与手写覆写友好） |
| **规则集格式** | SRS 二进制规则集（原生强制推荐） | MRS 二进制规则集 + 兼容传统文本 YAML/Domain |
| **国内机场原生订阅率** | 逐步提升中，但多数中小机场仍以 Clash YAML 为主 | **极高**，几乎所有中文机场默认提供 |
| **官方图形客户端** | 官方提供全套 Apple / Android 原生免费 App | 官方仅提供核心内核，依赖社区第三方 GUI |
| **版本兼容性策略** | 迭代激进，定期清理旧字段（升级需看 Migration 文档） | 相对注重向后兼容旧版 Clash YAML 语法 |
| **最适合场景** | 自建节点、软路由/iOS 极低内存场景、全平台架构统一 | 商业机场订阅直用、喜欢手写 YAML 覆写与丰富第三方 GUI |

---

## 八、常见问题与排障清单

1. **升级 sing-box 后配置无法启动（Fatal Error）**：绝大多数情况是触发了版本破坏性变更（例如 1.11+ 移除了 `inbound.sniff`，1.12+ 移除了旧版 `geoip/geosite` 字段或要求 `dns` 新写法）。使用 `sing-box check -c config.json` 命令可以精确定位报错行号与废弃字段名称。
2. **首次启动时远程 SRS 规则集下载失败**：由于 GitHub Raw 在国内直连不稳定，确保 `rule_set` 中的 `download_detour` 配置合理，或在首次启动时搭配可用的加速镜像；开启 `experimental.cache_file` 后，规则集会自动持久化到本地缓存，后续重启无需重新下载。
3. **TUN 模式下 DNS 泄露或国内网站解析到海外 IP**：检查 `dns.rules` 中是否将 `geosite-cn` 正确路由至国内 DNS（`dns_local`），以及 `route.rules` 最顶部是否包含 `{ "protocol": "dns", "action": "hijack-dns" }` 以确保所有 53 端口 DNS 请求都被内核接管。

---

## 九、延伸阅读与相关条目

- 对比另一大开源主力内核：请阅读 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 了解基于 sing-box 的桌面端与移动端落地工具：请阅读 [v2rayN 完整指南](/clients/v2rayn/)、[Android 机场客户端完整指南](/clients/android/) 与 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 深入探究各客户端与订阅格式的兼容性差异：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
- 查看全平台协议支持总表：请查阅 [全平台客户端索引与兼容矩阵](/clients/)。
