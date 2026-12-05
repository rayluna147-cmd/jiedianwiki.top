---
title: "Clash Verge Rev 完整百科：Mihomo 内核、服务模式、TUN 与全局覆写脚本"
shortTitle: "Clash Verge Rev"
description: "Clash Verge Rev 旗舰实战百科：深度解析 Tauri + Rust 轻量架构、Mihomo 内核更新、Service Mode 服务模式与 TUN 虚拟网卡原理、全局扩展覆写（Merge 与 JavaScript 脚本）实战范例，以及 DNS 调优与全平台高频故障排查。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-07"
primaryKeyword: "Clash Verge Rev"
secondaryKeywords:
  - "Clash Verge教程"
  - "Clash Verge服务模式"
  - "Clash Verge TUN"
  - "Clash Verge覆写脚本"
  - "Mihomo客户端"
answerFirst: "Clash Verge Rev 是原版 Clash Verge 的社区持续维护版本，也是 2026 年 Windows、macOS 与 Linux 桌面端最具代表性的开源代理客户端。它采用 Tauri（Rust）框架构建，内置现代 Mihomo（原 Clash.Meta）内核，以极低内存占用、原生 Service Mode 服务模式（免管理员权限无缝开关 TUN 虚拟网卡）以及强大的 YAML/JavaScript 全局覆写能力，成为告别已停更的 Clash for Windows 后的绝对主力替代方案。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "clash-verge-rev/clash-verge-rev Official GitHub Repository"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    type: "official"
    note: "Clash Verge Rev 官方代码库与全平台 Releases 发布页。"
  - title: "Clash Verge Rev Official Documentation"
    url: "https://www.clashverge.dev/"
    type: "official"
    note: "官方使用文档，涵盖服务模式安装、全局扩展脚本与配置覆写说明。"
  - title: "MetaCubeX/mihomo Official Wiki"
    url: "https://wiki.metacubex.one/"
    type: "official"
    note: "Clash Verge Rev 底层内置的 Mihomo 内核完整配置与协议规范。"
faqs:
  - question: "Clash Verge 和 Clash Verge Rev 有什么区别？应该下载哪一个？"
    answer: "原版 Clash Verge（zzzgydi/clash-verge）已停止活跃维护；Clash Verge Rev（clash-verge-rev/clash-verge-rev）是社区接棒重构并持续迭代的正统延续版本，界面、内核兼容性、服务模式稳定性与覆写体验都大幅领先。请认准官方仓库 clash-verge-rev/clash-verge-rev 下载。"
  - question: "什么是 Clash Verge Rev 的“服务模式（Service Mode）”？为什么必须安装它？"
    answer: "在 Windows 和 macOS 上，开启 TUN 虚拟网卡需要操作系统管理员/Root 权限。如果直接以普通权限启动客户端，TUN 开关将无法启用；如果每次右键“以管理员身份运行”，开机自启和系统托盘交互又非常不便。服务模式会在后台注册一个极轻量的系统守护服务，专门负责以提权状态托管 Mihomo 内核，从此普通权限启动也能一键丝滑开关 TUN 模式。"
  - question: "为什么每次更新机场订阅后，我手动修改的配置文件都被覆盖还原了？"
    answer: "这是正常机制——订阅更新会重新拉取机场远端 YAML 覆盖本地缓存。因此绝对不要直接编辑机场原订阅文件，而应该使用 Clash Verge Rev 内置的“全局扩展配置（Merge）”或“全局扩展脚本（Script）”，所有自定义规则、DNS 优化和策略组会在每次订阅更新后自动叠加上去，永不丢失。"
  - question: "Clash Verge Rev 默认的代理端口是多少？和旧版 Clash for Windows 一样吗？"
    answer: "Clash Verge Rev 的默认混合端口（Mixed Port）是 7897，而早已停更的 Clash for Windows 默认是 7890。你在配置 Git、终端环境变量、SwitchyOmega 或 Telegram 代理时，请留意客户端“设置 → Clash 设置 → 端口设置”中显示的实际端口号，也可以按个人习惯自行改为 7890。"
  - question: "如何在 Clash Verge Rev 中更新 Mihomo 内核以支持 AnyTLS 等最新协议？"
    answer: "进入左侧“设置 → Clash 设置 → Clash 内核”，点击内核名称旁的“检查更新”按钮即可在线下载最新稳定版（Release）或测试版（Alpha）Mihomo 内核，更新完成后重启内核即可支持最新协议（如 AnyTLS、VLESS-Reality、Hysteria2）。"
relatedPaths:
  - "/clients/"
  - "/clients/clash/"
  - "/clients/clash-meta/"
  - "/clients/windows/"
  - "/clients/macos/"
  - "/clients/linux/"
  - "/protocols/vless/"
  - "/troubleshooting/"
featured: true
order: 29
---

## 一、为什么 Clash Verge Rev 成为桌面端公认主力？

在原版 Clash 内核与 `Clash for Windows (CFW)` 于 2023 年 11 月永久归档停更后，桌面端开源代理生态经历了一次彻底的重新洗牌。早期的替代品要么沿用笨重的 Electron 框架，要么在跨平台权限管理与配置覆写上体验割裂。**Clash Verge Rev** 则是从原版 `zzzgydi/clash-verge` 仓库接棒重构而来的社区正统延续项目，凭借四项扎实的工程优势，稳居 [Windows](/clients/windows/)、[macOS](/clients/macos/) 与 [Linux](/clients/linux/) 三大桌面平台的装机主力位置。

### 1. Tauri + Rust 带来的轻量底座

传统的 Electron 客户端本质上是在本地打包了一整套 Chromium 浏览器和 Node.js 运行时，即便什么页面都不开，光挂在后台托盘里就能吃掉 250–500 MB 内存，笔记本风扇还时不时起飞。Clash Verge Rev 选择了 **Tauri + Rust** 架构：

- **前端渲染复用系统原生 WebView**：在 Windows 上调用系统自带的 Edge WebView2，在 macOS 上调用 WKWebView，在 Linux 上调用 WebKitGTK。当主窗口关闭退居托盘时，前端进程可以直接释放大部分渲染资源，常驻内存往往只有几十 MB。
- **后端核心逻辑由 Rust 接管**：订阅拉取、YAML 解析合并、IPC 本地管道通信、系统代理注册表/网络服务修改以及服务模式守护，全部由编译型 Rust 二进制完成，启动速度和响应干脆度明显优于基于 JavaScript 的旧式外壳。

### 2. 原生内置且可独立升级的 Mihomo 内核

客户端界面再漂亮，真正负责加解密、分流与转发的是底层内核。Clash Verge Rev 原生搭载 [Mihomo（原 Clash.Meta）内核](/clients/clash-meta/)，开箱即支持 [Shadowsocks 2022](/protocols/ss/)、[Trojan](/protocols/trojan/)、[VLESS + Vision + Reality、Hysteria2、TUIC v5 与 AnyTLS](/protocols/vless/) 等现代协议。更关键的是，它的外壳与内核解耦：当机场率先上线某项新协议或新流控参数时，你不需要苦等整个客户端发大版本，直接在设置里一键在线更新 Mihomo 内核即可跟上。

### 3. 桌面端同类客户端的真实定位差异

很多读者在挑选桌面端软件时，常把 Clash Verge Rev 与其他几款主流开源工具放在一起比较。它们的侧重点其实非常清晰：

| 客户端 | 底层架构与内核 | 核心强项 | 适用人群与场景 |
| :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Tauri (Rust) + Mihomo | 服务模式成熟、Merge/JS 覆写体系工业级、资源占用克制、三端体验高度一致 | 绝大多数 Windows / macOS / Linux 日常主力与开发者首选 |
| **FlClash** | Flutter + Mihomo | 移动端与桌面端 UI 高度统一，界面现代，适合多端同步习惯 | 喜欢跨平台统一视觉、追求轻量开箱体验的用户 |
| **Mihomo Party (Clash Party)** | Electron + Mihomo | 内置大量可视化表单，覆写、DNS、Sniffer 等高级选项几乎都能点鼠标配置 | 不想手写 YAML/JS、希望通过图形界面调校 Mihomo 全参数的玩家 |
| **v2rayN** | .NET / Avalonia + Xray/sing-box | 极致的单节点与多内核调度能力，支持 Xray、sing-box 与 Mihomo 混用 | 习惯自建节点、频繁做协议实验或深度依赖 Xray/sing-box 特性的进阶用户 |

如果你看重的是“装完之后稳定挂机一年不折腾，偶尔写几行脚本就能搞定全机分流与防污染”，Clash Verge Rev 依然是目前综合平衡感最好的选择。

---

## 二、全平台安装细节与首次配置（避坑指南）

### 1. 认准官方来源，远离搜索引擎钓鱼站

由于原版 Clash 生态停更后出现了大量仿冒网站，搜索引擎前列经常充斥着打着“Clash Verge 中文官网”“高速下载站”旗号的推广链接，其中不乏植入了剪贴板劫持木马或盗取钱包插件的二次打包程序。下载 Clash Verge Rev 必须坚持一个原则：**仅从 GitHub 官方仓库 `clash-verge-rev/clash-verge-rev` 的 Releases 页面获取安装包**。

不同操作系统的架构包选择与首次启动避坑要点如下：

- **Windows 平台**：
  - 常规 x86_64 电脑选择 `Clash.Verge_x.x.x_x64-setup.exe`（NSIS 安装包）；Surface 或骁龙 X Elite 等 ARM64 笔记本选择 `arm64-setup.exe`。
  - 如果你希望把软件放在 U 盘或非系统盘，做到所有配置文件和订阅都在程序目录下随身带走，可以下载 `portable` 便携压缩包，或在程序同级目录按官方文档建立 `.config/PORTABLE` 标记文件（注意：便携模式与系统级 Service Mode 搭配使用时，路径权限需确保 SYSTEM 账户可读）。
  - 极少数精简版 Windows 10/11 删掉了系统内置的 WebView2 组件，会导致双击启动后白屏或无响应，此时只需从微软官网补装 `Microsoft Edge WebView2 Runtime` 常青版即可恢复。
- **macOS 平台**：
  - M1 / M2 / M3 / M4 芯片务必选择 `aarch64.dmg`，旧款 Intel 芯片选 `x64.dmg`。选错架构虽然能靠 Rosetta 2 勉强跑起来，但会平白增加 CPU 译码开销和内存占用。
  - 若从 GitHub 直接下载的未公证版本在首次打开时被系统提示“已损坏，无法打开”或“无法验证开发者”，不要误以为安装包真的损坏。打开终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 移除隔离属性后再启动即可。
- **Linux 平台**：
  - Ubuntu / Debian / Linux Mint 优先用 `.deb` 包（`sudo apt install ./Clash.Verge_*.deb`），能自动补齐 `libwebkit2gtk` 等动态库依赖；Fedora / RHEL 系选 `.rpm`；Arch Linux 用户可直接通过 AUR 安装。
  - 使用 `.AppImage` 时，较新的 Ubuntu 22.04/24.04 默认未安装 `libfuse2`，如果双击没反应，在终端执行查看报错，通常补装 `libfuse2` 并赋予 `chmod +x` 权限即可运行。

### 2. 导入机场订阅与自动更新策略

安装完成并启动后，导入订阅的正确姿势远不止“粘贴链接点导入”这么简单：

1. 点击左侧导航栏的 **订阅（Profiles）**，将机场后台复制的 **Clash / Mihomo 专用订阅链接** 粘贴到顶部输入框，点击 **导入（Import）**。
2. 订阅卡片出现后，右键点击该卡片选择 **编辑信息（Edit Info）**，重点检查三项字段：
   - **更新间隔（Update Interval）**：建议填入 `1440`（单位为分钟，即每 24 小时自动静默更新一次）。机场经常在深夜更换入口中转 IP 或新增节点，不设自动更新很容易隔两周突然全线超时。
   - **User-Agent**：默认客户端会自动携带 `clash-verge/vX.X.X` 或 `clash.meta` 标识。有些老旧机场面板只认特定 UA 才下发 VLESS/Hysteria2 节点，如果导入后发现节点数量比网页端少，可以在这里显式覆盖为 `clash.meta` 或 `mihomo`。
   - **订阅流量与到期显示**：只要机场响应头返回了标准的 `subscription-userinfo` 字段，卡片底部就会直接渲染已用流量、总流量与到期时间，不用每次再去翻机场网页。
3. 如果当前电脑本地完全无法直连拉取机场订阅域名（提示连接超时或 TLS 复位），可以在输入框右侧或编辑信息里勾选 **使用系统代理更新**（前提是先连上了一条能用的旧节点）或让机场提供最新的防屏蔽备用订阅域名。

---

## 三、核心底座：Service Mode（服务模式）与 TUN 虚拟网卡深度拆解

新手从旧版客户端迁移到 Clash Verge Rev 时，最容易困惑的两个开关就是 **系统代理（System Proxy）** 和 **虚拟网卡模式（TUN Mode）**，以及那个带着小盾牌图标的 **服务模式（Service Mode）**。把这三者的底层关系摸透，你就能解决桌面端 80% 的“为什么浏览器能上，但终端/游戏/桌面 App 没反应”的问题。

### 1. 系统代理 vs TUN 虚拟网卡：本质区别在哪？

- **系统代理（System Proxy）**：它只是往操作系统的全局设置里写入一行 `127.0.0.1:7897` 的 HTTP/HTTPS 代理地址。遵循系统代理规范的软件（Chrome、Edge、Safari、部分桌面应用）会乖乖把流量发给这个本地端口；但大量命令行工具（`git`、`curl`、`ssh`、`pip`、`go get`）、UWP 应用、桌面游戏、Discord 语音、WSL2 虚拟机以及 Docker 容器，**根本不理会系统代理设置**，它们会直接走本地网卡直连出去，最终超时失败。
- **虚拟网卡模式（TUN Mode）**：它在操作系统内核网络栈里虚拟出一张名为 `Meta` 或 `utun` 的三层网络接口，并通过修改系统默认路由表（`auto-route`），把整台电脑上所有 TCP 和 UDP 数据包在 IP 层统一劫持进 Mihomo 内核，再由规则引擎统一决定直连还是走代理。开启 TUN 后，无论是命令行、游戏客户端、IDE 插件还是安卓模拟器，全机流量都会无死角地服从你的分流规则。

### 2. 为什么必须先装 Service Mode（服务模式）？

在 Windows、macOS 和 Linux 上，创建虚拟网卡和改写全局路由表都属于高危特权操作，操作系统严格要求进程必须具备管理员（Administrator / Root）或 `CAP_NET_ADMIN` 权限。

如果不安装服务模式，你只有两种憋屈的做法：要么每次手动右键“以管理员身份运行”（这会导致 Windows 开机自启失效，且拖放文件到高权限窗口会被 UAC 拦截），要么在 macOS 上每次开关 TUN 都弹密码框输一次开机密码。

**Service Mode 的解法非常优雅**：它在后台向操作系统注册一个体积极小、常驻运行的守护服务：
- 在 **Windows** 上，注册为名为 `clash_verge_service` 的系统服务（运行身份为 `LocalSystem`），通过本地命名管道/回环接口与普通权限的前端界面通信；
- 在 **macOS** 上，通过 `launchd` 注册 `LaunchDaemon` 后台守护进程；
- 在 **Linux** 上，通过 `systemd` 注册守护单元（`clash-verge-service.service`）。

安装步骤很简单：进入左侧 **设置 → Clash 设置 → 服务模式**，点击右侧盾牌图标并选择 **安装（Install）**，通过系统 UAC 或密码授权后，盾牌变为绿色实心即表示守护服务已接管内核。从此你的主界面只需普通权限开机自启，点击 TUN 开关就能秒级生效，再也不用折腾管理员弹窗。

### 3. TUN 网络栈（`stack`）怎么选？

Mihomo 的 TUN 模块提供三种用户态/内核态网络栈：`system`、`gvisor` 和 `mixed`。
- **`system`**：完全依赖系统原生网络栈处理 TCP/UDP，吞吐量最高、CPU 占用最低，适合千兆宽带跑满速下载；但在部分 Windows 网卡驱动或复杂防火墙环境下，UDP 转发偶发兼容性问题。
- **`gvisor`**：使用 Google 开源的用户态网络栈，跨平台兼容性和隔离性极佳，但高并发下载时 CPU 占用偏高、峰值带宽略逊于 `system`。
- **`mixed`（强烈推荐默认）**：取两者之长——用 `system` 栈处理 TCP（保证大文件下载与视频缓冲的满速性能），用 `gvisor` 栈处理 UDP（保证 QUIC、DNS 与游戏语音的高兼容性）。

### 4. 与 WSL2、Docker、Tailscale 与公司 VPN 共存时的路由避坑

开发者电脑上往往同时跑着一堆虚拟网络组件，一旦开启 TUN，最容易出现“宿主机能上网，WSL2 彻底失联”或“Tailscale 组网连不上公司内网机器”的冲突。解决这类问题不需要关掉 TUN，只需在覆写配置里做好路由排除与精细配置：

1. **排除私网与组网网段**：在 `tun.route-exclude-address` 中明确排除局域网网段（`192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`）以及 Tailscale/CGNAT 专属网段（`100.64.0.0/10`）。这样访问 NAS、打印机或 Tailscale 节点时，数据包根本不会进 TUN 网卡，直接走原始路由直达。
2. **WSL2 协同技巧**：在 Windows 11 22H2 及以上版本中，最省心的做法是在用户目录 `C:\Users\<用户名>\.wslconfig` 中开启镜像网络模式：
   ```ini
   [wsl2]
   networkingMode=mirrored
   dnsTunneling=true
   autoProxy=true
   ```
   开启 `mirrored` 后，WSL2 与 Windows 宿主机共享同一套网络接口与回环地址，搭配 Clash Verge Rev 的 TUN 模式几乎可以实现零配置无缝透明代理。
3. **企业 VPN / 游戏加速器冲突原则**：像 Cisco AnyConnect、GlobalProtect、EasyConnect 或 UU/雷神加速器这类软件，同样会在系统里创建虚拟网卡并抢夺默认路由 `0.0.0.0/0`。**两张抢默认路由的虚拟网卡绝对不要同时开启**。需要连公司 VPN 时，关闭 Clash Verge Rev 的 TUN 开关，仅保留系统代理给浏览器使用，或者干脆把公司内网业务放进独立虚拟机。

---

## 四、工业级全局覆写体系：Merge、Script 与分层执行顺序

绝大多数机场为了兼容老旧客户端，默认下发的 YAML 订阅往往相当粗糙：DNS 配置简单粗暴（容易导致国内 CDN 绕路或海外解析泄漏）、缺少 AI 平台与开发工具的精细规则、甚至把大量失效或高倍率节点堆在同一个分组里。

如果你直接点开订阅卡片选“编辑文件”去手动改 YAML，**下次订阅一更新，你的全部修改就会被远端拉回的新文件无情冲掉**。Clash Verge Rev 真正让老玩家爱不释手的设计，是它那套层次分明、永不被订阅更新抹除的覆写引擎。

### 1. 理解四层叠加顺序

当你激活某一份订阅时，Clash Verge Rev 并非直接把原文件喂给 Mihomo 内核，而是按以下严格顺序在内存中动态合成最终的 **运行时配置（Runtime Config）**：

1. **原始订阅文件**：机场远端拉取的基准 YAML（节点、基础策略组、基础规则）。
2. **单订阅绑定的扩展配置（Merge）与扩展脚本（Script）**：右键单张订阅卡片可独立挂载，仅对该订阅生效（例如只给你的“独享落地 IP 订阅”套用特定规则）。
3. **全局扩展配置（Global Merge YAML）**：对所有订阅生效的声明式增量合并。
4. **全局扩展脚本（Global Script JS）**：拥有最高自由度的 JavaScript 函数 `main(config, profileName)`，在前面合并完成后接管整个配置对象，你可以用代码任意增删改节点、动态正则重组策略组、覆写 DNS 与规则集。

### 2. 方案 A：全局扩展配置（Merge YAML）—— 轻量精准改写

如果你只想补几条规则、调优 TUN 参数或开启并发测速，完全不需要写 JavaScript。打开左侧 **订阅 → 右上角“全局扩展配置”**，利用 Clash Verge Rev 专有的 `prepend-*`（插入到头部）与 `append-*`（追加到尾部）语法即可优雅覆盖：

```yaml
# 全局扩展配置 (Merge YAML) 实用范例
unified-delay: true
tcp-concurrent: true
find-process-mode: strict
global-client-fingerprint: chrome

# 在机场原有规则最前方强行置顶高优先级规则
prepend-rules:
  # 公司内网与本地开发域名强制直连
  - "DOMAIN-SUFFIX,internal.company.com,DIRECT"
  - "DOMAIN-SUFFIX,corp.local,DIRECT"
  - "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve"
  - "IP-CIDR,100.64.0.0/10,DIRECT,no-resolve"
  # 常用开发镜像源直连，避免白白消耗机场流量
  - "DOMAIN-SUFFIX,npmmirror.com,DIRECT"
  - "DOMAIN-SUFFIX,mirrors.tuna.tsinghua.edu.cn,DIRECT"
  # 高价值 AI 服务强制走指定策略组（请确保策略组名与你的订阅一致）
  - "DOMAIN-SUFFIX,openai.com,节点选择"
  - "DOMAIN-SUFFIX,chatgpt.com,节点选择"
  - "DOMAIN-SUFFIX,claude.ai,节点选择"
  - "DOMAIN-SUFFIX,anthropic.com,节点选择"

# 精细化 TUN 参数：确保内网、Tailscale 与局域网互访不受影响
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: true
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  route-exclude-address:
    - "192.168.0.0/16"
    - "10.0.0.0/8"
    - "172.16.0.0/12"
    - "100.64.0.0/10"
    - "fc00::/7"
    - "fe80::/10"
```

### 3. 方案 B：全局扩展脚本（JavaScript Script）—— 自动化重构全套规则

当你的需求升级到“换任何一家机场订阅，都自动帮我剔除到期信息伪节点、自动按地区正则生成延迟测速组、自动组装剔除香港的 AI 专用组、自动替换成高可靠防污染 Fake-IP DNS 与 MRS 二进制规则集”时，**全局扩展脚本**就是降维打击级别的武器。

下面这份脚本经过实战打磨，你可以直接复制到 **订阅 → 全局扩展脚本** 中并根据自身习惯微调：

```javascript
// Clash Verge Rev 生产级全局扩展脚本
function main(config, profileName) {
  if (!config || !Array.isArray(config.proxies) || config.proxies.length === 0) {
    return config;
  }

  // 1. 统一内核性能与指纹参数
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["find-process-mode"] = "strict";
  config["global-client-fingerprint"] = "chrome";

  // 2. 过滤掉机场常见的非节点信息项（到期时间、剩余流量、官网提示等）
  const infoRegex = /剩余|流量|到期|过期|套餐|官网|重置|失联|防失联|群组|邀请|说明|NOTICE|EXPIRE/i;
  const validProxies = config.proxies.filter((p) => p && p.name && !infoRegex.test(p.name));
  const allNames = validProxies.map((p) => p.name);

  if (allNames.length === 0) {
    return config;
  }

  // 辅助函数：按正则提取地区节点
  const filterBy = (includeRe, excludeRe = null) =>
    allNames.filter((name) => includeRe.test(name) && (!excludeRe || !excludeRe.test(name)));

  const hkNodes = filterBy(/香港|港|HK|Hong\s?Kong/i);
  const jpNodes = filterBy(/日本|日|JP|Japan|Tokyo|Osaka/i);
  const sgNodes = filterBy(/新加坡|狮城|SG|Singapore/i);
  const usNodes = filterBy(/美国|美|US|United\s?States|America/i);
  const twNodes = filterBy(/台湾|台|TW|Taiwan/i);

  // AI 专用节点：自动聚合美、日、新、台，明确排除香港、中国与超高倍率节点
  const aiNodes = filterBy(
    /美国|日本|新加坡|台湾|US|JP|SG|TW|Japan|Singapore|United\s?States|Taiwan/i,
    /香港|HK|中国|CN|倍率|x5|5x|10x/i
  );

  // 3. 构建地区自动测速组（仅在存在对应节点时创建，避免空组报错）
  const regionGroups = [];
  const addUrlTestGroup = (name, nodes) => {
    if (nodes.length > 0) {
      regionGroups.push({
        name,
        type: "url-test",
        url: "https://www.gstatic.com/generate_204",
        interval: 300,
        tolerance: 50,
        proxies: nodes,
      });
    }
  };

  addUrlTestGroup("🇭🇰 香港自动", hkNodes);
  addUrlTestGroup("🇯🇵 日本自动", jpNodes);
  addUrlTestGroup("🇸🇬 新加坡自动", sgNodes);
  addUrlTestGroup("🇺🇸 美国自动", usNodes);
  addUrlTestGroup("🇹🇼 台湾自动", twNodes);

  const regionGroupNames = regionGroups.map((g) => g.name);

  // 4. 重建清晰的策略组体系
  config["proxy-groups"] = [
    {
      name: "🚀 节点选择",
      type: "select",
      proxies: [...regionGroupNames, ...allNames, "DIRECT"],
    },
    {
      name: "🤖 AI 专用",
      type: "select",
      proxies: [
        ...(usNodes.length ? ["🇺🇸 美国自动"] : []),
        ...(jpNodes.length ? ["🇯🇵 日本自动"] : []),
        ...(sgNodes.length ? ["🇸🇬 新加坡自动"] : []),
        ...(twNodes.length ? ["🇹🇼 台湾自动"] : []),
        ...(aiNodes.length ? aiNodes : allNames),
      ],
    },
    {
      name: "💻 开发与代码",
      type: "select",
      proxies: ["🚀 节点选择", ...regionGroupNames, "DIRECT"],
    },
    ...regionGroups,
  ];

  // 5. 启用域名嗅探（防止浏览器自带 DoH 或纯 IP 请求绕过域名规则）
  config.sniffer = {
    enable: true,
    "force-dns-mapping": true,
    "parse-pure-ip": true,
    "override-destination": true,
    sniff: {
      HTTP: { ports: [80, "8080-8880"], "override-destination": true },
      TLS: { ports: [443, 8443] },
      QUIC: { ports: [443, 8443] },
    },
    "skip-domain": ["Mijia Cloud", "+.push.apple.com"],
  };

  // 6. 注入防污染 Fake-IP DNS 引擎
  config.dns = {
    enable: true,
    ipv6: false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": [
      "*.lan",
      "*.local",
      "localhost.ptlogin2.qq.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "+.stun.*.*",
      "+.stun.*.*.*",
      "time.*.com",
      "ntp.*.com",
    ],
    "default-nameserver": ["223.5.5.5", "119.29.29.29"],
    nameserver: ["https://doh.pub/dns-query", "https://dns.alidns.com/dns-query"],
    "proxy-server-nameserver": ["https://doh.pub/dns-query", "https://dns.alidns.com/dns-query"],
  };

  // 7. 挂载轻量化 MRS 二进制规则集，大幅降低内存占用
  config["rule-providers"] = {
    private_domain: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs",
      path: "./ruleset/private_domain.mrs",
      interval: 86400,
    },
    cn_domain: {
      type: "http",
      behavior: "domain",
      format: "mrs",
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs",
      path: "./ruleset/cn_domain.mrs",
      interval: 86400,
    },
    cn_ip: {
      type: "http",
      behavior: "ipcidr",
      format: "mrs",
      url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs",
      path: "./ruleset/cn_ip.mrs",
      interval: 86400,
    },
  };

  // 8. 组装高可读性分流规则（注意 GEOIP/IP 规则务必带 no-resolve）
  config.rules = [
    // 阻断 QUIC 443 可减少部分视频网站在弱网下的代理断流，按需保留
    "DOMAIN-SUFFIX,openai.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,chatgpt.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,oaistatic.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,oaiusercontent.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,claude.ai,🤖 AI 专用",
    "DOMAIN-SUFFIX,anthropic.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,gemini.google.com,🤖 AI 专用",
    "DOMAIN-SUFFIX,github.com,💻 开发与代码",
    "DOMAIN-SUFFIX,githubusercontent.com,💻 开发与代码",
    "RULE-SET,private_domain,DIRECT",
    "RULE-SET,cn_domain,DIRECT",
    "RULE-SET,cn_ip,DIRECT,no-resolve",
    "MATCH,🚀 节点选择",
  ];

  return config;
}
```

### 4. 用脚本注入链式代理（`dialer-proxy`）的实战技巧

如果你手头有一条高纯净度的独享 [住宅 IP](/ip/residential/) 或 [原生 IP](/ip/native/) 自建节点，想用机场的 [IEPL 中转线路](/routes/iepl/) 作为前置入口来给它加速，同样可以在 `main(config)` 里直接注入，省去每次更新订阅后手工粘贴落地节点的麻烦：

```javascript
// 在 main(config) 中追加落地节点，并绑定前置代理组
config.proxies.push({
  name: "🏠 美国住宅落地",
  type: "socks5",
  server: "your-residential-ip.example.com",
  port: 10808,
  username: "your_user",
  password: "your_password",
  udp: true,
  "dialer-proxy": "🇺🇸 美国自动", // 流量先经由机场美国中转组，再由住宅 IP 出口
});
```

### 5. 利用 `profileName` 参数实现多订阅差异化覆写

很多高阶用户会在 Clash Verge Rev 里同时维护两到三份订阅：一份主力 [IEPL 专线机场](/routes/iepl/) 负责日常高频工作与 AI 开发，一份高流量低价备用机场负责大文件下载，再加一份自建 [住宅 IP](/ip/residential/) 节点用于跨境业务。如果一套全局脚本一刀切地覆盖所有订阅，反而会破坏某些专用订阅原本的精细分组。

Clash Verge Rev 传递给全局扩展脚本的第二个参数 `profileName` 正是为此而生——它代表当前激活订阅卡片的名称。你可以用几行条件分支实现“主力订阅全自动重构，备用/专用订阅保持原样只补 DNS”：

```javascript
function main(config, profileName) {
  // 如果当前激活的是“自建独享落地”，只补强安全参数，不重写策略组
  if (profileName && /独享|自建|落地/i.test(profileName)) {
    config["unified-delay"] = true;
    config["tcp-concurrent"] = true;
    return config;
  }

  // 其余商业机场订阅，执行完整的清洗、分组与防污染覆写逻辑
  // ...（接前述主逻辑）
  return config;
}
```

此外，右键任意一张订阅卡片还可以单独选择 **扩展配置（Merge）** 或 **扩展脚本（Script）**。在实际工程习惯里，建议把“所有订阅都需要的通用底盘”（例如防污染 DNS、Sniffer、TUN 排除私网段、AI 域名规则）放在**全局覆写**里，把“只属于某一家机场的特殊修正”（例如屏蔽该机场某条经常抽风的特定线路、或仅在该机场里注入某条 `dialer-proxy` 落地节点）放在**单订阅局部覆写**里。两层各司其职，长期维护起来极其清爽。

### 6. 调试覆写脚本的两个必备动作

写脚本最怕的是“保存之后整个配置报错加载不出来”，或者“看起来没报错，但某条规则就是死活不生效”。每次修改完 Merge 或 Script 后，养成两个排障习惯：
- 右键当前激活的订阅卡片，点击 **测试脚本 / 校验配置**，若有 JavaScript 语法报错、空指针访问或 YAML 缩进错位，弹窗会直接给出报错堆栈与行号；
- 点击订阅卡片右键菜单中的 **运行时配置（Runtime Config）**，你可以像照 X 光一样查看最终喂给 Mihomo 内核的完整 YAML。排查策略组是否为空、某条自定义规则有没有被机场原有规则抢先截胡、以及 `dns` 与 `tun` 字段有没有被意外覆盖，看一眼运行时配置比盲猜十次有效得多。

---

## 五、端口模型、终端代理与开发工具协同

### 1. 为什么端口是 `7897` 而不是 `7890`？

很多从 `Clash for Windows` 迁移过来的老用户，习惯性在终端、Telegram 或浏览器扩展里填入 `127.0.0.1:7890`，结果发现怎么都连不上。原因很简单：为了避免与机器上可能残留的旧版 Clash 实例发生端口冲突，**Clash Verge Rev 将默认的混合端口（Mixed Port，同时承载 HTTP 与 SOCKS5 协议）改为了 `7897`**。

你可以在左侧 **设置 → Clash 设置 → 端口设置** 中查看当前监听的端口，也可以按个人肌肉记忆把它改回 `7890`。修改完端口后，务必重新开关一次“系统代理”，让操作系统把新的端口号写入注册表或网络偏好设置。

### 2. 命令行与开发环境的三种协同姿势

不同开发工具对代理的感知方式截然不同，选对姿势能省去无数莫名其妙的超时报错：

- **全机无感流（推荐日常主力）**：直接安装服务模式并开启 **TUN 模式**。此时 `git clone`、`npm install`、`pip`、`cargo`、`go mod`、`docker pull`、`curl` 以及 Cursor / VS Code 的 AI 插件流量会自动在三层虚拟网卡被接管。尤其对于走 22 端口的 `git@github.com` SSH 拉取代码，普通 HTTP 系统代理完全管不到它，而开启 TUN 后 SSH 流量会被直接按域名/IP 规则送入代理通道，彻底告别漫长的 `ssh: connect to host github.com port 22: Connection timed out`。
- **精细环境变量流（不开 TUN 时）**：如果因为公司 VPN 限制无法开启 TUN，仅靠系统代理时，可以在终端中临时注入代理环境变量：
  - **Windows PowerShell**：
    ```powershell
    $env:HTTP_PROXY="http://127.0.0.1:7897"
    $env:HTTPS_PROXY="http://127.0.0.1:7897"
    ```
  - **macOS / Linux (Zsh / Bash)**：
    ```bash
    export http_proxy=http://127.0.0.1:7897
    export https_proxy=http://127.0.0.1:7897
    export all_proxy=socks5://127.0.0.1:7897
    ```
  - 提示：Clash Verge Rev 的 **设置 → 系统代理 → 复制环境变量** 按钮可以直接把适配当前终端 Shell 的命令复制到剪贴板，随用随贴。如果不想每次打开终端都手动贴，但又怕关掉客户端后终端断网，建议在 `.zshrc` 或 PowerShell Profile 里写一对 `proxy_on` / `proxy_off` 快捷函数按需切换。
- **Git SSH 专属通道（不开 TUN 且需要加速 Git）**：如果必须关闭 TUN 又要走代理拉取 GitHub SSH 仓库，可以在 `~/.ssh/config` 中为 `github.com` 单独指定通过 443 端口与本地 SOCKS5 代理隧道建连：
  ```text
  Host github.com
      Hostname ssh.github.com
      Port 443
      User git
      ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
  ```
  （Windows 下可将 `nc` 替换为 Git 自带的 `connect.exe -S 127.0.0.1:7897 %h %p`。）

### 3. 系统代理绕过列表（System Proxy Bypass）调优

在仅开启系统代理的办公电脑上，很多人会遇到“开了代理之后，公司内网 OA、本地 `localhost:3000` 调试服务或者某些政企 SSO 登录页变慢甚至打不开”的问题。点击 **设置 → 系统代理 → 代理设置**，重点检查 **系统代理绕过（Bypass）** 列表：
- 确保包含 `localhost`、`127.*`、`10.*`、`172.16.*`–`172.31.*`、`192.168.*`、`*.local` 以及你们公司内部域名后缀（如 `*.corp.internal`）。
- 被写入绕过列表的地址会由操作系统直接放行，根本不经过 `127.0.0.1:7897`，既避免本地 Web 开发热更新（HMR/WebSocket）受代理干扰，也能降低代理内核的无谓转发负载。

### 4. 局域网共享（`allow-lan`）与安全边界

想让同一 Wi-Fi 下的 Switch、PS5、Apple TV 或未装代理软件的手机借用电脑的网络，只需在 **设置 → Clash 设置** 中打开 **允许局域网连接（Allow LAN）**，然后把其他设备的 HTTP/SOCKS5 代理指向电脑的局域网 IP（如 `192.168.1.105`）和端口 `7897` 即可（Windows 端注意首次开启时在防火墙弹窗里勾选允许“专用网络”放行）。

但必须牢记一条安全铁律：**带着笔记本去咖啡馆、机场候机厅、酒店或高校公共 Wi-Fi 时，务必关闭 `allow-lan`**。如果确实需要在不受信任的局域网共享代理，必须在 Merge 配置中加上 `authentication: ["user:strong_password"]` 开启账号密码鉴权，防止同网段陌生设备扫描端口免费蹭走你的机场流量，甚至借你的出口 IP 干违规的事。

---

## 六、内核管理进阶、地理数据库与效率工具链

### 1. Mihomo 内核版本策略：Release 稳定版 vs Alpha 测试版

进入左侧 **设置 → Clash 设置 → Clash 内核**，Clash Verge Rev 允许你直接切换或在线升级底层内核，通常提供 `Mihomo`（稳定版）与 `Mihomo Alpha`（前沿测试版）两个分支：
- **生产办公首选 Release 稳定版**：经过社区广泛验证，极少出现内存泄漏或规则解析回归 Bug，适合需要全天稳定挂机的主力机。
- **尝鲜新协议切 Alpha 测试版**：当代理协议圈刚发布新一代特性（例如早期的 AnyTLS、新版 VLESS 加密参数或特定 QUIC 拥塞控制补丁）且你的机场已抢先部署时，临时切换到 Alpha 内核即可第一时间体验，待特性合入正式版后再切回稳定版。

### 2. GeoIP / GeoSite 地理数据库更新与维护

很多规则集依赖本地的 `GeoIP.dat`、`GeoSite.dat` 或 `Country.mmdb` 数据库来判断某个域名或 IP 是否属于中国大陆。如果地理数据库半年不更新，新分配的国内云厂商 IP 段可能会被误判为海外流量白白走代理。在 **设置 → Clash 设置** 中找到 **地理数据更新**，或直接在全局 Merge 中启用内核级自动更新：

```yaml
geodata-mode: true
geo-auto-update: true
geo-update-interval: 24
geox-url:
  geoip: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat"
  geosite: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat"
  mmdb: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb"
```

### 3. 对接外部 Web 面板与全局快捷键

Clash Verge Rev 自身界面已经足够干净，但如果你习惯同时监控实时吞吐曲线、多维度筛选几百条活跃连接、或者在多台设备间统一操作手感，可以在 **设置 → Clash 设置 → 外部控制（External Controller）** 中确认监听地址（默认 `127.0.0.1:9097`）与密钥（`Secret`），随后在浏览器打开开源 Web 面板（如 `Zashboard` 或 `Metacubexd`）填入本地地址和密钥，即可获得更丰富的流量统计与节点批量测试视图。

另外强烈建议在 **设置 → 热键设置（Hotkey）** 里绑定两到三个顺手的全局快捷键，比如用组合键一键开关 **系统代理**、切换 **TUN 模式** 或在 **规则 / 全局 / 直连** 三种模式间秒切。当你需要临时测试某个网站在直连状态下的真实表现，或者联机游戏需要瞬间切回直连时，盲按快捷键比鼠标点托盘找菜单痛快得多。

---

## 七、关键参数调优与“连接（Connections）”排障实战

### 1. 生产环境核心参数速查表

| 设置项 / 字段 | 推荐值 | 工程原理解析 |
| :--- | :--- | :--- |
| **TUN 网络栈 (`stack`)** | `mixed` | TCP 走系统原生栈保证峰值带宽，UDP 走 gVisor 栈保证 QUIC 与游戏语音稳定 |
| **统一延迟 (`unified-delay`)** | `true` | 剔除首次 TCP/TLS 握手的冷启动抖动，测速数值更贴近打开网页与拉流时的真实体感 |
| **TCP 并发 (`tcp-concurrent`)** | `true` | 当域名返回多个 IP（或双栈地址）时并发发起建连并择优保留最快通道，显著缩短首屏白屏时间 |
| **进程匹配 (`find-process-mode`)** | `strict` | 仅在规则里实际用到 `PROCESS-NAME` 时才去查系统进程表，避免无意义的 CPU 开销；若压根不按进程分流可设为 `off` |
| **系统代理绕过列表** | 保留内网段与本机地址 | 确保 `localhost`、`127.*`、`192.168.*`、`10.*` 以及国内常见私有段不绕道代理端口，避免本地 Web 调试卡顿 |
| **静默启动 + 开机自启** | 按需开启 | 配合绿色服务模式，开机后台静默接管网络，不弹主窗口打断工作流 |

### 2. 用“连接（Connections）”面板做精准诊断

很多时候网页打不开、AI 平台提示“所在地区不可用”、或者下载网盘文件莫名其妙耗光了机场流量，根源都不是节点挂了，而是**流量命中了错误的分流规则**。

打开 Clash Verge Rev 左侧的 **连接（Connections）** 页面，它是排查一切分流疑难杂症的显微镜。在顶部搜索框输入目标域名关键词（例如 `openai`、`claude`、`steam` 或 `github`），重点核对四个维度：

1. **Host / 目标域名**：确认内核看到的是真实域名还是纯 IP。如果看到纯 IP 且没触发域名规则，说明需要开启并检查 `sniffer` 域名嗅探。
2. **命中规则（Rule）**：看这条连接究竟是被哪一行规则截胡的。比如明明写了 `openai.com` 走美区，结果面板显示命中了前面某条 `RULE-SET` 或 `MATCH`，说明规则顺序放反了。
3. **实际链路（Chains）**：确认流量最终落在了哪一个具体节点上（例如 `AI 专用 -> 🇺🇸 美国自动 -> 美国洛杉矶 02`）。如果误落到了香港节点，就能立刻锁定是策略组筛选正则没把香港排除干净。
4. **来源进程（Process）**：在开启 TUN 模式下，面板会直接标出具体发起请求的程序文件名（如 `Cursor.exe`、`git.exe`、`qbittorrent.exe`）。你可以直接复制进程名，在 Merge 的 `prepend-rules` 里写一条 `PROCESS-NAME,qbittorrent.exe,DIRECT`，把 BT/PT 下载流量彻底锁定直连，再也不怕跑干机场套餐。

> **高频实用按钮**：现代浏览器与 Electron 桌面端广泛使用 HTTP/2 与 HTTP/3（QUIC）长连接复用。当你切换了一个新节点后，如果发现网页里的出口 IP 还没变、或者页面依然报之前的地区错误，请点击 **连接（Connections）** 页面右上角的 **关闭全部连接** 按钮，强行斩断旧节点上的复用会话，再刷新网页即可立刻生效。

---

## 八、备份、多机同步、目录结构与安全边界

折腾好一套顺手的全局扩展脚本、多份订阅与自定义设置后，重装系统或更换主力电脑时最怕从头再来。Clash Verge Rev 原生内置了非常完善的 **备份与恢复（Backup）** 机制（位于 **设置 → 备份设置**）：

1. **本地 ZIP 一键导出/导入**：会把订阅元数据、全局 Merge、全局 Script、单订阅覆写以及核心设置打包成一个压缩包，离线存进移动硬盘或私人加密网盘，换机后一键还原。
2. **WebDAV 云端同步**：支持对接坚果云、Nextcloud、Alist 等标准 WebDAV 服务。在公司电脑改完一条覆写规则，顺手点一下上传，回家在个人电脑点一下拉取就能保持两边完全一致。

### 1. 摸清本地配置目录结构

遇到极端配置损坏、服务模式异常或需要手工迁移脚本时，点击 **设置 → 打开配置目录（Open Config Dir）** 即可直达本地存储根目录：
- **Windows 默认路径**：`%APPDATA%\io.github.clash-verge-rev.clash-verge-rev`
- **macOS 默认路径**：`~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`
- **Linux 默认路径**：`~/.local/share/io.github.clash-verge-rev.clash-verge-rev`

目录内部结构非常清晰：`profiles/` 存放原始订阅 YAML 与你的覆写脚本文件，`verge.yaml` 保存界面偏好与热键设置，`clash-verge.yaml` 保存混合端口、外部控制等内核基础覆写，`logs/` 则是前端与服务模式的运行日志。如果某次实验性脚本导致软件启动瞬间闪退，直接进入 `profiles/` 备份后删除出问题的脚本文件，重启客户端即可起死回生。

### 2. 利用日志分级（Logs）定位深层报错

当“连接”面板只能看到连接断开，却看不清具体为什么握手失败时，切到左侧 **日志（Logs）** 页面并将日志等级临时调到 `info` 或 `debug`（排查完毕后记得调回 `warning` 或 `info`，避免高频刷屏占用磁盘与 CPU）：
- 看到 `dial tcp ... i/o timeout` 或 `connection refused`：多半是机场中转入口 IP 被墙、服务器宕机，或本地路由器防火墙拦截了该高位端口；
- 看到 `tls: first record does not look like a TLS handshake` 或 `EOF`：通常是节点 TLS 伪装域名（SNI）异常、服务端证书过期，或本地网络存在深度干扰；
- 看到 `invalid user`、`bad timestamp` 或 `AEAD decrypt failed`：几乎可以确定是本机系统时间偏差过大，或者订阅密码已重置但本地未更新订阅。

### 3. 彻底卸载与重装清理步骤

如果遇到跨大版本升级导致服务模式彻底失灵、或者想彻底清空环境重头配置，直接运行卸载程序往往会留下旧的后台服务与配置文件。标准清理顺序是：先在客户端内点击 **服务模式 → 卸载（Uninstall）** 并关闭系统代理与 TUN 开关；再通过系统应用列表卸载主程序；最后手工备份并删除上述本地配置目录。在 Windows 上还可以用管理员 PowerShell 运行 `sc query clash_verge_service` 确认后台服务已彻底注销，确保重装新版本时不会出现“旧服务占着管道、新前端连不上”的幽灵故障。

### 4. 数据隐私与防伪安全底线

备份包里包含了你的完整机场订阅链接（带有认证 Token）以及如果你在脚本里写死的自建节点密码。**切勿把导出的备份压缩包上传到公开 GitHub 仓库或公用网盘**；使用 WebDAV 时务必开启 HTTPS 并使用独立应用专用密码。同时，如果日常需要远程协助或录屏分享，务必先关闭“连接”面板中的敏感内网记录，并在截图订阅页时遮挡真实订阅 URL，避免他人直接盗用你的机场流量额度。

---

## 九、Clash Verge Rev 全平台高频故障深度排查手册

遇到断网、报错或速度异常时，不要盲目卸载重装，按以下真实故障树逐一排查通常 3 分钟内就能定位根因：

| 故障现象 | 常见根因 | 标准排查与解决步骤 |
| :--- | :--- | :--- |
| **导入订阅报错 `error sending request` 或 `tls handshake eof`** | 机场订阅域名被本地运营商阻断、本地网络劫持或证书链异常 | 1. 尝试在导入时切换“使用系统代理”或先连上备用节点再拉取；<br>2. 向机场索取最新防屏蔽备用订阅域名；<br>3. 检查本地是否被安装了代理抓包工具或公司内网代理劫持了 HTTPS；进一步参考 [机场故障排查完整指南](/troubleshooting/)。 |
| **安装服务模式失败，或盾牌一直灰显未连接** | 安全软件拦截了守护服务二进制，或旧版残留服务未卸载干净 | **Windows**：检查火绒、360、Windows Defender 隔离区是否误杀了 `clash-verge-service.exe`，将其加入白名单；先点“卸载服务”，右键以管理员身份运行一次主程序再重新安装。<br>**macOS**：打开 **系统设置 → 通用 → 登录项与扩展**，确认允许 Clash Verge 后台项目运行，必要时重启电脑让 `launchd` 重新加载。 |
| **开启 TUN 模式后网页能开，但局域网 NAS / 打印机 / Tailscale 失联** | 虚拟网卡路由表接管了私网或组网网段 | 在全局 Merge 的 `tun.route-exclude-address` 中补充 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12` 与 `100.64.0.0/10`，保存后重启 TUN 开关。 |
| **所有节点测速全红 `Timeout`，但手机端同款订阅正常** | 电脑系统时钟偏差过大，或 Mihomo 内核版本过旧不支持新协议 | 1. **首查系统时间**（尤其是 Windows + Linux 双系统用户）：误差超过 30–90 秒会导致 SS-2022、VMess 与部分 TLS 握手全线失效，立刻在系统时间设置中同步网络时间；<br>2. 进入 **设置 → Clash 内核** 点击检查更新，升级至最新 Stable/Alpha 版 Mihomo 以支持 AnyTLS 或最新 VLESS 参数。 |
| **关闭客户端后整个电脑彻底打不开任何网页** | 程序异常崩溃或强制杀进程，导致系统代理注册表项残留 `127.0.0.1:7897` | **Windows**：打开“设置 → 网络和 Internet → 代理”，关闭“使用代理服务器”开关。<br>**macOS**：打开“系统设置 → 网络 → 当前 Wi-Fi 详情 → 代理”，取消勾选网页代理与安全网页代理。日常请通过托盘菜单正常点击“退出”而非任务管理器强杀。 |
| **macOS 合盖休眠唤醒后，所有网页卡住约 1–2 分钟或彻底断流** | 休眠期间旧 TCP/QUIC 套接字失效，但内核仍尝试复用半开连接 | 在全局脚本或 Merge 中设置 `keep-alive-interval: 15` 缩短保活探测间隔；唤醒后若偶发卡死，在“连接”页点“关闭全部连接”或快捷键重启一次内核即可瞬间恢复。 |
| **开启 TUN 后部分银行客户端、反作弊游戏或企业软件报错** | 多虚拟网卡路由冲突、Fake-IP 返回 `198.18.x.x` 被校验拦截，或反作弊扫描虚拟网卡 | 先把对应域名加入 `dns.fake-ip-filter` 排除 Fake-IP；若软件对虚拟网卡本身敏感，则在游戏/网银期间关闭 TUN 开关，或按进程名/目标 IP 设置直连规则。 |
| **国内网站（淘宝、B 站、网易云音乐）打开变慢或视频加载转圈** | 订阅自带 DNS 规则缺失导致国内域名被海外 DNS 解析到境外 CDN，或全局模式误开 | 1. 确认右侧运行模式处于 **规则（Rule）** 而非 **全局（Global）**；<br>2. 检查全局扩展脚本中的 `nameserver` 是否指向国内低延迟 DoH（阿里 `dns.alidns.com` / 腾讯 `doh.pub`），并确保 `cn_domain` 规则集位于 `MATCH` 之前。 |
| **笔记本从 Wi-Fi 切换到手机热点或插拔网线后，TUN 模式下突然全线断网** | 物理出口网卡变更但 `auto-detect-interface` 未及时刷新默认网关绑定 | 确认 TUN 配置中已开启 `auto-detect-interface: true`；若个别驱动未能触发路由重算，直接在客户端关闭再重新打开一次 TUN 开关，或点击重启内核即可秒级恢复。 |
| **Linux 桌面端启动后系统托盘看不到图标，或 Wayland 下窗口渲染白屏** | GNOME 默认隐藏 AppIndicator 托盘，或 WebKitGTK 与 NVIDIA/Wayland 合成器存在 DMABUF 兼容问题 | GNOME 用户安装并启用 `AppIndicator and KStatusNotifierItem Support` 扩展；遇到白屏或渲染异常时，可在启动命令前加上环境变量 `WEBKIT_DISABLE_DMABUF_RENDERER=1` 解决。 |

---

## 十、延伸阅读与相关条目

- 深入理解 Clash Verge Rev 底层引擎的 Sniffer、Fake-IP 与 MRS 规则机制：请阅读 [Clash Meta / Mihomo 完整百科](/clients/clash-meta/)。
- 对比 Windows、macOS、Linux 三大桌面平台客户端选型差异：请阅读 [Windows 指南](/clients/windows/)、[macOS 指南](/clients/macos/) 与 [Linux 指南](/clients/linux/)。
- 了解整个 Clash 家族从停更到现代化的历史演进：请阅读 [Clash 生态完整指南](/clients/clash/)。
- 对比另一大现代开源统一内核架构：请阅读 [sing-box 完整指南](/clients/sing-box/)。
