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

## 一、iOS 代理生态的底层现实：为什么和 Android 完全是两个世界

很多从安卓换到 iPhone 的用户，打开 App Store 第一反应就是愣住：在安卓上免费开源、遍地都是的 `v2rayNG`、`CMFA`、`FlClash`，到了苹果这边怎么全变了样？不仅中国大陆区一个都搜不到，切到美区以后，排在前面的 `Shadowrocket`、`Stash`、`Quantumult X`、`Loon`、`Surge` 还清一色是收费闭源软件。

这并不是苹果开发者更爱收钱，而是由 iOS 操作系统的三项硬性底层机制决定的。搞懂这三点，你在 iPhone 上买软件和排障能少走 80% 的弯路：

### 1. `NEPacketTunnelProvider` 与臭名昭著的“50MB 内存墙”

在 iOS 上，任何代理软件都不能像桌面端那样随便改系统路由表，它们必须把真正的代理内核塞进一个叫做 **Network Extension（`NEPacketTunnelProvider`）** 的独立后台扩展进程里。平时你在手机屏幕上看到的 App 界面只是个“遥控器”，真正 24 小时接管流量的，是这个藏在后台的独立扩展进程。

麻烦在于，苹果对这个后台扩展进程设了一道极其死板的内存上限——早期 iOS 甚至只有 15MB，现代 iOS 放宽到了大约 **50MB**。一旦这个进程的内存占用超过阈值，iOS 的系统内存管家（Jetsam）连个招呼都不会打，直接把它强杀（OOM），你在手机上看到的现象就是：右上角状态栏的“VPN”图标突然没了，正在刷的网页瞬间断网。

Go 语言编写的开源内核（比如桌面端常用的 Mihomo 或 Xray-core）在电脑上跑起来动辄吃掉 60–150MB 内存，直接硬塞进 iOS 的 50MB 沙箱里非常容易因为 GC（垃圾回收）峰值撞墙崩溃。正因为如此，iOS 头部付费客户端几乎全部采用 **C/C++/Objective-C/Swift 或 Rust 自研闭源核心**，把内存死死压在 15–30MB 之间。这也是付费商业软件在 iOS 长期占据统治地位的技术根源。

### 2. 没有公开的“分应用代理”接口

用过 [Android 代理客户端](/clients/android/) 的人都知道，安卓上可以把微信、支付宝、B 站直接勾选排除出 VPN，完全不经过代理内核。但 iOS 面向消费级开发者的公开 API **根本不提供按 App 排除流量的能力**（Per-App VPN 只开放给企业级 MDM 受管设备）。

这意味着在 iPhone 上，不管是微信、银行 App 还是 YouTube，只要开了代理，所有网络请求都会一视同仁地冲进虚拟网卡。能不能让国内 App 丝滑直连、银行不报风控、海外网站秒开，**100% 取决于客户端的域名/IP 规则引擎与 DNS 分流写得好不好**。这也是为什么 iOS 社区对分流配置、远程规则集和覆写模块如此痴迷。

### 3. 苹果生态后台保活反倒比国产安卓省心

聊完限制，也得说句公道话：iOS 代理客户端只要不触发 50MB 内存墙，后台存活率其实远远好于国内深度定制的安卓 ROM。苹果原生的 Network Extension 生命周期和系统级 **按需连接（On-Demand）** 机制非常规范，不存在像国产安卓那样“锁屏十分钟就把你 VPN 进程冻死”的糟心事。很多 iPhone 用户配好按需连接之后，一整年甚至都不用手动点开一次代理 App。

---

## 二、iOS 主流机场客户端全景深度对比

下表汇总了 2026 年 iPhone / iPad 平台最具代表性的六款主力客户端，按**定位定价、核心架构、原生配置格式与新协议支持边界**横向拆解：

| 对比维度 | Shadowrocket (小火箭) | Stash | Quantumult X (圈 X) | Loon | Surge iOS | sing-box (SFI) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **定位与定价** | 闭源商业（约 \$2.99 买断） | 闭源商业（约 \$3.99 买断） | 闭源商业（约 \$7.99 买断） | 闭源商业（约 \$5.99 买断） | 闭源旗舰（约 \$49.99 起） | 官方免费开源 App |
| **底层内核** | 自研闭源核心 | 自研 Clash 兼容核心 | 自研闭源核心 | 自研闭源核心 | 自研闭源旗舰核心 | sing-box (Go 深度裁剪) |
| **配置格式** | Base64 / Conf / 兼容 Clash YAML | 原生 Clash YAML + Override | QX Conf（需资源解析器转订阅） | Loon Conf + 插件体系 | Surge Conf + 模块体系 | sing-box JSON + SRS |
| **VLESS-Reality** | 原生支持 | 原生支持 | 部分/随版本演进（需核对日志） | 原生支持 | 部分/协议策略独立 | 原生支持 |
| **Hysteria2** | 原生支持 | 原生支持 | 支持状态保守（以商店日志为准） | 原生支持 | 原生支持（新版） | 原生支持 |
| **AnyTLS** | 原生支持 | 随版本更新演进 | 支持状态保守（以商店日志为准） | 随版本更新演进 | 随版本更新演进 | 原生支持（1.12+） |
| **Rewrite / MITM** | 基础支持（模块/重写） | 良好（覆写与基础脚本） | 极强（中文社区脚本最丰富） | 极强（可视化插件生态完善） | 极强（行业标杆级调试工具） | 不主打 MITM 重写 |
| **Apple TV 支持** | 支持 tvOS | 支持 tvOS | 暂无原生 tvOS 主力版 | 随生态演进 | 支持 tvOS（需对应授权） | 支持 tvOS (SFT) |
| **上手门槛** | 极低（开箱即用） | 低（直接吃机场 Clash 订阅） | 较高（需懂分流与解析器） | 中等（依赖社区插件） | 较高（面向网络调试工程师） | 较高（需 sing-box 订阅） |
| **最适合人群** | 90% 普通用户、全协议刚需 | 电脑用 Clash/Mihomo 的多端党 | 去广告、脚本增强、MITM 玩家 | 插件玩家、流媒体解锁爱好者 | 专业网络工程师、预算充足用户 | 零预算、自建节点、开源极客 |

> **诚实标注原则**：iOS 闭源商业软件对新兴协议（尤其是 `AnyTLS`、`Hysteria2` 及 `VLESS-Reality` 的最新传输参数）的支持完全取决于开发者的发版节奏。**节点志 (NODE CODEX)** 提醒你在花钱购买前，务必滑到 App Store 对应应用页面的“版本历史记录”，确认你所使用机场的主力协议已经被写进更新日志里。

---

## 三、主流客户端深度拆解与真实选型建议

如果你不想把这几款软件全买一遍交学费，下面结合日常真机体验，把每一款该买还是不该买说透。

### 1. Shadowrocket（小火箭，约 \$2.99）：无可争议的全能入门首选

如果你只打算在 iPhone 上花二十来块钱买一款代理软件，直接买 `Shadowrocket` 几乎不会错。它是苹果生态里装机量最大、机场兼容度最高、协议跟进最积极的客户端。

- **核心优点**：
  - **协议覆盖最全、更新最勤快**：从古老的 SS/SSR/VMess/Trojan，到如今机场主力部署的 [VLESS-Reality、Hysteria2 与 AnyTLS](/protocols/vless/)，小火箭几乎每次都是 iOS 闭源阵营里最快落地支持的。
  - **导入几乎零门槛**：国内 99% 的机场后台都有专门的“一键导入 Shadowrocket”按钮；不管是 Base64 节点列表、单条节点二维码，还是直接粘贴机场的 Clash YAML 链接，它基本都能认出来。
  - **性价比极高**：约 \$2.99 一次性买断，没有订阅年费，同时支持 iPhone、iPad、Apple Silicon Mac 和 Apple TV。
- **真实短板与初始化必做三件事**：小火箭自带的默认分流规则比较简陋，且界面风格多年如一日地朴素（偏工具风）。刚买完打开别直接用默认全局，顺手做三步体验立马质变：
  1. 在底部“配置”页，导入一份社区长期维护的精简黑名单或白名单分流 `.conf`（别选动辄十万行的巨型去广告全量配置，防止撞内存墙）；
  2. 在“首页 -> 全局路由”里务必选择 **配置（Config）**，不要长期挂在“代理（Proxy）”全局模式白白烧机场流量；
  3. 在“设置 -> 延迟测试方法”里把默认的 TCP 改成 **CONNECT（URL 连通性测试）**，这样测出来的延迟才真实反映节点能不能出网。
- 详细配置与链式代理玩法可继续查阅专题：[Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。

### 2. Stash（约 \$3.99）：Clash / Mihomo 用户的苹果无缝延伸

如果你在 Windows 上用的是 `Clash Verge Rev`，在 Android 上用的是 `CMFA` 或 `FlClash`，电脑里已经调教好了一套顺手的机场 Clash YAML 订阅、策略组和分流规则，那么在 iPhone 上用 `Stash` 会比小火箭舒服得多。

- **核心优点**：Stash 就是冲着“iOS 原生 Clash 客户端”定位做的。把机场的 Clash/Mihomo YAML 链接粘进去，电脑上怎么分组（自动测速、香港/日本/美国、AI 专用、流媒体专用），手机上就原封不动怎么展示，不需要学任何新语法。它还提供了非常优雅的 **Override（覆写）** 功能，你可以在不改动机场原始订阅的前提下，额外叠加自己的自定义分流规则或 DNS 策略，并且自带漂亮的流量统计图表和 Apple TV 客户端支持。
- **真实短板**：对极新协议（如刚冒头的 AnyTLS 细分特性）的跟进速度有时会略慢于开源的 Mihomo 上游内核；另外注意 Stash 的 iOS 版与 macOS 版在 App Store 上通常分开计费，买之前看清楚自己需要哪个端。实操指南见 [Stash 完整指南](/clients/stash/)。

### 3. Quantumult X（圈 X，约 \$7.99）：脚本重写与网络定制的“瑞士军刀”

很多新手看社交媒体上别人晒出花里胡哨的圈 X 界面和“一键去开屏广告”教程，冲动之下花 \$7.99 买了 Quantumult X，结果导入机场订阅第一步就卡死了。

- **它的真正强项**：圈 X 的灵魂从来不只是连机场节点，而是强大的 **Rewrite（HTTP/HTTPS 请求重写）**、**MITM（中间人解密）** 和 **Task（定时签到/查询脚本）**。中文社区围绕圈 X 沉淀了海量的去广告规则、页面净化脚本和接口调试工具，配合可视化分流策略组，极客可玩性极高。
- **买前必须看清的两大门槛**：第一，**它不原生支持直接导入机场的 Clash YAML 订阅**，很多机场的通用订阅也需要挂一个第三方“资源解析器（Resource Parser）”脚本才能正确转换节点和策略组；第二，圈 X 作者对新一代代理协议（如 Hysteria2、AnyTLS、部分 VLESS 新特性）的适配节奏相对保守。如果你的机场主力节点已经全面切到 Hysteria2 或 AnyTLS，且你并没有重度折腾 MITM 去广告的刚需，选小火箭或 Stash 会省心十倍。深入玩法见 [Quantumult X 完整指南](/clients/quantumult-x/)。

### 4. Loon（约 \$5.99）与 Surge iOS（约 \$49.99 起）

- **Loon**：定位介于圈 X 和 Surge 之间，最大的亮点是把复杂的脚本重写和去广告包装成了**可视化“插件（Plugin）”体系**，点一下开关就能启用或关闭某款 App 的净化插件，学习曲线比圈 X 平缓不少，同时对 VLESS-Reality 和 Hysteria2 的支持也非常积极，适合既想要现代协议、又喜欢玩插件和流媒体解锁的用户。
- **Surge iOS**：iOS 网络代理与抓包调试领域的“祖师爷”和行业标杆，规则语法就是后来很多工具的灵感来源。它的稳定度、Ponte 内网穿透、精细抓包和抓包重放能力无出其右，但 \$49.99 起步的价格（且新特性订阅续费不便宜）决定了它更适合靠这套工具吃饭的网络工程师和重度 Apple 全家桶玩家，普通日常上网完全没必要为它买单。

### 5. 免费开源阵营：sing-box (SFI) 与 Karing

如果你不想折腾外区礼品卡充值，只想在注册好美区免费 Apple ID 后直接零成本装一个靠谱的免费客户端，外区商店也有两个正规开源选择：
- **sing-box (SFI)**：由 [sing-box](/clients/sing-box/) 官方维护，完全免费开源，支持 iPhone、iPad、Mac 和 Apple TV。它的杀手锏是 `.srs` 二进制规则集——哪怕加载上万条规则，内存占用也极低，天生克制 iOS 的 50MB 内存墙，并且对 AnyTLS、Hysteria2、VLESS-Reality 的支持永远是第一梯队。唯一的门槛是它只认标准 sing-box JSON 订阅，机场如果不直接提供 sing-box 订阅，就需要自己转换。
- **Karing**：同样在外区商店免费上架，基于 sing-box 内核，但帮你把 Clash YAML、Base64 等常见订阅格式的自动转换和中文图形界面做好了，对不想花钱又不想折腾 JSON 的普通用户相当友好。

### 一分钟选型拍板清单

如果你看完上面几款还是拿不定主意，直接按自己的真实习惯对号入座：
- **只买一个、不想研究规则语法、机场有什么新协议都要能连**：直接买 **Shadowrocket（小火箭）**，约二十块钱解决 95% 的问题；
- **电脑端在用 Clash Verge Rev / Mihomo，只想把同一份机场订阅原样搬到 iPhone 和 Apple TV**：直接买 **Stash**，省去一切格式转换烦恼；
- **有明确的去开屏广告、网页净化、定时脚本或接口抓包需求**：先确认自己机场主力协议的兼容情况，偏好社区海量传统脚本选 **Quantumult X**，偏好新协议与可视化插件开关选 **Loon**；
- **手头没有外区礼品卡、预算为零、或者主打自建 VLESS-Reality / Hysteria2 / AnyTLS 节点**：直接用独享美区免费账号下载 **sing-box (SFI)** 或 **Karing**；
- **日常工作本身就是网络调试、抓包分析且预算充裕**：直接一步到位上 **Surge**。

---

## 四、获取外区 App Store 客户端的安全红线与避坑指南

因为大陆区 App Store 下架了所有代理工具，几乎所有 iPhone 用户迈出的第一步都是“搞一个外区 Apple ID”。但这一步恰恰是整条链路里**安全风险最高、最容易踩雷的环节**。

### 1. 头号死线：绝不在“系统设置 -> Apple ID”里登录陌生共享账号

每年都有无数新手在网上免费找或者花几块钱买一个“已购小火箭共享美区账号”，顺手就在 iPhone 的 **`设置` 最顶部（iCloud 账号处）** 登录了。一旦这个陌生账号开启了“查找我的 iPhone（Find My）”，对方在网页端轻点一下“标记为丢失”，你的整台 iPhone 就会瞬间变成一块锁死的砖头，屏幕上弹出勒索联系方式要你转几百上千块才给解锁！

**唯一安全的切换位置**：打开桌面上的蓝色 **App Store 商店应用 -> 点击右上角你的个人头像 -> 一直滑到最底部点击“退出登录” -> 在 App Store 内部输入外区账号密码登录**。下完软件后立刻在 App Store 里退回你自己的国区账号。全过程绝对不要碰系统 `设置` 里的 iCloud！

### 2. 强烈建议花 10 分钟自己注册一个独享美区 Apple ID

共享账号不仅有安全隐患，而且每次软件更新版本时，App Store 都会弹窗让你重新输入当初下载它的那个共享账号密码，一旦共享密码改了或者号被封了，软件就永远无法更新。

自己注册一个永久独享的美区 Apple ID 非常合规且简单：
1. 准备一个**从未注册过 Apple ID 的普通邮箱**（Gmail、Outlook、QQ 邮箱均可）和一个**正常的国内手机号**（用于接收双重认证短信，完全合法合规）；
2. 在浏览器打开苹果官方账号注册页（`account.apple.com`），国家/地区直接选择 **美国（United States）**，完成邮箱和手机验证；
3. 在 iPhone 的 App Store 商店里登录这个新账号，首次下载任意一款免费 App（如 Google Chrome 或 sing-box）时会提示“检查账户”，勾选同意条款，**付款方式选择“无（None）”**，账单地址随便填一个美国免税州（如俄勒冈州 Oregon、特拉华州 Delaware）的合法格式地址即可激活；
4. 以后想买 \$2.99 的 Shadowrocket 或 \$3.99 的 Stash 时，去苹果美国官网或正规电商平台购买对应面额的 **美区 App Store 礼品卡（Gift Card）**，在 App Store 右上角点“兑换礼品卡或代码”充进余额就能买断。买完以后这个正版软件就永久跟着你的个人账号走，换新 iPhone 也能直接重下更新。

### 3. 擦亮眼睛：避开 App Store 里的天价山寨“小火箭”

在美区 App Store 搜索 `Shadowrocket` 时，搜索结果第一条往往是竞价广告，下面还混着一堆图标画着蓝色火箭、名字叫 `Shadowrocket VPN`、`小火箭加速器`、`Shadowrokcet` 的高仿山寨软件。这些山寨货套路极深：下载免费，点开就诱导你“3 天免费试用，随后每周自动扣费 \$9.99”，一不留神按了面容 ID 就被扣掉七十多块钱，而且连机场订阅根本导入不了！

**购买前务必核对三要素**：
- 名称精确为 **`Shadowrocket`**（无多余后缀）；
- 开发者名称精确为 **`Shadow Launch Technology Limited`**；
- 价格按钮直接显示一次性买断价（美区约 **`$2.99`**），而不是“获取（免费下载 + App 内订阅）”。

### 4. 远离来路不明的 TestFlight 和企业签名安装包

有些低价机场或第三方论坛会分发所谓“免费破解版小火箭企业证书包”或陌生 TestFlight 邀请链接。企业签名证书不仅随时会被苹果吊销导致软件闪退打不开，更致命的是**网络代理客户端能看见你手机上的全部明文流量与账号凭证**，装一个经过二次打包的盗版代理软件，无异于把手机的网银密码、聊天记录和机场订阅钥匙拱手送人。省那二十块钱去冒这个险，完全得不偿失。

### 5. 切换外区 App Store 时对 Apple Music 与订阅的真实影响

很多老用户会担心“在 App Store 里退出国区账号登录美区账号，会不会把我的 iCloud 照片和微信聊天记录清空”？答案是**完全不会**——iCloud 照片、备忘录、通讯录和系统备份归系统顶部的 iCloud 账户管，只要你不动 `设置 -> iCloud`，它们一根毫毛都不会掉。

唯一需要提前心理有数的小副作用是 **Apple Music 本地离线缓存**：由于 App Store 与“媒体与购买项目”共用账户，如果你在国区订阅了 Apple Music 并且手机里缓存了几百首歌，切换到美区 App Store 下载软件再切回国区时，系统会清空本地已下载的 Apple Music 离线曲库（歌单和云端资料库本身还在，切回国区后重新打开“同步资料库”即可恢复，只是离线文件需要重新点下载）。因此，平时把需要的客户端一次性下齐之后，尽量减少频繁来回切换账号的次数；另外，iOS 15 之后，哪怕你当前 App Store 已经切回了国区账号，只要先前在美区买过小火箭或 Stash，打开 App Store 点右上角头像往下拉刷新，依然可以直接点击“更新”来升级外区软件，大多数时候甚至不需要再次切换登录。

---

## 五、iOS 代理深度配置实战：按需连接、内存墙、MITM 与 Apple TV

软件买好了、订阅导入了，只是完成了 60%。下面这五项进阶配置，决定你的 iPhone 代理是“凑合能用”还是“彻底无感、像原生网络一样丝滑”。

### 1. 用好“按需连接（On-Demand）”彻底忘掉手动开关

iOS 的 Network Extension 原生支持极其好用的 **按需连接（Connect On Demand）** 策略，Shadowrocket、Stash、Quantumult X、Loon 和 Surge 全部支持。

实际工作中最舒服的规则组合是：
- **默认蜂窝网络与未知 Wi-Fi 自动连接**：只要手机切到 5G 或连上外面咖啡馆、酒店的 Wi-Fi，系统自动拉起代理，绝不会出现刷半天推文才发现忘开代理的情况；
- **指定 SSID 自动断开或直连**：把公司内网 Wi-Fi（或者家里已经部署了 [Linux 旁路由](/clients/linux/) 的家庭 Wi-Fi 名称）填进按需连接的“排除 Wi-Fi SSID”列表里。一进办公室连上公司 Wi-Fi，iPhone 自动断开手机端代理，无缝访问公司内网 OA 和代码库；一下班走出公司大门切回 5G，手机一秒钟自动重新拉起代理。这套自动化配完以后，你几乎再也不会去手动点那个 VPN 开关。

### 2. 死守 50MB 内存墙：规则精简四原则

iPhone 上最常见的玄学断网，就是用着用着状态栏 VPN 图标没了，进 App 一看开关自己关了。十有八九是触发了 50MB 内存墙 OOM。日常维护配置守住四条原则就能根治：
1. **绝不盲目叠加巨型去广告 hosts**：很多新手恨不得把 GitHub 上最火的 3 个去广告规则集全勾上，每个集子十几万条域名，加起来三十多万条纯文本规则一加载，还没开始上网内存就已经飙到 48MB，刷两分钟小红书直接内存溢出闪退。去广告规则只留一份精简高质量的就够了。
2. **优先用 `DOMAIN-SUFFIX`（后缀匹配）替代零散的 `DOMAIN` 和 `DOMAIN-KEYWORD`**：后缀匹配可以用前缀树（Trie）高效压缩，内存占用远低于海量零散完整域名或正则规则。
3. **平时关闭“捕获流量/全量抓包日志”**：调试规则时可以临时打开连接日志或抓包开关，排查完记得关掉，否则缓存几千条 HTTP 请求头很快就会把扩展进程内存撑爆。
4. **开启二进制规则集或精简社区配置**：在 Stash 中优先使用 `.mrs` 格式，在 sing-box (SFI) 中使用 `.srs` 格式，同样 5 万条规则，二进制格式的内存占用只有纯文本 YAML 的零头。

### 3. Apple 生态服务直连与 5G 网络 IPv6 调优

iPhone 上挂着代理，如果规则写得粗糙，最容易伤到苹果自己的系统服务：
- **iCloud 备份慢、App Store 下软件龟速、iMessage/推送延迟**：苹果在国内建有完善的边缘 CDN（如云上贵州 iCloud 节点和国内 App Store 下载节点），直连跑满几百兆宽带非常轻松。如果规则误把苹果 CDN 域名送进了代理节点，不仅下载变慢，还疯狂浪费你的机场流量。请务必检查你的规则配置里是否包含苹果国内服务直连规则（如 `geosite:apple-cn`、`DOMAIN-SUFFIX,icloud.com,DIRECT` 或社区规则里的 `Apple` 策略组设为 `DIRECT`）。
- **蜂窝 5G 下关闭不必要的 IPv6 代理转发**：国内运营商 5G 几乎全量下发 IPv6，但大量机场落地机只支持 IPv4。如果你在户外用 5G 打开某个海外网站每次都要白屏转圈 8 秒才加载出来，而在家里 Wi-Fi 下秒开，十有八九是客户端尝试走 IPv6 失败后触发了长超时回退。在 Shadowrocket（`设置 -> IPv6`）或 Stash/Loon 的配置里关闭 IPv6 转发，通常立竿见影。
- **关闭冲突的 iCloud 专用代理（Private Relay）**：如果你订阅了 iCloud+ 并在系统设置里开启了“专用代理”，它与第三方代理客户端同时工作时经常导致 Safari 打不开网页或分流失效，建议在使用机场客户端时将 iCloud 专用代理保持关闭。

### 4. MITM（中间人解密）的安全边界与证书信任

如果你买了 Quantumult X、Loon 或 Stash 打算玩重写去广告，一定会碰到 **MITM** 配置：客户端会在本机生成一张自签名 CA 根证书，你需要先在 `设置 -> 已下载描述文件` 里安装它，然后必须手动进入 **`设置 -> 通用 -> 关于本机 -> 证书信任设置`**，把这张根证书的“完全信任”开关打开，HTTPS 解密重写才会生效。

**两条必须牢记的安全边界**：
- **只解密明确需要的特定域名（Hostname 白名单）**：千万不要为了图省事在 `hostname` 里写 `*` 全局解密所有 HTTPS 流量！一是微信、支付宝、各大银行 App 都做了严格的 SSL Pinning（证书钉扎），一旦被本地 MITM 解密会直接报错断网；二是全面解密会大幅增加手机 CPU 负载和内存开销，极易触发 50MB OOM。
- **绝不把生成的私钥和完整配置分享给别人**：你手机上生成的 MITM 根证书私钥只应留在你自己的设备里，导出配置分享给朋友前，务必把 `[mitm]` 里的证书与私钥字段删干净。

### 5. Apple TV (tvOS 17+) 原生部署与主机局域网代理共享

在客厅看 4K YouTube、Netflix、Disney+ 或打游戏主机，苹果生态现在有两种非常顺手的玩法：
- **Apple TV 原生客户端（最优雅）**：从 tvOS 17 开始，苹果正式在 Apple TV 上开放了系统级 VPN 扩展。目前 `Shadowrocket`、`Stash`、`Surge` 和免费开源的 `sing-box (SFT)` 都已原生登陆外区 tvOS App Store。你在 iPhone 上买过小火箭或 SFI 后，在 Apple TV 上登录同一个外区 Apple ID 即可免费下载安装，再通过 iPhone 局域网同步配置把订阅一键推到电视上，4K HDR 丝滑满速，再也不用折腾电视盒子的遥控器操作。
- **iPhone 局域网共享给 Switch / PS5 / 电脑**：出门住酒店或主机需要临时下载游戏更新时，在 Shadowrocket（`设置 -> 代理 -> 代理共享`）或 Stash（开启 `允许局域网连接`）里打开共享开关，记下界面显示的 iPhone 局域网 IP（如 `192.168.1.105`）和端口（如 `1082` 或 `7890`）。确保 Switch/PS5 和 iPhone 连在同一个 Wi-Fi 下，在主机的网络设置里打开“代理服务器”，填入这个 IP 和端口即可临时借用 iPhone 的节点出网（注意共享期间 iPhone 尽量保持常亮或插电，避免锁屏省电影响吞吐）。

### 6. 曲线救国：用 iOS“快捷指令”模拟分应用触发与省电优化

虽然 iOS 系统没有向代理 App 开放安卓那种“分应用代理”白名单，但不少轻度用户（比如平时压根不想一直挂着 VPN 图标，只想打开 YouTube、X 或 ChatGPT 时才自动连上代理）可以用苹果自带的 **快捷指令（Shortcuts）自动化** 曲线实现类似体验：

1. 打开系统自带的“快捷指令” App，切到底部 **自动化** 标签，点击右上角加号新建个人自动化；
2. 触发条件选择 **App**，勾选你希望触发代理的海外软件（例如 YouTube、Telegram、ChatGPT），选中“打开时”并设为 **立即运行**（关闭“运行时通知”避免烦人弹窗）；
3. 操作里搜索 `Shadowrocket`、`Stash` 或 `Quantumult X`（主流商业客户端都适配了 Shortcuts 接口），添加“连接代理 / 开启 VPN”动作；
4. 如果想更省电，还可以再建一条“当这些 App 关闭时”自动断开代理的规则，或者把“到达公司/离开家”的地理围栏与连接动作绑定。

在日常续航控制上，iPhone 代理客户端的耗电通常非常克制，全天挂机额外耗电往往在 5% 以内。如果你发现手机异常发热掉电，排查重点只有三个：第一，是否在设置里误开了全天候“流量抓包 / MITM 日志记录”；第二，是否把国内大码率视频 App（如 B 站、抖音）的 CDN 域名误判送进了海外代理；第三，在地铁或信号只有一两格的弱网环境下，UDP 协议（如 Hysteria2）频繁丢包重传也会拉高基带功耗，这时切回常规 TCP 节点就能明显降温。

### 7. iPhone 使用 ChatGPT / Claude / 流媒体的防风控实战

在 iPhone 上用官方 ChatGPT、Claude、Gemini App 以及 Netflix、Disney+ 时，遇到报错“Something went wrong”或“您所在的地区暂不支持”是非常高频的痛点。手机端 App 的风控检测比电脑网页版严苛得多，想稳稳用下来，需要避开四个经典雷区：

- **香港节点几乎必拒 AI 服务**：哪怕你的香港 [IEPL 专线](/routes/iepl/) 延迟只有 15ms、看 4K 秒开，OpenAI、Anthropic（Claude）和 Google Gemini 的官方策略均屏蔽了香港出口 IP。必须在规则配置里为 `OpenAI`、`Anthropic`、`Gemini` 建立独立的策略组，将其锁定在**美国、日本、新加坡或台湾**等受支持地区。
- **严禁把 AI 策略组挂在“自动测速（url-test）”上**：自动测速组每隔几分钟就可能因为 20ms 的延迟波动把你的出口从日本切到新加坡、再切到美国。iOS 原生 App 在活跃会话中突然发生跨国 IP 跳变，轻则踢出登录、重则直接触发账号封禁。AI 与流媒体策略组务必使用 **`select`（手动固定节点）** 或严格同地区的故障转移组。
- **优先挑选干净的原生或住宅落地 IP**：大量万人骑的廉价机房 IP 已经被 Cloudflare 和 OpenAI 标红，在手机上表现为频繁弹人机验证或直接拒绝登录。对 AI 与流媒体有刚需的读者，可以结合 [原生 IP](/ip/native/) 与 [住宅 IP](/ip/residential/) 的科普条目，优先在机场里挑标注了“流媒体解锁 / 家宽 / 原生”的节点。
- **千万别对 AI 和银行 App 开 MITM 解密**：如果在圈 X、Loon 或 Stash 里玩 MITM，务必确认 `hostname` 列表里没有误伤 `openai.com`、`anthropic.com`、`googleapis.com` 或各大银行域名，否则 App 的证书钉扎校验会直接把请求掐死。

### 8. iCloud 多端同步与 Apple Silicon Mac 协同避坑

手里同时有 iPhone、iPad 和 Mac 的用户，很喜欢打开客户端内置的 **iCloud 云同步**，想着改一次配置全设备生效。但在实际运维里，这个功能藏着两个容易翻车的坑：

1. **Mac 端巨型配置同步到 iPhone 直接炸穿 50MB 内存墙**：在 macOS 上（例如 Stash Mac 版或 Surge Mac 版），内存上限极其宽松，很多人习惯塞进去好几个巨型广告拦截集和复杂的 JavaScript 脚本。一旦开启 iCloud 全量同步把这套配置原封不动推到 iPhone 上，iPhone 的 Packet Tunnel 扩展进程一启动就会瞬间 OOM 闪退。跨设备同步时，要么在规则体积上迁就 iPhone 的 50MB 红线，要么把桌面端和移动端的配置文件分开命名维护。
2. **Apple Silicon Mac 能不能直接白嫖 iPhone 买过的小火箭？**：可以，搭载 M1/M2/M3/M4 芯片的 Mac 确实能在外区 App Store 的“已购项目 -> iPhone 与 iPad App”里直接下载运行 Shadowrocket，但它的交互和系统代理接管终究是按移动端设计的，在终端命令行代理、局域网分流与服务模式 TUN 上远远不如原生桌面端客户端顺手。Mac 主力办公依然建议参考 [macOS 机场客户端指南](/clients/macos/)，选用原生桌面客户端。

### 9. 自己当医生：三步看懂 iOS 代理日志定位分流异常

以后在 iPhone 上再遇到“某个 App 图片加载不出来”或者“某个国内网站变慢了”，不要一上来就盲目切到“全局代理”凑合——那样不仅拖慢微信，还会疯狂烧掉你的机场流量。学会看客户端自带的实时请求日志，三十秒就能精准修好：

1. **打开实时请求记录**：在 Shadowrocket 里点底部 `数据 -> 代理日志`（或在 Stash 里点 `请求`、圈 X 里点 `活动`），清空旧记录；
2. **复现故障**：切回出问题的 App 刷新一下页面，再立刻切回代理客户端查看刚刚冒出来的最新几条域名请求；
3. **核对命中的规则与策略**：如果你看到一个明显属于国内的 App 域名（例如某个国内银行或快递小程序的 API 域名）后面写着 `FINAL -> 代理节点`，说明它漏网走了海外代理，给它补一条 `DOMAIN-SUFFIX,xxx.com,DIRECT` 放在规则顶部就彻底治好；反过来，如果你看到一个海外 App 的图片 CDN 域名后面写着 `GEOIP,CN -> DIRECT` 或者 `MATCH -> DIRECT`，说明它被误判直连导致图片裂开，补一条 `DOMAIN-SUFFIX,xxx.com,PROXY`（或指定策略组）立刻恢复正常。掌握这三步，你在 iOS 上几乎不再需要到处求人要“完美规则”。

### 10. 订阅防失联与出境漫游时的“反向切换”习惯

长期在 iPhone 上用机场，有两个日常运维细节非常容易被忽略，但关键时刻能救命：

- **开启“通过代理更新订阅”并保留应急备用节点**：不少机场的订阅域名在敏感时期会被本地运营商临时阻断，如果你在客户端里直接点更新订阅，会一直转圈报错。像 Shadowrocket（在对应订阅左滑或进入详情页开启“通过代理更新”）和 Stash 都支持先走当前可用的老节点去拉取新订阅。平时也建议在客户端里单独保存一家按量计费、永不过期的备用小机场订阅，万一主力机场维护或失联，切过去一秒救急，还能顺便打开主力机场的官网或通知频道查公告。
- **出国旅行、使用境外 eSIM 或港澳台漫游时记得切回直连**：很多经常出差的人飞到日本、新加坡或欧洲，落地换上当地电话卡或境外漫游 eSIM 后，发现网速反倒卡得要死——一看状态栏才反应过来，iPhone 的“按需连接”还在兢兢业业地把人在东京的流量先发回国内中转入口、再绕回香港机场节点、最后访问东京本地服务器，平白多绕了半个地球。出境落地后，记得第一时间把客户端切到 **直连（Direct）** 模式或暂时关闭按需连接；如果确实需要访问国内限区视频音乐，再临时切到回国线路。
- **换新 iPhone 前记得手动导出本地配置与自定义规则**：使用苹果“快速开始”或 iCloud 整机迁移换新手机时，App Store 里已购的软件会自动重下，但部分客户端存在本地的私有覆写脚本、手写规则或未开启云同步的自建节点列表有时并不会完整跟着迁移过来。换机前顺手在客户端里开启一次 iCloud 备份，或者把关键 `.conf` / `.yaml` 配置文件导出保存到“文件（Files）”App 里，新机到手两分钟就能无损还原。

---

## 六、iOS 端常见故障快速排查速查表

| 故障现象 | 核心根因 | 实操排查与解决步骤 |
| :--- | :--- | :--- |
| **点连接后状态栏 VPN 图标闪一下就消失** | 触发 50MB 内存墙（规则集过大）、配置文件存在语法错误，或系统 VPN 描述文件损坏 | 切回最小化默认配置测试能否稳住；关闭多余的巨型去广告 hosts；如果依然闪退，进入 iPhone `设置 -> 通用 -> VPN 与设备管理 -> VPN`，把旧的代理配置删掉，再回客户端重新点击连接授权重建。 |
| **连家里 Wi-Fi 正常，一出门切 5G 就打不开网页** | 运营商 5G IPv6 回退超时，或移动基站对 UDP 协议（Hysteria2）存在晚高峰 QoS 限速 | 在客户端设置中关闭 IPv6 转发；将节点从基于 UDP 的 Hysteria2 切换为基于 TCP 的 [VLESS-Reality 或 Trojan](/protocols/vless/) 测试。 |
| **导入机场订阅提示“无有效节点”或节点数量为 0** | 订阅格式与客户端不匹配，或机场下发的协议当前客户端版本不支持 | 检查是否把 Clash YAML 链接误粘贴给了不支持原生 YAML 的旧版客户端或圈 X（未挂资源解析器）；去 App Store 检查客户端是否有待更新的新版本以支持 AnyTLS / Hysteria2。 |
| **Safari 打不开网页，但其他海外 App 正常** | 开启了 iCloud 专用代理（Private Relay）或 Safari 扩展拦截冲突 | 进入 `设置 -> Apple ID -> iCloud -> 专用代理` 将其关闭；检查 DNS 是否被污染。 |
| **Apple 服务（App Store / iCloud / 推送）极慢** | 分流规则把苹果国内 CDN 误判走了海外代理 | 核对分流配置，确保包含 `Apple` / `apple-cn` 直连规则并指向 `DIRECT`。 |
| **升级 iOS 大版本后所有节点突然不通** | 系统升级导致本地 VPN 隧道描述文件状态异常或网络缓存错乱 | 重启一次 iPhone；若无效，删除系统 VPN 描述文件并重新在客户端内触发系统授权，更多跨平台排查思路见 [机场故障排查手册](/troubleshooting/)。 |

---

## 七、延伸阅读与相关条目

- 已经决定入手或正在精细调教小火箭？请直达 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
- 准备在 iPhone 上玩转重写、MITM 与资源解析器？请阅读 [Quantumult X 完整指南](/clients/quantumult-x/)。
- 桌面端重度使用 Clash / Mihomo，想打通苹果多端体验？请阅读 [Stash 完整指南](/clients/stash/)。
- 想了解跨平台免费开源方案与 SRS 二进制规则集？请阅读 [sing-box 完整指南](/clients/sing-box/) 与 [全平台客户端索引与兼容矩阵](/clients/)。
