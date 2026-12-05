---
title: "Windows 机场客户端完整指南：Clash Verge Rev、v2rayN 与 sing-box 选型配置"
shortTitle: "Windows 机场客户端"
description: "Windows 10/11 机场客户端权威选型与配置百科：深度对比 Clash Verge Rev、v2rayN、Mihomo Party 与 sing-box，全面拆解 WinINet/WinHTTP 系统代理与 Wintun TUN 虚拟网卡、服务模式、SMHNR 防 DNS 泄露、WSL2 镜像网络与终端/SSH 代理、UWP 回环解除及企业 VPN 共存方案，明确警示已停更的 Clash for Windows 风险。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-01"
primaryKeyword: "Windows机场客户端"
secondaryKeywords:
  - "Windows代理软件"
  - "Clash Verge Rev Windows"
  - "v2rayN教程"
  - "Windows TUN模式"
  - "WSL2代理"
  - "Wintun驱动"
answerFirst: "2026 年 Windows 10/11 平台的主力机场客户端已全面收敛至三大现代开源生态：偏好 YAML 规则分流、低内存占用与精致界面的用户首选 Clash Verge Rev（基于 Mihomo 内核）；需要同时管理自建 Xray/sing-box 节点与机场订阅的极客与开发者首选 v2rayN；偏好图形化免代码覆写或原生 sing-box 体系的用户可选用 Mihomo Party 或 sing-box GUI。曾经流行的 Clash for Windows（CFW）已于 2023 年 11 月永久停更删库，不再支持新协议且仿冒下载站木马横行，切勿继续作为主力使用。"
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
    note: "Clash Verge Rev 官方仓库，基于 Tauri + Rust 与 Mihomo 内核。"
  - title: "2dust/v2rayN Official GitHub Repository"
    url: "https://github.com/2dust/v2rayN"
    type: "official"
    note: "v2rayN 官方仓库，支持 Xray-core、sing-box、Mihomo 等多内核调度。"
  - title: "SagerNet/sing-box Official Documentation"
    url: "https://sing-box.sagernet.org/"
    type: "official"
    note: "sing-box 通用代理平台官方文档与 Windows TUN 规范。"
  - title: "WireGuard Wintun Layer 3 TUN Driver for Windows"
    url: "https://www.wintun.net/"
    type: "official"
    note: "Windows 现代代理客户端普遍依赖的高性能三层虚拟网卡驱动。"
  - title: "Microsoft Learn - Advanced settings configuration in WSL (.wslconfig)"
    url: "https://learn.microsoft.com/en-us/windows/wsl/wsl-config"
    type: "official"
    note: "微软官方关于 Windows 11 WSL2 Mirrored 镜像网络模式、dnsTunneling 与 autoProxy 的配置规范。"
faqs:
  - question: "网上还能搜到 Clash for Windows（CFW）的下载包，现在还能用吗？"
    answer: "强烈不建议。Clash for Windows 作者已于 2023 年 11 月彻底停止维护并归档删除仓库。目前搜索引擎前排流传的所谓“CFW 最新中文汉化版/官网下载”绝大多数为第三方钓鱼站点打包的窃密木马或剪贴板劫持程序；即便你手里留着历史原版，其老旧内核也不支持 VLESS-Reality、Hysteria2、AnyTLS 与 SS-2022 等主流协议，请直接迁移至 Clash Verge Rev 或 v2rayN。"
  - question: "Windows 上“系统代理”和“TUN 模式”有什么区别？日常该开哪一个？"
    answer: "系统代理（System Proxy）仅在 Windows 注册表中写入 HTTP/SOCKS 端口，浏览器和遵循 WinINet 的软件会走代理，但游戏、PowerShell、Git、Docker、WSL2 以及大量桌面客户端会绕过系统代理；TUN 模式则会通过 Wintun 驱动创建一张三层虚拟网卡，在操作系统网络层接管全机 TCP/UDP 流量。日常仅浏览网页可开系统代理，涉及开发工具、游戏、语音、UWP 应用或全局分流时应开启 TUN 模式。"
  - question: "Clash Verge Rev 开启 TUN 模式失败或开关灰色不可点怎么办？"
    answer: "在 Windows 上创建 Wintun 虚拟网卡并修改系统路由表需要管理员权限。你只需在 Clash Verge Rev 的“设置”中安装并启用“服务模式（Service Mode）”，即可无需每次右键“以管理员身份运行”而无缝开关 TUN 模式。如果安装后仍失败，请检查杀毒软件（如 Windows Defender/火绒/360）是否拦截了 wintun.dll 或后台服务进程。"
  - question: "为什么开了系统代理后，Microsoft Store、Xbox 或部分 UWP 应用依然断网？"
    answer: "Windows 对 UWP（AppContainer）应用实施了严格的网络隔离策略，默认禁止其访问本机回环地址（127.0.0.1），导致指向本机端口的系统代理全部失效。解决方法有两种：一是直接开启 TUN 模式（推荐，天然绕过 UWP 回环限制）；二是在 Clash Verge Rev 或 v2rayN 内置工具箱中打开“UWP 工具 / 解除回环限制”勾选对应应用。"
  - question: "Windows 11 开启代理后，WSL2（Linux 子系统）如何共享宿主机代理？"
    answer: "最省心的方案是在 Windows 11 22H2+ 的用户目录 .wslconfig 中设置 networkingMode=mirrored（镜像网络模式）并搭配 dnsTunneling=true 与 autoProxy=true，执行 wsl --shutdown 重启后，WSL2 即可直接共享宿主机的 TUN 虚拟网卡或系统代理，彻底告别传统 NAT 模式下手动查宿主机 IP 和折腾防火墙入站规则的麻烦。"
  - question: "为什么把客户端属性设为“以管理员身份运行”后，开机自启反而失效了？"
    answer: "Windows 的标准启动项（注册表 Run 键）出于安全机制，会在用户登录时静默拦截所有带 UAC 提权弹窗请求的程序，不会弹窗而是直接跳过不启动。正确做法是取消主程序的“以管理员身份运行”勾选，改用客户端自带的服务模式（Service Mode）或计划任务（Task Scheduler）实现免弹窗提权自启。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-verge/"
  - "/clients/clash/"
  - "/clients/v2rayn/"
  - "/clients/sing-box/"
  - "/clients/macos/"
  - "/protocols/vless/"
  - "/troubleshooting/"
featured: true
order: 25
---

## 一、历史警示：彻底告别已停更的 Clash for Windows

在开始选型和配置前，必须先把一个困扰无数老用户的历史遗留问题说透：**曾经风靡一时的 Clash for Windows（简称 CFW）以及底层原版 Clash 内核（Dreamacro/clash），均已于 2023 年 11 月永久停止维护并清空官方仓库。**

直到今天，依然有不少人在搜索引擎里搜“Clash 下载”并安装来路不明的 CFW 安装包，这在 Windows 平台上存在三重极其现实的风险：

1. **供应链投毒重灾区**：因为官方仓库早已删库，如今搜索结果前排充斥着各种打着“CFW 官网”“CFW 汉化最新版”旗号的仿冒站点。安全团队已经多次捕获到这些打包版里暗藏的远控木马、浏览器 Cookie 窃取器以及专门替换加密货币钱包地址的剪贴板劫持程序；
2. **现代协议全面不兼容**：CFW 停更前的旧内核停留在 2023 年，完全无法解析如今机场和自建主力使用的 **[VLESS + Reality、Hysteria2、AnyTLS](/protocols/vless/)** 以及 **[Shadowsocks 2022](/protocols/ss/)**，强行导入新版订阅只会报错崩溃或整批节点凭空消失；
3. **规则引擎与安全补丁停滞**：不再支持 Mihomo 新版 `rule-providers` 扩展语法、`PROCESS-NAME` 精细匹配以及新内核针对 Windows 11 24H2 的 Wintun 驱动适配，老版本内置的 Electron 运行时也存在多个未修复的已知高危漏洞。

**如何平滑迁移**：如果你电脑里还留着早年安装的 CFW，只需打开它复制出你正在使用的机场订阅链接（Profile URL），备份好自己手写过的几条自定义分流规则，彻底卸载 CFW（并检查清理 `C:\Users\<用户名>\.config\clash` 下的旧残留服务），然后直接安装下文的 **Clash Verge Rev** 导入订阅即可无缝衔接。

---

## 二、2026 年 Windows 主流开源客户端横向对比

经过近三年的生态大洗牌，Windows 10/11 平台的开源代理客户端已经非常清晰地收敛到了以下几个活跃维护的项目中：

| 客户端 | 底层核心 | 界面技术栈 | 核心优势 | 局限与注意 | 适用人群 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge/)** | **Mihomo (Clash Meta)** | Tauri (Rust + WebView2) | 内存占用极低（常驻几十 MB）、原生 **Service Mode** 无痛开 TUN、支持全局 JS/YAML 覆写脚本、全协议覆盖 | 高级规则覆写需要一点 YAML/JS 基础 | **绝大多数商业机场用户的绝对首选** |
| **[v2rayN](/clients/v2rayn/)** | **Xray-core / sing-box / Mihomo** | .NET (Avalonia / WPF) | 真正的多内核调度中心、单节点链接（`vless://`、`hy2://`）秒导入、直观的真连接测速与精细路由集管理 | 界面偏实用工程风、初次上手需理解多内核切换逻辑 | **自建 VPS 玩家、多机场混用与重度开发者** |
| **Mihomo Party (Sparkle)** | **Mihomo** | Electron | 开箱即用、内置图形化覆写编辑器与 Sub-Store 集成、视觉交互现代 | 基于 Electron，常驻内存占用高于 Tauri 版 Clash Verge Rev | 偏好纯图形化免代码调优的桌面用户 |
| **FlClash** | **Mihomo** | Flutter | 与 Android/macOS 保持高度一致的现代化卡片交互、轻量流畅 | 高级底层覆写和排障工具不如 Verge Rev 丰富 | 追求跨设备视觉统一与极简操作的用户 |
| **sing-box GUI (GUI.for.SingBox / Throne)** | **sing-box** | Go / Qt / Tauri | 原生驾驭 sing-box JSON 配置、性能极致、第一时间跟进最新实验性协议 | 配置语法与 Clash YAML 完全不同，学习门槛略高 | 熟悉 sing-box 配置体系的极客与运维 |

### 选型决策建议与架构细节

- **只买商业机场、拿到的是 Clash 订阅链接**：别犹豫，直接装 **Clash Verge Rev**。它兼顾了颜值、低内存、服务模式开 TUN 和全协议支持，是今天 Windows 桌面上最省心的标准答案；
- **既买机场又自己买海外 VPS 搭了 VLESS-Reality / Hysteria2，习惯手动挑节点、按协议切换内核**：装 **v2rayN**，剪贴板按 `Ctrl + V` 导入单节点的爽快感是纯 Clash 系客户端替代不了的；
- **注意 CPU 架构匹配**：普通 Intel / AMD 处理器电脑务必下载 `x64`（`amd64`）版本；如果你用的是搭载高通骁龙 X Elite / X Plus 处理器的 **Windows ARM64 笔记本**，务必选择 `arm64` 原生安装包——不要靠 Windows x64 转译层跑代理内核，不仅白白费电发热，虚拟网卡驱动 `wintun.dll` 如果架构不匹配还会直接导致 TUN 模式启动失败。

---

## 三、从零部署实战：Clash Verge Rev 与 v2rayN 规范上手

### 方案 A：Clash Verge Rev 规范部署流程

1. **认准官方源下载**：直接前往 GitHub 官方 Releases（`clash-verge-rev/clash-verge-rev`）下载最新的 `Clash.Verge_x.x.x_x64-setup.exe` 安装包（偏好便携免安装、想放进移动硬盘随身带的极客可选 `.zip` 便携版）。下载后顺手核对一下发布页的 SHA256 校验值是个好习惯。
2. **导入订阅与选对模式**：打开主界面 → 左侧进入 **订阅（Profiles）** → 粘贴机场提供的 Clash/Mihomo 订阅链接 → 点击 **导入**。接着进入 **代理（Proxies）**，务必确认顶部处于 **规则（Rule）** 模式：
   - **规则（Rule）**：日常默认主力，国内网站与局域网直连、海外网站走代理，既快又省流量；
   - **全局（Global）**：所有流量不分国内外全部塞给代理节点，仅在排查某冷门海外站点是否漏出分流规则时临时使用，日常千万别常开（否则刷国内视频、下国内网盘全走海外绕一大圈还狂烧套餐流量）；
   - **直连（Direct）**：全部流量不经过代理直接出网。
3. **安装服务模式（Service Mode）并按需开 TUN**：进入左侧 **设置（Settings）** → 找到 **服务模式** 右侧的小盾牌图标点击安装，在弹出的 Windows UAC 提示框点“是”授权一次。看到小盾牌变绿后，以后无论是开关 **TUN 模式** 还是开机自启，都不再需要任何管理员弹窗。
4. **开机自启的经典坑点**：在设置里勾选“开机自启”与“静默启动”即可。**切忌手动右键 Clash Verge 快捷方式 → 属性 → 兼容性 → 勾选“以管理员身份运行”**。Windows 安全机制在开机登录阶段会静默跳过所有要求 UAC 弹窗的自启动程序，一旦你勾选了它，开机自启反而会彻底失效！

关于 Clash Verge Rev 的 JavaScript 全局覆写脚本、DNS 精细防泄露配置与内核热切换，可进一步查阅 [Clash Verge Rev 完整百科](/clients/clash-verge/)。

### 方案 B：v2rayN 多内核与自建节点实战

1. **下载自带运行时的完整包**：前往 GitHub `2dust/v2rayN` Releases，直接下载 **`v2rayN-windows-64-SelfContained.zip`**（不要图省几十 MB 下不带 SelfContained 的精简版，否则系统缺少对应版本的 .NET Desktop Runtime 时双击直接无响应）。解压到一个**纯英文且无空格的固定目录**（例如 `D:\Tools\v2rayN`），不要直接解压在桌面或 `C:\Program Files`（系统受保护目录会导致无法写入配置文件和日志）。
2. **导入节点与订阅**：
   - 商业机场订阅：顶部 **订阅分组 → 订阅分组设置 → 添加**，填入订阅地址后点击 **更新全部订阅**；
   - 自建单节点：复制 `vless://`、`trojan://`、`hy2://`、`anytls://` 或 `ss://` 链接，切回 v2rayN 主窗口直接按 `Ctrl + V` 秒导入。
3. **理解多内核分工调度**：这是 v2rayN 最强大的地方。点击 **设置 → 核心类型设置**，你可以按协议精确指派底层引擎：例如 `VLESS / VMess` 交给原汁原味的 **`Xray`**，`Hysteria2 / TUIC / AnyTLS` 交给 **`sing-box`**，而开启 **TUN 模式** 时 v2rayN 默认也会调用 `sing-box` 接管全机虚拟网卡。
4. **验证真连接与开启代理**：选中节点按 `Ctrl + R` 执行**真连接延迟测试**（真实握手测速，比纯 TCPing 更能反映节点实际可用性），在底部状态栏将系统代理设为 **自动配置系统代理**，或勾选 **启用 Tun**（首次开启需管理员权限或以服务方式运行）。

---

## 四、Windows 网络栈深度拆解：系统代理 vs. TUN 虚拟网卡

在 Windows 上折腾代理遇到的一切“浏览器能上但某某软件上不去”的怪现象，根源都在 Windows 复杂的网络层级设计里。搞懂下面四个底层机制，你就能一眼看穿 90% 的问题。

### 1. WinINet 与 WinHTTP：Windows 里藏着两套割裂的系统代理

你在 Clash Verge Rev 或 v2rayN 里打开“系统代理”开关时，软件其实只是去修改了当前用户的 Windows 注册表项：
`HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Internet Settings`（写入 `ProxyEnable = 1` 和 `ProxyServer = 127.0.0.1:7897`）。

这套设置属于 **WinINet** 体系，Chrome、Edge、微信内置浏览器和大部分传统 Win32 桌面软件都会主动去读它。但 Windows 内部还存在另一套完全独立的代理体系——**WinHTTP**，它服务于 Windows Update 系统更新、部分 PowerShell 模块、企业后台服务以及微软云同步组件。

这就解释了一个常见困惑：明明开了系统代理、浏览器刷 YouTube 飞快，为什么某些系统后台组件或 PowerShell `Invoke-WebRequest` 依然死活连不上外网？如果你不想开 TUN 模式，可以在**管理员 PowerShell** 中临时把当前的 WinINet 系统代理同步导入 WinHTTP：

```powershell
# 将当前 WinINet 系统代理设置同步导入 WinHTTP
netsh winhttp import proxy source=ie

# 查看当前 WinHTTP 代理状态
netsh winhttp show proxy

# 使用完毕后务必重置 WinHTTP 为直连，避免关掉客户端后系统服务断网
netsh winhttp reset proxy
```

### 2. TUN 虚拟网卡（Wintun）与协议栈模式选择

如果你嫌给每个命令行、游戏、开发工具逐一配代理太折磨，**TUN 模式**就是一劳永逸的底层解法。

开启 TUN 模式后，Mihomo 或 sing-box 会加载由 WireGuard 团队开发的开源高性能三层虚拟网卡驱动 **`wintun.dll`**，在 Windows 的“网络连接”里凭空变出一张虚拟网卡（通常叫 `Meta` 或 `sing-box`），同时修改操作系统路由表，把默认网关的高优先级跃点数（Metric）指向这张虚拟网卡。

此时，无论某个程序懂不懂什么是 HTTP/SOCKS 代理、是不是 UWP 应用、走的是 TCP 还是 UDP，只要它往外发 IP 数据包，操作系统内核都会统统交给虚拟网卡，再由代理内核拆包、做 DNS 嗅探和规则分流：

| 对比维度 | 系统代理 (WinINet) | TUN 虚拟网卡 (Wintun) |
| :--- | :--- | :--- |
| **接管层级** | 应用层（需软件主动配合读取注册表） | 网络层 / 传输层（操作系统路由表强制接管） |
| **浏览器（Chrome / Edge）** | 完美支持 | 完美支持 |
| **终端工具（Git / npm / pip / curl / ssh）** | **默认绕过**，需手动设环境变量 | **原生全接管，免设环境变量** |
| **UDP 流量（Steam 游戏 / Discord / QUIC）** | 几乎不支持（仅极少数支持手动填 SOCKS5） | **原生全面接管 UDP** |
| **UWP 应用（Microsoft Store / Xbox）** | 默认受回环隔离限制，无法联网 | **天然绕过 UWP 回环限制** |
| **权限与系统开销** | 无需管理员权限，零额外驱动开销 | 需要服务模式或管理员权限，轻微虚拟网卡开销 |

在配置 TUN 模式时，你会看到 `stack`（协议栈）选项，通常有三个值：
- **`mixed`（2026 年默认推荐）**：TCP 流量走原生 `system` 系统协议栈（吞吐最高、CPU 最省），UDP 流量走用户态 `gvisor` 协议栈（兼容性最好、不易触发 Windows 防火墙拦 UDP 回包），兼顾速度与稳健；
- **`system`**：TCP 和 UDP 全部走操作系统原生协议栈，千兆宽带跑满延迟最低、CPU 占用最少，但在极少数装了激进国产安全软件的机器上可能遭遇防火墙拦截；
- **`gvisor`**：全用户态网络协议栈，隔离度最高、兼容性最强，适合遇到 `system` 栈莫名其妙断流或特定软件冲突时切换排障，代价是高带宽满速下载时 CPU 占用稍高。

### 3. UWP 应用回环隔离（AppContainer）的底层原因

Windows 10/11 对所有从 Microsoft Store 安装的 UWP 应用（包括 Microsoft Store 本身、Xbox 客户端、OneNote UWP、Netflix 等）套了一层名为 `AppContainer` 的安全沙箱，**默认禁止它们向本机回环地址 `127.0.0.1` 发起网络连接**。

所以当你只开“系统代理”（本质是让软件连 `127.0.0.1:7897`）时，UWP 应用一读到系统代理地址是 `127.0.0.1` 就撞上沙箱墙，直接报错“没有网络连接”。解决办法就两条：要么直接切到 **TUN 模式**（流量发往虚拟网卡网关而非 `127.0.0.1`，天然绕过限制）；要么在 Clash Verge Rev 的 **设置 → UWP 工具**（或 v2rayN 工具箱的 **EnableLoopback**）里勾选需要放行的 UWP 应用并保存。

---

## 五、开发者深度适配：终端、Git、SSH、WSL2 与 Docker

对程序员来说，浏览器能翻墙只是基本功，真正折磨人的是终端里 `git clone` 龟速、`pip`/`npm`/`uv` 超时、WSL2 连不上宿主机以及 `docker pull` 拉不动镜像。

### 1. PowerShell 快捷代理函数与 Git/SSH 定向加速

如果你日常习惯轻量级的“系统代理”模式（不开 TUN），强烈建议把下面这两个函数写进你的 PowerShell 配置文件（在终端执行 `notepad $PROFILE` 打开，如提示文件不存在则新建）：

```powershell
# 假设 Clash Verge Rev 混合端口为 7897（v2rayN 默认为 10808）
function proxy_on {
    $env:HTTP_PROXY  = "http://127.0.0.1:7897"
    $env:HTTPS_PROXY = "http://127.0.0.1:7897"
    $env:ALL_PROXY   = "socks5://127.0.0.1:7897"
    $env:NO_PROXY    = "localhost,127.0.0.1,::1,10.0.0.0/8,192.168.0.0/16"
    Write-Host "PowerShell 终端代理已开启 (127.0.0.1:7897)" -ForegroundColor Green
}

function proxy_off {
    Remove-Item Env:HTTP_PROXY  -ErrorAction SilentlyContinue
    Remove-Item Env:HTTPS_PROXY -ErrorAction SilentlyContinue
    Remove-Item Env:ALL_PROXY   -ErrorAction SilentlyContinue
    Remove-Item Env:NO_PROXY    -ErrorAction SilentlyContinue
    Write-Host "PowerShell 终端代理已关闭" -ForegroundColor Yellow
}
```

保存并重开终端后，需要走代理时输入 `proxy_on`，用完输入 `proxy_off`，既干净又不会污染全局环境变量导致国内镜像源变慢。验证是否生效请用 `curl.exe -I https://www.google.com`（注意 PowerShell 里不加 `.exe` 的 `curl` 是 `Invoke-WebRequest` 的别名，行为和真正的 curl 不同）。

对于 **Git**，最优雅的做法不是配全局代理（会把公司内网 GitLab 也带沟里），而是**仅对 GitHub 域名定向生效**：

```bash
# 1. HTTPS 协议克隆仅针对 github.com 走代理
git config --global http.https://github.com.proxy http://127.0.0.1:7897
git config --global https.https://github.com.proxy http://127.0.0.1:7897
```

如果你习惯用 **SSH 协议**（`git@github.com:...`）拉推代码，SSH 是完全不认 HTTP_PROXY 环境变量的。只需打开 `C:\Users\<你的用户名>\.ssh\config`，借用 Git for Windows 自带的 `connect.exe` 走 SOCKS5 隧道即可秒通：

```sshconfig
Host github.com
    HostName github.com
    User git
    Port 22
    # 如果公司内网封了 22 端口，可改 HostName ssh.github.com 且 Port 443
    ProxyCommand "C:\Program Files\Git\mingw64\bin\connect.exe" -S 127.0.0.1:7897 %h %p
```

### 2. Windows 11 WSL2 代理终极方案：Mirrored 镜像网络模式

早年在 Windows 10 和早期 Win11 上给 WSL2 配代理堪称折磨：WSL2 跑在独立的 Hyper-V NAT 虚拟网段里，每次重启宿主机 IP 都会变，既要写脚本去抠 `/etc/resolv.conf`，又要在客户端打开“允许局域网连接（Allow LAN）”，还得手动去 Windows Defender 防火墙给 `vEthernet (WSL)` 虚拟网卡开入站放行规则，稍不留神就被防火墙挡在外面。

如果你用的是 **Windows 11 22H2 及以上版本**，请彻底忘掉老办法，直接启用微软官方的 **Mirrored（镜像网络模式）**。打开 `C:\Users\<你的用户名>\.wslconfig`（没有则新建），写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

保存后在 PowerShell 里执行 `wsl --shutdown` 彻底关闭再重新打开 WSL2 终端。镜像模式下，WSL2 与 Windows 宿主机共享同一套网络接口和回环地址 `127.0.0.1`：
- **宿主机开系统代理**：`autoProxy=true` 会自动把宿主机的 HTTP/HTTPS 代理同步进 WSL2 环境变量，你在 Ubuntu 里直接 `curl` 或 `git clone` 立马走代理；
- **宿主机开 TUN 模式**：WSL2 里的所有流量（包括 `apt update`、`docker pull`、`go get`、SSH、甚至 UDP 工具）直接透明穿过宿主机 Wintun 虚拟网卡完成国内外分流，几乎零配置。

> **WSL2 Mirrored + TUN 的两个真实避坑细节**：
> 1. 如果你在开启 TUN 模式的同时又开启了 `autoProxy=true` 和宿主机系统代理，WSL2 里可能会因为“同时走代理环境变量 + 宿主机 TUN 接管”在某些老旧软件里出现回环警告或重复解析。如果长期常驻 TUN 模式，建议把宿主机“系统代理”关掉（只留 TUN），或者把 `.wslconfig` 里的 `autoProxy` 设为 `false`；
> 2. 极少数情况下，开启 `dnsTunneling=true` 搭配 Mihomo 的 `Fake-IP` 模式时，如果 WSL2 里 `apt` 报域名解析异常，检查 Clash Verge Rev 的 TUN 设置中是否开启了 `dns-hijack` 劫持 `any:53`，并确保 `auto-route` 处于开启状态。

### 3. Docker Desktop 与 IDE 开发环境

使用 **Docker Desktop（WSL2 后端）** 时，拉取 Docker Hub、GHCR 或 Quay 镜像最省心的方式同样是宿主机直接开 **TUN 模式**。如果你只开系统代理，可以进入 Docker Desktop 的 **Settings → Resources → Proxies**，开启 Manual proxy configuration，在 HTTP 和 HTTPS 栏填入 `http://host.docker.internal:7897`（注意不要填 `127.0.0.1`，容器内部视角的 `127.0.0.1` 是容器自己而非宿主机），并把国内私有仓库地址填进 Bypass 框里。

---

## 六、场景化进阶调优：DNS 防泄露、游戏联机与企业 VPN 共存

### 1. 封堵 Windows 独有的 DNS 泄露元凶：SMHNR

很多注重隐私的 Windows 用户测过 `ipleak.net` 后大吃一惊：明明开了代理、出口 IP 也变成日本或新加坡了，为什么 DNS 泄露检测列表里依然赫然挂着本地电信/联通的运营商 DNS？

幕后黑手是 Windows 10/11 内置的一项网络优化特性——**智能多宿主名称解析（SMHNR, Smart Multi-Homed Name Resolution）**。当你电脑上同时存在物理网卡（Wi-Fi/有线网）和代理的 Wintun 虚拟网卡时，Windows 为了追求极致的解析速度，会**同时向所有网卡配置的 DNS 服务器并发发出域名查询请求，谁先回复就用谁的结果**。因为本地运营商 DNS 物理距离近、延迟只有几毫秒，它不仅第一时间记录了你要访问的海外域名，还常常抢在代理节点前面塞回一个被污染的假 IP！

在现代 Windows 客户端中，彻底堵死 SMHNR 泄露的标准组合拳是：
1. **开启 TUN 模式 + `Fake-IP` + `dns-hijack`**：Mihomo/sing-box 在虚拟网卡层直接劫持全机 `53` 端口 UDP/TCP DNS 流量；国内域名交给阿里/腾讯加密 DoH 解析，海外域名直接秒回 `198.18.0.0/15` 虚拟 IP，真实域名直到连接抵达海外代理服务器后才在远端解析，本地物理网卡压根发不出海外域名查询；
2. **仅用系统代理时的浏览器防泄露**：确保 Chrome/Edge 里的“使用安全 DNS”没有和本地代理冲突，如果你使用 ZeroOmega 等浏览器代理切换扩展，确保代理协议选用 **SOCKS5**（默认由远端代理解析域名，即 SOCKS5h 语义），避免浏览器先在本地做一次明文 DNS 解析再连代理；
3. **重度隐私需求（可选）**：在 Windows 专业版/企业版的本地组策略（`gpedit.msc` → 计算机配置 → 管理模板 → 网络 → DNS 客户端）中，将 **“关闭多宿主名称解析”** 设为“已启用”，从操作系统内核层面彻底禁止并发探测物理网卡 DNS。

### 2. 联机游戏与语音通话（Steam / Apex / CS2 / Discord）

Windows 玩家用机场加速外服联机游戏和 Discord 语音时，记住三条硬经验能少走无数弯路：
- **必须开 TUN 模式 + 确认节点支持 UDP（`udp: true`）**：绝大多数游戏战斗同步流量和语音包走的都是 UDP，单纯开 HTTP 系统代理对游戏毫无作用；
- **线路决定上限**：游戏联机最怕的是**抖动（Jitter）和丢包**，而不是绝对带宽。优先挑选 [IEPL/IPLC 专线](/routes/iepl/) 或低延迟 [BGP 中转](/routes/bgp/) 节点，避免用高抖动的普通直连线路打排位；
- **严禁代理 TUN 与商业游戏加速器（UU / 雷神 / 奇游）同时运行**：两者底层都在用虚拟网卡或驱动层 Hook 争夺 Windows 默认路由表。同时打开极易导致路由死循环、游戏掉线甚至整机断网。打外服游戏想用专业游戏加速器时，先把 Clash Verge Rev / v2rayN 的 TUN 模式关掉（切回系统代理或暂停代理）即可。

### 3. 与公司企业 VPN（EasyConnect / Cisco AnyConnect / Tailscale）和平共存

上班族和居家办公开发者最头疼的场景，莫过于“一连公司 VPN，海外代理就断；一开 TUN 模式，公司内网 OA 和数据库全连不上”。

冲突原理很简单：公司 VPN 和代理客户端的 TUN 驱动都在往 Windows 路由表里塞默认路由和 DNS。解决思路分轻重两档：
- **最稳妥的日常方案**：连接公司 EasyConnect、深信服、FortiClient 或 Cisco AnyConnect 期间，**关掉代理客户端的 TUN 模式，切回“系统代理”**。这样浏览器访问外网走系统代理，公司内网客户端、数据库、SSH 走企业 VPN 虚拟网卡，两套体系井水不犯河水；
- **必须同时开启 TUN 与 Tailscale / WireGuard / 企业内网时**：利用 Mihomo 的 `tun.route-exclude-address` 主动把企业内网和组网网段排除在代理虚拟网卡接管范围之外，并在 `dns.fake-ip-filter` 中放行内网后缀域名，让操作系统直接把这些流量交给企业 VPN 网卡处理：

```yaml
# Mihomo (Clash Verge Rev) 全局覆写片段：放行企业内网与 Tailscale 组网
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  route-exclude-address:
    - 10.0.0.0/8         # 常见企业内网 A 类私网段
    - 172.16.0.0/12      # 常见企业内网 B 类私网段
    - 100.64.0.0/10      # Tailscale / CGNAT 异地组网网段

dns:
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.corp.internal"  # 替换为你的公司内网域名后缀
    - "*.ts.net"         # Tailscale MagicDNS 后缀
```

### 4. 局域网共享代理给主机（PS5 / Switch / 手机）

如果家里没有部署软路由，想临时让局域网里的 PS5、Nintendo Switch 或另一台手机通过 Windows 电脑共享代理：
1. 在 Clash Verge Rev 或 v2rayN 中开启 **允许局域网连接（Allow LAN）**，记下你的电脑局域网 IP（PowerShell 查 `ipconfig`，如 `192.168.1.105`）和混合端口（如 `7897`）；
2. 在 Windows 防火墙中仅针对 **“专用网络（家庭/办公室）”** 放行 `7897/tcp` 与 `7897/udp` 入站连接；
3. 在游戏机或手机的 Wi-Fi 代理设置里填入 `192.168.1.105:7897` 即可共享电脑端的全部规则分流。

> **安全提醒**：在咖啡厅、机场、酒店等**公共 Wi-Fi** 环境下，务必立即关闭 **Allow LAN（允许局域网连接）**，否则同一局域网下的任何人都能直接扫描并蹭用你的代理端口，甚至通过你电脑访问你本机的局域网服务。

---

## 七、Windows 高频故障排查手册

把日常排障中最常见的七个“疑难杂症”整理成速查清单，遇到问题按图索骥：

1. **退出代理客户端后，电脑彻底断网（所有国内外网页全部打不开）**
   - **根因**：客户端异常崩溃、断电或被任务管理器强行结束，来不及把 Windows 注册表里的系统代理开关复原，浏览器依然死盯着已经关闭的 `127.0.0.1:7897`。
   - **一键修复**：打开 **Windows 设置 → 网络和 Internet → 代理 → 手动设置代理 → 编辑**，把“使用代理服务器”关闭并保存，网络瞬间恢复。
2. **开启 TUN 模式报错失败、闪退或开关一直灰着点不动**
   - **排查一**：检查是否已经安装并启动了 **服务模式（Service Mode）**；如果此前升级覆盖安装导致旧服务异常，先在设置里卸载服务模式、重启客户端再重新安装一次。
   - **排查二**：打开 Windows Defender（安全中心）→ **保护历史记录**，查看是否把 `wintun.dll` 或 `verge-mihomo.exe` 当成“潜在不受欢迎应用”静默隔离了。确认程序来自官方 GitHub 后将其还原，并把客户端整个安装目录加入杀毒软件排除项。
   - **排查三（僵尸网卡残留）**：反复异常退出有时会在 Windows 设备管理器里留下失效的旧 Wintun 适配器。右键开始菜单打开 **设备管理器 → 网络适配器**，菜单栏勾选 **查看 → 显示隐藏的设备**，把变灰的重复 `Wintun Userspace Tunnel` 适配器右键卸载干净，重启客户端即可恢复。
3. **Windows Defender / 火绒 / 360 误报代理内核为木马**
   - Go 和 Rust 编译的开源代理内核因为常含加密与网络底层调用特征，偶尔会触发国产杀软甚至 Windows Defender 的启发式误报。只要确认是从 GitHub 官方仓库下载且核对过 SHA256，在 **Windows 安全中心 → 病毒和威胁防护 → 管理设置 → 排除项** 中添加客户端文件夹即可。切勿在不知来源的第三方网站下载所谓“免杀绿色版”。
4. **Chrome/Edge 正常访问外网，但 Telegram、Discord、Steam 社区或 Copilot 依然连不上**
   - 这些桌面软件不完全遵循 WinINet HTTP 系统代理，或者需要 UDP/SNI 分流支持。最干脆的解法是直接开启 **TUN 模式**；如果坚持用系统代理，可在 Telegram 桌面版的 **设置 → 高级 → 连接类型** 中手动添加本地 `SOCKS5` 代理（地址 `127.0.0.1`，端口填客户端混合端口如 `7897` 或 v2rayN 的 `10808`）。
5. **电脑合盖睡眠唤醒后，代理显示运行中但所有网页转圈打不开**
   - Windows 现代待机（Modern Standby）唤醒后物理网卡重建，代理内核里残留的旧 TCP 长连接（尤其是 Trojan、VLESS-Reality、AnyTLS 连接池）进入半开僵尸状态。升级至最新版 Mihomo / sing-box 内核已大幅改善网络变更重连逻辑；若偶发卡死，在客户端托盘菜单点一次“重载配置”或切换一下节点即可秒恢复。
6. **Windows + Linux 双系统用户，切回 Windows 后所有 VMess / SS-2022 节点全部超时**
   - Linux 默认把主板硬件时钟（RTC）当 UTC，而 Windows 默认当本地时间（东八区），切一次系统直接差出 8 小时，瞬间击穿 VMess（±90 秒）和 SS-2022（±30 秒）的时间防重放窗口。
   - **彻底根治**：在管理员 PowerShell 中执行以下命令让 Windows 也按 UTC 读取主板时钟，重启后一劳永逸：
     ```powershell
     reg add "HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Control\TimeZoneInformation" /v RealTimeIsUniversal /t REG_DWORD /d 1 /f
     ```
7. **局域网访问家里 NAS、路由器后台（`192.168.1.1`）或打印机在开启 TUN 后失联**
   - 检查客户端配置中是否误删了局域网私有 IP 直连规则（`IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`），以及 `tun.auto-route` 是否正确排除了本机局域网子网。若访问的是 `nas.local` 这类 mDNS 局域网域名，务必把 `*.local` 和 `*.lan` 加入 `dns.fake-ip-filter` 避免被 Fake-IP 劫持。更多跨系统排障方法请参阅 [机场故障排查完整指南](/troubleshooting/)。
