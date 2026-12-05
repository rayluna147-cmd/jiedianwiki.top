---
title: "v2rayN 完整指南：多内核切换、自定义路由规则、真连接测速与 Clash 对比"
shortTitle: "v2rayN 完整指南"
description: "深度解析老牌跨平台桌面代理客户端 v2rayN 的核心架构：Xray-core / sing-box / Mihomo 多内核动态调度机制、自定义 JSON 路由规则、真连接测速（Real Ping）、TUN 虚拟网卡配置以及与 Clash Verge Rev 的全面选型对比。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-12"
primaryKeyword: "v2rayN"
secondaryKeywords:
  - "v2rayN使用教程"
  - "v2rayN多内核切换"
  - "v2rayN自定义路由规则"
  - "v2rayN真连接测速"
  - "v2rayN和Clash Verge区别"
answerFirst: "v2rayN 是开源社区最具代表性的硬核桌面代理 GUI 客户端（已从早期仅支持 Windows 演进为基于 Avalonia UI 支持 Windows / Linux / macOS 的跨平台工具）。它最大的结构性优势在于“外壳与内核解耦”的多内核架构——你可以在同一套界面中按协议类型或单节点自由调度 Xray-core、sing-box 与 Mihomo 内核，并利用高可信度的“真连接延迟测速”与精细自定义路由规则管理数百个机场或自建节点。如果你偏好清晰直观的节点列表、单节点精细调参或混合管理自建与机场订阅，v2rayN 是与 Clash Verge Rev 并驾齐驱的桌面首选。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "v2rayN 7.x 及以上版本采用 .NET + Avalonia 跨平台架构，支持 Windows / Linux / macOS；对 AnyTLS 等极新协议的兼容度取决于用户在 v2rayN 中所下载并绑定的上游内核（sing-box / Mihomo / Xray-core）具体版本。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "2dust / v2rayN 官方 GitHub 仓库"
    url: "https://github.com/2dust/v2rayN"
    type: "official"
    note: "v2rayN 源码、跨平台发行包（含 With-Core 完整版）与更新日志。"
  - title: "XTLS / Xray-core 官方文档"
    url: "https://xtls.github.io/"
    type: "official"
    note: "v2rayN 默认主力内核 Xray-core 的路由、DNS 与协议规范文档。"
  - title: "sing-box 官方文档"
    url: "https://sing-box.sagernet.org/"
    type: "official"
    note: "v2rayN 开启 TUN 模式或调度 Hysteria2 / AnyTLS 节点时常用的上游核心文档。"
faqs:
  - question: "下载 v2rayN 时，为什么官方 Releases 里有好几个压缩包？该选哪一个？"
    answer: "在 Windows 上，普通用户推荐直接下载文件名包含 With-Core（如 v2rayN-windows-64-With-Core.zip）或 SelfContained 的完整包，它已经预置了常用的 Xray-core 与 sing-box 内核以及地理规则库（geosite/geoip），解压即可运行；不含 Core 的精简包适合已有内核文件、仅做外壳升级的老用户。"
  - question: "v2rayN 的“自动配置系统代理”和“开启 TUN 模式”有什么区别？"
    answer: "“自动配置系统代理”仅修改操作系统的 HTTP/SOCKS5 代理设置，对 Chrome/Edge 等遵循系统代理的浏览器有效，但对终端命令（Git/curl/Python）、游戏、UWP 应用或部分桌面客户端无效；“开启 TUN 模式”会创建虚拟网卡接管整机全部 TCP/UDP 流量（需要管理员权限），几乎所有软件都能无感走代理。日常网页办公用系统代理即可，开发调试或玩外服游戏建议开启 TUN 模式。"
  - question: "为什么 v2rayN 里有的节点显示有延迟（Tcping），但测真连接（Real Ping）却是 -1 或超时？"
    answer: "Tcping 只测试本机到服务器 IP:端口 的 TCP 三次握手是否通畅，无法验证加密协议密码是否正确、UUID 是否过期、TLS 证书是否被阻断或服务端是否真正能访问外网。真连接测试（Ctrl+R）会真实通过代理通道请求测试地址（如 gstatic.com/generate_204），因此只有真连接有有效毫秒数的节点才是真正可用的。"
  - question: "v2rayN 支持直接导入机场的 Clash YAML 订阅吗？"
    answer: "支持。较新版本的 v2rayN 已经内置了对 Clash YAML 订阅的解析能力，可以直接提取其中的节点列表；但它不会原样沿用 Clash 的策略组界面，而是将节点展平到 v2rayN 的分组列表中，再交由 v2rayN 自身的路由规则集进行分流。如果你重度依赖机场预设的复杂策略组自动切换，建议选用 Clash Verge Rev。"
  - question: "v2rayN 和 Clash Verge Rev 到底应该选哪一个？"
    answer: "如果你主要使用商业机场的 Clash 订阅，希望开箱即用“香港自动、AI 专用组、Netflix 解锁组”等策略组分流，选 Clash Verge Rev 更省心；如果你同时管理大量自建节点（如 VLESS-Reality、Hysteria2）与机场通用订阅，喜欢对单个节点精细改参数、批量测真连接与测速、按进程或域名写自定义路由，选 v2rayN 更顺手。"
  - question: "升级 v2rayN 或更新 sing-box 内核后，开启 TUN 模式报错无法启动怎么办？"
    answer: "常见原因有两个：一是当前未以管理员权限运行 v2rayN，导致无法创建系统虚拟网卡；二是上游 sing-box 大版本更新引入了配置字段破坏性变更，而本地 v2rayN 外壳版本过旧，生成的 JSON 语法与新内核不匹配。解决办法是先升级 v2rayN 主程序本身，再在软件内执行“更新核心”，确保外壳与内核版本代际对齐。"
  - question: "强行关闭 v2rayN 或电脑异常重启后，所有浏览器都打不开网页怎么恢复？"
    answer: "这是因为系统代理模式在 Windows 注册表中留下了指向 127.0.0.1:10808 的代理地址，而本地监听进程已经退出。直接进入 Windows 设置 -> 网络和 Internet -> 代理，手动关闭“使用代理服务器”即可瞬间恢复；平时退出软件时务必右键托盘图标点击“退出”，让程序自动清理系统代理。"
relatedPaths:
  - "/clients/"
  - "/clients/windows/"
  - "/clients/clash-verge/"
  - "/clients/v2rayng/"
  - "/clients/sing-box/"
  - "/clients/clash-meta/"
  - "/clients/linux/"
  - "/troubleshooting/"
---

## 一、架构演进与本质定位：为什么 v2rayN 是“多内核调度中心”

很多刚接触代理工具的新手看到 `v2rayN` 这个名字，第一反应往往是“这是不是一个只能跑古老 V2Ray（VMess）协议的老古董软件？”这是一个极其普遍的历史误解。在 **节点志 (NODE CODEX)** 的技术分类中，现代 `v2rayN`（尤其是 7.x 及以上版本）的准确工程定义是：**一个面向 Windows、Linux 与 macOS 的跨平台多内核代理调度 GUI 外壳**。

回顾它的演进路线，有两次架构跃迁直接奠定了它如今在桌面端不可动摇的地位：
1. **彻底的“外壳与内核解耦”设计**：v2rayN 主程序本身并不硬编码任何代理加密算法，也不直接处理网络数据包转发。它的核心职责是管理节点数据库、解析订阅链接、提供可视化参数编辑器、维护统一路由规则模型，并在用户点下启动或切换节点时，**实时编译出对应底层核心的配置文件，然后通过子进程拉起并接管对应的开源代理内核**。
2. **从 Windows WPF 到 .NET + Avalonia 跨平台重构**：在 6.x 时代，v2rayN 基于 WPF 构建，是纯粹的 Windows 专属软件；到了 7.x 时代，作者 2dust 使用 Avalonia UI 框架完成了跨平台重写，正式原生支持 Windows、Linux（Debian/Ubuntu/Arch 等发行版）以及 macOS（Apple Silicon 与 Intel 芯片）。这意味着无论是台式机上的 Windows 11、办公用的 MacBook，还是开发机上的 Ubuntu 桌面，你都能用同一套高信息密度的表格界面与操作快捷键管理全量节点。

因为底层采取多内核解耦架构，v2rayN 可以同时驾驭当前开源代理界最强的三大主力核心：
- **Xray-core（默认主力）**：原生擅长 [VLESS](/protocols/vless/) + `XTLS-Vision` + `Reality`、[VMess](/protocols/v2ray/)、[Trojan](/protocols/trojan/) 与 [Shadowsocks](/protocols/ss/)，协议实现精细、长连接稳健，适合日常系统代理与精细化自建节点调优。
- **sing-box（全能与 TUN 引擎）**：当你开启 v2rayN 的 **TUN 虚拟网卡模式**，或者运行 `Hysteria2`、`TUIC`、`WireGuard`、`AnyTLS` 等新一代传输协议节点时，v2rayN 会无缝调度 [sing-box 内核](/clients/sing-box/) 接管流量。
- **Mihomo（Clash.Meta）**：同样支持作为外部核心纳入调度，在需要兼容特定 Clash 生态协议或做横向排障对照时极为顺手。

换句话说，**v2rayN 的协议天花板几乎等同于你所挂载的上游开源核心的合集**。只要上游 Xray-core 或 sing-box 发布了新协议支持，你无需等待漫长的商业客户端审核周期，在 v2rayN 里点一下更新核心，几分钟内就能用上最新一代传输协议。

---

## 二、发行版选型、跨平台部署与核心热更新

去 GitHub Releases 页面下载 v2rayN 时，新手最容易被一长串命名相似的压缩包绕晕。选错版本不仅启动报错，还会白白浪费时间排查缺失运行库。

### 1. 不同平台与压缩包的精准选择
- **Windows 64 位常规桌面用户**：优先下载文件名带有 **`With-Core`** 的版本（如 `v2rayN-windows-64-With-Core.zip`）或 **`SelfContained`** 完整包。`With-Core` 版本已经打包好了常用的 `Xray-core`、`sing-box` 二进制文件以及最新 `geosite.dat` / `geoip.dat` 规则库，解压到一个纯英文路径（例如 `D:\Tools\v2rayN\`）双击即可直接运行。**切忌把压缩包直接解压在系统盘的 `C:\Program Files\` 目录下**，因为该目录默认缺乏普通用户的写入权限，会导致 v2rayN 无法保存配置修改、无法更新核心或写日志失败。
- **仅做外壳升级的老用户**：如果本地文件夹里已经放好了调教顺手的内核和规则库，只需下载不含 `With-Core` 的精简外壳包覆盖即可，或者直接使用软件菜单自带的 `检查更新 -> 更新 v2rayN` 完成原地热更新。
- **macOS 与 Linux 用户**：macOS 请严格区分芯片架构（M 系列芯片选 `arm64`，老款 Intel Mac 选 `x64`），首次打开如遇系统“已损坏/无法验证开发者”弹窗，这是未缴纳苹果开发者公证费的开源软件常态，在终端执行一次 `xattr -cr /Applications/v2rayN.app` 清除隔离属性即可正常放行。Linux 桌面端提供 `.deb` 安装包与通用压缩包，开启 TUN 模式时同样需要配置好 `sudo` 提权或相应的网络接口权限，详情也可参考 [Linux 机场客户端指南](/clients/linux/)。

### 2. 杀毒软件误报与目录白名单
由于 v2rayN 需要动态调用 `xray.exe`、`sing-box.exe` 监听本地端口并修改 Windows 系统代理注册表，部分国产安全卫士甚至 Windows Defender 在特征库更新期间偶发误报隔离核心二进制文件，典型症状是“昨天还好好的，今天一启动就提示找不到核心文件”。从官方 GitHub 仓库 `2dust/v2rayN` 下载并核对来源后，建议直接将 v2rayN 所在的整个文件夹加入 Windows Defender 的排除项列表，一劳永逸避免核心文件被静默删除。

### 3. 核心与地理规则库的更新姿势
进入顶部菜单 **`检查更新`**：
- `检查更新 Xray` / `检查更新 sing-box` / `检查更新 Mihomo`：按需将对应核心拉到最新稳定版。
- `检查更新 Geo 文件`：定期更新 `geosite.dat`、`geoip.dat` 与 sing-box 所需的 `.srs` 规则集，保证新增的国内网站与海外 AI 域名分流准确。
- **避坑提醒**：点击更新前，确保你当前已经连上一个可用的代理节点并开启了系统代理，因为上述核心文件全部托管在 GitHub Releases，国内宽带直连拉取极易断流超时。并且记住一条版本对齐原则：**如果长期没更新 v2rayN 主程序，不要单独把 sing-box 核心跳级升到最新大版本**（例如用旧外壳去跑 sing-box 1.12+），否则旧外壳吐出的配置语法会被新内核直接拒收；正确顺序永远是**先升 v2rayN 主程序，再升底层核心**。

---

## 三、多内核动态调度实战：按协议绑定与单节点覆写

多内核架构如果只停留在默认状态，就浪费了 v2rayN 一半的功力。理解并配好核心调度规则，可以让你在同一个节点列表里丝滑混跑不同机场和自建服务器提供的全系协议，而不用来回切换客户端软件。

### 1. 全局按协议绑定核心（黄金分配表）
打开顶部菜单 **`设置（Settings） -> 核心类型设置（Core Type Settings）`**，你可以为每一种代理协议单独指定默认驱动内核。经过长期实测，桌面端最稳健的分配组合如下：
- **`VMess` / `VLESS` / `Trojan` / `Shadowsocks` -> 绑定 `Xray`**：Xray-core 对 `VLESS + XTLS-Vision + Reality` 的流控优化和内存控制最原汁原味，处理常规 TCP/TLS/WS/gRPC 节点极其稳定，作为主力协议的默认核心几乎不会踩坑。
- **`Hysteria2` / `TUIC` / `WireGuard` -> 绑定 `sing_box`**：Xray-core 长期以来并不以原生支持 QUIC 类代理协议见长，把 Hysteria2、TUIC 与 WireGuard 统一交给 `sing-box` 核心执行，可以获得完整的端口跳跃（Port Hopping）、拥塞控制与低延迟体验。
- **`AnyTLS` -> 绑定新版 `sing_box`（1.12+）或 `mihomo`**：随着越来越多中高端机场开始试点反流量长度特征的新协议 `AnyTLS`，只需在 v2rayN 中升级对应的 `sing-box` 或 `mihomo` 核心并在核心类型设置中绑定，即可无缝接入。
- **TUN 虚拟网卡接管**：在 v2rayN 中启用底部的 **开启 TUN** 开关时，程序底层会自动切由 `sing-box`（或其配合的路由栈）来创建虚拟网卡并接管全机流量，因此哪怕你平时只用 Xray 跑普通节点，也务必保证 `bin/sing_box` 目录下的核心文件完整且处于可用状态。

### 2. 单节点临时覆写与最终配置审计
排查某个疑难节点时，双击主列表中的该节点打开编辑窗口，在窗口底部找到 **“核心类型（Core Type）”** 下拉框，即可**仅针对这一条节点临时指定强制使用 `Xray`、`sing_box` 或 `mihomo`**，而不影响其他几百个节点的默认配置。
这个功能在排错时简直是神器：比如某条 VLESS-Reality 节点在 Xray 下偶发握手超时，你把它临时切给 `sing_box` 跑一下，立刻就能判断到底是机场服务端抽风，还是特定内核版本的 uTLS 指纹或流控参数存在兼容差异。

如果还想看得更深，右键选中该节点并选择 **`导出所选服务器配置（生成客户端配置）`**，v2rayN 会把即将喂给底层核心的完整原生 JSON 文件导出到磁盘。你直接用 VS Code 或文本编辑器打开它，就能一字不差地看到 v2rayN 是如何把表单参数、DNS、路由规则与出站配置编译成标准 Xray 或 sing-box 配置的，这对排查高级自定义规则冲突有着不可替代的价值。

---

## 四、订阅管理、Clash YAML 展平与单节点精细调参

相较于卡片化展示策略组的 Clash 系客户端，v2rayN 采用经典的桌面表格视图，把协议类型、别名、地址、端口、传输协议、TLS 状态、真连接延迟与实时下载速度平铺在一张表里，信息密度极高，特别适合同时管理三五个订阅加一堆自建节点的重度玩家。

### 1. 多源节点导入与订阅分组隔离
v2rayN 支持几乎所有主流的节点录入方式：
- **通用订阅（Base64 / V2Ray 格式）**：最原生、最省心的格式。进入 `订阅分组 -> 订阅分组设置 -> 添加`，填入备注名和机场提供的通用订阅地址即可。
- **直接解析 Clash YAML 订阅**：很多机场现在只主推 Clash 订阅链接。较新版本的 v2rayN 已经内置了 YAML 解析器，粘贴机场的 Clash 订阅链接同样能拉出全部节点。但要理解它的工作逻辑：**v2rayN 会忽略 Clash 订阅里的 `proxy-groups`（策略组）和 `rules`（机场自带分流），把所有节点展平到当前订阅分组列表中，之后统一由 v2rayN 自己的路由引擎负责分流**。如果你非常依赖机场预设好的“Netflix 专用组”“香港自动故障转移组”，还是老老实实用 [Clash Verge Rev](/clients/clash-verge/) 更贴合习惯。
- **剪贴板批量导入与屏幕二维码识别**：从自建面板（如 3x-ui、Marzban）复制单条或多条 `vless://`、`hy2://`、`trojan://`、`ss://` 分享链接后，在 v2rayN 主界面直接按 `Ctrl+V` 即可秒级批量入库；看到网页上的节点二维码，直接按 `Shift+Ctrl+S` 扫描屏幕即可自动识别导入。
- **分组隔离与过滤**：在 `订阅分组设置` 中，可以为每个订阅填写**过滤关键词（Filter）**（支持正则表达式），比如把机场自带的“剩余流量提示”“到期提醒”“官网地址”等占位假节点，或者倍率高达 `3x`、`5x` 的高消耗节点自动过滤掉，让节点列表保持干干净净。

### 2. 无可替代的单节点可视化精细调参
这是许多运维工程师和自建玩家死忠 v2rayN 的核心理由。在 Clash 类客户端里，如果你想临时改一下某条节点的 SNI 伪装域名、把 uTLS 指纹从 `chrome` 换成 `firefox`、关闭或开启 `allowInsecure`、或者把自建中转机的入口 IP 换成优选 CDN IP，往往得去折腾 YAML 覆写脚本。而在 v2rayN 中，双击节点弹出完整表单，所有底层协议参数都清清楚楚摆在面前：
- 调整 `SNI`、`Fingerprint`、`ALPN` 与 `PublicKey` / `ShortId`；
- 独立开关多路复用（`Mux`）与分段传输；
- **自定义前置代理 / 链式落地**：如果你有一台高速香港中转节点和一个纯净的 [美国住宅 IP](/ip/residential/) 落地节点，可以在 v2rayN 中通过“自定义配置服务器”或配合链式出站参数，轻松把两个节点串成一条代理链，既享受专线速度又拿到纯净出口。

---

## 五、批量测速与质量筛选工程：Tcping vs 真连接延迟 vs 真实下载吞吐

当你手里攒了两三家机场、列表里躺着两百多个节点时，怎么在十秒钟内挑出当下真正稳、快、能用的节点？v2rayN 表格化的三层批量探测体系是整个桌面代理圈的标杆。选中若干节点（或按 `Ctrl+A` 全选当前分组），右键即可调用三种深度截然不同的测速手段：

### 1. 第一层：测试服务器 Tcping（快捷键 `Ctrl+P`）
- **底层原理**：仅从本机向节点的 `IP:端口` 发起一次 TCP 三次握手并计算往返耗时（RTT），握手完成即断开，根本不走任何代理加密协议。
- **局限与陷阱**：速度极快，一两秒能扫完一百个节点，但**假阳性极高**。只要机场的国内中转入口机还在线，哪怕你的套餐已经欠费、UUID 被重置、落地服务器宕机、或者该端口已被运营商针对 TLS 特征丢包阻断，Tcping 依然会欢快地显示 `28ms`。因此 Tcping 只能用来做最粗暴的“入口是否彻底失联”初筛，绝对不能作为可用性依据。

### 2. 第二层：测试服务器真连接延迟（快捷键 `Ctrl+R`，日常主力）
- **底层原理**：v2rayN 会在后台拉起临时核心实例，逐批与每个节点建立完整的加密代理隧道，然后**真实通过该代理隧道去访问目标测速地址**（默认如 `https://www.google.com/generate_204`），记录从发起 HTTP 请求到收到 `204 No Content` 响应的端到端耗时。
- **工程价值**：只要真连接返回了有效的毫秒数（例如 `165ms`），就证明**“本机 -> 中转入口 -> 加密解密认证 -> 海外落地机 -> 访问外网目标”整条链路完全畅通**；如果返回 `-1` 或超时，就说明该节点此时此刻确实不可用。
- **效率优化**：默认测速 URL 在某些冷门地区可能因 Google 风控波动偏慢，建议进入 `设置 -> 参数设置 -> v2rayN 设置`，将真连接测速网址改为全球 Anycast 响应极稳的 `http://cp.cloudflare.com/` 或 `http://www.gstatic.com/generate_204`。测完之后直接点击表格顶部的“测试结果”列标题，所有节点立刻按真实延迟从低到高排好队，死节点直接沉底。

### 3. 第三层：测试服务器速度（快捷键 `Ctrl+T`，按需慎用）
- **底层原理**：通过代理隧道从测速节点真实下载一段测试数据，计算出单线程有效吞吐带宽（单位 `MB/s`）。
- **必须牢记的红线**：**千万不要养成 `Ctrl+A` 全选 150 个节点然后按 `Ctrl+T` 跑全量测速的习惯！** 一次全量测速轻则瞬间烧掉你 2–5 GB 的机场套餐流量（如果包含高倍率节点扣得更狠），重则因为短时间内并发拉爆几十台落地机带宽，直接触发机场的防滥用审计系统导致账号被临时限速甚至封禁。正确用法是：**先用 `Ctrl+R` 测全量真连接，挑出延迟最低、你真正打算使用的前 5–8 个候选节点，再单独选中这几个节点按 `Ctrl+T` 验证一下真实晚高峰带宽**。

---

## 六、统一路由引擎与自定义 JSON 规则实战

很多用户对 v2rayN 的刻板印象是“分流不如 Clash 细”。其实打开 `设置 -> 路由设置` 就会发现，现代 v2rayN 的路由引擎不仅支持域名、IP、端口、网络协议分流，还支持**按本地应用程序进程名分流**，并且做了一件极其省心的底层抽象：**你只需要在 v2rayN 里维护一套统一的路由规则集，无论你当前切换的是 Xray-core 还是 sing-box，v2rayN 都会在启动内核时自动把它编译成对应内核的原生语法**（给 Xray 编译成 `routing.rules`，给 sing-box 编译成 `route.rules` 与 `rule_set`）。

### 1. 内置预设模式与域名策略选择
在主界面底部的“路由”下拉框中，日常最常用三套预设：
- **绕过大陆（推荐默认）**：核心逻辑是“白名单直连、其余代理”。凡是命中 `geosite:private`、`geoip:private`、`geosite:cn`、`geoip:cn` 的流量一律走 `direct`，其余所有未命中的海外域名与 IP 全部兜底走 `proxy`。这套策略对开发文档、小众海外 SaaS、新发布的 AI 站点兼容性最好，几乎不会出现“某个新海外网站没被收录进黑名单导致直连打不开”的窘境。
- **黑名单模式**：只把 `geosite:geolocation-!cn` 等已知海外域名送入代理，其余默认直连。优点是对冷门国内网站和内网业务极度友好，缺点是遇到新出的小众海外站点需要手动加规则。
- **全局模式（Global）**：所有流量强制过代理。只适合临时排查某个网站是不是因为分流规则写错了才打不开，切勿长期开启，否则国内视频、网盘、微信大文件传输不仅慢如蜗牛，还会把机场流量迅速烧干。

在 `设置 -> 路由设置` 顶部还有一个经常被忽略的关键参数——**域名策略（Domain Strategy）**：
- **`AsIs`**：纯按域名字符串匹配，不主动触发本地 DNS 解析去查 GeoIP。速度最快，但如果遇到未收录进 `geosite:cn` 的国内新域名，会直接漏到代理。
- **`IPIfNonMatch`（最推荐）**：先拿域名去匹配所有域名规则；如果全部没命中，再解析出目标 IP 去匹配 `geoip:cn` 等 IP 规则。兼顾了速度与国内小众站点的直连精准度。
- **`IPOnDemand`**：只要规则列表里碰到任何一条 IP 类规则，就立刻强制解析域名并比对。解析开销最大，一般不建议盲目开启。

### 2. 生产级自定义 JSON 路由规则实战模板
不要直接去改内置默认规则，建议在 `设置 -> 路由设置` 中点击“添加”新建一套专属规则集（或者复制一份“绕过大陆”再微调）。规则严格按照**从上到下首次命中即停止**的顺序执行，因此高优先级的广告拦截、AI 强制代理、BT 下载直连和内网直连必须排在最上方。

以下是一套适用于开发者与日常重度办公的生产级 JSON 规则集，你可以直接在 v2rayN 路由规则编辑器中导入或逐条对照配置：

```json
[
  {
    "id": "rule-01-block-ads",
    "outboundTag": "block",
    "domain": [
      "geosite:category-ads-all"
    ],
    "enabled": true,
    "remarks": "屏蔽常见广告与追踪域名"
  },
  {
    "id": "rule-02-direct-bt-processes",
    "outboundTag": "direct",
    "process": [
      "qbittorrent.exe",
      "Transmission.exe",
      "baidunetdisk.exe",
      "Thunder.exe"
    ],
    "enabled": true,
    "remarks": "BT 下载与国内网盘进程强制直连（防烧流量与机场版权投诉封号）"
  },
  {
    "id": "rule-03-proxy-ai-and-dev",
    "outboundTag": "proxy",
    "domain": [
      "geosite:openai",
      "geosite:anthropic",
      "domain:openai.com",
      "domain:chatgpt.com",
      "domain:anthropic.com",
      "domain:claude.ai",
      "domain:cursor.sh",
      "domain:github.com",
      "domain:githubusercontent.com",
      "domain:npmjs.org",
      "domain:pypi.org",
      "domain:docker.io"
    ],
    "enabled": true,
    "remarks": "AI 平台与高频开发者仓库强制走代理"
  },
  {
    "id": "rule-04-direct-lan-and-company",
    "outboundTag": "direct",
    "ip": [
      "geoip:private",
      "10.0.0.0/8",
      "172.16.0.0/12",
      "192.168.0.0/16"
    ],
    "domain": [
      "geosite:private",
      "domain:internal.company.local",
      "domain:home.arpa"
    ],
    "enabled": true,
    "remarks": "局域网段、公司内网与家庭 NAS 强制直连"
  },
  {
    "id": "rule-05-direct-cn",
    "outboundTag": "direct",
    "domain": [
      "geosite:cn",
      "geosite:apple-cn",
      "geosite:google-cn"
    ],
    "ip": [
      "geoip:cn"
    ],
    "enabled": true,
    "remarks": "中国大陆域名与 IP 直连"
  },
  {
    "id": "rule-06-final-proxy",
    "outboundTag": "proxy",
    "port": "0-65535",
    "enabled": true,
    "remarks": "其余未命中流量兜底走代理"
  }
]
```

> **特别注意第二条进程规则**：很多机场都在服务条款里明令禁止通过代理节点跑 BT/PT 下载（海外机房收到 DMCA 版权投诉函会直接封停落地机，机场随后就会封禁你的账号）。在开启 TUN 模式的情况下，把 `qbittorrent.exe`、迅雷和国内网盘进程显式锁定为 `direct`，既保护了机场账号安全，又避免几百 GB 的下载流量瞬间清空套餐余额。

---

## 七、DNS 架构、本地嗅探与分流防泄露配置

如果路由规则决定“流量往哪走”，那么 DNS 与流量嗅探（Sniffing）就决定了“内核能不能看清流量想去哪”。

### 1. 流量探测（Sniffing）为何必须常开
在 `设置 -> 参数设置 -> Core 基础设置` 中，务必确认 **`开启流量探测（Sniffing）`** 处于勾选状态，并且探测目标包含 `http`、`tls` 与 `quic`。
在桌面端开启 TUN 模式或者某些客户端直接缓存了 IP 发起连接时，数据包到达 v2rayN 内核时只带着目标 IP 而没有域名信息。开启 Sniffing 后，核心会自动读取 TLS 握手阶段明文传输的 `SNI` 字段或 HTTP 的 `Host` 头，把真实域名还原出来重新送回路由引擎匹配。这能极大降低海外 App 因直连 IP 导致的分流失效与 DNS 污染问题。如果你同时在本机运行了某些特殊协议的私有 VPN 或非标准 TLS 加密隧道，遇到被误判时可以把特定域名填入“排除探测列表”。

### 2. Xray 与 sing-box 双体系下的 DNS 调优
在 `设置 -> DNS 设置` 中，v2rayN 贴心地把 **Xray DNS** 和 **sing-box DNS** 分别独立配置：
- **国内与海外分流清晰分离**：国内直连 DNS 推荐使用 `223.5.5.5`、`119.29.29.29` 或对应的阿里/腾讯 DoH（`https://dns.alidns.com/dns-query`），确保解析国内网站时拿到的是本省电信/联通/移动的就近 CDN；远端代理 DNS 推荐使用 `https://1.1.1.1/dns-query` 或 `https://dns.google/dns-query`，并确保其查询流量经由代理出口转发，防止本地宽带运营商窃听或投毒。
- **TUN 模式下的 Fake-IP 开关**：在使用 sing-box 驱动 TUN 模式时，开启 Fake-IP 可以显著压低海外网页和终端请求的首包延迟；如果遇到本机某些老旧企业内网客户端、游戏反作弊驱动或者特定 P2P 语音工具对 `198.18.0.0/15` 假 IP 水土不服，可以在 DNS 设置中关闭 Fake-IP 回退为真实 IP 分流，或者将对应域名加入直连排除列表。

### 3. 本地开发环境防误伤配置
程序员在 Windows/macOS 上跑本地服务时，最烦的就是一开代理，`localhost:3000`、`127.0.0.1:8080` 或者本地虚拟机/Docker 容器网段全被送进了代理导致 `502 Bad Gateway`。进入 `设置 -> 参数设置 -> 系统代理设置`，检查 **“系统代理跳过列表（Bypass）”**，务必确保包含：
`localhost;127.*;10.*;172.16.*;172.17.*;172.18.*;192.168.*;<local>`
同时在自定义路由规则中保留前文的 `geoip:private` 直连规则，就能确保无论切系统代理还是切 TUN 模式，本地前后端联调、数据库连接和容器网络都丝滑无阻。

---

## 八、系统代理 vs TUN 虚拟网卡与开发者终端协同

在 v2rayN 主界面底部状态栏，有两个最核心的开关：**系统代理（System Proxy）** 和 **开启 TUN（Enable Tun）**。搞清楚两者的边界，能帮你避开桌面端 70% 的“明明连上了但某软件没走代理”的困惑。

### 1. 系统代理模式：轻巧但有盲区
当你把系统代理设为“自动配置系统代理”时，v2rayN 只是在操作系统层面登记了一个本地代理入口（默认端口 `10808`，同一端口同时兼容 HTTP 与 SOCKS5 混合入站）。
- **优点**：不需要管理员权限，零虚拟网卡转发开销，对 Chrome、Edge、Firefox 等主流浏览器以及支持读取系统代理的桌面软件完全够用，对本机局域网和大文件内网拷贝几乎零干扰。
- **盲区**：Windows 的 CMD/PowerShell、Git Bash、WSL2、Python `requests`、Docker、绝大多数 PC 端游戏以及部分 Electron 应用默认**不读取系统代理**。所以经常出现“浏览器能顺畅打开 GitHub，但在终端里敲 `git clone` 却直接超时”的现象。

### 2. TUN 虚拟网卡模式：全流量接管的终极方案
打开底部 **开启 TUN** 开关后，v2rayN 会调用 `sing-box` 在操作系统底层创建一张真正的虚拟网卡并接管默认路由表（需要以管理员身份运行）。所有 TCP 与 UDP 流量在离开操作系统网络栈之前都会被统一截获，送入 v2rayN 的路由引擎分流。
- **适用场景**：重度终端开发（`git`、`npm`、`pip`、`cargo`、`go get`、`curl`、`brew`）、外服游戏加速、UWP 商店应用、不支持配置代理的桌面 AI 工具与 CLI Agent。
- **避坑要点**：开启 TUN 模式时，通常建议把系统代理设为“清除系统代理”，避免某些浏览器先走一遍 HTTP 代理再被规则二次绕弯；此外，如果你在 Windows 上使用 WSL2（Ubuntu 子系统），建议在 Windows 用户目录的 `.wslconfig` 中开启 `networkingMode=mirrored`（镜像网络模式），配合 v2rayN 的 TUN 模式，WSL2 内部几乎无需任何额外代理环境变量配置就能直接畅通无阻。

### 3. 开发者纯终端环境变量捷径（无需开 TUN）
如果你平时不想长期挂着管理员权限开 TUN，只是偶尔在命令行拉取代码或装依赖，可以直接利用 v2rayN 监听的本地混合端口（默认 `10808`），在终端临时注入环境变量：
- PowerShell：`\$env:HTTP_PROXY="http://127.0.0.1:10808"; \$env:HTTPS_PROXY="http://127.0.0.1:10808"`
- Bash / Zsh：`export http_proxy=http://127.0.0.1:10808 https_proxy=http://127.0.0.1:10808 all_proxy=socks5://127.0.0.1:10808`
这种方式对 Git、curl、pip、uv、npm、Homebrew 均立竿见影，用完关闭终端即自动失效，极其清爽。

---

## 九、高阶实战：代理链、多端口分流、局域网共享与配置迁移

当你的使用需求从“个人刷网页”升级到“多账号风控隔离”“开发测试环境共享”或“跨系统主力办公”时，v2rayN 隐藏在二级菜单里的几项工程能力会大幅拉开效率差距。

### 1. 可视化代理链（前置专线 + 住宅 IP 落地）
很多做跨境运营、海外电商或者重度使用风控严格 AI 平台的用户，手里通常有两类资源：一类是延迟低、带宽大但出口 IP 共享度高的商业机场专线；另一类是出口极其纯净但国内直连丢包爆表的静态 [住宅 IP](/ip/residential/)（SOCKS5 或自建 WireGuard/VLESS 落地）。
在 v2rayN 中，不需要每次手写几十行嵌套 JSON 也能完成链式组网：
- 在主菜单中选择 **`服务器 -> 添加代理链`**（或使用新版支持的多跳链式配置分组），将“前置代理”指定为机场的高速香港/新加坡中转节点，将“落地代理”指定为你的静态住宅 IP 节点。
- 启动该链式节点后，本机流量会先经由机场专线快速出海，到达香港/新加坡节点后再向住宅 IP 服务器发起二次加密隧道访问目标网站。你依然可以随时右键对该链式节点执行 `Ctrl+R` 真连接测试，实时确认整条两跳链路的实际可用性与延迟，排错直观度远超盲改配置文件。

### 2. 多端口多出站与局域网代理共享
如果你同时在电脑上跑多个需要不同地区 IP 的工具（例如普通浏览器走香港低延迟节点，某个特定的 CLI 脚本或指纹浏览器需要固定走日本或美国静态节点），可以在 `设置 -> 参数设置 -> 本地监听端口` 中了解 v2rayN 的多端口入站能力，或者利用“自定义配置服务器”配合 `inbounds` 绑定不同本地端口到不同出站标签，实现单机并发多地区分流而互不干扰。

在家庭或办公局域网场景下，勾选 **`设置 -> 参数设置 -> Core 基础设置 -> 允许来自局域网的连接`**，即可把台式机上的 v2rayN 临时变成一台局域网代理网关。同一路由器下的手机、iPad、Nintendo Switch、PS5 或测试虚拟机，只要在网络设置里把 HTTP/SOCKS 代理指向这台电脑的内网 IP 与对应端口（默认混合端口 `10808`），不用安装任何客户端就能直接借道出海。**安全提醒**：如果你连接的是咖啡厅、酒店、机场或公司大型开放局域网，用完务必取消勾选“允许来自局域网的连接”，或者在入站设置里加上本地账号密码鉴权，避免被同网段其他设备扫描蹭用你的机场流量。

### 3. Linux 与 macOS 跨平台部署的实操细节
v2rayN 7.x 迁移到 Avalonia 框架后，在非 Windows 系统上的体验已经相当成熟，但不同操作系统的权限模型仍有各自的小脾气：
- **Linux 桌面端（Ubuntu / Debian / Arch / Fedora）**：优先使用官方 Releases 提供的 `.deb` 包或预编译压缩包。在 GNOME 桌面环境下如果看不到右上角系统托盘图标，通常是因为 GNOME 默认隐藏旧版托盘协议，安装 `AppIndicator and KStatusNotifierItem Support` 扩展即可恢复。Linux 下开启 TUN 模式同样需要网络管理权限，若不想每次都用 `sudo` 拉起整个图形界面，可以按官方文档为底层核心二进制赋予 `cap_net_admin` 能力，或配合桌面环境的 `pkexec` 提权弹窗顺畅切换。
- **macOS 端（Apple Silicon / Intel）**：由于 v2rayN 开源发行版未购买苹果商业签名公证，首次拖进“应用程序”双击打开时系统会拦阻并提示“无法验证开发者”。不要直接删掉，打开终端运行 `xattr -cr /Applications/v2rayN.app` 清除隔离标记即可正常启动。如果在 macOS 上开启系统代理后发现终端工具不走代理，除了直接开 TUN 模式外，也可以在 `~/.zshrc` 里写两个极简的 `proxy_on` / `proxy_off` 别名函数，一键向当前终端注入或撤销 `127.0.0.1:10808` 环境变量，日常开发切换极其顺手。

### 4. 绿色便携目录与无损备份迁移
相比把配置藏在深层系统注册表或隐蔽目录里的软件，v2rayN（尤其是 Windows 绿色压缩包版本）的数据持久化极其透明：你的全部订阅分组、单节点参数、自定义路由规则集和核心调度偏好，全部保存在程序目录下的 **`guiConfigs`** 文件夹中（核心文件为 `guiNConfig.json` 与 SQLite 数据库 `guiNDB.db`）。重装系统或换新电脑时，只需先彻底退出 v2rayN，把 `guiConfigs` 整个目录打包带走，覆盖到新电脑解压好的同版本 v2rayN 目录中即可一秒复原所有调优心血；但切记不要把包含机场订阅链接与节点密钥的 `guiNDB.db` 直接提交到公开 GitHub 仓库或公网网盘。

---

## 十、深度横评：v2rayN vs Clash Verge Rev vs Hiddify

在 Windows、macOS 和 Linux 桌面端，目前最活跃的三款免费开源客户端分别是 `v2rayN`、[Clash Verge Rev](/clients/clash-verge/) 和 `Hiddify`。它们并没有绝对的谁淘汰谁，而是服务于截然不同的使用习惯。

| 对比维度 | v2rayN | Clash Verge Rev | Hiddify |
| :--- | :--- | :--- | :--- |
| **底层核心架构** | **多内核自由调度**（Xray / sing-box / Mihomo） | 单一主力核心：**Mihomo（原 Clash.Meta）** | 单一主力核心：**sing-box** |
| **界面风格与技术栈** | .NET + Avalonia（高信息密度专业表格） | Tauri + React（现代卡片化、轻量美观） | Flutter（极简大按钮风格，全平台统一） |
| **机场 Clash 订阅适配** | 展平提取节点，不复现策略组 | **100% 原生完整复现**机场策略组与规则 | 自动转换为 sing-box 配置，策略组支持有限 |
| **单节点参数修改** | **桌面端最强**（全字段可视化表单编辑） | 较弱（需通过 YAML 覆写脚本或全局扩展修改） | 较弱（主打零配置开箱即用） |
| **批量真连接与带宽测速** | **桌面端最强**（支持全量真连接、下载测速、排序去重） | 侧重策略组内延迟测试，无原生下载测速表 | 基础延迟测试 |
| **TUN 模式交互体验** | 需以管理员身份启动主程序 | 配合 Service Mode 后台服务，普通权限即可一键开关 | 跨平台权限引导较直观 |
| **最适合的用户画像** | 开发者、自建节点玩家、多机场评测/比价用户、通用订阅用户 | 商业机场主力用户、追求“一次配置自动按地区/AI/流媒体分流”的日常用户 | 纯新手、不愿理解任何路由与核心概念的轻度用户 |

**实战选型建议**：
- 如果你主要买商业机场、喜欢机场提前配好的“自动测速故障转移 + 香港/日本/新加坡/AI 独立分流组”，并且希望开 TUN 不用每次弹窗点 UAC 管理员授权，首选 [Clash Verge Rev](/clients/clash-verge/)。
- 如果你手里混杂了自建 VPS 节点（VLESS-Reality / Hysteria2）和多家机场订阅，经常需要批量筛查哪些节点真能通、手动调某个节点的 SNI 或指纹、按本地进程写死分流规则，或者习惯自己掌控当前到底连的是哪一条具体线路，**v2rayN 是桌面端效率最高的武器**。不少资深用户甚至会在电脑上同时装两套：日常挂机用 Clash Verge Rev，自建调试与机场测速评测开 v2rayN。

---

## 十一、高频故障排查与底层日志诊断手册

v2rayN 主界面底部自带一块实时滚动的**信息输出控制台**，这是排查所有疑难杂症的第一现场。遇到连不上网时，先到 `设置 -> 参数设置 -> Core 基础设置` 把日志等级临时调到 `info` 或 `debug`，重现一次故障，然后对照下表精准排雷：

| 故障现象 | 高频根因分析 | 排查与修复步骤 |
| :--- | :--- | :--- |
| **打开 TUN 模式后立刻报错、无流量或瞬间自动关闭** | 未使用管理员权限运行 v2rayN；缺少 `sing-box` 核心文件；或旧版 v2rayN 外壳搭配了新版不兼容的 `sing-box` 核心 | 彻底退出软件，右键以管理员身份运行（或在设置中勾选“以管理员身份自动启动”）；先更新 v2rayN 主程序，再更新 `sing-box` 核心；检查杀毒软件是否隔离了核心进程。 |
| **底部日志不断刷 `invalid user`、`rejected` 或握手即断** | 本地电脑系统时钟与标准 UTC 时间误差超过 90 秒（VMess 等协议严格校验时间戳）；或机场已重置订阅密码/UUID | 进入系统时间设置点击“立即同步”校准互联网时间；重新在 v2rayN 中执行一次“更新当前订阅”拉取最新节点凭据。 |
| **浏览器访问外网正常，但 Git / npm / Python / 终端超时** | 仅开启了“系统代理”，命令行工具默认不读取操作系统代理设置 | 开启底部的 **TUN 模式**；或在当前终端手动设置 `HTTP_PROXY` 与 `HTTPS_PROXY` 指向 `http://127.0.0.1:10808`。 |
| **更新订阅失败，提示 SSL 错误或连接被对端重置** | 机场的主订阅域名在国内宽带下遭遇 SNI 阻断或 DNS 污染 | 先在列表里选中一个当前仍可用的旧节点并开启系统代理，再点击菜单 **`订阅分组 -> 更新当前订阅（通过代理）`**；若所有旧节点均失效，去机场网页后台获取备用防屏蔽订阅链接。 |
| **开启代理后本地 `localhost`、`127.0.0.1` 或内网 OA 报错** | 系统代理跳过列表被清空，或自定义路由规则中漏掉了私有 IP 段直连 | 在 `系统代理设置` 中补齐 `localhost;127.*;10.*;192.168.*;<local>`；在自定义路由最靠前位置确认包含 `geoip:private` 与 `geosite:private` 走 `direct`。 |
| **电脑蓝屏、强杀进程或直接关机重启后，全机浏览器断网** | 系统代理模式下异常退出，Windows 注册表残留了 `127.0.0.1:10808` 代理配置 | 打开 Windows `设置 -> 网络和 Internet -> 代理`，手动关闭“使用代理服务器”；以后养成右键托盘图标点击“退出”的习惯。 |
| **选中 Hysteria2 / AnyTLS 节点后日志提示 `unknown protocol`** | 当前该协议仍绑定在不支持该协议的旧核心（例如把 Hy2 错绑给了 Xray，或 sing-box 版本过老） | 进入 `设置 -> 核心类型设置`，将对应协议改为绑定 `sing_box`，并通过 `检查更新` 将 `sing-box` 核心升级至最新版本。 |

---

## 十二、延伸阅读与相关条目

- 桌面端全平台客户端横评与选型：请阅读 [Windows 机场客户端指南](/clients/windows/)、[macOS 机场客户端指南](/clients/macos/) 与 [Linux 机场客户端指南](/clients/linux/)。
- 对比另一大桌面端主力开源方案：请阅读 [Clash Verge Rev 百科](/clients/clash-verge/)。
- 同作者 2dust 出品的 Android 轻量端：请阅读 [v2rayNG 完整指南](/clients/v2rayng/)。
- 深入了解 v2rayN 背后的核心引擎：请阅读 [sing-box 完整指南](/clients/sing-box/) 与 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 深入学习主流传输协议原理：请阅读 [VLESS 与 Reality 协议解析](/protocols/vless/) 与 [Trojan 协议详解](/protocols/trojan/)。
- 更多疑难杂症系统排查：请查阅 [机场故障排查完整指南](/troubleshooting/)。
