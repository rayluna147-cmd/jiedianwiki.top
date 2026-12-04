---
title: "iPhone / iOS 机场客户端完整指南：Shadowrocket、Quantumult X 与 Stash 选型"
shortTitle: "iOS / iPhone 客户端指南"
description: "全面解析 iPhone / iPad 平台主流代理客户端（Shadowrocket 小火箭、Quantumult X、Stash、Loon、Surge 与免费 sing-box / Karing），覆盖外区 Apple ID 合规获取、iOS 50MB 内存墙原理、协议兼容性与场景选型。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-05"
primaryKeyword: "iPhone机场客户端"
secondaryKeywords:
  - "iOS代理客户端推荐"
  - "Shadowrocket和Quantumult X区别"
  - "Stash小火箭对比"
  - "iOS外区Apple ID下载"
  - "iOS Network Extension内存限制"
answerFirst: "iPhone / iPad 平台由于 App Store 区域政策与 iOS Network Extension 沙箱限制，主力客户端几乎全部为美区等外区商店上架的付费闭源商业 App。绝大多数普通用户首选 Shadowrocket（小火箭，约 $2.99，协议支持最全、门槛最低）；如果电脑端重度使用 Clash / Mihomo 订阅并希望直接复用 YAML 与覆写，首选 Stash；如果你热衷脚本重写（Rewrite）、MITM 抓包与深度去广告，可选 Quantumult X 或 Loon；若仅需免费开源方案且具备一定折腾能力，可关注基于 sing-box 内核的 sing-box (SFI) 或 Karing。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "App Store 价格与协议支持随版本更新变化，Quantumult X 对部分极新协议（如 Hysteria2 / AnyTLS）的原生支持状态请以 App Store 最新版本更新日志为准。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Shadowrocket — App Store 官方页面"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    type: "official"
    note: "Shadowrocket 官方商店页、版本更新记录与定价参考。"
  - title: "Quantumult X — App Store 官方页面"
    url: "https://apps.apple.com/us/app/quantumult-x/id1443988620"
    type: "official"
    note: "Quantumult X 官方商店页与功能说明。"
  - title: "Stash — Rule Based Proxy 官方文档与商店页"
    url: "https://stash.wiki/"
    type: "official"
    note: "Stash 官方文档，涵盖 Clash 兼容规范、Override 覆写与 iOS/macOS 特性。"
  - title: "Apple Developer: NEPacketTunnelProvider 文档"
    url: "https://developer.apple.com/documentation/networkextension/nepackettunnelprovider"
    type: "official"
    note: "iOS 网络扩展沙箱与虚拟网卡进程生命周期说明。"
  - title: "sing-box for Apple platforms 官方文档"
    url: "https://sing-box.sagernet.org/clients/apple/"
    type: "official"
    note: "sing-box 官方 iOS / tvOS / macOS 客户端说明。"
faqs:
  - question: "为什么中国大陆区 App Store 搜不到 Shadowrocket、Quantumult X 或 Stash？"
    answer: "根据中国大陆地区 App Store 的合规与审核政策，所有代理与 VPN 工具类应用均已从国区下架。下载这些客户端必须使用非中国大陆地区（通常推荐美区或港区）的 Apple ID 登录 App Store。注意：切勿在系统“设置 -> iCloud”中登录来源不明的共享账号，仅应在 App Store 商店内切换登录，且强烈建议自行注册独享外区账号。"
  - question: "Shadowrocket（小火箭）、Quantumult X 和 Stash 买哪一个最划算？"
    answer: "90% 的日常用户直接买 Shadowrocket（小火箭，约 $2.99）即可，它一次性买断、支持协议最全（包括 VLESS-Reality、Hysteria2、AnyTLS），且几乎所有机场都提供小火箭一键导入或通用订阅。如果你已在桌面端深度依赖 Clash YAML 订阅与规则集，Stash 的体验最顺滑；只有明确需要 JS 重写、MITM 抓包去广告的进阶玩家，才需要额外购买 Quantumult X。"
  - question: "iOS 端为什么不能像 Android 一样按 App 设置“分应用代理”？"
    answer: "iOS 的系统沙箱与公开 Network Extension（NEPacketTunnelProvider）API 并未向第三方代理 App 开放“基于应用 Bundle ID 决定是否进入虚拟网卡”的细粒度权限（该能力仅限企业级 MDM 管理的 Per-App VPN）。因此，iOS 客户端全部依赖域名规则（DOMAIN / DOMAIN-SUFFIX）、IP-CIDR 与 GEOIP 数据库来实现精细分流。"
  - question: "为什么在 iPhone 上导入超大规则集时代理会突然闪退断开？"
    answer: "这触发了著名的 iOS Network Extension 内存墙（通常限制在 50MB 左右）。后台运行代理核心的 Packet Tunnel 进程一旦内存超出系统阈值，就会被 iOS 系统直接强杀（OOM）。解决办法是精简冗余的规则集、避免一次性加载数十万条纯文本域名规则，或选用支持二进制规则集（如 sing-box 的 SRS / Mihomo 的 MRS）与高效内存管理的客户端。"
  - question: "iPhone 上有完全免费的开源机场客户端吗？"
    answer: "有的。外区 App Store 上架了由 sing-box 官方维护的免费开源客户端 sing-box（SFI），以及支持多订阅格式转换的免费客户端（如 Karing）。但免费开源客户端在协议易用性、机场一键导入适配度与交互细节上通常不如 Shadowrocket 省心，更适合有一定配置基础或自建节点的用户。"
relatedPaths:
  - "/clients/"
  - "/clients/shadowrocket/"
  - "/clients/quantumult-x/"
  - "/clients/stash/"
  - "/clients/sing-box/"
  - "/clients/android/"
  - "/troubleshooting/"
---

## 一、iOS 代理生态的底层特征：为什么与 Android 截然不同

在挑选 iPhone / iPad 机场客户端之前，理解 iOS 操作系统的三项底层机制，能帮你避开绝大多数使用误区：

1. **付费闭源商业 App 占主导**：与 Android 端以免费开源软件为主不同，iOS 的开发者年费、严格审核以及针对 iOS 内存模型的高难度底层优化，催生了以 `Shadowrocket`、`Quantumult X`、`Stash`、`Loon`、`Surge` 为代表的成熟付费商业软件生态。它们大多采用**自研闭源核心**（而非简单套壳 Go 语言内核），以压榨极致的内存与功耗控制。
2. **NEPacketTunnelProvider 与 50MB 内存墙**：iOS 上所有代理软件都必须通过苹果的 `Network Extension` 框架创建一个独立的后台进程来接管流量。苹果对该扩展进程施加了极严苛的内存上限（现代 iOS 通常约为 **50MB**）。一旦规则集过于庞大、日志缓存失控或并发连接数暴涨导致内存越界，iOS 会毫不留情地终止该进程，表现为状态栏“VPN”图标突然消失。
3. **无公开的“分应用代理”接口**：普通消费级 iOS 代理 App 无法像 Android 那样勾选“微信走直连、YouTube 走代理”。因此，iOS 端对**规则引擎（Rule Engine）**的依赖度远高于 Android——能否精准分流、是否支持自动更新远程规则集、是否具备可靠的 DNS 映射机制，直接决定了日常使用体验。

---

## 二、iOS 主流机场客户端全景深度对比

下表汇总了 2026 年 iPhone / iPad 平台最具代表性的六款客户端，严格区分其**实体类型、核心架构、原生配置格式与协议支持边界**：

| 对比维度 | Shadowrocket (小火箭) | Quantumult X (圈 X) | Stash | Loon | Surge iOS | sing-box (SFI) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **定位与定价** | 闭源商业 App（约 \$2.99 买断） | 闭源商业 App（约 \$7.99 买断） | 闭源商业 App（约 \$3.99 买断） | 闭源商业 App（约 \$5.99 买断） | 闭源商业旗舰（约 \$49.99 起） | 官方免费开源 App |
| **底层内核** | 自研闭源核心 | 自研闭源核心 | 自研 Clash 兼容核心 | 自研闭源核心 | 自研闭源旗舰核心 | sing-box (Go) |
| **配置格式** | Base64 / Conf / 兼容 Clash YAML | Quantumult X Conf（需解析器转订阅） | 原生 Clash YAML + Override 覆写 | Loon Conf + 插件体系 | Surge Conf + 模块体系 | sing-box JSON + SRS |
| **VLESS-Reality** | 原生支持 | 部分/随版本演进（需核对日志） | 原生支持 | 原生支持 | 部分/特定协议策略不同 | 原生支持 |
| **Hysteria2** | 原生支持 | 支持状态不明/演进中（以日志为准） | 原生支持 | 原生支持 | 原生支持（新版） | 原生支持 |
| **AnyTLS** | 原生支持 | 支持状态不明/演进中（以日志为准） | 支持状态不明/演进中（以日志为准） | 随版本更新演进 | 随版本更新演进 | 原生支持（1.12+） |
| **Rewrite / MITM** | 基础支持（模块/重写） | 极强（生态最丰富的脚本与重写） | 良好（支持覆写与基础脚本） | 极强（可视化插件生态完善） | 极强（行业标杆级网络调试工具） | 不主打 MITM 重写 |
| **新手上手难度** | 极低（开箱即用） | 较高（需理解分流与资源解析器） | 低（直接导入机场 Clash 订阅） | 中等（依赖社区插件） | 较高（面向专业网络调试者） | 较高（需 sing-box 订阅） |
| **推荐人群** | 绝大多数普通用户、全协议刚需 | 去广告、脚本增强、MITM 进阶玩家 | 桌面用 Clash/Mihomo、追求多端一致 | 重度插件玩家、流媒体解锁爱好者 | 网络工程师、Apple 全家桶重度用户 | 自建节点、预算为零的开源玩家 |

> **诚实标注原则**：iOS 闭源客户端对新兴协议（尤其是 `AnyTLS`、`Hysteria2` 及 `VLESS-Reality` 的细分参数）的支持进度完全取决于开发者发版节奏。**节点志 (NODE CODEX)** 提醒你在购买前，务必在 App Store 对应应用页面的“版本历史记录”中确认你所使用机场的协议已被明确列入支持列表。

---

## 三、三大核心主力客户端选型深析

### 1. Shadowrocket（小火箭）：无可争议的入门与全协议首选

如果只打算在 iPhone 上买一款代理软件，`Shadowrocket` 依然是综合性价比最高、容错率最高的选择。

- **为什么选它**：几乎所有中文机场的后台面板都提供“一键导入 Shadowrocket”按钮；它不仅原生解析通用 Base64 订阅，也能直接兼容导入部分 Clash YAML 订阅，且在协议跟进速度上长期领跑 iOS 生态，从早年的 SS/SSR/VMess/Trojan 到现代的 [VLESS-Reality、Hysteria2 与 AnyTLS](/protocols/vless/) 均已覆盖。
- **短板在哪里**：内置默认规则相对简陋，若不替换为社区维护的分流配置（如黑名单/白名单 `.conf`），容易出现部分海外小众站点走直连或国内 CDN 误走代理的问题；此外，其界面较为传统朴素。
- **深入实操**：关于订阅导入、场景分流配置、链式代理与排障细节，请参阅独立专题 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。

### 2. Stash：Clash / Mihomo 用户的苹果生态自然延伸

如果你在 Windows 上用 `Clash Verge Rev`、在 Android 上用 `CMFA` 或 `FlClash`，并且已经习惯了机场下发的 Clash YAML 策略组（如自动测速、地区分组、AI 专用组），那么 `Stash` 是最不需要重新学习语法的 iOS 客户端。

- **为什么选它**：Stash 专为兼容 Clash 生态而生，能够原汁原味地保留机场 YAML 中的 `proxy-groups`、`rules` 和 `rule-providers`，并提供优雅的 **Override（覆写）** 机制——你可以在不修改机场原始订阅的前提下，额外叠加自定义分流规则或 DNS 策略。同时它提供 iOS 与 macOS 版本（注意两者在 App Store 通常分开计费或按套装售卖）。
- **短板在哪里**：对部分极新协议（如 AnyTLS）的跟进速度有时慢于上游开源的 Mihomo 内核；对习惯了纯 Base64 节点列表、没有 Clash 订阅的老旧自建节点来说，需要借助订阅转换。
- **深入实操**：详见 [Stash 完整指南](/clients/stash/)。

### 3. Quantumult X（圈 X）：脚本重写与网络定制的“瑞士军刀”

`Quantumult X` 的核心竞争力从来不只是“代理连通”，而是其围绕 HTTP/HTTPS 流量构建的 **Rewrite（重写）**、**MITM（中间人解密）**、**Task（定时脚本）** 与高度可定制的策略分流界面。

- **为什么选它**：它拥有庞大的中文社区规则与脚本生态，能够配合重写规则实现去广告、页面净化、重定向与接口调试；节点测速可视化（图标与延迟配色）极受极客喜爱。
- **短板在哪里**：**不原生支持机场 Clash YAML 订阅**，导入通用订阅时通常需要挂载第三方“资源解析器（Resource Parser）”；同时，其作者对部分新一代代理协议（如 Hysteria2、AnyTLS、部分 VLESS 扩展）的跟进节奏相对保守。如果你的机场主力节点已经全面转向 Hysteria2 或 AnyTLS，购买前务必先核实协议兼容边界。
- **深入实操**：详见 [Quantumult X 完整指南](/clients/quantumult-x/)。

---

## 四、获取 iOS 客户端的安全规范与避坑指南

由于中国大陆区 App Store 无法搜索到上述软件，获取外区 Apple ID 是第一步，也是**安全风险最高**的一步。请严格遵循以下安全底线：

1. **绝不在系统“设置”中登录陌生共享账号**：他人分享的公共 Apple ID 一旦开启“查找我的 iPhone（Find My）”，账号持有者可以远程锁定你的整台设备并勒索解锁。切换外区下载软件时，**只允许在 App Store 应用右上角头像处退出并登录**，绝对不要动系统顶部的 iCloud 账户。
2. **强烈建议自行注册独享美区 Apple ID**：使用未注册过 Apple ID 的常规邮箱与国内手机号即可合规注册美区账号（付款方式选“无”），后续通过苹果官网或正规渠道购买美区 App Store 礼品卡（Gift Card）充值余额购买正版软件。这样软件永久绑定在你自己的账号下，后续更新版本无需再四处寻找共享密码。
3. **警惕高仿山寨 App**：在 App Store 搜索 `Shadowrocket` 时，往往会出现大量名称相似、图标雷同（如“小火箭加速器”“Shadowrocket VPN”）的收费订阅制山寨软件。务必核对开发者名称（Shadowrocket 开发者为 `Shadow Launch Technology Limited`，定价一次性买断约 \$2.99，而非按周/按月扣费的订阅制）。

---

## 五、iOS 代理客户端日常配置黄金法则

无论你最终选择了 Shadowrocket、Stash 还是 Quantumult X，以下四项配置原则在 iOS 平台上通用：

### 1. 善用“按需连接（On-Demand）”实现无感守护
在客户端设置中开启“按需连接”，可以配置在蜂窝数据或非信任 Wi-Fi 环境下自动拉起代理，或在连接公司内网特定 Wi-Fi（指定 SSID）时自动断开代理，避免忘记开关导致断网或误连公司内网失败。

### 2. 严控规则条数，避开 50MB 内存墙
不要盲目叠加多个重复的去广告规则集（例如同时启用包含 10 万条域名的 hosts 拦截列表与多个大型分流集）。在 iPhone 上，规则越精简、优先使用 `DOMAIN-SUFFIX` 替代零散的 `DOMAIN` 规则，Packet Tunnel 后台进程就越稳定、越省电。

### 3. 开启“回退 / 兼容模式”处理 IPv6 与本地 DNS
国内三大运营商的 5G 网络已全面普及 IPv6，但不少机场的落地节点仍仅支持 IPv4。如果在蜂窝数据下出现某些网页加载极慢（持续转圈 10 秒后才突然打开），通常是因为客户端尝试通过 IPv6 握手失败后才回退到 IPv4。在客户端设置中合理关闭不必要的 IPv6 代理转发，往往能立竿见影地改善响应速度。

### 4. 开启“允许局域网共享（HTTP/SOCKS5）”为其他设备赋能
当你的主机（如 Switch、PS5 或未安装客户端的电视）需要临时走代理时，可以在 Shadowrocket 或 Stash 中开启“代理共享”，将同一 Wi-Fi 下的其他设备手动配置代理指向 iPhone 的局域网 IP 与端口。

---

## 六、iOS 端常见故障排查速查表

| 故障现象 | 核心排查方向 | 处理建议 |
| :--- | :--- | :--- |
| **点击连接后 VPN 图标闪一下就消失** | 触发 50MB 内存墙（规则过大）、配置文件语法错误或系统 VPN 描述文件损坏 | 切换回最小化默认配置测试；删除系统 `设置 -> 通用 -> VPN 与设备管理` 中的旧配置后重新授权；关闭多余的超大广告拦截列表。 |
| **仅在 5G 下无法上网，Wi-Fi 正常** | 运营商 IPv6 优先解析冲突或 UDP QoS 限速 | 关闭客户端 IPv6 开关；若使用 Hysteria2（基于 UDP），尝试切换至 TCP 承载的 Trojan / VLESS-Reality 节点测试。 |
| **导入订阅提示“无有效节点”** | 订阅格式与客户端不匹配，或机场使用了该客户端不支持的新协议 | 确认是否把 Clash YAML 链接误粘贴到了不支持的客户端；检查节点是否均为当前客户端版本尚未支持的协议（如旧版软件遇到 AnyTLS）。 |
| **Apple 服务（iCloud、App Store、推送）变慢** | 规则配置误将苹果国内 CDN 域名送入代理 | 确保分流规则中包含苹果直连规则（如 `DOMAIN-SUFFIX,icloud.com,DIRECT` 或 `geosite:apple-cn`），将 Apple 常规下载与推送保留直连。 |

---

## 七、延伸阅读与相关条目

- 准备入手或正在配置小火箭？请直达 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
- 想深入了解重写、MITM 与资源解析器？请阅读 [Quantumult X 完整指南](/clients/quantumult-x/)。
- 桌面端是 Clash 用户？请阅读 [Stash 完整指南](/clients/stash/)。
- 想了解跨平台免费开源新方案？请阅读 [sing-box 完整指南](/clients/sing-box/) 与 [全平台客户端索引与兼容矩阵](/clients/)。
