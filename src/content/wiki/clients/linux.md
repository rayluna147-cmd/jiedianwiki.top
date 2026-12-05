---
title: "Linux 机场客户端完整指南：Mihomo、sing-box、Xray 与 systemd 服务部署"
shortTitle: "Linux 机场客户端"
description: "Linux 桌面端与无头服务器（Ubuntu/Debian/Arch/RHEL）机场客户端完整部署百科：对比 Clash Verge Rev、Mihomo、sing-box 与 Xray-core，详解 systemd 守护进程、Capabilities 最小权限 TUN、Web 面板（metacubexd）与 Docker/APT 代理配置。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-03"
primaryKeyword: "Linux机场客户端"
secondaryKeywords:
  - "Linux代理"
  - "Mihomo systemd"
  - "sing-box Linux"
  - "Linux TUN模式"
  - "Docker代理配置"
answerFirst: "Linux 平台的代理客户端按使用形态分为桌面 GUI 与无头后台服务两类：Ubuntu/Fedora/Arch 等图形桌面用户首选 Clash Verge Rev（提供 .deb/.rpm/AppImage 原生包）；而服务器、WSL、旁路由与纯终端环境则推荐直接部署 Mihomo 或 sing-box 单文件内核，配合 systemd 守护进程、CAP_NET_ADMIN 最小权限 TUN 以及浏览器访问的 metacubexd Web 控制面板，实现极低内存占用与高稳定性运行。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "MetaCubeX/mihomo Official Wiki - Linux Deployment"
    url: "https://wiki.metacubex.one/startup/service/"
    type: "official"
    note: "Mihomo 官方 Linux systemd 服务、权限能力（Capabilities）与 TUN 配置指南。"
  - title: "SagerNet/sing-box Official Linux Installation"
    url: "https://sing-box.sagernet.org/installation/package-manager/"
    type: "official"
    note: "sing-box 官方 APT/RPM/AUR 仓库与 systemd 服务说明。"
  - title: "MetaCubeX/metacubexd Web Dashboard"
    url: "https://github.com/MetaCubeX/metacubexd"
    type: "official"
    note: "Mihomo 官方推荐的现代 Web 图形管理面板。"
  - title: "clash-verge-rev Linux Releases"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    type: "official"
    note: "Clash Verge Rev 官方 Linux 桌面版安装包（deb/rpm/AppImage）。"
faqs:
  - question: "Linux 桌面发行版（Ubuntu / Arch / Fedora）最推荐哪款图形客户端？"
    answer: "最推荐 Clash Verge Rev，它在 GitHub Releases 提供标准的 .deb（Ubuntu/Debian）、.rpm（Fedora/RHEL）与 AppImage 安装包，在 Arch Linux 上也可以直接通过 AUR 安装 clash-verge-rev-bin。偏好轻量多内核管理的用户也可以选择 v2rayN 的 Linux Avalonia 版本。"
  - question: "无图形界面的 Linux 服务器如何方便切换节点和查看流量？"
    answer: "无需在服务器上安装桌面环境。只需在 Mihomo 配置中开启 external-controller: 127.0.0.1:9090 并设置 secret，然后通过 SSH 端口转发（ssh -L 9090:127.0.0.1:9090 user@server）在本地浏览器打开 metacubexd（如 https://metacubex.github.io/metacubexd/），即可获得与桌面端完全一致的图形化测速与切节点体验。"
  - question: "在 Linux 上运行 Mihomo/sing-box 开启 TUN 模式，为什么不建议直接用 root 权限？"
    answer: "遵循最小权限原则，代理内核只需要管理网络接口与路由表的权限，不需要完整 root 权限。通过 systemd 的 AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW，即可让普通低权限用户安全创建 TUN 虚拟网卡，大幅缩小潜在漏洞的攻击面。"
  - question: "Ubuntu 22.04/24.04 开启 TUN 后与 systemd-resolved 冲突（53 端口占用）怎么办？"
    answer: "systemd-resolved 默认监听 127.0.0.53:53。在 Mihomo 配置中，不要把 dns.listen 直接强绑在 0.0.0.0:53（除非你主动禁用 systemd-resolved），而是绑定到 127.0.0.1:1053 并开启 tun.dns-hijack: ['any:53']，让虚拟网卡自动劫持所有 53 端口 DNS 查询转发给内核处理，即可彻底避免端口冲突。"
  - question: "为什么配置了 export http_proxy，执行 docker pull 却依然超时？"
    answer: "docker pull 的实际网络请求是由后台运行的 dockerd 守护进程发起的，而不是你当前的 Shell 终端。因此必须为 systemd 的 docker.service 创建 drop-in 配置文件（/etc/systemd/system/docker.service.d/http-proxy.conf）写入代理环境变量并重启 docker 服务，或者直接开启宿主机 TUN 模式。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-verge/"
  - "/clients/clash/"
  - "/clients/sing-box/"
  - "/protocols/vless/"
  - "/troubleshooting/"
featured: false
order: 27
---

## 一、Linux 代理的真实生态：桌面工作站与无头服务器的分水岭

在 Windows 或 macOS 上聊机场客户端，大家讨论的基本都是图形界面好不好看、开关顺不顺手；但到了 Linux 平台，这套逻辑直接失效。Linux 覆盖的使用场景跨度太大：有人在 ThinkPad 上跑 Ubuntu 或 Arch Linux 写代码、刷网页，需要完整的托盘图标和一键切节点；也有人在机房的 Debian 虚拟机、家庭 N100 软路由或者 WSL2 终端里，连显示器都没有，只想让后台稳稳跑着一个吃不到 40MB 内存的守护进程，帮 `docker pull`、`git clone`、`pip` 和容器集群打通海外链路。

把这两类需求硬塞进同一个客户端，往往两边都不讨好。在桌面端手写 `nftables` 规则属于给自己找罪受；而在生产服务器上硬装桌面环境跑 GUI 客户端，既浪费内存又引入一堆不必要的安全面。在 **节点志 (NODE CODEX)** 的实战建议里，Linux 选型的第一步就是先划清边界：**有图形桌面且需要频繁切节点的，用原生 GUI 客户端；无头服务器、旁路由、NAS 与纯开发机，直接上单文件二进制内核配合 `systemd` 托管。**

| 使用场景 | 推荐方案 | 核心特点 | 常驻内存参考 |
| :--- | :--- | :--- | :--- |
| **Linux 桌面端（Ubuntu/Fedora/Arch）** | **[Clash Verge Rev](/clients/clash-verge/)** | Tauri 轻量原生外壳，内置 Mihomo 内核，支持服务模式 TUN 与脚本覆写 | 约 60–120 MB |
| **Linux 桌面跨端统一体验** | **FlClash** | Flutter 界面，与 Windows/Android 操作一致，支持 Clash/Mihomo 订阅 | 约 90–160 MB |
| **Linux 桌面多内核 / 自建节点** | **[v2rayN](/clients/v2rayn/) (Linux 版)** | 基于 Avalonia 跨平台框架，可同时调度 Xray / sing-box / Mihomo | 约 80–150 MB |
| **服务器 / 旁路由 / 纯终端（Clash 订阅）** | **Mihomo 原生二进制 + systemd + metacubexd** | 单文件部署、支持订阅热更新、通过 SSH 隧道配合 Web 面板可视化控制 | 约 25–60 MB |
| **服务器 / 透明网关（现代 JSON 生态）** | **[sing-box](/clients/sing-box/) 官方软件源 + systemd** | 官方维护 APT/RPM/AUR 仓库，SRS 二进制规则集内存极低，TProxy/TUN 性能顶尖 | 约 15–45 MB |
| **自建节点极简点对点出站** | **Xray-core** | VLESS-Vision/Reality 官方原生实现，配置透明，适合轻量级固定链路 | 约 20–40 MB |

> **历史软件避坑提示**：在搜索引擎里依然能翻出大量过时的 Linux 教程，教你下载原版 `Clash`（`Dreamacro/clash`）、`Clash for Windows Linux 版` 或 `Qv2ray`。这些项目均已**永久停止维护**，属于历史遗留软件。原版 Clash 内核早在 2023 年底归档，既不支持现代机场普遍部署的 [VLESS-Reality、Hysteria2 与 AnyTLS](/protocols/vless/)，也不再接收安全修复；而网络上流传的所谓“Clash for Windows 汉化/魔改 Linux 版”更是高频投毒重灾区。所有新部署请一律转向 **Mihomo（原 Clash.Meta）** 或 **sing-box** 生态。

---

## 二、Linux 桌面端实战：安装路径、系统代理真相与 Wayland 排坑

如果你在日常工作中使用 Ubuntu Desktop、Debian GNOME、Fedora Workstation 或 Arch Linux（KDE/Hyprland），直接安装图形化客户端是最省心的选择。但 Linux 桌面的碎片化程度远高于 Windows，刚装完客户端往往会遇到“明明开了系统代理，终端里 `curl` 还是超时”或者“托盘图标压根找不到”的尴尬情况。

### 1. 各主流发行版安装与升级路径

以目前综合体验最稳的 [Clash Verge Rev](/clients/clash-verge/) 为例，不同发行版应尽量走原生包管理器，而不是随便把二进制扔在桌面目录双击运行：

- **Ubuntu / Debian / Linux Mint**：前往 GitHub Releases 下载对应架构的 `.deb` 包（x86_64 选 `amd64`，树莓派或 ARM 笔记本选 `arm64`），直接执行 `sudo apt install ./Clash.Verge_*.deb`。用 `apt install` 而不是 `dpkg -i` 的好处在于 `apt` 会自动帮你补齐缺失的 `libwebkit2gtk`、`libayatana-appindicator3` 等系统动态库依赖，避免装完报一堆缺库错误。
- **Fedora / RHEL / openSUSE**：下载 `.rpm` 包，通过 `sudo dnf install ./Clash.Verge-*.rpm` 安装。如果系统开启了 SELinux 强制模式，建议留意首次开启服务模式时的权限审计日志。
- **Arch Linux / Manjaro / EndeavourOS**：社区 AUR 维护非常及时，直接执行 `yay -S clash-verge-rev-bin` 或 `paru -S clash-verge-rev-bin` 即可，升级系统时会自动跟着更新，省去手动去 GitHub 扒拉安装包的麻烦。
- **通用 AppImage 兜底**：如果遇到某些小众发行版或库版本过于陈旧导致 `.deb`/`.rpm` 依赖冲突，可以下载 `.AppImage` 文件，`chmod +x` 后直接运行。在 Ubuntu 22.04/24.04 上运行 AppImage 若提示缺少 FUSE，安装 `libfuse2` 即可（注意不要装成旧版 `fuse`，否则会误删 Ubuntu 桌面组件）。

### 2. Linux 桌面“系统代理”的残酷真相

很多刚从 Windows/macOS 转到 Linux 桌面的工程师，装完 Clash Verge Rev、打开“系统代理”开关后，发现 Chrome 能上 Google 了，但打开终端 `git clone` 依然卡死，VS Code 插件市场也连不上。这不是客户端坏了，而是 Linux 桌面根本不存在一个所有程序都强制遵守的“全局系统代理注册表”。

当你点击图形客户端的“系统代理”开关时，它干的活其实非常有限：
- 在 GNOME 桌面下，它调用 `gsettings` 修改 `/system/proxy/` 下的键值；
- 在 KDE Plasma 下，它写入 `~/.config/kioslaverc`；
- 浏览器（Chrome/Firefox）和部分遵循桌面规范的 GUI 程序会去读这些设置；
- 但**终端 Shell（bash/zsh/fish）、curl、wget、git、docker、pip、cargo、go get** 以及很多 Electron/Java 程序，默认压根不理会 GNOME/KDE 的代理设置，它们只认环境变量（`http_proxy`、`https_proxy`、`all_proxy`）或自己的独立配置文件。

所以，在 Linux 桌面端有两种成熟的工作流：
1. **省心全接管流**：直接安装并启用客户端的 **服务模式（Service Mode）** + **TUN 模式**。开启后内核会在网络层接管整机流量，不管是终端里的 `curl`、`ssh`，还是没配环境变量的 IDE 插件，全部自动按分流规则走，彻底告别到处配环境变量的苦差事。
2. **克制精细流**：如果你在电脑上跑着本地 Kubernetes 集群、Docker 微服务或者连着公司复杂的 VPN，不想让 TUN 改写宿主机路由表，那就保持仅开本地混合端口（如 `127.0.0.1:7897`），浏览器走系统代理，终端按需执行 `proxy_on` 函数注入环境变量。

### 3. Wayland、GNOME 托盘与 NVIDIA 渲染踩坑实录

Linux 桌面这几年全面转向 Wayland，而基于 Tauri/WebKitGTK 的客户端在 Wayland 环境下有几个非常经典的坑：

- **GNOME 桌面关闭主窗口后找不到托盘图标**：原生 GNOME 桌面早已移除了传统系统托盘支持。你需要安装并启用 `AppIndicator and KStatusNotifierItem Support` 扩展（Ubuntu 默认已预装，Debian/Fedora 原生 GNOME 需手动装 `gnome-shell-extension-appindicator` 并注销重登），否则点右上角叉号最小化后，进程还在后台跑，但你再也点不开界面。
- **NVIDIA 专有驱动 + Wayland 启动白屏或黑屏**：这是 WebKitGTK 的 DMA-BUF 硬件加速在部分 NVIDIA 驱动版本上的老毛病。解决方法很简单，在终端测试运行 `WEBKIT_DISABLE_DMABUF_RENDERER=1 clash-verge`，如果界面立刻恢复正常，就把这个环境变量写进 `/usr/share/applications/clash-verge.desktop` 的 `Exec=` 行里（或放到 `~/.local/share/applications/` 下覆盖）。
- **服务模式（Service Mode）安装失败或重装后无法开启 TUN**：Clash Verge Rev 通过注册一个名为 `clash-verge-service` 的 systemd 服务来免密提权启动 TUN。如果系统升级或暴力卸载过旧版本，可能导致旧服务残留。遇到“服务未运行”报错时，在终端敲 `systemctl status clash-verge-service` 和 `journalctl -u clash-verge-service -n 50` 一眼就能看到是端口被占了、二进制路径变了，还是配置里有语法错。

---

## 三、无头服务器与终端首选：Mihomo + systemd 最小权限部署全流程

在没有图形界面的 Ubuntu/Debian/Rocky/Arch 服务器、内网构建机或家庭软路由上，跑 GUI 客户端既不现实也没必要。最干净、最抗造的方案，就是直接跑官方编译好的 **Mihomo 原生单文件二进制**，交给 `systemd` 做进程守护和最小权限隔离，再通过浏览器远程连 Web 面板。这套架构一旦配好，常年跑下来内存稳在 30–50MB，几乎零维护成本。

### 1. 选对 CPU 架构版本（避开 `Illegal instruction` 惨案）

去 GitHub `MetaCubeX/mihomo` Releases 页面下载二进制包时，很多人对着一堆 `amd64` 文件犯迷糊。其实规则很清晰：
- `mihomo-linux-amd64-v3-*.gz`：要求 CPU 支持 AVX2 指令集（Intel 第四代 Haswell 及以后、AMD Excavator 及以后）。现代云主机和近十年的桌面 CPU 基本都支持，性能最好。
- `mihomo-linux-amd64-v2-*.gz`：要求 SSE4.2 / POPCNT，兼容性极广。
- `mihomo-linux-amd64-v1-*.gz` 或 `compatible`：面向非常老旧的服务器或阉割了指令集透传的廉价 KVM 虚拟机。如果你在老机器上错下了 `v3`，启动时会直接吐出一句 `Illegal instruction (core dumped)` 然后秒退。拿不准时，在机器上跑一句 `grep -o 'avx2' /proc/cpuinfo | head -n 1`，有输出就放心用 `v3`，没输出就老老实实选 `v2` 或 `compatible`。
- `mihomo-linux-arm64-*.gz`：树莓派 4/5、Orange Pi、甲骨文 ARM 云主机以及 Apple Silicon 虚拟机一律选这个。

### 2. 规范化安装与隔离用户权限

不要把程序和配置随手丢在 `/root/clash/` 里直接用 `root` 跑。遵循标准 Linux 目录规范，把二进制放到 `/usr/local/bin/`，配置放到 `/etc/mihomo/`，并创建一个无登录权限的专用系统账号：

```bash
# 1. 解压并安装二进制至系统路径
gunzip mihomo-linux-amd64-v3-*.gz
sudo install -m 755 mihomo-linux-amd64-v3-* /usr/local/bin/mihomo
mihomo -v

# 2. 创建配置目录与专用无登录系统用户
sudo mkdir -p /etc/mihomo
sudo useradd --system --no-create-home --shell /usr/sbin/nologin mihomo

# 3. 拉取机场的 Mihomo / Clash Meta 订阅配置（替换为你的真实订阅链接）
# 注意带上 -A "clash.meta" 或 "mihomo"，确保机场面板下发支持新协议的现代配置
sudo curl -fsSL -A "clash.meta" "https://your-airport.example.com/sub?token=xxx" \
  -o /etc/mihomo/config.yaml

# 4. 提前下载 GeoIP / GeoSite 数据库或确保首次启动有网拉取，并移交目录归属权
sudo chown -R mihomo:mihomo /etc/mihomo
sudo chmod 600 /etc/mihomo/config.yaml
```

把 `config.yaml` 权限设为 `600` 是个好习惯——机场订阅里明文写着所有节点的密码和 UUID，没必要让同台服务器上的其他普通用户随便 `cat` 走。

### 3. 编写最小权限 `systemd` 服务单元

在 Linux 上开 TUN 虚拟网卡，传统做法往往直接上 `User=root`，一旦内核解析外部恶意数据包或控制器 API 出现漏洞，攻击者拿到的就是整台机器的最高权限。借助 Linux Capabilities 机制，我们只需要把“管网卡、绑低端口、发原始包”这三项能力精准授给 `mihomo` 用户就够了。

创建 `/etc/systemd/system/mihomo.service`：

```ini
[Unit]
Description=Mihomo Proxy Daemon (Node Codex Standard)
Documentation=https://wiki.metacubex.one/
After=network-online.target nss-lookup.target systemd-resolved.service
Wants=network-online.target

[Service]
Type=simple
User=mihomo
Group=mihomo
# 最小权限核心：仅授予创建 TUN、绑定 1024 以下端口及原始套接字所需能力
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW
# 文件系统与内核保护加固
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/etc/mihomo
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=3s
# 提高文件描述符上限，防止高并发下载或 BT/爬虫场景报 too many open files
LimitNOFILE=1048576

[Install]
WantedBy=multi-user.target
```

这里有两处细节在真实运维里非常关键：
- `ProtectSystem=strict` 会把整个根文件系统挂载为只读，仅放行 `ReadWritePaths=/etc/mihomo`。这样 Mihomo 依然可以在 `/etc/mihomo` 下自动更新 `ruleset/` 缓存、下载 `geoip.metadb` 和写入 `cache.db`（用于记忆你手动选中的策略组节点），同时完全碰不到系统的其他目录。
- `LimitNOFILE=1048576` 绝对不能省。很多发行版默认单进程打开文件描述符上限只有 `1024` 或 `4096`，只要你开着代理拉取一个大代码库或者并发跑几十个 Docker 容器，很快就会触发 `accept4: too many open files` 导致代理假死。

写完之后，先用 `-t` 参数校验配置，再正式启动服务：

```bash
# 先用 mihomo 用户身份做一次语法与规则预检
sudo -u mihomo /usr/local/bin/mihomo -t -d /etc/mihomo

# 校验无误后重载 systemd 并设置开机自启
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo

# 实时跟踪启动日志，确认监听端口和节点加载正常
sudo journalctl -u mihomo -f --no-pager
```

### 4. 远程 Web 控制面板（`metacubexd` / `zashboard`）与安全红线

无头服务器没有桌面，怎么测延迟、切节点、看实时连接日志？千万别在服务器上装 VNC 或桌面环境。Mihomo 原生内置了 RESTful API 控制器，配合现代纯前端 Web 面板（如 `metacubexd` 或 `zashboard`），体验跟本地桌面客户端几乎一模一样。

在 `/etc/mihomo/config.yaml` 顶部加入控制器配置：

```yaml
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning
external-controller: 127.0.0.1:9090
secret: "Replace-With-A-32-Char-Random-Token-Here"
```

**一条必须死守的安全红线**：除非是在完全隔离的家庭局域网内，否则**绝对不要**把 `external-controller` 写成 `0.0.0.0:9090`，更不要在公网服务器上留空 `secret`。互联网上每天都有自动化扫描器全网扫 `9090` 端口；一旦你的控制器裸奔在公网，别人不仅能直接读走你的全部机场节点明文配置，还能通过修改规则把你的服务器当成免费跳板，一夜之间把你半年套餐流量刷干，甚至带来法律风险。

正确的远程管理姿势是保持 `127.0.0.1:9090` 仅限本机回环监听，需要切节点时，在你自己的电脑终端上敲一条 SSH 本地端口转发：

```bash
ssh -N -L 9090:127.0.0.1:9090 user@your-linux-host
```

随后在你本地电脑的浏览器打开 `https://metacubex.github.io/metacubexd/`（或者直接把 `metacubexd` 静态包下到服务器的 `/etc/mihomo/ui` 并在配置中指定 `external-ui: ui`，通过 `http://127.0.0.1:9090/ui` 访问），填入后端地址 `http://127.0.0.1:9090` 和你设定的 `secret`，就能流畅地延迟测速、切换策略组、查看每条连接命中了哪条规则。用完关掉 SSH 终端，端口隧道自动回收，公网上连个缝都不留。

---

## 四、sing-box 官方软件源部署与双核取舍

如果你的 Linux 服务器平时主打自建节点（如 VLESS-Reality、Hysteria2、AnyTLS），或者你在用 OpenWrt / Debian 软路由追求极致的低内存占用与现代 JSON 配置体系，[sing-box](/clients/sing-box/) 是比 Mihomo 更轻巧的选择。

与 Mihomo 需要手动去 GitHub 下二进制不同，sing-box 官方直接维护了标准的 Debian/Ubuntu APT 仓库和 Fedora/RHEL RPM 仓库，升级内核就像 `apt upgrade` 一样丝滑：

```bash
# Debian / Ubuntu 通过官方软件源安装 sing-box
sudo mkdir -p /etc/apt/keyrings
sudo curl -fsSL https://sing-box.app/gpg.key -o /etc/apt/keyrings/sagernet.asc
sudo chmod a+r /etc/apt/keyrings/sagernet.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/sagernet.asc] https://deb.sagernet.org/ * *" | \
  sudo tee /etc/apt/sources.list.d/sagernet.list > /dev/null

sudo apt-get update && sudo apt-get install -y sing-box

# 校验 /etc/sing-box/config.json 语法与字段版本兼容性
sudo sing-box check -c /etc/sing-box/config.json

# 启用官方预置的 systemd 服务
sudo systemctl enable --now sing-box
sudo journalctl -u sing-box -f --no-pager
```

在 Fedora / RHEL / CentOS Stream 上，则可以直接添加官方 `.repo` 文件后执行 `sudo dnf install sing-box`；Arch Linux 用户直接从官方仓库或 AUR 安装即可。

**工程选型上，Mihomo 和 sing-box 在 Linux 上该怎么拍板？**
- **你买的是现成商业机场订阅**：95% 的机场原生下发的是 Clash/Mihomo YAML，自带写好的策略组、地区分组和分流规则。这种情况下直接跑 Mihomo 最省事，不用折腾订阅转换，也不怕转换脚本把机场的特殊参数丢掉。
- **你以自建节点为主，或机器内存极小（如 256MB/512MB 软路由、廉价 VPS）**：sing-box 的 SRS 二进制规则集和精简内存管理优势非常明显，相同规则量下内存往往只有传统 YAML 方案的三分之一到一半。不过需要注意，sing-box 的配置语法跨小版本迭代较快（例如 1.11 到 1.12 移除了旧式 `geosite`/`geoip` 字段，全面强制 `rule_set`），升级前务必先跑一遍 `sing-box check` 确认没有废弃语法报错。

### 补充路线：Xray-core 单核点对点出站（极简自建场景）

除了 Mihomo 和 sing-box，不少运维工程师在生产构建机或境外中转机上还会直接部署 **Xray-core**。它的定位非常纯粹：如果你根本不需要复杂的机场策略组、自动测速和几十万条分流规则，仅仅是想让一台内网 Linux 机器通过自己搭建的 [VLESS-Reality](/protocols/vless/) 落地节点稳定暴露一个本地 SOCKS5/HTTP 入口，Xray-core 的官方安装脚本（`XTLS/Xray-install`）和原生协议实现反而是最省心的选择。

Xray-core 在 Linux 上的日常运维与 Mihomo 思路一致：将精简的 `config.json` 放在 `/usr/local/etc/xray/`，只开启一个 `127.0.0.1:10808` 的 SOCKS 入站和一个 `127.0.0.1:10809` 的 HTTP 入站，出站直指自建 Reality 节点，配合最基础的 `geoip:private`、`geosite:cn` 直连路由即可。它的优势在于对 XTLS-Vision 和 Reality 特性永远是第一时间原生对齐，不存在第三方移植核的参数滞后问题；短板则是没有内置类似 Clash 的策略组和 Web 控制面板，节点一多、机场一换，手工改 JSON 就会非常痛苦。因此，**多节点机场用户选 Mihomo 或 sing-box，单点自建极简出口选 Xray-core**，分工非常明确。

---

## 五、开发环境与系统服务定向代理（Shell / Docker / APT / 语言包管理器 / Git）

在生产服务器或团队共用的开发机上，盲目开启全局 TUN 往往风险太大——它可能干扰宿主机对外提供服务的回包路由，或者把内网数据库、Redis、对象存储的流量误送进代理兜一圈。很多时候，最稳妥的做法是**只让 Mihomo/sing-box 监听本地 `127.0.0.1:7897`（不开 TUN）**，然后精准地给需要出外网的工具配置代理。

### 1. Shell 终端快捷开关与 `NO_PROXY` 避坑

在 `~/.bashrc` 或 `~/.zshrc` 里加一对顺手的函数，想走代理时敲 `proxy_on`，干完活敲 `proxy_off`：

```bash
proxy_on() {
  export http_proxy="http://127.0.0.1:7897"
  export https_proxy="http://127.0.0.1:7897"
  export all_proxy="socks5h://127.0.0.1:7897"
  export HTTP_PROXY="$http_proxy"
  export HTTPS_PROXY="$https_proxy"
  export ALL_PROXY="$all_proxy"
  export no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local,.internal"
  export NO_PROXY="$no_proxy"
  echo "Terminal proxy enabled -> 127.0.0.1:7897"
}

proxy_off() {
  unset http_proxy https_proxy all_proxy HTTP_PROXY HTTPS_PROXY ALL_PROXY no_proxy NO_PROXY
  echo "Terminal proxy disabled"
}
```

这里藏着三个新手必踩的细节：
1. **大小写都要写**：Linux 生态里没有统一标准，`curl` 和 `git` 通常优先读小写 `http_proxy`，而某些 Go/Python/Java 工具只认大写 `HTTP_PROXY`，两套都导出最省心。
2. **用 `socks5h://` 而不是 `socks5://`**：多出来的那个 `h`（hostname）意味着把域名直接交给代理端解析，防止本机先做一次被污染的本地 DNS 查询。
3. **`sudo` 默认会清空你的代理环境变量**：你在当前 Shell 敲了 `proxy_on`，紧接着跑 `sudo apt update` 还是直连，因为 `sudo` 出于安全考虑会重置环境。临时需要保留代理跑 `sudo` 命令，请加 `-E` 参数（如 `sudo -E curl ...`）。

### 2. Docker 代理的两层隔离：`docker pull` 与 `docker build` 不是一回事

这是 Linux 开发机上被问得最多的问题：“我明明在终端 `export http_proxy` 了，为什么 `docker pull` 还是死活超时？”或者“我给 `dockerd` 配了代理，`docker pull` 飞快了，为什么 `docker build` 里执行 `apt update` 或 `npm install` 又超时了？”

原因在于 Docker 的代理分**完全独立的两层**：

**第一层：守护进程 `dockerd` 代理（管 `docker pull` / `docker push` / `docker login`）**  
拉取镜像的实际请求是由后台的 `dockerd` 进程发出的，必须通过 systemd drop-in 注入：

```bash
sudo mkdir -p /etc/systemd/system/docker.service.d
cat <<'EOF' | sudo tee /etc/systemd/system/docker.service.d/http-proxy.conf
[Service]
Environment="HTTP_PROXY=http://127.0.0.1:7897"
Environment="HTTPS_PROXY=http://127.0.0.1:7897"
Environment="NO_PROXY=localhost,127.0.0.1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,registry.cn-hangzhou.aliyuncs.com"
EOF

sudo systemctl daemon-reload
sudo systemctl restart docker
# 验证环境变量是否真正生效
sudo systemctl show --property=Environment docker
```

**第二层：容器运行与构建期代理（管 `docker build` 和 `docker run` 内部的网络）**  
守护进程配好后，容器内部默认并不知道宿主机有代理，而且在桥接网络（bridge）模式下，容器里的 `127.0.0.1` 指的是容器自己，不是宿主机！如果你想让 `docker build` 或新建容器自动走宿主机代理，有两种办法：
- 在 `~/.docker/config.json` 中配置 `proxies`（注意地址需指向宿主机网桥 IP 如 `172.17.0.1:7897`，同时宿主机 Mihomo 需允许来自 `docker0` 网段的连接，且防火墙放行 `docker0` 接口的 7897 端口，千万别对公网网卡放行）；
- 或者在构建时直接加 `--network=host --build-arg http_proxy=http://127.0.0.1:7897 --build-arg https_proxy=http://127.0.0.1:7897`，构建完镜像里不会残留宿主机代理地址，最干净。

### 3. APT / DNF / Git / SSH 定向配置

- **APT 独立代理（Debian/Ubuntu）**：写到 `/etc/apt/apt.conf.d/99proxy.conf`，但更推荐先换国内镜像源（清华/中科大/阿里云），只对 Docker、Kubernetes、GitHub CLI 等海外官方 PPA 源走代理（甚至可以在 APT 配置里按域名精准指定代理）：

```bash
cat <<'EOF' | sudo tee /etc/apt/apt.conf.d/99proxy.conf
# 仅针对特定海外官方源走代理，国内镜像源依然走直连省流量
Acquire::http::Proxy::download.docker.com "http://127.0.0.1:7897/";
Acquire::https::Proxy::download.docker.com "http://127.0.0.1:7897/";
Acquire::https::Proxy::deb.sagernet.org "http://127.0.0.1:7897/";
EOF
```

- **Git over SSH 走代理（解决 `git@github.com` 克隆慢或被掐断）**：配了 `http_proxy` 只对 `https://github.com/...` 生效，对 `git@github.com:...` 的 SSH 协议完全无效。在 `~/.ssh/config` 里加上 `ProxyCommand` 即可让 Git SSH 丝滑走 SOCKS5 代理（需要系统装有 `openbsd-netcat` 或 `socat`）：

```sshconfig
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  ProxyCommand nc -X 5 -x 127.0.0.1:7897 %h %p
```

- **`proxychains4` 应急用法与局限**：遇到个别既不认环境变量又没有代理选项的传统 C/C++ 命令行程序，可以用 `proxychains4 -q <命令>` 强行劫持动态链接库的 `connect()` 系统调用。但要记住它的硬伤：**对静态编译的 Go 语言程序（如 `go`、`kubectl`、`gh` 等）以及部分 Rust 程序完全无效**，因为它们直接走 Linux syscall，不经过 `libc` 动态链接库，这时候还是得靠环境变量或 TUN 模式。

### 4. 语言生态包管理器与 Snap 的专属“暗坑”

在 Linux 开发机上配好 `proxy_on` 后，经常会撞上几个特定工具链的报错，提前知道能省掉大把排查时间：

- **Python `pip` / `requests` 遇到 `ALL_PROXY=socks5h://` 直接崩溃**：这是 Linux 开发者踩得最惨的坑之一。如果你的终端导出了 `ALL_PROXY="socks5h://127.0.0.1:7897"`，运行 `pip install` 或某些 Python 脚本时，经常会直接抛出 `Missing dependencies for SOCKS support`。原因在于 Python 底层 `urllib3`/`requests` 默认不带 `PySocks` 依赖，一旦读到 `ALL_PROXY` 里是 `socks5` 协议就会报错退出。最干脆的回避办法是在日常开发终端里**只导出 `http_proxy` 和 `https_proxy`（指向 Mihomo 的混合端口 `http://127.0.0.1:7897`）**，或者在虚拟环境里补装 `pip install pysocks`。
- **Go / Rust / Node.js 优先用镜像还是代理**：Go 模块拉取建议优先设置国内官方镜像 `go env -w GOPROXY=https://goproxy.cn,direct`，遇到私有仓库再走 `GOPRIVATE` 配合代理；Rust 的 `cargo` 和 Node.js 的 `npm`/`pnpm` 都能正常识别 `HTTPS_PROXY`，但如果使用 `npm`，注意检查 `~/.npmrc` 里是否残留着旧的 `proxy=` 硬编码配置，那会覆盖掉当前终端的环境变量。
- **Ubuntu `snapd` 不吃终端环境变量**：Ubuntu 上装很多工具默认走 Snap，而 `snapd` 跟 `dockerd` 一样是独立的后台守护进程。如果 `snap install` 卡死，需要通过官方命令单独给守护进程写代理：

```bash
sudo snap set system proxy.http="http://127.0.0.1:7897"
sudo snap set system proxy.https="http://127.0.0.1:7897"
# 用完不需要时随时清除
sudo snap unset system proxy.http proxy.https
```

---

## 六、透明代理架构进阶：TUN (`auto-route`) vs nftables TProxy 与旁路由实践

当你把一台装了 Debian/Ubuntu/Armbian 的小主机（比如 N100、树莓派或旧笔记本）放到家里当旁路由（旁路网关），让局域网里的 Apple TV、PS5、Switch、手机和智能音箱无需逐台装客户端就能自动分流时，就会面临 Linux 透明代理的两条经典路线：**TUN 模式** 与 **nftables TProxy 模式**。

### 1. 两条技术路线的底层差异

- **TUN 模式（`auto-route: true`）**：内核创建一个三层虚拟网卡（如 `Meta` 或 `utun`），Mihomo/sing-box 自动在 Linux 路由表里添加策略路由规则，把局域网转发过来的目标流量引流到这张虚拟网卡。数据包从内核网络栈拷贝到用户态的代理内核（`gvisor` / `system` / `mixed` 协议栈），解析分流后再通过物理网卡发出。
- **nftables TProxy 模式**：利用 Linux 内核原生的 `TPROXY` 目标，在 `prerouting` 钩子处直接把 TCP/UDP 数据包“透明劫持”交给本地监听的代理端口，不需要经过虚拟网卡的封包/解包拷贝过程，属于零虚拟接口开销的原生转发方案。

| 对比维度 | TUN 虚拟网卡模式 (`auto-route`) | nftables / iptables TProxy 模式 |
| :--- | :--- | :--- |
| **配置与维护成本** | **极低**（内核自动接管并维护路由表，停服务自动清理） | 较高（需手工编写 `ip rule`、`nftables` 防环路与局域网绕过规则） |
| **转发吞吐性能** | 优秀（N100 等现代 x86 跑 `system`/`mixed` 栈可轻松打满千兆宽带） | **极致**（省去 TUN 内核/用户态拷贝开销，2.5G/10G 软路由或弱 CPU 首选） |
| **UDP 与游戏联机支持** | 原生完整支持（`mixed` 栈下 TCP 走 `system`、UDP 走 `gvisor` 很稳） | 原生完整支持（需确认内核编译了 `nf_tproxy_core` 与 `nft_tproxy` 模块） |
| **排障风险** | 极低，停掉 `mihomo.service` 路由立即恢复原状 | 较高，规则写漏一条放行局域网或代理自身标记（`routing-mark`），极易引发死循环断网 |
| **IPv6 处理难度** | 自动接管较省心 | 需额外编写完整的 `ip6` 策略路由与 `inet` 表规则 |

在真实部署里，**95% 的个人工作站和千兆家庭旁路由，直接上 Mihomo/sing-box 的 TUN（`stack: mixed` + `auto-route: true`）就是最优解**，别为了省那 3% 的 CPU 占用去手搓几百行容易写炸的防火墙规则。只有当你的软路由是性能极弱的老旧 ARM 盒子，或者家里拉了 2000M 宽带追求线速跑满时，才值得折腾 `nftables` TProxy。

### 2. 旁路由开启转发必改的内核参数

把 Linux 主机当旁路由跑 TUN 时，仅开 `tun.enable: true` 还不够，必须打开内核 IP 转发并关掉严苛的反向路径过滤（`rp_filter`），否则局域网其他设备把网关指向这台机器后，会出现能 ping 通但网页完全打不开的诡异现象（内核以为回包路径不对称，把包直接丢了）。

创建 `/etc/sysctl.d/99-proxy-gateway.conf`：

```ini
net.ipv4.ip_forward = 1
net.ipv6.conf.all.forwarding = 1
# 关闭严格反向路径校验，避免 TUN 与物理网卡之间的非对称路由被内核丢弃
net.ipv4.conf.all.rp_filter = 0
net.ipv4.conf.default.rp_filter = 0
# 开启 BBR 拥塞控制，提升跨国高延迟链路的 TCP 吞吐稳定性
net.core.default_qdisc = fq
net.ipv4.tcp_congestion_control = bbr
```

执行 `sudo sysctl --system` 立即生效。

### 2.5 家庭旁路由接入与防火墙放行（UFW / firewalld / 主路由配合）

把 Linux 小主机配置成旁路由后，局域网里的手机、电视、游戏机想要无感分流，通常有两种接入方式：
1. **单设备手动指定网关与 DNS（最稳妥、不干扰家人）**：主路由保持原样不动，只在需要走代理的设备（例如 Apple TV、PS5 或自己的工作电脑）上把 Wi-Fi 改为静态 IP，将默认网关和 DNS 服务器都填成 Linux 旁路由的局域网 IP（例如 `192.168.1.2`）。万一哪天旁路由重启或折腾坏了，家里人的手机和电视完全不受影响。
2. **主路由 DHCP 统一推送旁路由作为网关**：在主路由的 DHCP 设置里把“默认网关”和“DNS 服务器”指向旁路由 IP，实现全屋设备即连即用。这里有一个极其容易踩的死循环坑：**旁路由自身的网络配置绝对不能用 DHCP 自动获取，必须配成静态 IP，且它的网关必须指向主路由（如 `192.168.1.1`），绝对不能指向自己**；同时，旁路由上的防火墙必须放行转发流量。

在 Ubuntu 上如果你开启了 UFW 防火墙，默认的转发策略是 `DROP`，这会导致局域网设备把网关指过来之后完全断网。需要编辑 `/etc/default/ufw`，将 `DEFAULT_FORWARD_POLICY="DROP"` 改为 `DEFAULT_FORWARD_POLICY="ACCEPT"`，并放行局域网网段访问旁路由的 DNS 与代理端口，再执行 `sudo ufw reload`。此外，如果家庭宽带分配了公网 IPv6，而你又不打算在旁路由上维护一套完整的 IPv6 透明代理规则，最省心的办法是在主路由上关闭 IPv6 的 RA（路由通告）下发，避免局域网设备绕过 IPv4 旁路由直接走主路由的 IPv6 出口导致海外分流失效和 DNS 泄露。

### 3. 自动化订阅更新：带校验与原子替换的 `systemd timer`

服务器和旁路由最怕的不是机场临时换 IP，而是你写了个粗糙的 `cron` 直接 `curl -o /etc/mihomo/config.yaml`——万一某天机场面板抽风返回了一个 502 HTML 错误页面，把原本好好的配置文件覆盖了，紧接着一重启服务，全屋断网，你人在外面连 SSH 都进不去。

规范的做法是：**先下到临时文件 -> 用 `mihomo -t` 做完整语法和规则校验 -> 确认返回码为 0 再原子 `mv` 替换 -> 平滑重载服务**。如果机场下发的是纯节点订阅，还可以顺手把本地写好的 `tun`、`dns` 和 `external-controller` 片段通过 `yq` 或覆写模板合并进去。

先写更新脚本 `/usr/local/bin/update-mihomo-sub.sh`（记得 `chmod 700` 保护订阅链接）：

```bash
#!/usr/bin/env bash
set -euo pipefail

SUB_URL="https://your-airport.example.com/sub?token=xxx"
WORK_DIR="/etc/mihomo"
TMP_CONF="/tmp/mihomo-config.yaml.tmp"
DEST_CONF="${WORK_DIR}/config.yaml"
BACKUP_CONF="${WORK_DIR}/config.yaml.bak"

trap 'rm -f "$TMP_CONF"' EXIT

# 拉取订阅，设置合理超时与重试，避免脚本挂死
curl -fsSL --connect-timeout 15 --max-time 45 -A "clash.meta" "$SUB_URL" -o "$TMP_CONF"

# 基本防御：确认拉下来的不是空文件或 HTML 报错页
if [[ ! -s "$TMP_CONF" ]] || grep -qi "<html" "$TMP_CONF"; then
  echo "拉取结果异常（空文件或 HTML 页面），已中止更新" >&2
  exit 1
fi

# 核心保障：调用 Mihomo 自带校验模式检查 YAML 与规则合法性
if /usr/local/bin/mihomo -t -f "$TMP_CONF" -d "$WORK_DIR"; then
  cp -a "$DEST_CONF" "$BACKUP_CONF" 2>/dev/null || true
  install -m 600 -o mihomo -g mihomo "$TMP_CONF" "$DEST_CONF"
  systemctl reload-or-restart mihomo
  echo "Mihomo 订阅更新并校验通过，已平滑重载"
else
  echo "订阅配置校验失败，已保留原可用配置" >&2
  exit 1
fi
```

再配一对 `systemd` 服务与定时器，每天凌晨 4 点半自动拉取一次（带随机延迟，避免整点扎堆请求机场服务器）：

```ini
# /etc/systemd/system/mihomo-sub-update.service
[Unit]
Description=Update Mihomo Subscription Safely
After=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/local/bin/update-mihomo-sub.sh
```

```ini
# /etc/systemd/system/mihomo-sub-update.timer
[Unit]
Description=Daily Mihomo Subscription Update Timer

[Timer]
OnCalendar=*-*-* 04:30:00
RandomizedDelaySec=1800
Persistent=true

[Install]
WantedBy=timers.target
```

执行 `sudo systemctl daemon-reload && sudo systemctl enable --now mihomo-sub-update.timer` 后，用 `systemctl list-timers` 就能看到下一次触发时间。

---

## 七、Linux 专属深度踩坑与故障排查实录

在 Linux 上折腾代理，90% 的疑难杂症都集中在路由、DNS 和容器网络这三个交叉地带。下面这五个坑，基本每个长期用 Linux 的人都会撞上至少两个。

### 1. 远程 VPS 开全局 TUN 后 SSH 瞬间失联

这是最经典、也最让人血压飙升的事故：你通过公网 SSH 连上一台云主机，给它配了 Mihomo 并兴冲冲打开 `tun.enable: true` 和 `auto-route: true`，敲下 `systemctl start mihomo` 的那一秒，终端直接卡死，再也连不回去了，最后只能进云厂商后台开 VNC 救火。

**根因**：你的 SSH 入站包是从云主机物理网卡（`eth0`）进来的，但开启 `auto-route` 接管默认路由后，云主机回复给你本地电脑的 SSH 响应包被强行拐进了 TUN 虚拟网卡，走了代理节点绕一圈发出去，源 IP 直接变了，你本地电脑的 TCP 协议栈根本不认这笔回包，连接瞬间断死。

**保命方案**：
- 公网服务器**优先只开本地 SOCKS5/HTTP 端口**，给需要代理的应用定向配环境变量，根本别开全局 TUN；
- 如果确实必须在远程主机开 TUN，务必在 `tun` 配置里加上 `route-exclude-address` 排除你的管理端 IP/局域网网段，或者配合 `strict-route: false` 与针对 `eth0` 源地址的 Linux 策略路由（让从物理网卡原路进来的 SSH 回包继续从物理网卡原路出）；
- 任何改路由的操作前，先跑一句保命定时回滚命令：`systemd-run --on-active=120 systemctl stop mihomo`。万一两分钟内失联，系统会自动停掉 Mihomo 把你救回来；测试没问题再把临时 timer 取消即可。

### 2. Ubuntu 22.04/24.04 与 `systemd-resolved` 的 53 端口大战

现代 Ubuntu 和 Fedora 默认由 `systemd-resolved` 接管本地 DNS，监听在 `127.0.0.53:53`。很多人直接抄网上的软路由配置，把 Mihomo 的 `dns.listen` 写成 `0.0.0.0:53`，结果服务一启动就报错 `address already in use`。于是有人又去百度教程把 `systemd-resolved` 整个禁用了，结果导致系统切换 Wi-Fi、连公司 VPN 时 `/etc/resolv.conf` 再也不会自动更新，把系统网络搞得一团糟。

**正确解法**：和平共处，不要动 `systemd-resolved`。在 Mihomo 配置中让 DNS 监听在非特权端口（如 `127.0.0.1:1053`），同时在 `tun` 段启用 `dns-hijack`：

```yaml
dns:
  enable: true
  listen: 127.0.0.1:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16

tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  dns-hijack:
    - any:53
    - tcp://any:53
```

这样一来，宿主机发出的所有发往 53 端口的 DNS 查询（包括发往 `127.0.0.53` 后的上游转发请求）都会被 TUN 网卡透明劫持交给 Mihomo 内部 DNS 引擎处理，既不抢 53 端口，又不破坏系统原生网络管理。排查 DNS 占用时，随时用 `sudo ss -tulnp | grep :53` 和 `resolvectl status` 核对当前是谁在监听。

### 3. Docker 网桥（`docker0` / `br-*`）与宿主机 TUN 冲突

宿主机开了 Mihomo TUN 之后，宿主机本身上网飞快，但突然发现里面跑的 Docker 容器全部连不上外网，或者容器之间互相解析服务名失败。

常见原因有两个：
1. **Docker 容器默认继承宿主机的 `/etc/resolv.conf`**，如果宿主机指向的是 `127.0.0.53` 或 `127.0.0.1`，Docker 会自动给容器兜底填一个 `8.8.8.8`，而这个发往 `8.8.8.8:53` 的 UDP 包经过宿主机转发进入 TUN 时，如果 `tun.auto-route` 开启了 `strict-route: true` 且未放行 Docker 网段，很容易被拦截或陷入路由环路。
2. **宿主机防火墙（UFW / firewalld）默认丢弃转发流量**：开启 TUN 后，从 `docker0` 进、从 `Meta` 出的流量属于 `FORWARD` 链，如果 UFW 默认策略是 `DROP`，容器流量直接死在半路。

**解决办法**：在 `tun.route-exclude-address` 中显式排除容器私有网段（如 `172.17.0.0/16`、`172.18.0.0/16` 等），或将 Docker 守护进程的默认网桥流量纳入放行规则；如果是只需要宿主机和容器内部应用走代理的开发机，回到上文第五节的“本地端口 + Docker 分层代理”方案，往往比宿主机硬开全局 TUN 稳得多。

### 4. WSL2 下的代理折腾：从 NAT 时代到 `mirrored` 镜像模式

大量在 Windows 上写代码的开发者每天都要面对 WSL2（Ubuntu/Debian 子系统）连不上 GitHub 的问题。

- **老办法（传统 NAT 模式）**：WSL2 在一个独立的 Hyper-V 虚拟网卡里，访问宿主机 Windows 上的 [Clash Verge Rev](/clients/clash-verge/) 必须同时满足三件事：宿主机客户端开启 `Allow LAN`、Windows 防火墙放行来自 `vEthernet (WSL)` 网卡的入站端口、WSL2 里动态读取宿主机 IP（`ip route show | grep -i default | awk '{ print $3 }'`）设为 `http_proxy`。每次重启电脑 IP 还可能变，非常折腾。
- **现代最优解（Windows 11 22H2+ `mirrored` 镜像网络模式）**：直接在 Windows 用户目录 `C:\Users\<你的用户名>\.wslconfig` 中写入：

```ini
[wsl2]
networkingMode=mirrored
dnsTunneling=true
autoProxy=true
```

然后打开 PowerShell 执行 `wsl --shutdown` 重启子系统。开启 `mirrored` 与 `autoProxy=true` 后，WSL2 直接与 Windows 共享 `127.0.0.1` 回环地址并自动同步 Windows 的代理配置——无论你宿主机开的是系统代理还是 TUN 模式，WSL2 里开箱即通，再也不用手动抓宿主机 IP 和调防火墙规则了。

### 5. SELinux / AppArmor 拦截与多网卡服务器绑定陷阱

在 RHEL、Rocky Linux、AlmaLinux 或 Fedora 等默认开启 **SELinux（Enforcing 模式）** 的发行版上，很多工程师按标准流程把 `mihomo` 二进制放进 `/usr/local/bin/` 或 `/opt/mihomo/`，配好 `systemd` 一启动，直接报错 `status=203/EXEC` 或 `Permission denied`，明明文件权限已经是 `755` 却死活起不来。这大概率是 SELinux 安全上下文标签不对（例如从用户家目录 `mv` 过来的文件带着 `user_home_t` 标签，systemd 无权执行）。

排查和修复非常简单：
```bash
# 查看文件当前的 SELinux 上下文与最近的 AVC 拒绝日志
ls -Z /usr/local/bin/mihomo
sudo ausearch -m avc -ts recent | tail -n 20

# 修复二进制文件标签为标准可执行上下文
sudo restorecon -v /usr/local/bin/mihomo
# 若放在非标准路径（如 /opt/mihomo），可显式赋予 bin_t
sudo chcon -t bin_t /opt/mihomo/mihomo
```

另一个容易被忽略的场景是**多网卡服务器（如同时挂着内网管理口 `ens192`、外网口 `ens224` 和虚拟网桥 `virbr0`/`tailscale0`）**。Mihomo 默认的 `auto-detect-interface: true` 在单网卡机器上很好用，但在多网卡或同时运行 Tailscale / WireGuard 的机器上，有时会误判出口网卡，导致节点全部超时。遇到这种环境，建议在 `config.yaml` 顶部显式指定物理出口网卡名（例如 `interface-name: eth0`），同时在 `tun` 段排除 Tailscale（`100.64.0.0/10`）和公司内网 VPN 网段，让内网隧道流量与外网代理流量各行其道。

### 6. Docker 容器化运行代理内核（NAS / 不可变系统的折中方案）

在常规的 Ubuntu/Debian/Arch 服务器上，直接用 `systemd` 跑单文件二进制永远是最干净的方案；但如果你用的是群晖（Synology）、威联通、Unraid、TrueNAS Scale 或飞牛 OS 这类基于定制 Linux 的 NAS 系统，根目录升级一次就会被重置，往 `/etc/systemd/system/` 里写服务既不持久也不好迁移。在这类环境下，用 `docker compose` 托管 Mihomo 或 sing-box 是更务实的做法。

容器化部署代理内核有三个硬性前提：
- **必须使用 `network_mode: host`**：如果走默认桥接模式，不仅无法接管宿主机或局域网路由，而且每次代理端口映射都要穿过一层 `docker-proxy` NAT，性能损耗和 UDP 兼容性都很差；
- **开启 TUN 必须挂载 `/dev/net/tun` 并授予 `NET_ADMIN` 能力**：不要为了省事直接写 `privileged: true`，那样等于把宿主机整个设备树都交给容器；
- **配置与规则缓存必须持久化挂载到宿主机卷**：避免容器重建后 `cache.db`、已下载的 `.mrs` 规则集和手动选中的策略组记录全部清空。

```yaml
services:
  mihomo:
    image: metacubex/mihomo:latest
    container_name: mihomo
    restart: unless-stopped
    network_mode: host
    cap_add:
      - NET_ADMIN
      - NET_BIND_SERVICE
      - NET_RAW
    devices:
      - /dev/net/tun:/dev/net/tun
    volumes:
      - /srv/mihomo/config:/root/.config/mihomo
```

需要提醒的是，如果 NAS 本身还要通过 Docker 拉取镜像，千万不要把代理容器自身做成 Docker 守护进程的强依赖死锁——一旦代理容器挂了、`dockerd` 指向 `127.0.0.1:7897` 拉不到新镜像，重启更新镜像时就会陷入“鸡生蛋、蛋生鸡”的僵局，记得提前在更新脚本里保留直连镜像或手动临时注释 `http-proxy.conf` 的退路。

### 7. 长期运行运维守则：防磁盘写爆与机场流量治理

一台常年开机的 Linux 开发机或家庭软路由，最怕的往往不是断流，而是两个“温水煮青蛙”的慢性病：**日志把小容量系统盘写满**，以及**系统后台更新悄悄偷跑光机场流量**。

- **严格控制日志级别与 `journald` 上限**：调试完成后，务必把 `/etc/mihomo/config.yaml` 里的 `log-level` 从 `info`/`debug` 调回 `warning` 或 `error`。在千兆家庭旁路由上，如果长期开着 `info` 级别记录每一条连接，一天就能往 `systemd-journald` 写入几百 MB 日志，树莓派的 TF 卡或 20GB 小盘 VPS 跑上两三个月就可能直接磁盘 100% 爆满导致系统瘫痪。建议顺手检查 `/etc/systemd/journald.conf`，放开并设置 `SystemMaxUse=200M`，从系统层兜底限制日志总占用。
- **把大体积下载流量与系统源彻底留在国内直连**：很多人在 Linux 上配完 TUN 后，顺手跑了一次 `apt full-upgrade`、`pacman -Syu` 或者拉取几十 GB 的模型权重与容器基础镜像，月底一看机场后台才发现流量瞬间蒸发了一大半。标准的流量治理习惯是：Ubuntu/Debian/Arch/Fedora 的系统软件源全部切到清华、中科大或阿里云等国内高速镜像站，并在分流规则中确保国内镜像域名与 CDN 命中 `DIRECT`；只让 GitHub Release、Docker Hub 官方仓库、PyPI/HuggingFace 海外直源以及境外 API 接口走代理节点。配合 [Clash 生态完整指南](/clients/clash/) 中的低倍率节点分组策略，甚至可以把 `github-releases`、`docker` 这类纯大文件下载规则单独指派到便宜的 0.1x–0.5x 节点组，把昂贵的 [IEPL 专线](/routes/iepl/) 留给 SSH 交互、网页浏览与 AI 对话，既省钱又不互相抢带宽。

### 8. 高频排障命令速查与 Fake-IP 常见误判

在 Linux 终端遇到代理不通，别盲目重装内核，按下面这四步自下而上查，两分钟内就能定位根因：

```bash
# 1. 看服务是不是活着，有没有配置报错或权限拒绝
sudo systemctl status mihomo --no-pager
sudo journalctl -u mihomo -n 60 --no-pager

# 2. 看本地代理端口和控制器端口有没有真正监听起来
sudo ss -tulnp | grep -E "7897|9090|1053"

# 3. 绕过环境变量，直接指定代理测试节点真实出网与落地 IP
curl -v -x http://127.0.0.1:7897 --connect-timeout 8 https://www.gstatic.com/generate_204
curl -s -x socks5h://127.0.0.1:7897 https://ipinfo.io/json

# 4. 检查系统时间偏差（偏差超过 90 秒会导致 VMess / TLS 握手直接失败）
timedatectl status
```

在排查过程中，有两个 Linux 终端下高频出现的“假故障”经常让人误判：
- **开 TUN + Fake-IP 后，`ping google.com` 解析出 `198.18.0.x` 且延迟只有 `0.1ms`**：这**完全正常**，不是网络劫持也不是节点延迟真的只有 0.1 毫秒。`198.18.0.0/16` 是 Mihomo 分配给域名的本地虚拟映射地址，ICMP 回显是由本机虚拟网卡直接应答的。在 Fake-IP 模式下，`ping` 域名根本测不出节点真实延迟，要测真实连通性和耗时，必须用 `curl -o /dev/null -s -w 'connect:%{time_connect}s tls:%{time_appconnect}s total:%{time_total}s\n' https://www.google.com`。
- **开代理后 `dig` 查询到的 IP 还是国内污染 IP**：用 `dig @127.0.0.1 -p 1053 google.com` 直接测试 Mihomo 内部 DNS 监听端口，如果它返回的是 `198.18.x.x` 或正确海外 IP，而直接跑 `dig google.com` 返回的是运营商假 IP，说明你的 `/etc/resolv.conf` 没有走 TUN 劫持（或者某条路由把 53 端口放走了）。顺着 `resolvectl status` 和 `ip route get 8.8.8.8` 两条命令查下去，就能立刻看清 DNS 请求到底是从哪张网卡溜出去的。

如果你在测试中发现 `curl -x http://127.0.0.1:7897` 直接报错 `Connection refused`，问题在内核没起来或端口不对；如果返回 `204 No Content` 说明代理链路本身是通的，问题出在具体应用（Docker/Git/APT）没吃到代理配置，或者分流规则写漏了。更多跨平台通用的节点断流、DNS 污染与协议特征排查，可以继续参考 [机场故障排查完整指南](/troubleshooting/)，或结合 [Clash 生态完整指南](/clients/clash/) 深入优化你的 YAML 分流策略。
