---
title: "Android 机场客户端完整指南：v2rayNG、CMFA、FlClash 与 Hiddify 深度对比"
shortTitle: "Android 机场客户端指南"
description: "系统梳理 Android 平台主流代理客户端（v2rayNG、Clash Meta for Android / CMFA、FlClash、Hiddify、SFA），从内核架构、VPNService 接管机制、订阅格式兼容、分应用代理到续航优化提供选型与实操方案。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-04"
primaryKeyword: "Android机场客户端"
secondaryKeywords:
  - "安卓代理客户端对比"
  - "v2rayNG与CMFA区别"
  - "FlClash安卓教程"
  - "Hiddify安卓配置"
  - "Android VPNService分应用代理"
answerFirst: "2026 年 Android 机场客户端主要分为三大技术阵营：基于 Xray-core 的轻量化代表 v2rayNG（适合通用 Base64 订阅与极低内存占用）、基于 Mihomo 内核的 Clash 生态代表 Clash Meta for Android（CMFA）与 FlClash（直接兼容机场 Clash YAML 规则分流），以及基于 sing-box 内核的 Hiddify 与 sing-box for Android（SFA，适合多端统一与极低内存规则集）。选型核心在于先确认机场提供的订阅格式与协议（是否含 VLESS-Reality、Hysteria2 或 AnyTLS），再结合手机后台保活特性决定。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Android 端开源客户端迭代频繁，涉及 AnyTLS 等新协议支持情况请以对应客户端所打包的上游内核版本（Xray-core / Mihomo / sing-box）发布说明为准。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "v2rayNG 官方 GitHub 仓库"
    url: "https://github.com/2dust/v2rayNG"
    type: "official"
    note: "Android 端 Xray-core 官方衍生 GUI 客户端发布页与版本日志。"
  - title: "ClashMetaForAndroid (CMFA) 官方 GitHub 仓库"
    url: "https://github.com/MetaCubeX/ClashMetaForAndroid"
    type: "official"
    note: "MetaCubeX 组织维护的 Android 端 Mihomo 原生图形客户端。"
  - title: "FlClash 官方 GitHub 仓库"
    url: "https://github.com/chen08209/FlClash"
    type: "official"
    note: "基于 Flutter 与 ClashMeta/Mihomo 的跨平台客户端项目。"
  - title: "Hiddify App 官方 GitHub 仓库"
    url: "https://github.com/hiddify/hiddify-app"
    type: "official"
    note: "基于 Flutter 与 sing-box 的开源全平台客户端。"
  - title: "Android Developers: VpnService 架构文档"
    url: "https://developer.android.com/reference/android/net/VpnService"
    type: "official"
    note: "Android 系统级虚拟网卡接口规范，解释无 Root 流量接管与单 VPN 互斥限制。"
faqs:
  - question: "Android 上 v2rayNG、CMFA、FlClash 和 Hiddify 应该怎么选？"
    answer: "如果你使用的是标准 Clash/Mihomo 订阅并习惯策略组分流，优先选 FlClash（界面现代、跨端一致）或 CMFA（原生 Android 架构、稳定成熟）；如果你偏好极致省电、手动挑选单节点或机场仅提供通用 Base64 订阅，选 v2rayNG；如果你希望和 Windows/macOS/iOS 保持统一的 sing-box 生态与自动订阅转换，选 Hiddify。"
  - question: "为什么 Android 手机不能同时开启两个代理客户端或公司 VPN？"
    answer: "在未 Root 的标准 Android 系统中，所有代理客户端都依赖系统提供的 VpnService 接口创建虚拟网卡（TUN）接管流量，而 Android 系统在同一时间只允许一个应用持有 VpnService 通道。开启第二个 VPN 应用时，系统会强制断开前一个连接。"
  - question: "国内品牌 Android 手机（小米、华为、OPPO、vivo）频繁断流怎么解决？"
    answer: "绝大多数断流源于国产 ROM 激进的后台省电与内存清理策略，而非节点本身故障。需要在系统设置中将代理客户端的电池策略设为“无限制”、开启“自启动”与“后台弹出/关联启动”、在多任务视图中锁定应用卡片，并尽量避免在代理运行时使用一键加速清理内存。"
  - question: "CMFA 和早期的 Clash for Android（CFA）有什么区别？"
    answer: "早期的 Clash for Android（CFA）基于已归档的旧版 Clash Premium 内核，已长期停止更新，不支持 VLESS-Reality、Hysteria2、AnyTLS 等现代协议；CMFA（Clash Meta for Android）由 MetaCubeX 团队维护，内置活跃更新的 Mihomo 内核，是 CFA 的现代继任者。"
  - question: "Android 代理客户端开 TUN/VPN 模式会不会很费电？"
    answer: "VpnService 本身会在用户态与内核态之间拷贝数据包，确实会增加少量 CPU 唤醒开销。但在实际使用中，真正导致高耗电的往往是高频健康检查（URL-Test 间隔过短）、UDP 协议（如 Hysteria2）在弱网下频繁重传，以及未排除国内大型视频/下载 App 导致的无效回环处理。合理配置分应用代理（白名单/绕过）与惰性测速（lazy: true）可显著降低续航损耗。"
relatedPaths:
  - "/clients/"
  - "/clients/v2rayng/"
  - "/clients/clash-meta/"
  - "/clients/sing-box/"
  - "/clients/ios/"
  - "/protocols/vless/"
  - "/troubleshooting/"
---

## 一、先厘清四个基础概念：客户端、内核、协议与订阅

在 Android 平台上折腾机场客户端，新手踩坑最多的一步，往往不是软件不会点，而是把 **GUI 客户端（外壳）**、**核心内核（Core）**、**代理协议（Protocol）** 和 **订阅格式（Config Format）** 混成了一锅粥。比如把机场的 Clash YAML 链接直接粘进 `v2rayNG` 报“解析失败”，或者拿几年前的老版 `Clash for Android` 导入包含 Hysteria2 节点的订阅，结果列表里一个节点都刷不出来。

在 **节点志 (NODE CODEX)** 的技术体系里，先把这四层彻底拆开，选软件就不会再盲人摸象：

1. **GUI 客户端（图形外壳）**：你手机桌面上点开的那个 App。它负责画界面、管理订阅链接、调用 Android 系统接口创建虚拟网卡、提供“分应用代理”勾选列表，以及维持前台通知栏保活。代表软件有 `v2rayNG`、`CMFA`、`FlClash`、`Hiddify`、`sing-box for Android (SFA)`。
2. **核心内核（Proxy Core）**：藏在外壳底下的真正引擎，负责加密解密、TLS/QUIC 握手、本地 DNS 引擎以及规则匹配分流。Android 端目前三分天下：**Xray-core**（`v2rayNG` 主用）、**Mihomo（原 Clash.Meta）**（`CMFA`、`FlClash` 主用）和 **sing-box**（`Hiddify`、`SFA` 主用）。
3. **代理协议（Protocol）**：手机和机场服务器之间通信的语言，常见包括 [Shadowsocks / SS-2022](/protocols/ss/)、[VMess](/protocols/v2ray/)、[Trojan](/protocols/trojan/)，以及近两年普及的 [VLESS-Reality、Hysteria2 与 AnyTLS](/protocols/vless/)。**能不能连上某个新协议，取决于 App 内部打包的内核版本，而不是界面长什么样。**
4. **订阅格式（Config Format）**：机场后台给你生成的一串 HTTPS 链接背后吐出来的文本格式。常见有三种：通用 Base64 节点列表（纯节点，不含策略组）、Clash/Mihomo YAML（带策略组和分流规则）、sing-box JSON。

> **底层架构提示**：Android 没有 Windows/macOS 那种“全局系统 HTTP 代理”的通用接管方式（Wi-Fi 设置里虽然有个手动代理选项，但只管浏览器且切换蜂窝网络就失效，绝大多数 App 根本不认）。因此，所有免 Root 的 Android 代理客户端，底层无一例外都调用 Android 原生 `VpnService` API 建立一个本地 `tun` 虚拟网卡，把手机流量统一引流进内核，再按规则决定直连（DIRECT）还是走代理（PROXY）。

---

## 二、Android 主流机场客户端全景深度对比

与 iOS 平台清一色付费闭源商业软件不同，Android 代理生态几乎完全由免费开源项目主导。截至 2026 年，真正保持活跃更新、且覆盖绝大多数机场订阅的主力客户端共有五款：`v2rayNG`、`Clash Meta for Android (CMFA)`、`FlClash`、`Hiddify` 和官方参考客户端 `sing-box for Android (SFA)`。

> **历史停更软件警告**：早年名气很大的原版 `Clash for Android (CFA)` 基于已归档的旧版 Clash Premium 内核，已于 2023 年底永久停止维护；更古老的 `ShadowsocksR (SSR)` 安卓端也早已退出历史舞台。如果你现在还在用 CFA，不仅完全无法识别 VLESS-Reality、Hysteria2、AnyTLS 等现代节点，而且搜索引擎里排在前面的“CFA 官网”几乎全是挂羊头卖狗肉的山寨打包站，请务必卸载并迁移至下方活跃项目。

| 对比维度 | v2rayNG | Clash Meta for Android (CMFA) | FlClash | Hiddify | sing-box for Android (SFA) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **实体类型** | 开源 GUI 客户端 | 开源 GUI 客户端 | 开源跨端 GUI 客户端 | 开源跨端 GUI 客户端 | 官方参考 GUI 客户端 |
| **底层内核** | Xray-core（新版亦集成部分扩展支持） | Mihomo (原 Clash.Meta) | Mihomo (原 Clash.Meta) | sing-box | sing-box |
| **UI 框架** | Android 原生 (Kotlin) | Android 原生 (Kotlin) | Flutter 跨平台 | Flutter 跨平台 | Android 原生 (Kotlin) |
| **原生订阅格式** | Base64 节点列表 / URI / V2Ray JSON | Clash YAML / Mihomo YAML | Clash YAML / Mihomo YAML | sing-box JSON / Clash YAML（自动转换）/ Base64 | sing-box JSON（需标准格式） |
| **分流机制** | 静态路由规则（geosite/geoip） | 策略组 + Rule-Providers 动态规则集 | 策略组 + Rule-Providers 动态规则集 | 预设地区分流 + sing-box 规则集 | SRS 二进制规则集 + 精细 Route 树 |
| **VLESS-Reality** | 原生支持 | 原生支持 | 原生支持 | 原生支持 | 原生支持 |
| **Hysteria2** | 原生支持 | 原生支持 | 原生支持 | 原生支持 | 原生支持 |
| **AnyTLS** | 取决于上游内核与打包版本（演进中） | 原生支持（随 Mihomo 新版） | 原生支持（随 Mihomo 新版） | 取决于内置 sing-box 版本 | 原生支持（随 sing-box 1.12+） |
| **内存与后台存活** | 极低（低内存机型首选） | 中等偏低（原生架构很稳） | 中等（Flutter 引擎常驻） | 中等（Flutter 引擎常驻） | 极低（SRS 内存优势明显） |
| **适合人群** | 追求极致省电、手动选单节点、通用订阅用户 | 习惯 Clash 策略组分流、看重原生稳定性用户 | 看重界面美观、希望电脑手机体验一致的用户 | 新手一键导入、多端免折腾用户 | 自建节点、极客玩家与精细路由用户 |

---

## 三、五大主力客户端真实手感与能力边界

参数表只能看个大概，真正在手机上每天挂着跑 16 个小时，五款软件的脾气差异非常明显。

### 1. v2rayNG：极简、省电、永远不会掉链子的常青树

`v2rayNG` 是 Android 上装机量最大、生命周期最长的开源客户端，由桌面端 [v2rayN](/clients/v2rayn/) 的同一位维护者 `2dust` 打造。它的设计哲学非常克制：没有花哨的仪表盘，没有层层嵌套的策略组，所有节点就是一个直来直去的列表，点谁连谁，点一下右下角“V”字按钮就起飞。

- **为什么老手手机里常备它**：原生 Kotlin 编写，安装包小、冷启动不到一秒，后台常驻内存极低，在 8GB 甚至 6GB 内存的老安卓机上极不容易被系统回收。无论机场给你的是 Base64 订阅，还是朋友随手发来的一条 `vless://`、`trojan://`、`hysteria2://` 节点链接，复制进剪贴板点一下导入就能用。
- **它的硬伤在哪里**：它不原生吃机场下发的 Clash YAML 配置文件，也没有“Netflix 自动走狮城、OpenAI 自动走美国、日常网页自动测速选最快香港”这种策略组调度能力。你只能靠它的静态路由规则（如绕过局域网及大陆地址）做粗粒度分流，想看不同地区的流媒体就得自己手动切节点。关于它的分应用白名单与深度省电调优，可以参阅专题：[v2rayNG 完整指南](/clients/v2rayng/)。

### 2. Clash Meta for Android (CMFA)：Mihomo 生态的原生稳健派

原版 CFA 停更后，MetaCubeX 团队直接接手维护了 `Clash Meta for Android (CMFA)`，把底层换成了持续迭代的 [Mihomo 内核](/clients/clash-meta/)。如果你早就习惯了原版 CFA 的界面逻辑，切到 CMFA 几乎零学习成本。

- **核心优势**：原生 Android 界面，对机场下发的 Clash/Mihomo YAML 兼容度最高，支持 `proxy-groups` 策略组、`rule-providers` 远程规则集、`MRS` 二进制规则集、`sniffer` 域名嗅探与 `fake-ip` 模式。因为不背负跨平台渲染引擎的包袱，在国产高杀后台 ROM 上的长期挂机稳定性通常略胜 Flutter 客户端一筹。
- **容易踩的坑**：CMFA 的“覆写（Override）”页面里有一堆高级开关（比如“自动覆写 DNS”“附加默认分流”），很多新手导入机场订阅后手痒把覆写乱改一通，结果把机场原本配好的 `fake-ip` 和上游 DNS 给改崩了。正常使用商业机场订阅时，保持默认覆写关闭或只改必要的 DNS 选项即可；另外注意 CMFA 的发布包分为 `alpha` 测试版和 `release` 正式版，日常主力机优先选正式版。

### 3. FlClash：现代 Material You 界面与全平台统一体验

`FlClash` 是近两年在中文社区口碑涨得最快的开源客户端之一，基于 Flutter 构建界面，底层同样跑的是 Mihomo 内核。

- **核心优势**：如果你受够了传统代理工具“程序员随手画的毛坯界面”，FlClash 的视觉和交互会让你眼前一亮。它原生支持 Material You 动态取色、直观的实时网速折线图、连接追踪日志、一键延迟测速，而且同时提供 Windows、macOS、Linux 和 Android 版本——你在电脑上怎么切策略组、怎么写覆写脚本，拿上手机完全一模一样。
- **能力边界**：Flutter 引擎在交互流畅的同时，前台内存占用确实比原生 Kotlin 写的 `v2rayNG` / `CMFA` 高出一截。在 12GB/16GB 内存的现代旗舰机上毫无压力，但在 6GB/8GB 内存的备用机或杀后台特别凶的系统上，务必按后文的保活清单给足后台权限，否则切出去刷两个短视频回来可能就被系统清出内存。

### 4. Hiddify：多格式通吃的新手友好型选手

`Hiddify`（早期叫 Hiddify Next）基于 Flutter 和 [sing-box 内核](/clients/sing-box/)，最初是为高审查环境下的普通用户设计的，最大卖点就是“你不用懂什么叫订阅格式”。

- **核心优势**：不管机场给你的是 Clash YAML、通用 Base64 还是 sing-box JSON，往 Hiddify 里一粘，它都能在本地自动转译成 sing-box 配置运行；内置按地区划分的一键分流预设（选定“中国”地区后自动国内直连、海外走代理），几乎不需要手写任何规则。
- **能力边界**：自动转换机制是一把双刃剑。面对简单机场订阅时非常省事，但如果你买的机场在 Clash YAML 里精心编排了十几个细分策略组（例如独立 AI 组、TikTok 组、Emby 专用组、多级链式代理），Hiddify 自动转换时往往会把这些精细分组扁平化甚至丢弃。重度规则玩家还是老老实实选 `CMFA` 或 `FlClash`。

### 5. sing-box for Android (SFA)：极客与自建节点的精简利器

`SFA` 是 sing-box 官方团队亲自维护的 Android 原生参考客户端。它不像 Hiddify 那样替你做格式转换，你必须给它标准的 sing-box JSON 配置（或者支持 sing-box 订阅的现代机场面板链接）。但一旦配顺手，它的体验极其干脆：原生 Kotlin 界面加上 sing-box 的 `.srs` 二进制规则集，加载几万条域名和 IP 规则只占二三十兆内存，耗电表现和响应速度都是第一梯队。

---

## 四、APK 下载与安装避坑：CPU 架构、商店版本与国产系统拦截

Android 的自由度带来了另一个现实问题：去哪下、下哪个包、装不上怎么办。很多新手第一步就栽在了安装包上。

### 1. GitHub Releases 里一堆 APK 到底下哪个？

点开 `v2rayNG`、`CMFA` 或 `FlClash` 的 GitHub Releases 页面，通常会看到四五个后缀不同的 `.apk` 文件。其实只需记住一条铁律：**99% 的现代安卓手机直接选 `arm64-v8a`**。

| APK 文件名后缀 | 适用设备 | 说明 |
| :--- | :--- | :--- |
| **`arm64-v8a`** | 几乎所有 2018 年后的安卓手机与主流平板 | **绝大多数用户的唯一推荐**，体积最小、运行效率最高 |
| **`armeabi-v7a`** | 十年前的老旧 32 位安卓手机、低端电视盒子、部分电纸书 | 现代手机别选这个，性能有损失且部分新系统已拒绝安装 32 位包 |
| **`x86_64`** | 电脑端安卓模拟器、Chromebook、x86 平板 | 普通手机装不上去 |
| **`universal`** | 全架构通吃包 | 把上面几种架构全塞进一个 APK 里，安装包体积翻倍，拿不准设备架构时才用 |

### 2. Google Play 版 vs GitHub 原版，以及山寨软件防范

- **优先认准 GitHub 官方仓库或 F-Droid**：虽然 `v2rayNG`、`Hiddify`、`SFA` 在 Google Play 上也有上架，但 Play 商店审核周期长，版本经常比 GitHub 晚半拍；而且部分开源作者为了合规，会在 Play 版里调整默认配置或更新节奏。直接从本文顶部“参考来源”列出的官方 GitHub Releases 下载，更新最及时。
- **千万别用百度搜索下载“中文破解版 / 加速版”**：国内搜索引擎和第三方应用市场里充斥着大量篡改签名的“v2rayNG 极速版”“Clash 中文官方版”，轻则弹满屏赌博广告，重则内置远控木马或直接窃取你的机场订阅链接。

### 3. 国产手机安装 APK 遇到“风险拦截”怎么处理

小米、华为、OPPO、vivo 的系统安装器对所有非官方应用商店下载的开源网络工具（尤其是包含 `VpnService` 权限声明的 App）几乎都会弹出红字警告，提示“发现高危病毒/未备案应用/禁止安装”。这并不是开源软件真的带毒，而是国产 ROM 对未上架国内商店的 VPN 类签名一刀切拦截。

只要你确认 APK 是直接从上述官方 GitHub 仓库下载的，可以按对应系统的安全开关放行：
- **华为 HarmonyOS**：进入 `设置 -> 系统和更新 -> 纯净模式`，临时关闭“增强防护”（部分版本需输入锁屏密码确认），安装完后再按需决定是否重新打开。
- **小米 HyperOS / MIUI**：在安装界面如果提示禁止安装，可以点击右上角设置关闭“安全守护”，或者直接打开手机的**飞行模式（断网）**再点击 APK 安装，跳过云端黑名单校验。
- **OPPO ColorOS / vivo OriginOS**：点击“查看详情 -> 仍要安装 / 授权本次安装”，输入锁屏密码即可放行。

### 4. “一键导入”点击没反应？直接复制订阅链接最稳

新手在机场网站后台经常喜欢点那个显眼的“一键导入 Clash”或“一键导入 v2rayNG”按钮，结果在微信内置浏览器、QQ 浏览器或者国产手机自带浏览器里点完毫无反应，或者拉起了手机里装的另一个不相干的软件。这是因为“一键导入”依赖的是自定义 URL Scheme（比如 `clash://install-config?url=...`），国产浏览器经常出于安全策略拦截非标准协议跳转，且同一台手机如果同时装了 `CMFA`、`FlClash` 和 `Hiddify`，多个软件会争抢同一个 `clash://` 协议注册。

老手在安卓上几乎从不点一键导入，最稳的动作永远是：**点击“复制订阅地址” -> 切回客户端 -> 点右上角加号 -> 粘贴链接并命名保存**。另外，配好之后别忘了下拉手机顶部的控制中心，点编辑按钮把 `v2rayNG`、`CMFA` 或 `FlClash` 的**快捷开关磁贴（Quick Settings Tile）**拖到第一页，以后出门切网或连酒店 Wi-Fi 需要临时开关代理时，下拉点一下就行，根本不用解锁翻桌面找 App。

---

## 五、Android 代理底层机制：VpnService、分应用代理、热点共享与 DNS

搞懂了软件选型和安装，接下来聊聊 Android 代理最核心的四个底层机制。平时遇到的各种玄学问题，根子全在这里。

### 1. `VpnService` 虚拟网卡与“单 VPN 互斥”的现实

未 Root 的 Android 系统基于严格的安全沙箱，不允许普通 App 动系统底层路由表（`iptables` / `nftables`）。所有机场客户端点击“启动”时，系统都会弹窗问你：“连接请求：是否允许创建 VPN 连接？”一旦点确定，系统就在内核里划出一张虚拟网卡（通常是 `tun0`），把全机发往外网的流量都导向这个客户端进程。

这套机制带来一个硬性限制：**同一时间，整台手机只能有一个应用持有 `VpnService`**。
- 你开了 `CMFA`，再点开公司的 `EasyConnect` / `WireGuard` / `Tailscale` 或者 `AdGuard` 本地去广告，前一个代理就会瞬间被系统顶掉。
- **工程绕行思路**：如果你日常既要连机场，又想连家里的 Tailscale/WireGuard 内网，或者想要去广告，最优雅的解法是在 **一个内核里合并解决**——例如在 Mihomo 或 sing-box 配置中，直接用规则集（`RULE-SET`）拦截广告域名替代 AdGuard，或者把家里的 WireGuard 节点直接作为一条 `wireguard` 类型的 `proxy` 写进 Mihomo 配置，用规则把家里内网 IP 段（如 `192.168.10.0/24`）路由给 WireGuard 节点，把海外域名路由给机场节点。这样只占一个 `VpnService` 通道，两件事同时搞定。

### 2. 分应用代理（Per-App Proxy）：Android 碾压 iOS 的王牌功能

如果说 iOS 客户端强在重写脚本和精细生态，那么 Android 客户端最让工程师爱不释手的特性就是 **系统原生的分应用代理**。它在建立 `VpnService` 时直接通过系统 API（`addAllowedApplication` / `addDisallowedApplication`）把特定 App 挡在虚拟网卡外面——被排除的 App 流量连内核的门都不进，直接走原生网卡，零封包开销、零风控干扰、零额外耗电。

分应用代理有两种相反的思路，按你的使用习惯选一种就行：

- **黑名单模式（绕过 / Exclude）——适合重度海外 App 用户**  
  默认所有 App 都走代理内核分流，只把明确不需要、或者最怕代理干扰的国内 App 勾选排除。**强烈建议加入排除列表的五类 App**：
  1. **银行、券商与支付类**（工农中建招、支付宝、云闪付、同花顺等）：银行风控极度敏感，哪怕走了直连规则，部分银行 App 也会检测系统 VPN 状态或本地代理特征，直接排除能彻底避免弹窗拦截或无法登录。
  2. **网约车、外卖与地图导航**（高德、百度地图、滴滴、美团）：防止定位偏移或实时路况请求被分流规则误判。
  3. **国内大流量视频、直播与网盘**（B 站、抖音、爱优腾、百度网盘、迅雷）：这些 App 每小时动辄跑几个 GB 流量，哪怕规则里是 `DIRECT`，数据包依然要在 `VpnService` 的用户态与内核态之间来回拷贝一遍，手机发热掉电非常明显。直接绕过 `VpnService`，手机立马凉快不少。
  4. **运营商营业厅、医保与政务服务 App**（中国移动/联通/电信、交管 12123、个人所得税）：这类 App 经常强校验运营商直连网络和本机号码一键登录。
  5. **国内网游与手游加速器**：防止与代理的 UDP 转发打架导致丢包跳 Ping。

- **白名单模式（仅代理 / Include）——适合极致省电与轻度使用**  
  默认整机 99% 的国内 App 完全不经过代理，只手动勾选十几个真正需要出外网的海外 App（如 Chrome、Telegram、X、YouTube、ChatGPT、Instagram、Spotify、Google Play 商店等）。
  - **白名单必踩大坑**：很多海外 App 的消息推送、登录验证码和内购校验强依赖谷歌底层组件。如果你只勾了 ChatGPT 和 Google Play 商店，却忘了勾选 **`Google Play 服务（Google Play Services）`**、**`Google 服务框架（Google Services Framework）`** 和 **`Google 账号管理程序`**，就会出现 Play 商店一直转圈下不动、或者 ChatGPT 死活登不上去的诡异现象。开白名单时务必把这三个系统组件一并勾上（在分应用列表右上角开启“显示系统应用”即可找到）。

### 3. 手机开个人热点共享代理的真相

经常有人出门在外用笔记本或者 Switch 连手机的 Wi-Fi 热点，以为手机上开了 `FlClash` 或 `v2rayNG`，连上热点的电脑就能跟着翻出去。结果一试发现电脑根本打不开 Google。

原因依然在 `VpnService`：Android 的热点共享流量走的是系统内核的路由转发（tethering），默认**完全绕过**用户态的 `VpnService` 虚拟网卡。想要让连热点的副机也走手机上的代理，有两条路：

1. **免 Root 通用方案（HTTP/SOCKS5 局域网共享）**：
   - 在手机的 `CMFA` / `FlClash` / `v2rayNG` 设置中，打开 **“允许来自局域网的连接（Allow LAN）”**，记下客户端的混合代理端口（例如 `7890` 或 `10809`）；
   - 打开手机个人热点，让电脑、iPad 或 Switch 连上这个热点；
   - 在副机上查看热点分配的网关 IP（安卓热点网关通常固定为 `192.168.43.1` 或 `192.168.x.1`，可在副机 Wi-Fi 详情里看到路由器/网关地址）；
   - 在副机的 Wi-Fi 设置里把代理改为“手动”，服务器填手机的热点网关 IP，端口填客户端的代理端口，保存即通。
2. **已 Root 设备方案**：如果手机已经 Root，直接安装开源的 `VPN Hotspot` 应用，可以一键通过底层 `iptables` 把热点接口的流量透明转发进 `tun0`，连热点的任何设备都无需手动填代理端口。

### 4. Android “私人 DNS”冲突与 5G 网络 IPv6/UDP 暗坑

- **私人 DNS（Private DNS）劫持冲突**：Android 9 以后在 `设置 -> 网络和互联网 -> 私人 DNS` 里默认有“自动”或用户手动填入的 DoT 地址（如 `dns.alidns.com`、`dns.google`）。一旦你手动指定了某个 DoT 服务器，系统在把流量送进 `VpnService` 之前，可能会抢先通过 853 端口直接发起加密 DNS 查询。这会导致客户端的 `Fake-IP` 映射机制彻底失效，表现为“节点测速 30ms，但所有网页都打不开”或者“分流全乱了”。排障第一准则：**把系统私人 DNS 设为“关闭”或“自动”**，让代理内核的 DNS 模块全权接管。
- **5G 蜂窝网络下的 IPv6 回退卡顿与 UDP 限速**：国内三大运营商的 5G 蜂窝网络早已默认分配公网 IPv6，但不少机场的落地节点只有 IPv4 出口。如果客户端开了 IPv6 转发，App 拿到 AAAA 记录后傻傻地等 IPv6 握手超时 5–10 秒再回退到 IPv4，体感就是“每个网页都要先白屏转圈好几秒才唰一下出来”。此外，部分地区运营商基站在晚高峰对大流量 UDP 存在严厉的 QoS 限速，如果你发现连着 Wi-Fi 用 Hysteria2 飞快，一出门切 5G 就疯狂断流，在手机端果断关闭客户端的 IPv6 开关，并切回基于 TCP 承载的 [VLESS-Reality 或 Trojan](/protocols/vless/) 节点，往往立刻恢复流畅。

---

## 六、实战配置参考：Mihomo (CMFA / FlClash) 移动端省电覆写模板

机场下发的默认 YAML 配置大多是按电脑端“插着电源、连着千兆网线”的思路写的：日志开着 `info` 狂写闪存，IPv6 开着，每 60 秒对着几十个节点发一轮 `url-test` 健康检查。这套配置扔到手机上，熄屏放口袋里一上午都能掉 20% 的电。

下面是一份经过长期真机实测的移动端 Mihomo 调优核心片段（可在 CMFA 的覆写或 FlClash 的覆写脚本中按需合并）：

```yaml
# Android 移动端 Mihomo (CMFA / FlClash) 省电与稳定调优参考
mixed-port: 7890
allow-lan: false              # 平时不开热点共享时保持 false，减少暴露面
mode: rule
log-level: warning            # 务必设为 warning 或 error，大幅减少后台磁盘 I/O 与唤醒
ipv6: false                   # 蜂窝网络下建议关闭，避免落地无 IPv6 导致的首包超时卡顿
unified-delay: true           # 统一延迟计算，去除握手差异，测速更贴近真实体感
tcp-concurrent: true          # 多 IP 并发连接，改善移动弱网下的首包响应

sniffer:
  enable: true                # 开启域名嗅探，防止部分原生 App 直接连 IP 绕过域名分流
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]

dns:
  enable: true
  enhanced-mode: fake-ip      # 移动端首选 fake-ip，零本地等待延迟且彻底防污染
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"            # 放行语音通话与游戏的 STUN 穿透
    - "+.push.apple.com"
    - "+.miui.com"            # 避免干扰国产系统云服务与推送通道
    - "+.hicloud.com"
    - "localhost.ptlogin2.qq.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  proxy-server-nameserver:
    - https://doh.pub/dns-query
```

**移动端最立竿见影的省电参数：`lazy: true`**  
检查一下你机场订阅里的 `url-test` 或 `fallback` 策略组。如果里面没写 `lazy: true`，内核就会严格按照 `interval`（比如每 300 秒）定时唤醒手机基带和 CPU，挨个给几十个节点发测速请求——哪怕你手机锁屏在床头睡大觉，它也在通宵测速。给自动测速策略组加上 `lazy: true` 并将 `interval` 调到 `600` 秒后，只有在真正有流量命中该策略组时它才会触发后台测速；手机熄屏没流量时，整个测速任务彻底进入休眠，待机耗电几乎和没开代理一样。

---

## 七、国产 Android ROM 后台保活与 Root 透明代理边界

如果你用的是原生 Pixel 或海外版三星，装完客户端基本不用管保活；但如果你用的是国内主流品牌手机，**遇到“亮屏好好的、锁屏十分钟微信消息还在弹、Telegram 和浏览器却断流了”，90% 不是机场节点挂了，而是系统把你的代理进程冻死了。**

### 1. 各大国产 ROM 保活必做清单

虽然各家菜单名字略有不同，但核心都要打通四道关卡：**电池无限制 + 允许自启 + 多任务加锁 + 常驻通知栏**。

- **小米 HyperOS / MIUI**：
  1. 长按代理客户端图标 -> `应用信息` -> `省电策略`，改成 **无限制**；
  2. 打开 **自启动**（同时在权限里确认允许后台弹出/关联启动）；
  3. 上滑进入最近任务界面，长按客户端卡片，点击 **小锁头** 锁定后台；
  4. 尽量别点桌面那个“一键加速”火箭，或者在手机管家的加速白名单里把代理客户端加进去。
- **华为 HarmonyOS**：
  1. 进入 `设置 -> 应用和服务 -> 应用启动管理`，找到代理客户端，**关闭“自动管理”**；
  2. 在弹出的手动管理窗口里，把 **允许自启动、允许关联启动、允许后台活动** 三个开关全部打开；
  3. 在多任务界面向下滑动客户端卡片，看到右上角出现锁头图标即锁定成功。
- **OPPO ColorOS / 一加 / 真我**：
  1. `应用信息 -> 耗电管理`，打开 **允许完全后台行为** 与 **允许应用自启动**；
  2. 多任务界面点击卡片右上角三个点 -> 选择 **锁定**；
  3. 如发现夜间深度休眠仍被断网，可在电池高级设置中关闭“睡眠待机优化”。
- **vivo OriginOS / iQOO**：
  1. `设置 -> 电池 -> 后台耗电管理`，找到客户端设为 **允许后台高耗电**；
  2. 在 i 管家 -> 应用管理 -> 权限管理 -> 自启动里放行该客户端；
  3. 多任务卡片下拉加锁。

### 2. 慎用系统设置里的“阻止不使用 VPN 的连接”

在 Android 原生 `设置 -> 网络和互联网 -> VPN` 里，点开代理客户端旁边的小齿轮，你会看到两个看起来很诱人的开关：**“始终开启的 VPN（Always-on VPN）”** 和 **“阻止不使用 VPN 的连接（Block connections without VPN）”**。

- 开启“始终开启的 VPN”本身有助于系统拉起意外退出的客户端，可以按需尝试；
- 但**千万不要轻易打开“阻止不使用 VPN 的连接”**！一旦打开它，只要你的机场订阅过期、客户端在后台更新重启、或者你在地铁里需要临时关掉代理连一下地铁免费 Wi-Fi 的认证网页，整台手机就会彻底断网，连进机场官网续费都打不开，必须先回到系统 VPN 设置里把它关掉才能恢复网络。

### 4. Android “耗电排行第一”的误解与真实耗电拆解

很多用户刚在安卓手机上用了一周 `CMFA`、`FlClash` 或 `v2rayNG`，打开 `设置 -> 电池 -> 应用耗电排行`，吓了一跳：代理客户端赫然排在第一位，显示耗电占比 30% 甚至 40%。很多人因此以为代理软件在后台疯狂偷跑 CPU，其实这背后藏着一个 Android 系统统计机制的“背锅真相”。

当所有应用的数据包都经过 `VpnService`（`tun0`）转发时，最终唤醒手机 5G/Wi-Fi 射频基带向基站收发数据的进程是代理客户端本身。Android 系统的电量统计模块无法把这部分射频功耗精准拆分回原来的浏览器、YouTube 或 B 站，于是**直接把所有经由虚拟网卡发出的网络基带耗电，一股脑记在了代理客户端的账上**。哪怕你只是开着代理刷了两小时 B 站和抖音，电池统计里也只会显示 `FlClash` 耗了 25% 的电。

怎样区分“系统统计背锅”和“代理真的在异常费电”？看两个指标就够了：
- **看熄屏待机掉电**：如果手机睡前充到 100%，开着代理放一晚上（8 小时无操作），早上起来只掉了 3%–5%，说明代理非常健康，白天的排行第一纯属替视频和社交 App 背锅；如果熄屏一晚掉了 15%–20%，那就是真的异常唤醒。
- **真正导致异常费电的三大元凶**：第一是 `url-test` 没开 `lazy: true` 导致通宵唤醒基带测速；第二是没在分应用代理里排除 B 站、抖音、百度网盘等国内大流量 App，导致大量本该直连的高码率视频流反复在用户态和内核态之间拷贝（手机明显发烫）；第三是在地铁、地下车库等弱网环境下挂着 Hysteria2 这类基于 UDP 的激进发包协议，信号一抖就疯狂重传。按前文排除国内视频 App 并开启 `lazy: true` 后，真实额外续航损耗通常可以控制在全天 3%–6% 以内。

### 5. 酒店/机场/校园网 Wi-Fi 认证页（Captive Portal）打不开怎么办

出门住酒店、候机或者连学校校园网时，连上 Wi-Fi 本该弹出一个输入手机号或学号的认证登录页，但开着代理客户端时经常卡死打不开，系统右上角 Wi-Fi 图标一直挂着一个感叹号。

这是因为代理内核劫持了系统的网络连通性探测域名（如 `connectivitycheck.gstatic.com`、`captive.apple.com`）或者把酒店内网认证网关的域名解析成了 `198.18.x.x` 假 IP。最快的处理方式是：**连公共 Wi-Fi 需要网页认证时，先顺手在通知栏点一下暂停代理，等认证页面弹出来输完密码、确认能正常打开国内网页后，再把代理开关点回来**。如果长期在固定校园网使用，记得把校园网认证系统的域名或 IP 加入 `fake-ip-filter` 和 `DIRECT` 直连规则，并在客户端的“绕过局域网”选项保持开启状态。

### 6. 进阶话题：Root 手机上的透明代理（`Box4Magisk` / `Box4KernelSU`）

极客圈里还有一套玩法：给手机 Root 后，直接刷入 `Box4Magisk` 或 `Box4KernelSU` 模块，在系统底层直接以 root 权限跑 Mihomo 或 sing-box，配合 `iptables`/`nftables` TProxy 实现真正的系统级透明代理。

它的好处很诱人：状态栏不再出现那个烦人的小钥匙 VPN 图标、不占用系统唯一的 `VpnService` 通道（可以同时开公司 VPN 或 AdGuard）、手机开个人热点给其他设备也能直接透明翻墙，而且省去了 `VpnService` 的用户态拷贝开销。但代价同样现实：**解锁 Bootloader 和 Root 会直接触发国内银行 App、云闪付、微信指纹支付以及 Google Play Integrity 的风控检测**，需要长期花精力维护隐藏模块（Zygisk / PlayIntegrityFix / Shamiko）。对 95% 的主力机用户来说，完全没必要为了代理去给日常主力手机 Root，用好免 Root 的 `CMFA` / `FlClash` / `v2rayNG` 配合分应用代理已经足够省心。

---

## 八、延伸场景：Android TV 电视盒子部署与多订阅安全管理

除了手机和平板，不少家庭用户还会把目光投向客厅里的索尼电视、NVIDIA Shield TV、小米盒子或当贝投影仪（本质都是 Android TV 系统）。

### 1. Android TV 电视盒子装客户端的现实坑

直接在电视或盒子上装手机版代理 APK，通常会撞上三个非常折磨人的体验问题：
- **遥控器焦距漂移，根本点不到按钮**：绝大多数手机客户端没有专门适配电视遥控器的方向键（D-Pad）焦点导航，打开软件后按遥控器上下左右毫无反应，或者完全点不到右上角的“添加订阅”加号。如果一定要在电视上直装，`v2rayNG` 的列表式布局对遥控器相对友好，或者配合插一个无线鼠标 / 手机安装“悟空遥控器/虚拟鼠标”完成一次性配置。
- **输入 90 个字符的订阅链接极其痛苦**：千万别拿电视遥控器一个字母一个字母敲机场订阅链接。标准偷懒姿势有两种：要么在电脑上用 `adb connect <电视IP>:5555` 连上电视，直接通过 `adb shell input text` 粘贴链接；要么选用支持“扫码导入”或“局域网网页后台配置”的客户端（部分客户端支持在电视端生成二维码，手机扫码把配置推送过去）。
- **低内存电视盒子极易 OOM 闪退**：很多国产电视和低价盒子只有 2GB 甚至 1.5GB 内存，开着 4K YouTube 或 Netflix 时后台代理进程随时会被系统杀掉。如果家里有长期看流媒体电视的需求，最治本的方案其实**不是在电视上装 App**，而是在客厅放一台廉价的 [Linux 旁路由](/clients/linux/)（或 OpenWrt 软路由），电视本身什么都不装，只把 Wi-Fi 网关指向旁路由，稳定度和画质加载速度能甩直装方案两条街。

### 2. 多机场订阅管理与订阅安全红线

不少进阶安卓用户手里同时捏着两家机场（比如一家主力专线机场用来办公和看 AI，一家便宜大流量机场用来刷 4K 视频），在手机端管理多订阅时注意两条原则：
- **优先用客户端自带的多配置切换或 `proxy-providers` 聚合**：在 `v2rayNG` 里可以通过“订阅分组”分别维护两家机场，互不干扰；在 `CMFA` / `FlClash` 里既可以建多个配置文件随时一键切换，也可以写一份本地聚合配置，通过 `proxy-providers` 把两家机场的节点动态拉进同一个策略组界面。
- **绝不把机场订阅链接贴进来源不明的公共在线转换网站**：如果你买的是只提供 Base64 链接的小机场，想在 `CMFA` 或 `FlClash` 里用，尽量先看机场后台有没有原生提供 Clash/Mihomo 订阅入口；如果非要转换格式，请优先使用 `Hiddify` 这种在手机本地完成转换的客户端，或者自己部署开源的 `Sub-Store`，千万别随手在搜索引擎搜一个陌生在线 `subconverter` 把带 Token 的订阅链接交出去——那等于把你机场账号的钥匙明文送给了陌生服务器，轻则流量被盗刷，重则账号被封。

---

## 九、Android 常见故障快速排查清单

遇到连不上、慢或者断流时，先对照下面这张表逐项核对，绝大多数问题三分钟内就能定位：

| 故障现象 | 最常见根因 | 排查与实操解决步骤 |
| :--- | :--- | :--- |
| **订阅导入报错 / 拉取超时** | 订阅域名被本地宽带或基带阻断，或订阅格式与客户端不匹配 | 切换 Wi-Fi 与 5G 数据再试；确认 `v2rayNG` 导入的是 Base64 链接而不是 Clash YAML；若机场订阅域名被墙，先连一个已有可用节点开启代理后再点“更新订阅”，更多思路见 [故障排查手册](/troubleshooting/)。 |
| **节点测速几十毫秒，网页却打不开** | 测速用的是纯 TCPing（只测到中转入口），或系统“私人 DNS”冲突、手机时间偏差 | 在客户端里改用 **URL Test（真连接测试）** 替代纯 TCPing；关闭系统“私人 DNS”；确认系统时间开启了“自动设置时间与时区”（时间偏差超 90 秒会导致 VMess 与 TLS 握手直接失败）。 |
| **亮屏丝滑，锁屏几分钟就断流** | 国产 ROM 后台冻结、墓碑机制或 Doze 休眠断网 | 严格按第七节完成“电池无限制 + 自启动 + 多任务加锁”，并确认客户端通知栏常驻通知没有被手动屏蔽。 |
| **开启代理后国内银行/支付 App 闪退或报错** | 金融 App 检测到本地 VPN 状态或代理特征触发风控 | 直接在客户端“分应用代理”的排除列表中勾选所有银行、证券、支付和政务类 App，让它们彻底绕过 `VpnService`。 |
| **从 Wi-Fi 走到户外切 5G，或者出地铁后假死** | 底层网络接口切换时，旧的 TCP/UDP 会话（尤其是 Hysteria2/QUIC）僵死未及时重建 | 手动点一次断开再重连即可立刻恢复；检查客户端设置中是否开启了“网络变化时自动重置连接”，或优先将主力策略组设为 TCP 协议节点。 |
| **Google Play 商店一直转圈下载不了 App** | 白名单分应用漏选了谷歌底层服务，或当前节点被 Google 风控限制下载 | 检查分应用列表是否已勾选 `Google Play 服务` 与 `Google 服务框架`；尝试将节点从美国/香港切换至新加坡或日本原生节点，再清理 Google Play 商店缓存重试。 |

---

## 十、延伸阅读与相关条目

- 偏好极致轻量化与单节点省电方案？继续阅读 [v2rayNG 完整指南](/clients/v2rayng/)。
- 想彻底搞懂 CMFA 与 FlClash 背后的策略组、嗅探与规则语法？请查阅 [Clash 生态完整指南](/clients/clash/) 与 [Clash Meta / Mihomo 知识百科](/clients/clash-meta/)。
- 对 Hiddify 和 SFA 背后的下一代统一内核感兴趣？请阅读 [sing-box 完整指南](/clients/sing-box/)。
- 手里同时有 iPhone 或 iPad，想对比苹果生态的选型差异？请直达 [iPhone / iOS 机场客户端指南](/clients/ios/) 与 [全平台客户端索引与兼容矩阵](/clients/)。
