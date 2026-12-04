---
title: "macOS 机场客户端完整指南：Apple Silicon 适配、TUN 虚拟网卡与终端代理"
shortTitle: "macOS 机场客户端"
description: "macOS（Apple Silicon M 系列与 Intel）机场客户端选型与配置百科：对比 Clash Verge Rev、Stash、Surge、Sing-Box 与 Mihomo Party，详解权限授权、utun 虚拟网卡、iCloud 私有中继冲突与 zsh/Homebrew 终端代理配置。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-02"
primaryKeyword: "Mac机场客户端"
secondaryKeywords:
  - "macOS代理软件"
  - "Apple Silicon代理"
  - "Mac Clash Verge"
  - "Stash macOS"
  - "macOS TUN模式"
answerFirst: "在 macOS（特别是 Apple Silicon M1–M4 芯片）上，免费开源主力首选 Clash Verge Rev（原生 ARM64 编译，内存占用低且完美支持 Mihomo 服务模式 TUN）；追求与 iPhone/iPad 规则云同步及原生 SwiftUI 体验的用户可选用付费的 Stash 或 Surge for Mac；极客与开发者亦可选用 sing-box 官方 macOS 客户端。旧版 ClashX 与 ClashX Pro 已长期停止维护，不再支持新协议，建议尽快迁移。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "clash-verge-rev/clash-verge-rev macOS Releases"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    type: "official"
    note: "Clash Verge Rev 官方仓库，提供 Apple Silicon (aarch64) 与 Intel (x64) 原生 DMG 包。"
  - title: "Stash Official Documentation"
    url: "https://stash.wiki/"
    type: "official"
    note: "兼容 Clash 规则语法的 Apple 全平台原生代理客户端文档。"
  - title: "SagerNet/sing-box Apple Platforms Guide"
    url: "https://sing-box.sagernet.org/clients/apple/"
    type: "official"
    note: "sing-box 官方 macOS/iOS 独立客户端与 Network Extension 说明。"
faqs:
  - question: "M1/M2/M3/M4 芯片的 Mac 下载客户端时应该选哪个版本？"
    answer: "务必选择标注为 aarch64 或 arm64 的原生安装包（例如 Clash.Verge_x.x.x_aarch64.dmg），不要下载 x64/intel 版本。原生 ARM64 版本直接调用 Apple Silicon 硬件 AES 加密指令集，不仅转发吞吐更高，而且续航发热远低于经过 Rosetta 2 转译的 x64 版本。"
  - question: "打开从 GitHub 下载的客户端时提示“已损坏，无法打开，应移到废纸篓”怎么办？"
    answer: "这是 macOS Gatekeeper 对未经过 Apple 商业开发者公证的开源软件的常规拦截，并非文件真的损坏。在确认安装包来自官方 GitHub Releases 后，打开“终端”执行 sudo xattr -r -d com.apple.quarantine \"/Applications/Clash Verge.app\" 清除隔离属性即可正常启动。"
  - question: "macOS 上 ClashX / ClashX Pro 还能继续用吗？"
    answer: "不建议继续使用。ClashX（基于已停更的原版 Clash 内核）与闭源的 ClashX Pro 均已停止更新，不支持 VLESS-Reality、Hysteria2、AnyTLS 与 SS-2022 等新协议，且在较新版本 macOS（Sequoia 及以上）中易出现增强模式权限异常。请迁移至 Clash Verge Rev、Stash 或 sing-box。"
  - question: "macOS 开启 TUN / 增强模式后，AirDrop 隔空投送和本地局域网打印失效怎么办？"
    answer: "这是因为虚拟网卡的 Fake-IP 或默认路由错误接管了局域网私有网段或 mDNS（.local）域名。确保配置中的 dns.fake-ip-filter 包含 *.local、*.lan 及苹果系统服务域名，并在 tun 设置中保留自动排除私有网段（auto-route 配合 route-exclude-address），或使用支持原生 macOS Network Extension 的客户端。"
  - question: "在 Mac 终端里执行 brew install、git clone 或 curl 为什么不走系统代理？"
    answer: "macOS 的图形界面网络设置（系统代理）主要被浏览器和 Cocoa 框架应用读取，而大多数命令行工具（curl、git、brew、go、pip）默认只读取 Shell 环境变量（http_proxy/https_proxy）。解决方式有两种：一是开启客户端的 TUN 模式（全机接管，最省心）；二是在 ~/.zshrc 中定义快捷开关函数设置代理环境变量。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-verge/"
  - "/clients/stash/"
  - "/clients/sing-box/"
  - "/clients/ios/"
  - "/troubleshooting/"
featured: false
order: 26
---

## 一、macOS 客户端格局与停更软件提示

与 Windows 相比，macOS 拥有非常独特的网络子系统（`utun` 内核接口、`NetworkExtension` 框架、Apple Silicon 统一内存架构与 iCloud 生态）。在选型前，请先避开已退出历史舞台的旧工具：
- **已停更/不推荐**：`ClashX`、`ClashX Pro`、`Clash for Windows (macOS 版)`、`ShadowsocksX-NG-R`。这些软件的底层内核已停止维护，无法兼容 [VLESS-Reality、Hysteria2、AnyTLS](/protocols/vless/) 与 [SS-2022](/protocols/ss/)。

2026 年 macOS 活跃主力客户端可分为**开源免费阵营**与**苹果生态原生付费阵营**：

| 客户端 | 授权方式 | 底层核心 / 架构 | 核心优势 | 适合人群 |
| :--- | :--- | :--- | :--- | :--- |
| **[Clash Verge Rev](/clients/clash-verge/)** | 开源免费 | Mihomo (Tauri 原生 ARM64) | 跨平台一致体验、极低内存占用、服务模式无缝开关 TUN、支持 JS 全局覆写 | **绝大多数 Mac 用户的首选** |
| **Mihomo Party (Sparkle)** | 开源免费 | Mihomo (Electron) | 图形化覆写配置友好、内置覆写商店与子订阅管理 | 偏好免代码调优的桌面用户 |
| **sing-box (Apple 官方客户端)** | 开源免费 | sing-box (SwiftUI + NetworkExtension) | 苹果原生网络扩展、极度省电、支持 iCloud 同步与最新协议 | 使用 sing-box 体系或自建节点用户 |
| **[Stash](/clients/stash/)** | 买断制付费 | 自研兼容 Clash 规则引擎 | 与 iOS/iPadOS 版本 iCloud 实时同步配置、原生菜单栏体验、支持 HTTP 抓包改写 | **苹果全家桶用户（无缝同步机场订阅）** |
| **Surge for Mac** | 较高单价付费 | 自研闭源商业内核 | 顶级网络调试与抓包能力、Ponte 异地组网、极致的 macOS 系统集成度 | 专业网络工程师与重度 Apple 开发者 |

---

## 二、安装与首次运行：绕过 Gatekeeper 拦截

从 GitHub 官方 Releases 下载开源软件（如 Clash Verge Rev 的 `aarch64.dmg`）并拖入 `应用程序（Applications）` 文件夹后，首次双击可能会弹出“无法验证开发者”或“应用已损坏”提示。

确认文件来自官方仓库后，在 **终端（Terminal）** 中运行以下单行命令移除下载隔离标记（Quarantine）：

```bash
# 以 Clash Verge Rev 为例
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```

输入开机密码（输入时屏幕不显示字符，输完按回车）后，即可正常打开应用。

---

## 三、核心模式配置：系统代理 vs. TUN 虚拟网卡

### 1. 系统代理（System Proxy）

开启后，客户端会自动调用 macOS `networksetup` 命令，将当前活跃网卡（如 Wi-Fi 或 USB 以太网）的 Web 代理（HTTP/HTTPS）与 SOCKS 代理指向本机混合端口（Clash Verge Rev 默认为 `7897`）。
- **优点**：无需 Root 提权，不影响 AirDrop、接力（Handoff）与局域网设备发现；
- **缺点**：Terminal 命令行、Docker Desktop、OrbStack、Steam 游戏与部分基于 Go/Python 的桌面程序会绕过系统代理。

### 2. TUN 模式（`utun` 虚拟网卡）

开启 TUN 模式后，Mihomo 或 sing-box 会通过提权守护进程（如 Clash Verge Rev 的 **服务模式 Service Mode**）在 macOS 中创建 `utun` 虚拟网卡并接管系统默认路由与 DNS：
- **首次开启**：在 Clash Verge Rev 的 **设置** 中先点击安装并启用 **服务模式**，输入一次管理员密码授权守护进程，之后即可一键开关 TUN 模式；
- **iCloud 私有中继冲突提示**：如果你订阅了 iCloud+ 并开启了 **私有中继（Private Relay）**，在开启 TUN 模式后 Safari 可能会出现页面加载缓慢或无法联网。建议在 **系统设置 → Apple 账户 → iCloud → 专用代理** 中临时关闭，或在代理规则中将 Apple Private Relay 相关域名直连/拒绝以回退标准解析。

---

## 四、开发者必备：zsh、Homebrew 与 Git 终端代理

许多 macOS 开发者习惯日常仅开“系统代理”以保持最轻量的系统开销，同时在 `~/.zshrc` 中添加快捷命令，按需为当前终端窗口开启或关闭代理：

```bash
# 将以下函数追加到 ~/.zshrc 中（假设客户端混合端口为 7897）
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5://127.0.0.1:7897"
  export no_proxy="localhost,127.0.0.1,::1,.local"
  echo "终端代理已开启 (127.0.0.1:7897)"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY
  echo "终端代理已关闭"
}
```

保存后执行 `source ~/.zshrc`。需要加速 `brew update`、`npm install`、`pip install` 或 `git push` 时，直接输入 `proxy_on` 即可；结束后输入 `proxy_off` 恢复直连。

> **注意**：`curl`、`git`、`brew` 与 `go` 均完美识别上述环境变量，但 `ping` 命令走的是 ICMP 协议，不受 HTTP/SOCKS 环境变量影响；如需测试连通性，请使用 `curl -I https://www.google.com`。

---

## 五、苹果生态联动与容器开发环境适配

### 1. Apple Silicon 续航与内存控制建议

MacBook Air/Pro 用户通常对后台常驻进程的电池消耗极为敏感。在 macOS 上提升代理能效的核心原则有三点：
- **坚持原生 ARM64 架构**：杜绝通过 Rosetta 2 转译运行旧版 Intel 客户端，原生编译的 Mihomo 与 sing-box 可直接调用 Apple Silicon 硬件加密指令集，高负载下载时的 CPU 占用可降低 50% 以上；
- **合理控制自动测速间隔**：在 Clash 策略组中，将 `url-test` 的 `interval` 保持在 `300`–`600` 秒即可，避免过短的轮询周期频繁唤醒无线网卡，影响合盖待机续航；
- **善用苹果原生 NetworkExtension**：如果你同时持有 iPhone、iPad 与 Mac，且追求与系统 VPN 架构最深度的融合，付费的 [Stash](/clients/stash/) 或开源的 [sing-box](/clients/sing-box/) Apple 客户端可通过 iCloud 实时同步订阅与分流规则，在系统网络设置中提供更原生的休眠唤醒恢复体验。

### 2. Docker Desktop 与 OrbStack 网络共享

在 macOS 上运行本地容器开发时，**OrbStack** 与 **Docker Desktop** 均能自动检测宿主机系统代理，但在拉取大型镜像或容器内执行 `apt`/`pip` 时，直接开启宿主机的 **TUN 模式** 是最省心的做法。如果你更习惯系统代理模式，可在 Docker Desktop 的 **Settings → Resources → Proxies** 中手动开启代理并填入 `http://host.docker.internal:7897`，同时将国内私有镜像仓库地址加入 Bypass 绕过列表。

---

## 六、macOS 常见故障排查

1. **退出客户端后 Safari/Chrome 无法上网**  
   - 打开 **系统设置 → 网络 → 点击当前 Wi-Fi/以太网 → 详细信息 → 代理**，关闭残留的“网页代理（HTTP）”、“安全网页代理（HTTPS）”与“SOCKS 代理”开关。
2. **睡眠唤醒（合盖再开盖）后代理断流或延迟暴涨**  
   - macOS 休眠唤醒后底层网络接口会重建，部分老旧 TCP 连接进入半开状态。建议在客户端设置中保持内核为最新 Mihomo 版本（已优化网络变更重连逻辑），或在唤醒后点击节点测速/重载配置。
3. **局域网访问 NAS、路由器后台或打印机失败**  
   - 在客户端开启 TUN 模式且使用 `fake-ip` DNS 时，确保 `fake-ip-filter` 中包含 `*.local`、`*.lan` 及局域网域名，同时在 Mihomo 配置中保持 `tun.auto-route: true` 与私有地址直连规则（`IP-CIDR,192.168.0.0/16,DIRECT,no-resolve`）。
4. **公司企业 VPN（WireGuard/Tailscale/Cisco）与代理软件共存**  
   - 如需与 Tailscale 共存，建议在 Mihomo 的 `tun.route-exclude-address` 中排除 Tailscale 网段 `100.64.0.0/10`，并在 `fake-ip-filter` 中放行 `*.ts.net`，即可同时享受异地组网与跨境分流。更多排障思路可参阅 [机场故障排查完整指南](/troubleshooting/)。
