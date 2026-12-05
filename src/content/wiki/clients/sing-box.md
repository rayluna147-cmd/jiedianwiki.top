---
title: "sing-box 完整指南：新一代全平台统一内核、JSON 架构与 SRS 二进制规则集"
shortTitle: "sing-box 完整指南"
description: "全面解析新一代通用代理平台 sing-box 的核心设计哲学：全平台统一 Go 内核架构、声明式 JSON 配置结构、SRS 二进制规则集与 Clash 规则迁移、双阶段 DNS 流水线、大版本 Migration 避坑、生态客户端与 Mihomo 对比。"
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
    answer: "sing-box 本质上是一个命令行代理核心内核（Core / CLI），但官方团队同时基于同一套核心推出了原生图形客户端：SFA（Android）、SFI（iOS/tvOS）和 SFM（macOS）。此外，大量流行的第三方开源 GUI 客户端底层也内置了 sing-box，例如全平台的 Hiddify、桌面端的 v2rayN（可选内核）、Karing 以及路由器上的 HomeProxy。"
  - question: "sing-box 可以直接导入机场的 Clash YAML 订阅吗？"
    answer: "原生 sing-box 内核以及官方客户端（SFA/SFI/SFM）不能直接解析 Clash YAML，只认标准 sing-box JSON 配置。如果你的机场尚未直接提供 sing-box 订阅格式，有两种解决路径：一是选用内置了自动转换器的第三方 sing-box 客户端（如 Hiddify）；二是通过 Sub-Store 等订阅转换工具将 Clash / Base64 订阅自动转换为适配当前版本的 sing-box JSON。"
  - question: "为什么 sing-box 要废弃传统的 geosite.db / geoip.db 而全面转向 SRS 二进制规则集？"
    answer: "传统全量 geosite/geoip 数据库文件庞大，每次启动都会占用几十 MB 内存，极易导致 iOS Network Extension 触发 50MB 内存墙闪退或低内存路由器 OOM。SRS（sing-box rule-set）允许只按需下载和加载你真正用到的分类规则（例如只加载 cn 域名与 cn IP 两个极小的二进制文件），加载耗时缩短至毫秒级，内存占用通常可压低至数 MB。"
  - question: "sing-box 和 Mihomo（原 Clash.Meta）相比，哪个更值得长期投入？"
    answer: "两者并非绝对替代关系，而是定位不同。如果你以使用中文商业机场为主、追求“拿到 Clash 订阅粘贴即用”的零折腾生态，Mihomo（配合 Clash Verge Rev / FlClash / CMFA）依然是最省心的选择；如果你注重极低内存占用（如 iOS 免费官方客户端、OpenWrt 低配软路由）、习惯自建节点或通过自动化脚本生成全平台一致的配置，sing-box 的架构先进性与长期潜力极具优势。"
  - question: "为什么我从网上复制的旧版 sing-box JSON 配置，在新版内核里启动报错？"
    answer: "sing-box 开发团队坚持“不背负历史包袱”的激进迭代原则，在 1.11 / 1.12 等版本中陆续移除了旧版直接引用 geoip/geosite 的字段、旧版入站（inbound）里的 sniff 开关（改为在 route.rules 中使用 action: sniff 路由动作）以及独立的 dns 出站类型，并重构了部分 DNS 服务器写法。遇到报错时，请先执行 sing-box check -c config.json 定位报错行，再对照官方文档的 Migration 页面更新语法。"
  - question: "sing-box 首次启动时因为连不上 GitHub 下载不到远程 .srs 规则集导致启动卡死怎么办？"
    answer: "这是冷启动鸡生蛋问题。解决办法是在 rule_set 中合理配置 download_detour（指向可用的代理出站或直连加速镜像），同时务必在 experimental 中开启 cache_file（store_rdrc 与持久化缓存）。只要首次成功拉取一次，SRS 二进制文件就会缓存在本地 cache.db 中，此后每次重启都是毫秒级本地加载，不再受 GitHub 波动影响。"
  - question: "sing-box 的 TUN 模式里，stack 选 system、gvisor 还是 mixed 最好？"
    answer: "绝大多数场景首选 mixed（混合栈）：它用操作系统原生 TCP 协议栈处理 TCP 流量以获得极高吞吐与低 CPU 占用，用 gVisor 用户态协议栈处理 UDP 流量以规避复杂的系统 UDP 路由兼容性问题。只有在极少数老旧内核或容器环境中遇到 system 栈异常时，才回退为纯 gvisor。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-meta/"
  - "/clients/android/"
  - "/clients/ios/"
  - "/clients/v2rayn/"
  - "/clients/linux/"
  - "/protocols/vless/"
  - "/research/subscription-compatibility/"
---

## 一、诞生背景与架构哲学：为什么社区需要新一代通用代理平台

在 `sing-box` 出现之前的很长一段时间里，开源代理内核世界一直处于明显的功能割裂状态：
- **Xray-core / V2Ray 体系**：协议研发能力极强（率先推出 [VLESS](/protocols/vless/)、XTLS-Vision、Reality），入站与出站组合极其灵活，但在透明代理 TUN 协议栈、策略组自动测速切换（如 `urltest`）以及移动端极致内存压榨方面，原本并不是作为“全平台终端网关”来设计的；
- **Clash / Mihomo 体系**：以 YAML 规则分流、策略组生态和商业机场开箱即用体验闻名，但早期并未提供官方跨平台移动端原生客户端，且在加载全量地理库与大型文本规则集时，内存尖峰在低配嵌入式设备与苹果移动沙盒中显得颇为吃力。

由 SagerNet 团队使用 Go 语言从零编写的 **`sing-box`**，目标非常明确——打造“**通用代理平台（The universal proxy platform）**”。它的底层架构哲学可以归纳为三个核心支柱：

1. **一套核心打通全部终端形态**：从云端 Linux 服务端、家里 128MB 内存的 OpenWrt 软路由、Windows/macOS/Linux 桌面端，到官方团队亲自维护的原生图形客户端 **`SFA`（Android）**、**`SFI`（iOS / iPadOS / tvOS）** 与 **`SFM`（macOS）**，全部共享同一份 Go 核心代码库与完全一致的配置语义。你在软路由上验证通过的路由和 DNS 逻辑，几乎原封不动就能迁移到手机和 Mac 上。
2. **面向内存墙的极致克制**：苹果 iOS 对 VPN 扩展进程（Network Extension）划定了严苛的 **50MB 内存硬上限**，而市面上大量百元级硬路由的可用内存也捉襟见肘。sing-box 从底层数据结构重新设计了规则匹配引擎，强制推行按需加载的 **SRS（sing-box Rule-Set）** 二进制规则集，并剥离了所有历史淘汰协议的冗余代码，把常驻内存与 GC 尖峰压低到了同类 Go 内核的极限水平。
3. **客户端与服务端同构**：不同于某些只做客户端转发的内核，sing-box 既可以作为终端代理核心，也可以直接部署在海外 VPS 上充当高性能多协议服务端（同时监听 VLESS-Reality、Hysteria2、TUIC、AnyTLS、Shadowsocks-2022），运维人员只需维护一个二进制文件就能覆盖两端。

---

## 二、全代际协议矩阵与传输层能力边界

在 **节点志 (NODE CODEX)** 的全平台协议兼容评测中，sing-box 属于协议覆盖最全、对前沿抗审查与低延迟传输协议落地最迅速的开源内核之一，同时它对历史包袱的态度也极其果断。

| 协议类别 | sing-box 支持状态 | 工程实现亮点与实战定位 |
| :--- | :---: | :--- |
| **Shadowsocks / SS-2022** | 原生完整支持 | 完整支持现代 AEAD-2022 加密套件、多用户与 UDP-over-TCP（UoT），专线机场吞吐效率极高 |
| **VMess / Trojan** | 原生完整支持 | 全面兼容 TCP、WebSocket、gRPC、HTTPUpgrade、TLS 与 uTLS 浏览器指纹伪装 |
| **VLESS + Reality** | **原生完整支持** | 完整支持 XTLS-Vision 流控与 Reality 无证书偷取目标指纹伪装，自建与中高端机场主力 |
| **Hysteria / Hysteria2** | **原生完整支持** | 原生内建基于 QUIC 的暴力拥塞控制与端口跳跃（Port Hopping），高丢包跨国直连提速神器 |
| **TUIC v5** | **原生完整支持** | 低延迟 QUIC 代理协议，支持 0-RTT 握手、BBR 拥塞控制与独立 UDP 中继模式 |
| **AnyTLS** | **原生完整支持** | 1.12+ 原生集成，通过灵活填充有效缓解 TLS-in-TLS 嵌套握手时的包长特征识别 |
| **WireGuard / Tailscale** | **原生完整支持** | 可直接作为标准出站（Outbound）或 Endpoint 纳入统一分流路由，极适合配合 `detour` 实现链式代理落地 |
| **SSH / SOCKS / HTTP** | 原生完整支持 | 可直接把任意一台带 SSH 权限的海外机器或住宅 IP SOCKS5 代理接入统一分流体系 |
| **ShadowsocksR (SSR)** | **明确不支持** | 官方主动放弃存在已知安全缺陷与历史包袱的淘汰协议，保持代码库精简 |

**链式代理（`detour`）的极简表达**：在 sing-box 中，想让流量先经过机场的高速 [IEPL](/routes/iepl/) 中转节点，再由自己购买的纯净 [美国住宅 IP](/ip/residential/)（例如 WireGuard 或 SOCKS5 节点）落地访问 AI 或海外银行，只需要在落地出站对象的 JSON 里加一行 `"detour": "airport-hk-node"` 即可。这种正交的组合设计让多跳代理的配置异常清晰，几乎不会出现逻辑歧义。

---

## 三、声明式 JSON 架构与六大顶层模块精解

与 Mihomo 采用人工手写友好的 YAML 不同，sing-box 坚持使用严格的 **JSON** 作为配置格式。初看之下 JSON 不能写注释（标准 JSON 不支持 `#` 注释，不过 sing-box 解析器宽容支持 JSONC 风格的 `//` 注释）且括号繁多，但从工程化视角看，JSON 极其适合程序自动化生成（如 Sub-Store、机场面板、Terraform/Ansible 运维脚本），且字段类型校验零二义性，不会出现 YAML 里少敲一个空格或把 `NO` 解析成布尔值 `false` 这种隐蔽灾难。

一份完整的 sing-box 配置由六大职责分明的顶层模块构成：
1. **`log`**：控制日志级别（日常 `warn`，排障 `info` 或 `debug`）与时间戳输出。
2. **`dns`**：完全独立的 DNS 路由与解析子系统，管理国内直连 DNS、远端加密 DNS（DoH/DoT/DoQ）、FakeIP 地址池以及 DNS 专属分流规则。
3. **`inbounds`**：流量入口层。桌面与移动端通常是 `tun`（虚拟网卡）配合可选的 `mixed`（同时兼容 HTTP 与 SOCKS5 的本地监听端口）；软路由网关则可能包含 `tproxy` 或 `redirect` 透明代理入站。
4. **`outbounds`**：流量出口层。包含具体的代理协议节点、手动切换策略组（`selector`）、自动延迟选优组（`urltest`）以及直连出口（`direct`）。
5. **`route`**：核心分流调度引擎。通过自上而下的 `rules` 列表执行**路由动作（Route Actions）**与规则集（`rule_set`）匹配，决定每一条连接是嗅探、劫持 DNS、直连、拦截还是发往某个策略组。
6. **`experimental`**：存放 `cache_file`（本地 SQLite 缓存，用来持久化保存 FakeIP 映射表、策略组选中状态和已下载的远程 `.srs` 规则集）以及 `clash_api`（暴露标准 Clash RESTful 接口，让你在浏览器里直接用 `Zashboard`、`Metacubexd` 或 `Yacd` 面板实时看流量、切节点、查连接）。

### 现代 sing-box（1.11+ / 1.12+ 范式）生产级配置示例

下面是一份剔除了所有过时废弃字段、采用现代 **`action: "sniff"`**、**`action: "hijack-dns"`** 与 **SRS 二进制规则集** 的清晰配置模板，可直接作为全平台参考骨架：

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
    },
    {
      "type": "mixed",
      "tag": "mixed-in",
      "listen": "127.0.0.1",
      "listen_port": 7890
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
      "interval": "5m",
      "tolerance": 50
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
      { "rule_set": ["geosite-category-ads-all"], "action": "reject" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-category-ads-all",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-category-ads-all.srs",
        "download_detour": "proxy"
      },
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
      "store_fakeip": true,
      "store_rdrc": true
    },
    "clash_api": {
      "external_controller": "127.0.0.1:9090"
    }
  }
}
```

> **注意观察 `route.rules` 的流水线顺序**：第一条 `{ "action": "sniff" }` 先对所有入站连接嗅探真实协议与域名（SNI/HTTP Host），嗅探完成后流量继续向下流转；第二条 `{ "protocol": "dns", "action": "hijack-dns" }` 把所有嗅探出来的 53 端口 DNS 查询直接劫持进内置 DNS 引擎；随后依次匹配内网直连、广告拦截（`action: "reject"`，无需再专门建一个 `block` 出站）以及国内直连规则，未命中的全部落入 `final: "proxy"`。整套流水线极其干净。

---

## 四、核心杀手锏：SRS 二进制规则集架构与 Clash 规则迁移实战

许多从 Clash 转战 sing-box 的老玩家，真正彻底折服于它的时刻，往往是看到 iPhone 上的内存监控从动辄 40 多 MB 骤降到十几 MB 的那一瞬间。这背后最大的功臣就是 **SRS（sing-box Rule-Set）**。

### 1. SRS 为何能把内存开销压到极致
传统 `geosite.dat` 与 `geoip.dat` 是一个“大杂烩单体数据库”，里面塞进了全球几百个国家和数万个网站分类。哪怕你的配置里只写了一条 `geosite:cn`，旧内核启动时也不得不把整座几十兆的数据库加载解析进内存，不仅拖慢冷启动，还会在 Go 垃圾回收期间引发剧烈的内存尖峰。

SRS 彻底推翻了这种单体设计：
- **细粒度按需拆包**：每个分类都被独立编译成微型的 `.srs` 二进制文件（例如 `geosite-cn.srs` 通常只有几百 KB，`geoip-cn.srs` 仅几十 KB）。你用到什么分类就只拉取和挂载哪几个文件，零多余数据常驻内存。
- **高效前缀树压缩**：SRS 二进制文件内部直接按域名后缀前缀树（Trie）与压缩 CIDR 区间结构落盘，加载到内存时几乎无需昂贵的正则编译或字符串拆分，匹配耗时在微秒级，彻底拯救了 iOS 50MB 内存墙和 128MB 内存的嵌入式软路由。

### 2. 本地编译自定义规则集（`sing-box rule-set compile`）
如果你有一份自己积累的公司内网域名或专属 AI 分流名单，可以先写成极简的源 JSON（`my-rules.json`）：
```json
{
  "version": 2,
  "rules": [
    {
      "domain_suffix": [
        "openai.com",
        "chatgpt.com",
        "anthropic.com",
        "claude.ai"
      ],
      "ip_cidr": [
        "10.10.0.0/16"
      ]
    }
  ]
}
```
然后直接用命令行执行 `sing-box rule-set compile my-rules.json -o my-rules.srs`，一秒钟就能编译出高度压缩的二进制 `.srs` 文件。你可以把它存放在本地目录通过 `"type": "local"` 引用，也可以推到 GitHub 仓库让全家的手机、电脑和路由器通过 `"type": "remote"` 统一拉取。需要审计别人的二进制 `.srs` 里到底写了什么规则时，反向执行 `sing-box rule-set decompile target.srs` 即可瞬间还原为可读 JSON。

### 3. 从 Clash YAML 规则集平滑迁移到 sing-box SRS 实战路径
对于已经习惯 Clash 生态、手里攥着机场 Clash 订阅链接的用户，向 sing-box 迁移完全不需要纯手工一行行重写节点 JSON，主流工程路径有两条：

**路径一：规则语法的精准映射对照**
如果你想把过去在 Clash 里手写的个性化分流规则迁到 sing-box，记住下面这组一对一映射即可：
- Clash `DOMAIN,example.com,PROXY` -> sing-box `{"domain": ["example.com"], "outbound": "proxy"}`
- Clash `DOMAIN-SUFFIX,openai.com,PROXY` -> sing-box `{"domain_suffix": ["openai.com"], "outbound": "proxy"}`
- Clash `DOMAIN-KEYWORD,google,PROXY` -> sing-box `{"domain_keyword": ["google"], "outbound": "proxy"}`
- Clash `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` -> sing-box `{"ip_cidr": ["192.168.0.0/16"], "outbound": "direct"}`（sing-box 的 IP 规则默认不对域名主动触发 DNS 解析，天然具备 `no-resolve` 特性，除非显式声明 `action: "resolve"`）
- Clash `PROCESS-NAME,qbittorrent.exe,DIRECT` -> sing-box `{"process_name": ["qbittorrent.exe"], "outbound": "direct"}`
- Clash `RULE-SET,ai,PROXY` -> sing-box `{"rule_set": ["geosite-ai"], "outbound": "proxy"}`（推荐直接引用 `MetaCubeX/meta-rules-dat` 仓库 `sing` 分支或 `SagerNet/sing-geosite` 预编译好的 `.srs` 链接）

**路径二：用 Sub-Store 自动化接管机场订阅转换**
手工把机场几十个节点从 Clash YAML 翻译成 sing-box JSON 既痛苦又无法自动跟随机场更新。成熟的做法是利用开源订阅管理工具 **Sub-Store**（或支持原生 sing-box 模板的机场面板）：你只需维护一份不含具体节点的 **sing-box 骨架模板 JSON**（里面写好你的 DNS、TUN、SRS 规则集和空的 `selector`/`urltest` 策略组占位符），由 Sub-Store 定时拉取你的多家机场 Clash/Base64 订阅，自动把所有节点翻译为标准 sing-box `outbounds` 并按地区正则注入骨架模板中，最后输出一条专属的远程订阅 URL。你的 iPhone（SFI）、Android（SFA）、Mac（SFM）和软路由全部订阅这一条 URL，彻底实现“写一次骨架，全平台自动同步”。

---

## 五、双阶段 DNS 路由引擎与 FakeIP 深度调优

sing-box 的 DNS 子系统是它最精密、也是新手最容易写死循环的模块。只要理清“**节点自举**”和“**国内直连 vs 海外 FakeIP**”两条脉络，整套 DNS 流水线就会变得清澈透明。

### 1. 节点域名自举（Bootstrap）防死循环
绝大多数商业机场下发的节点地址都是域名（例如 `hk-iepl-01.example.com`）而非纯 IP。当 sing-box 启动并准备建立第一条代理连接时，它必须先把 `hk-iepl-01.example.com` 解析成真实 IP。如果此时你的 DNS 规则不小心把所有域名解析都发给了 `detour: "proxy"` 的远端 DNS，就会立刻陷入“**想连代理节点必须先解析节点域名，而解析节点域名又想走代理节点**”的致命死循环。

在配置中，`dns.rules` 最顶部的 `{"outbound": "any", "server": "dns_local"}`（以及新版中对直连/节点解析服务器的显式指定）正是为了打破这一死循环：所有为了建立出站代理连接而发起的域名查询，一律强制通过直连国内 DNS（如 `223.5.5.5` 或阿里 DoH）完成解析。

### 2. 国内真实 IP 与海外 FakeIP 的精准协同
在保证节点自举畅通后，日常流量的 DNS 解析分两条路走：
- **国内域名（命中 `geosite-cn`）**：交给国内 DoH（`dns_local`）返回真实 IP。这样可以确保淘宝、抖音、B 站、网易云音乐和网盘全部精准调度到离你物理距离最近的本省电信/联通/移动 CDN 机房，满速跑满千兆宽带。
- **海外与未知域名**：交给 `dns_fakeip` 秒回 `198.18.0.0/15` 网段的假 IP。应用立刻向假 IP 发起连接，流量进入 `route` 后经由 `action: "sniff"` 和 FakeIP 映射表还原出原始域名，直接封包发给海外节点并在远端解析。这彻底杜绝了本地宽带运营商对海外域名的 DNS 污染与抢答劫持。

### 3. `cache_file` 持久化与 IPv6 双栈策略
- **务必开启 `experimental.cache_file` 并打开 `store_fakeip: true`**：如果不持久化 FakeIP 缓存，每次重启 sing-box 或重载配置，内存里的假 IP 映射表就会清零，而操作系统和浏览器里还缓存着旧的 `198.18.x.x` 连接，导致重启后几分钟内部分标签页疯狂报连接重置。开启 `store_fakeip` 后，假 IP 映射会写入本地 `cache.db`，重启内核无缝衔接。
- **按实际落地能力设置 `strategy`**：如果你的机场或自建落地节点并不完善支持 IPv6，在 `dns` 模块中显式设置 `"strategy": "ipv4_only"`，可以省去无意义的 `AAAA` 记录查询与 IPv6 连接超时回退，网页首屏加载肉眼可见地更干脆。

---

## 六、TUN 虚拟网卡、软路由透明代理与混合栈调优

sing-box 原生内建了极高质量的 TUN 虚拟网卡实现，这也是为什么连桌面端 [v2rayN](/clients/v2rayn/) 在开启 TUN 模式时都要借用 sing-box 来干脏活累活。

### 1. `stack` 协议栈三选一：`system` vs `gvisor` vs `mixed`
在 `inbounds` 的 `tun` 对象中，`stack` 参数决定了虚拟网卡用哪套网络协议栈来重组数据包：
- **`system`（系统原生协议栈）**：直接利用操作系统内核处理 TCP/UDP，吞吐性能极高、CPU 占用最低，但在部分特殊防火墙规则、某些 Windows 网卡驱动或容器环境下偶尔会出现 UDP 回包路由异常。
- **`gvisor`（纯用户态协议栈）**：全部在 Go 用户态模拟 TCP/IP 协议栈，跨平台兼容性拉满，几乎不受宿主机复杂路由表干扰，但在千兆满速下载场景下 CPU 占用显著高于 `system` 栈。
- **`mixed`（混合栈，官方与实测最推荐）**：取两者之长——**TCP 流量走高速的 `system` 栈，UDP 流量走兼容性极强的 `gvisor` 栈**。日常无论是在 Windows/macOS/Linux 桌面端，还是在 OpenWrt 软路由上跑千兆宽带，`mixed` 都是综合吞吐、稳定性和发热表现最均衡的默认选择。

### 2. 透明网关与可视化面板协同
在 Linux 桌面或 OpenWrt 软路由上运行纯命令行 `sing-box` 时，开启 `auto_route: true`、`strict_route: true` 和 `auto_detect_interface: true` 即可自动接管系统路由并防路由环路。如果你觉得改 JSON 切节点太繁琐，只需在 `experimental.clash_api` 中监听一个内网端口（例如 `127.0.0.1:9090` 或软路由内网 IP `192.168.1.1:9090` 并设好 `secret` 访问密钥），然后用浏览器打开开源前端面板 **Zashboard**、**Metacubexd** 或 **Yacd**，就能获得与 Clash Verge Rev 几乎无异的可视化节点测速、策略组一键切换、实时连接审计与规则命中统计体验。

---

## 七、生产环境落地实战：软路由透明网关、服务端同构与 iOS 免费全自动闭环

读懂配置语法只是第一步，sing-box 真正让大量技术从业者彻底放弃旧栈的，是它在 **OpenWrt 低配软路由**、**海外 VPS 服务端同构部署** 以及 **iOS 免费官方客户端自动化闭环** 这三个真实场景里的统治级表现。

### 1. Linux 与 OpenWrt 软路由透明网关部署要点
在家庭网络中，很多人手里是百元级的联发科 MT7981 / MT7986 硬路由（例如红米 AX6000、GL.iNet 等，内存往往只有 256MB 甚至 128MB）或者低功耗 N100 软路由，刷了 OpenWrt 23.05 / 24.10（底层防火墙已全面切向 `nftables` / `firewall4`）。在这类设备上运行传统重型内核，一旦加载大规则集加上全家十几台设备并发刷视频，极易触发 Linux 内核 OOM Killer 直接把代理进程杀掉导致全屋断网。

使用 sing-box 配合专为现代 OpenWrt 编写的 **`HomeProxy`** 插件（或在独立 Linux 旁路由上用 `systemd` 直接托管 `sing-box` 二进制）能把内存占用稳稳压在 20–35MB 区间。如果在 Debian/Ubuntu Linux 旁路由上裸跑 `sing-box`，建议在 `/etc/systemd/system/sing-box.service` 中落实三项运维最佳实践：
- 配置 `LimitNOFILE=infinity`（或至少 `1048576`），防止局域网多台设备同时跑高并发下载或 BT 连接时触碰 Linux 默认的 1024 文件描述符上限，引发 `too many open files` 报错断流；
- 使用 `CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_SYS_PTRACE` 配合 `AmbientCapabilities` 按最小权限原则运行，既满足创建 `tun` 虚拟网卡和监听低位端口的需求，又避免直接以完整 `root` 权限暴露服务进程；
- 启动前在 `ExecStartPre=/usr/bin/sing-box check -c /etc/sing-box/config.json` 加上预校验钩子，配合 `Restart=on-failure` 与 `RestartSec=5s`，确保任何错误配置都不会在重载瞬间直接弄挂正在运行的在线服务。

在软路由拓扑下还要格外留意 **DHCP 与 DNS 劫持闭环**：让 OpenWrt 的主路由 `dnsmasq` 关闭上游污染转发，或者在 sing-box 的 `tun` / `tproxy` 透明代理模式下确保局域网所有 53 端口 DNS 查询全部交由 `{ "protocol": "dns", "action": "hijack-dns" }` 接管。切忌让路由器一边下发运营商原生 DNS、一边又在终端设备手动写死 DoH，那样会导致软路由的 FakeIP 映射彻底失效，局域网设备访问海外域名全部解析出被污染的假地址。

### 2. 客户端与服务端同构：单进程双协议（VLESS-Reality + Hysteria2）服务端实战
传统自建节点玩家往往需要在 VPS 上装一套 Xray 跑 VLESS-Reality，再另装一个 Hysteria2 服务端二进制，配两套 `systemd` 守护进程和两份日志。而 sing-box 天然支持**单二进制多协议入站并跑**。
你可以直接在 VPS 上用 `sing-box generate uuid` 生成用户 ID，用 `sing-box generate reality-keypair` 一键生成 Reality 公私钥对，然后在同一份服务端 `config.json` 的 `inbounds` 数组中：
- 配置第一条入站：监听 **TCP 443 端口**，协议为 `vless`，开启 `xtls-rprx-vision` 流控与 `reality` 无证书伪装，用于日常宽带、专线办公与高稳定长连接；
- 配置第二条入站：同时监听 **UDP 443 端口**，协议为 `hysteria2`（TCP 443 与 UDP 443 在传输层互不冲突，可以完美共用同一个 443 标准端口，防火墙只需放行这一个端口即可），用于在晚高峰移动蜂窝网丢包严重时提供暴力提速备用通道。

这种“一个二进制文件、一份声明式 JSON、同时覆盖 TCP 抗封锁主力与 UDP 弱网加速备用”的极简架构，把服务器维护成本压到了最低，升级时也只需更新一个可执行文件。

### 3. iOS 免费官方客户端（SFI）+ Sub-Store 自动化闭环
很多 iPhone 用户一直觉得“不花钱买 Stash 或 Shadowrocket 就没法在苹果手机上舒服用机场”。实际上，SagerNet 官方在海外 App Store 提供的 **`sing-box VT（SFI）`** 完全免费、开源且无广告，同时原生支持 iPhone、iPad 与 Apple TV。

之所以不少人初试 SFI 觉得门槛高，仅仅是因为机场默认只发 Clash YAML 而 SFI 只认 sing-box JSON。用开源工具 **Sub-Store**（可部署在自己的轻量云、NAS 或免费 Serverless 环境中）搭起自动化流水线后，体验会彻底脱胎换骨：
1. **统一聚合源**：在 Sub-Store 里导入你的多家机场 Clash/Base64 订阅以及自建节点，利用正则过滤器自动剔除过期提示假节点与超高倍率节点；
2. **绑定 sing-box 现代骨架模板**：准备一份适配最新 sing-box 1.11+/1.12+ 语法的骨架 JSON（只保留你精简后的 `dns`、`tun`、国内与 AI 两个轻量 `.srs` 规则集以及 `selector`/`urltest` 策略组空壳），由 Sub-Store 动态把最新节点注入骨架并输出一条远程 HTTPS 配置链接；
3. **SFI 一键订阅与极低内存运行**：在 iPhone 的 `sing-box VT` 中新建 Remote Profile 填入这条链接并开启定时自动更新。因为只挂载了极简的按需 `.srs` 规则集，SFI 在 iPhone 上常驻内存通常只有 **18–25MB**，距离 iOS 的 50MB 内存墙留足了一倍以上的安全余量，整天挂后台几乎不会因为内存溢出掉线。如果你家里还有 Apple TV，直接用 SFI 的局域网同步或扫码功能把同一条远程链接推给 tvOS 版 sing-box，手机、平板、Mac 与客厅电视四端瞬间完成完全一致的免费全开源闭环。

### 4. 进阶稳定性调优：`urltest` 防抖、面板审计与日志关键词速判
把 sing-box 跑起来不难，但要让它在多设备、长连接办公与流媒体混合场景下“几个月不用管”，还有三项资深运维常做的微调：
- **收紧 `urltest` 抖动切换与连接中断策略**：在 `urltest` 策略组里，合理设置 `"tolerance": 50` 到 `80`（单位毫秒）以及 `"interval": "5m"` 或 `"10m"`，防止节点延迟仅仅波动了十来毫秒就频繁切线导致 SSH 断开或 AI 平台触发风控；对于日常稳定挂机场景，把 `"interrupt_exist_connections"` 保持为 `false`，确保策略组自动切去更低延迟节点时，你当前正在下载的大文件、视频会议或终端 SSH 长连接不会被强行掐断，只有新发起的连接才切换至新节点。
- **合理控制远程规则集更新频率与镜像冗余**：在 `rule_set` 中将 `update_interval` 设为 `"24h"` 或 `"7d"` 即可，不必每小时轮询 GitHub；对于家中的软路由，还可以把常用的 `.srs` 文件定期同步到局域网本地存储，彻底消除重启时对外部网络拉取的依赖。
- **一秒看懂 sing-box 终端报错关键词**：排障时把 `log.level` 临时改为 `info` 或 `debug`，重点抓取三类高频报错特征——看到 `context deadline exceeded` 或 `i/o timeout`，说明网络层根本没连通目标端口（排查入口 IP、防火墙或本地宽带阻断）；看到 `unexpected EOF` 或 `connection reset by peer`，通常意味着 TCP 握手通了但协议校验失败、UUID/密码错误、Reality PublicKey 不匹配或遭遇了中途重置；看到 `dns: exchange failed`，则优先检查 `dns.rules` 里的节点自举规则是否误把机场入口域名送进了需要代理的远端 DNS 形成死循环。

### 5. 多机场聚合分流架构与安全加固清单
当你不再满足于“国内直连、国外全走同一个节点”，而是想把多家商业机场的优质专线、自建 VPS 节点和按月租用的静态住宅 IP 融进同一套 sing-box 配置时，最稳健的 `outbounds` 分层设计是**按业务场景拆组、按地区隔离落地**：
- **日常高频组（`proxy`）**：作为 `route.final` 兜底出口，内部优先挂接香港、新加坡或台湾的低延迟 [IEPL](/routes/iepl/) / [IPLC](/routes/iplc/) 自动测速组，保证网页浏览、GitHub 拉取与日常即时通讯丝滑跟手；
- **AI 与严风控业务组（`ai-group`）**：在 `route.rules` 中靠前挂载 `geosite-openai`、`geosite-anthropic` 等轻量 `.srs` 规则集，强制指向美国或日本的原生/静态住宅落地节点（必要时通过 `detour` 经由香港专线中转），彻底避免因为 `urltest` 频繁切港台节点导致账号触发风控锁死；
- **流媒体解锁组（`media-group`）**：单独针对 Netflix、Disney+、YouTube 挂载 `.srs` 规则集并指向支持原生解锁的台湾/新加坡/美国节点，看 4K 高码率视频时不与办公开发流量互相抢占，也能灵活切区看限定片源；
- **大流量下载与局域网隔离**：把家用 NAS、公司内网网段以及本地 BT 客户端进程明确锁死在 `direct` 直连出口，既保护内网千兆传输速度，又杜绝误跑 BT 流量触碰机场版权投诉红线。

最后，在将 sing-box 部署到常年开机的软路由、家庭服务器或公司开发机之前，务必顺手完成三项基础安全加固：第一，如果启用了 `experimental.clash_api` 且为了方便局域网其他设备管理把 `external_controller` 监听在了 `0.0.0.0:9090`，**必须配置高强度的 `"secret"` 访问密钥**，否则同局域网内的任何一台机器都能直接接管你的面板、导出你的全部机场节点甚至篡改路由规则；第二，本地 `mixed` 代理入站非必要只监听 `127.0.0.1`，确需局域网共享时同步启用 `users` 认证并限制防火墙源 IP 段；第三，排查故障需要向社区贴出 `config.json` 或日志求助时，务必提前抹除其中的 `uuid`、`password`、`public_key`、`short_id` 以及机场订阅 URL，防止敏感凭据泄露导致套餐流量被盗刷。

---

## 八、围绕 sing-box 的全平台客户端生态全景

普通用户完全不需要面对黑乎乎的终端手写 JSON。围绕 sing-box 内核，目前已经形成了“官方原生阵营 + 第三方全能 GUI 阵营”双轮驱动的成熟生态：

| 客户端名称 | 覆盖平台 | 定位与工程亮点 | 订阅格式适配能力 |
| :--- | :--- | :--- | :--- |
| **sing-box 官方客户端（SFA / SFI / SFM）** | Android / iOS / tvOS / macOS | SagerNet 官方团队用原生系统语言（Kotlin / Swift）编写，**完全免费开源**，无广告无追踪，内存控制堪称行业标杆 | 仅认标准 sing-box JSON（需机场原生支持或配合 Sub-Store 转换） |
| **Hiddify** | Windows / macOS / Linux / Android / iOS | 基于 Flutter 的开源全平台客户端，一键连接、交互极简，对新手最友好 | **内置自动转换引擎**，可直接吃进 Clash YAML 与 Base64 通用订阅 |
| **v2rayN** | Windows / Linux / macOS | 老牌硬核多内核桌面调度中心，开启 TUN 或使用 Hysteria2 / AnyTLS 时无缝驱动 sing-box | 自动把内部节点与统一路由规则编译为 sing-box JSON |
| **Karing** | 全平台（含 iOS / Android / 桌面） | 轻量化全平台商业/免费客户端，主打多协议与简洁分流规则集 | 兼容 Clash YAML、Base64 与 sing-box 订阅 |
| **HomeProxy** | OpenWrt 软路由 | 专为现代 OpenWrt（firewall4 / nftables）打造的 sing-box 透明代理插件，配置清爽稳定 | 原生支持远程 sing-box 订阅、Clash 订阅转换与 SRS 规则集 |

> **iOS 免费党特别提示**：在苹果 App Store（非国区账号）里，官方的 **`sing-box VT`（即 SFI）** 是目前极少数**完全免费、无内购、原生支持 tvOS Apple TV、且完美原生支持 VLESS-Reality / Hysteria2 / AnyTLS 与极低内存 SRS 规则集**的顶级客户端。只要花十分钟配好 Sub-Store 自动转换或者选用原生提供 sing-box 订阅的机场，它在 iPhone 上的流畅度和省电表现完全不输几十元的付费商业 App。

---

## 九、大版本演进与 Migration 破坏性变更避坑指南

如果你问资深运维人员“sing-box 最大的槽点是什么”，十个人里九个都会提到同一件事：**大版本迭代太激进，动不动就废弃旧字段**。

与尽量保持多年向后兼容的 Mihomo 不同，sing-box 开发团队坚持“架构洁癖”，宁可在大版本更新中痛快砍掉历史设计缺陷，也不愿背着几十万行兼容代码负重前行。这让内核保持了极高的纯净度，但也意味着——**从两年前的博客里随便复制一份旧 `config.json` 丢进新版 sing-box，大概率直接报 `FATAL` 无法启动**。

在从 `1.10` 跨越到 `1.11` 与 `1.12+` 的过程中，务必逐条核对以下四大核心变更（Migration 清单）：

1. **彻底移除旧版内置 `geoip` / `geosite` 字段**：
   - 旧写法：在 `route.rules` 或 `dns.rules` 中直接写 `"geosite": ["cn"]`、`"geoip": ["cn"]` 并依赖庞大的 `.db` 文件。
   - 新写法：全部迁移为 `route.rule_set` 引用独立的 `.srs` 二进制规则集，在规则中使用 `"rule_set": ["geosite-cn", "geoip-cn"]`。
2. **彻底移除 `inbounds` 内部的 `sniff` 与 `sniff_override_destination` 开关**：
   - 旧写法：在 `tun` 或 `mixed` 入站里配置 `"sniff": true`。
   - 新写法：删掉入站里的 sniff 字段，改为在 `route.rules` 最顶部显式插入一条路由动作 `{ "action": "sniff" }`。这样做的好处是你可以按入站端口或条件精细决定哪些流量需要嗅探、哪些直接放行。
3. **彻底移除特殊出站类型 `type: "dns"` 与 `type: "block"`**：
   - 旧写法：必须在 `outbounds` 里专门定义两个空壳出站 `{"type": "dns", "tag": "dns-out"}` 和 `{"type": "block", "tag": "block"}`，再到路由里把流量指过去。
   - 新写法：直接在 `route.rules` 中使用声明式路由动作——DNS 劫持写 `{ "protocol": "dns", "action": "hijack-dns" }`，拦截广告或 QUIC 写 `{ "rule_set": "ads", "action": "reject" }`。配置更短、意图更清晰。
4. **DNS 服务器新式类型化语法演进（1.12+ 重点关注）**：
   - 早期 sing-box 把所有 DNS 服务器都塞在统一的 `"address": "https://..."` 字符串里解析；到了 1.12+ 版本，官方开始推进按 `"type": "https"` / `"type": "local"` / `"type": "fakeip"` 明确拆分结构化字段，并逐步标记旧版 `address` 字符串与旧 `outbound: any` 为 `DEPRECATED`（废弃警告）。

**生产环境铁律**：在服务器、OpenWrt 软路由或桌面端升级 sing-box 二进制文件前，**绝对不要直接覆盖并重启服务**。先用新版本二进制执行一次静态校验：
```bash
sing-box check -c config.json
```
仔细看控制台有没有吐出 `FATAL` 错误或黄色的 `DEPRECATED` 废弃提示。如果有废弃警告，趁着当前版本还没彻底移除它，顺手对照官方文档的 Migration 页面改完并用 `sing-box format -w -c config.json` 格式化一次，就能避免下次升级时半夜断网抓瞎。

---

## 十、深度选型对比：sing-box vs Mihomo（Clash.Meta）vs Xray-core

站在 2026 年的开源代理内核格局下，**sing-box**、**Mihomo（原 Clash.Meta）** 和 **Xray-core** 构成了三足鼎立的底层基石。下面从真实落地成本与工程特性出发，帮你判断自己该把主力生态押在哪一套上：

| 对比维度 | sing-box | Mihomo（原 Clash.Meta） | Xray-core |
| :--- | :--- | :--- | :--- |
| **配置文件格式** | 严格 JSON（程序化生成友好、校验严谨） | YAML（支持注释、人工手写与覆写最舒服） | JSON（极其灵活，但手写多节点策略组繁琐） |
| **规则集与内存效率** | **行业标杆**（SRS 二进制按需加载，极低内存） | 优秀（现代 MRS 二进制规则集已大幅追近，兼顾传统文本） | 中等（仍广泛依赖传统 `geosite.dat` / `geoip.dat`） |
| **中文商业机场开箱率** | 稳步上升中（主流头部机场逐步支持，中小机场仍需转换） | **绝对统治级**（几乎 100% 商业机场默认第一顺位提供） | 极高（通过 Base64 通用订阅被 v2rayN/v2rayNG 广泛消费） |
| **官方图形客户端** | **全套官方免费原生 App**（SFA / SFI / SFM） | 无官方 GUI，但拥有最繁荣的第三方 GUI（Clash Verge Rev / FlClash / Stash） | 无官方 GUI，由 2dust 系（v2rayN / v2rayNG）强势生态支撑 |
| **版本向后兼容性** | 激进清理旧字段（升级大版本需看 Migration 文档） | 较注重向后兼容旧版 Clash YAML 语法 | 极其稳健，旧版 JSON 配置往往能跨多年稳定运行 |
| **协议覆盖与创新** | 全协议大一统（含 Hy2 / TUIC / AnyTLS / WireGuard） | 全协议大一统（含 Hy2 / TUIC / AnyTLS / WireGuard） | 协议标准策源地（VLESS / XTLS-Vision / Reality 首发） |

**冷静的选型结论**：
- **如果你是常规商业机场用户**：追求拿到订阅链接贴进去立刻用上地区分组和流媒体分流、平时不想研究 Sub-Store 也不想管大版本语法迁移，继续坚守 **Mihomo 生态**（桌面 Clash Verge Rev + Android FlClash/CMFA + iOS Stash）依然是心智负担最低的方案。
- **如果你是极客玩家、自建节点用户、低配软路由玩家或 iOS 免费党**：看重极低内存占用、希望用一套开源免费体系贯通 Linux/OpenWrt/macOS/iOS/Android、且愿意花一点时间通过 Sub-Store 或脚本维护标准 JSON 模板，**sing-box 是架构最现代、长期演进上限最高的内核选择**。

---

## 十一、高频故障排查与命令行诊断手册

排查 sing-box 故障最大的优势在于它的错误提示非常直白，并且自带完整的校验工具链。遇到启动失败、断流或分流异常时，按以下清单逐项排查：

| 故障现象 | 高频根因分析 | 排查与修复步骤 |
| :--- | :--- | :--- |
| **升级 sing-box 内核后直接报错退回，服务无法启动** | 触发大版本破坏性变更（例如保留了被移除的 `inbound.sniff`、`geoip/geosite` 或旧版 `dns` 出站） | 在终端运行 `sing-box check -c config.json`，工具会精确打印报错字段路径；对照第八节的 Migration 清单替换为 `action: "sniff"`、`action: "hijack-dns"` 与 `rule_set`。 |
| **首次冷启动长时间卡住，日志提示下载 `.srs` 规则集超时** | GitHub Raw 域名在国内宽带直连不稳定，`download_detour` 配置不当导致冷启动拉取失败 | 确认 `rule_set` 的 `download_detour` 指向可用代理（并确保该代理自身不依赖尚未下载完的规则集），或改用可直连的 `.srs` 镜像地址；同时务必启用 `experimental.cache_file` 实现本地持久化。 |
| **开启 TUN 模式后国内网站变慢，甚至查询归属地显示海外 IP** | `dns.rules` 未把 `geosite-cn` 正确指给国内 DNS，或 `route.rules` 漏掉了 `{ "protocol": "dns", "action": "hijack-dns" }` | 检查 `route.rules` 顶部前两条是否依次为 `sniff` 与 `hijack-dns`；核对 `dns.rules` 中 `geosite-cn` 是否排在 `dns_fakeip` 规则之前，确保国内域名拿到的是真实国内 CDN IP。 |
| **重启内核后浏览器已打开的网页报连接重置或转圈几分钟** | 未开启 FakeIP 持久化，重启导致内存里的 `198.18.x.x` 映射表清零 | 在 `experimental.cache_file` 中设置 `"enabled": true` 与 `"store_fakeip": true`，确保内核对 `cache.db` 所在目录具备写入权限。 |
| **配置了 `detour` 链式代理后提示回环错误或连接超时** | 前段中转出站与落地出站之间形成循环引用，或前段节点未开启 UDP 转发却套了基于 UDP 的 WireGuard 落地 | 检查 `detour` 指向链是否为严格单向（落地 -> 机场节点/策略组）；若落地节点使用 WireGuard/Hysteria2，务必确认前段机场节点完整支持 UDP 转发。 |
| **局域网其他设备无法连上本机 sing-box 的 `mixed` 代理端口** | `inbounds` 中的 `mixed` 监听地址写的是 `127.0.0.1`（仅允许本机回环访问），或宿主机防火墙拦截了对应端口 | 将 `listen` 改为 `0.0.0.0`（或 `::`），并在 Windows/Linux 防火墙中放行 `7890` 端口；若在公共 Wi-Fi 下开启，务必配置 `users` 账号密码鉴权以防被蹭网。 |
| **iOS 官方客户端 SFI 后台频繁断开或提示内存超限** | 同时挂载了过多大型第三方广告规则集或开启了高并发多路复用，触碰苹果 50MB 内存硬上限 | 精简 `rule_set` 列表，仅保留 `geosite-cn`、`geoip-cn` 与核心业务规则集；关闭不必要的 `debug` 日志，并确保开启 `cache_file` 避免每次唤醒重复全量解析。 |
| **开启 TUN 后部分国内金融 App、网游或内网 VPN 客户端无法登录** | 虚拟网卡接管了特殊私有协议包或触发了金融软件的虚拟路由检测，或 `strict_route` 阻断了局域网回包 | 将目标内网网段或特定域名显式加入 `route.rules` 顶部的 `direct` 规则；在桌面或安卓端通过 `process_name` / `package_name` 将敏感金融与游戏进程彻底排除出代理规则。 |

> **命令行排障利器**：除了 `sing-box check -c config.json` 静态语法检查外，进阶用户在 Linux、macOS 或软路由终端还可以善用官方内置的工具命令——例如用 `sing-box format -w -c config.json` 自动统一缩进并规范字段顺序，用 `sing-box rule-set match <rule-set.srs> <domain-or-ip>` 直接离线测试某个域名或 IP 到底有没有命中指定的二进制 `.srs` 规则集，无需反复重启线上服务盲猜规则是否生效。

---

## 十二、延伸阅读与相关条目

- 对比另一大主流开源核心内核：请阅读 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 了解围绕 sing-box 与多内核生态的桌面与移动端客户端：请阅读 [v2rayN 完整指南](/clients/v2rayn/)、[Android 机场客户端完整指南](/clients/android/)、[iPhone / iOS 机场客户端完整指南](/clients/ios/) 与 [Linux 机场客户端指南](/clients/linux/)。
- 深入探究各代理协议与订阅格式在多客户端间的兼容细节：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/) 与 [VLESS 与 Reality 协议解析](/protocols/vless/)。
- 查看全平台客户端索引与兼容总表：请查阅 [全平台客户端索引与兼容矩阵](/clients/)。
- 更多断流、DNS 污染与网络异常排查：请查阅 [机场故障排查完整指南](/troubleshooting/)。
