---
title: "新手机场配置总指南：从挑选套餐到全平台订阅分流实操"
shortTitle: "新手机场配置总指南"
description: "面向零基础用户的全流程机场配置手册：涵盖月付试错与客户端选型、订阅链接安全导入、规则模式与全局模式区别、系统代理与 TUN 虚拟网卡选择，以及 Windows/macOS/Linux/Android/iOS 五大平台核心实操步骤。"
category: "guides"
sectionCode: "05"
entryCode: "GUI-01"
primaryKeyword: "新手机场指南"
secondaryKeywords:
  - "机场怎么用"
  - "订阅链接怎么导入"
  - "Clash新手教程"
  - "小火箭导入订阅"
  - "系统代理和TUN区别"
answerFirst: "新手配置机场只需五步：1) 先按场景挑选支持月付的合规机场并复制个人订阅链接；2) 根据操作系统安装仍在积极维护的现代客户端（桌面端推荐 Clash Verge Rev 或 sing-box，Android 推荐 Clash Meta for Android / v2rayNG，iOS 推荐 Shadowrocket 或 Stash）；3) 在客户端粘贴订阅链接并拉取节点；4) 选择“规则模式（Rule）”而非“全局模式（Global）”并开启系统代理或 TUN 模式；5) 用国内站点直连测试与海外站点代理测试完成验收。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Clash Verge Rev 官方项目文档"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    type: "official"
    note: "Windows / macOS / Linux 桌面端 Mihomo 内核图形客户端配置参考。"
  - title: "Mihomo (Clash Meta) 规则分流与 TUN 模式文档"
    url: "https://wiki.metacubex.one/config/inbound/tun/"
    type: "official"
    note: "系统代理与 TUN 虚拟网卡工作机制及 DNS Fake-IP 配置规范。"
  - title: "节点志全平台客户端兼容矩阵"
    url: "https://jiedianwiki.top/clients/"
    type: "editorial"
    note: "对照五大操作系统与主流协议（VLESS-Reality、Hysteria2、AnyTLS、SS-2022）的客户端支持情况。"
faqs:
  - question: "刚导入订阅，应该选“规则模式（Rule）”还是“全局模式（Global）”？"
    answer: "99% 的日常场景都应该选“规则模式（Rule）”。规则模式会自动让国内网站（微信、支付宝、淘宝、网银、国内视频）走本地宽带直连，仅将海外域名或被阻断流量送入代理节点，既不浪费机场流量，也不会拖慢国内软件。只有在排查特定冷门海外域名是否漏分流时，才需要临时切到全局模式测试。"
  - question: "“系统代理（System Proxy）”和“TUN 虚拟网卡模式”有什么区别？新手开哪一个？"
    answer: "系统代理只接管遵循操作系统 HTTP/SOCKS 代理设置的软件（主要是 Chrome/Edge/Safari 等浏览器）；而终端命令行（git、npm、curl）、部分桌面客户端、Steam/游戏以及不认系统代理的 App 会绕过它。TUN 模式通过创建虚拟网卡在系统底层接管所有流量。日常仅浏览网页开系统代理即可；需要终端、游戏或全应用代理时再开启 TUN 模式。"
  - question: "为什么我在 App Store 搜不到 Shadowrocket（小火箭）或 Stash？"
    answer: "中国大陆区 App Store 已下架绝大部分网络代理客户端。iPhone / iPad 用户需要准备一个非大陆区（如美区、港区或日区）的 Apple ID，仅在 App Store 内切换登录该账号购买并下载客户端（切勿在手机“设置 → iCloud”处登录陌生共享账号，以防设备被锁）。详细步骤见 /clients/ios/。"
  - question: "客户端里的节点测速显示“Timeout（超时）”，是不是机场挂了？"
    answer: "不一定。部分机场禁止了某些测速 URL（如 Google 204）或节点本身处于高负载，也可能只是你本地系统时间偏差超过 90 秒（会导致 VMess/Trojan/TLS 握手直接失败）或电脑上同时开了杀毒软件/旧代理残留。建议先校对系统时间并实际打开网页测试，详见 /troubleshooting/。"
  - question: "多台设备可以共用同一条订阅链接吗？"
    answer: "可以，但要注意服务商套餐的“同时在线 IP/设备数”限制。你在家里的电脑、手机、平板连在同一个 Wi-Fi 下共用同一条订阅通常只算 1 个出口 IP；若同时在公司电脑、手机 5G 和家里电脑上活跃使用，则会计为 3 个在线 IP。切勿将个人订阅分享给他人合租，以免触发风控封号。"
relatedPaths:
  - "/airport-basics/"
  - "/recommend/"
  - "/clients/"
  - "/clients/windows/"
  - "/clients/macos/"
  - "/clients/linux/"
  - "/clients/android/"
  - "/clients/ios/"
  - "/troubleshooting/"
featured: true
order: 5
---

很多人第一次接触机场时，最容易在“下载了早就停止维护的旧版客户端”“开了全局模式导致国内网银打不开”“把订阅链接发给陌生人求助”这三件事上踩坑。

这篇总指南把新手从零跑通跨境代理的全过程拆成 **5 个标准阶段**。无论你用的是 Windows、macOS、Linux、Android 还是 iPhone，照着这份步骤都能在 10 分钟内完成规范部署，并理解每一步背后的工程逻辑。

---

## 阶段一：准备工作与安全底线

在安装任何软件之前，先确认这四件基础前提：

1. **完成服务商初筛并拿到订阅链接**：如果你还没有选定服务商，请先阅读 [2026 机场推荐完整指南](/recommend/) 并优先选择**月付小额套餐**试错（品牌档案索引见 [/brands/](/brands/)）。
2. **妥善保管订阅 URL**：机场后台复制出来的订阅链接自带个人 `token`，等同于你的流量密码。不要截图发到公开群聊，不要随意粘贴到未知的第三方“在线订阅转换器”。
3. **关闭冲突软件**：卸载或彻底退出电脑/手机上残留的旧款免费 VPN、浏览器代理插件（如未配置好的 SwitchyOmega）或加速器，避免端口与系统路由表冲突。
4. **校对设备系统时间**：现代代理协议（TLS 1.3 / VMess / Trojan / Reality）对时间戳极其敏感。请确保操作系统已开启**“自动设置时间与时区”**，误差控制在 30 秒以内。

---

## 阶段二：按操作系统选对 2026 年主流客户端

**切忌从搜索引擎广告下载不明打包客户端**，也不要再使用已经停止维护的旧版 Clash for Windows（CFW 原版）。请对照下表与 [全平台客户端索引与兼容矩阵](/clients/) 选择当前活跃维护的版本：

| 操作系统 | 首选推荐客户端 | 备选客户端 | 核心内核 | 详细平台教程 |
| :--- | :--- | :--- | :--- | :--- |
| **Windows 10/11** | **Clash Verge Rev** | v2rayN、sing-box (GUI) | Mihomo / Xray / sing-box | [Windows 客户端指南](/clients/windows/) |
| **macOS (Apple Silicon / Intel)** | **Clash Verge Rev** | Stash、ClashX Meta、sing-box | Mihomo / sing-box | [macOS 客户端指南](/clients/macos/) |
| **Linux (桌面 / 服务器 / 软路由)** | **mihomo / sing-box CLI** | Clash Verge Rev (AppImage/deb) | Mihomo / sing-box | [Linux 客户端指南](/clients/linux/) |
| **Android / 鸿蒙** | **Clash Meta for Android (cmfa)** | v2rayNG、sing-box for Android | Mihomo / Xray / sing-box | [Android 客户端指南](/clients/android/) |
| **iOS / iPadOS** | **Shadowrocket（小火箭）** | Stash、Quantumult X、sing-box | 自研 / Mihomo 兼容 | [iOS 客户端指南](/clients/ios/) |

> **为什么强调 Mihomo 与 sing-box 内核？** 因为 2026 年主流机场广泛部署了 [VLESS-Reality、Hysteria2、AnyTLS](/protocols/vless/) 与 [SS-2022](/protocols/ss/) 协议，早已停更的旧版 Clash 内核无法解析这些节点，导入后会直接报错或节点列表为空。

---

## 阶段三：通用五步导入与激活流程

虽然五大平台的界面排版略有不同，但底层操作逻辑完全一致：

```text
[1. 复制订阅链接] ──> [2. 在客户端新建远程配置并更新] ──> [3. 选中该配置文件]
                                                                │
[5. 验收分流与延迟] <── [4. 切换为“规则模式(Rule)”并开启代理] <────┘
```

### 桌面端示例（以 Clash Verge Rev 为例）

1. **导入订阅**：打开客户端 → 左侧点击 **配置（Profiles）** → 在顶部输入框粘贴你的订阅链接 → 点击 **导入（Import）**。
2. **启用配置**：在下方列表中点击刚导入的配置卡片，使其处于高亮激活状态（若导入报错，勾选“使用系统代理”或切换机场备用订阅域名重试）。
3. **选择出站节点**：点击左侧 **代理（Proxies）** → 确认顶部模式为 **规则（Rule）** → 在主代理组（如 `节点选择` / `PROXY`）中点击测速按钮，挑选一个延迟低、倍率合适的常用地区节点（如香港、新加坡或日本）。
4. **开启流量接管**：点击左侧 **设置（Settings）** → 开启 **系统代理（System Proxy）**。
   - 如果需要让终端（PowerShell / Bash / Git / Docker）或游戏也走代理，再额外开启 **虚拟网卡模式（TUN Mode）**（Windows 需先安装服务模式 Service Mode，macOS 需输入开机密码授权）。
5. **开启自动更新**：在配置卡片右键设置“更新间隔”（建议 `1440` 分钟，即每 24 小时自动同步一次节点变化）。

### 移动端示例（以 Shadowrocket / Android 客户端为例）

- **iOS（Shadowrocket）**：点右上角 `+` → 类型选择 `Subscribe` → 在 `URL` 栏粘贴订阅链接 → 备注填易记名称 → 点击右上角保存。返回首页，将 **全局路由（Global Routing）** 设为 **配置（Config）**，选中一个节点后打开顶部总开关（首次需允许系统添加 VPN 配置）。
- **Android（Clash Meta for Android）**：进入 **配置** → 点击右上角 `+` → 选择 **从 URL 导入** → 粘贴链接并设置自动更新 → 保存后勾选该配置。返回主界面点击 **已停止 → 启动**，再进入 **代理** 确认处于 `Rule` 模式。

---

## 阶段四：看懂两个核心开关，避免 80% 的新手困惑

### 1. 规则（Rule）vs 全局（Global）vs 直连（Direct）

| 运行模式 | 流量去向 | 适用场景 |
| :--- | :--- | :--- |
| **规则模式（Rule）** | 国内域名/IP 直连本地宽带；海外域名/被阻断 IP 走代理；广告/追踪按规则拦截 | **99% 的日常默认选择** |
| **全局模式（Global）** | 除局域网外，所有流量全部强行经过代理节点 | 仅用于排障测试（确认某网站是否因规则遗漏打不开）或需要把全设备出口伪装到海外 |
| **直连模式（Direct）** | 所有流量都不经过代理节点，直接走本地宽带 | 临时暂停代理但又不想退出客户端时使用 |

### 2. 系统代理（System Proxy）vs 虚拟网卡（TUN Mode）

- **系统代理**：在操作系统的网络设置中写入本地监听地址（例如 `127.0.0.1:7897`）。优点是**开销极低、不改系统路由表、不易与局域网/公司内网冲突**；缺点是只对主动读取系统代理的软件生效（浏览器完全支持，但命令行工具往往默认忽略）。
- **TUN 模式**：在操作系统中创建一块虚拟网卡接管 L3/L4 流量。优点是**几乎所有应用、CLI 工具与 UDP 流量都能无缝透明代理**；缺点是开启后需要正确配置 DNS（如 `fake-ip`），且不可与其他 VPN/加速器同时开启。

如果你平时只希望终端临时走一下系统代理而不想开 TUN，直接在命令行设置环境变量即可：

```powershell
# Windows PowerShell 临时走本地 Clash/Mihomo 混合端口（以 7897 为例）
$env:HTTP_PROXY="http://127.0.0.1:7897"
$env:HTTPS_PROXY="http://127.0.0.1:7897"
curl.exe -I https://github.com
```

```bash
# macOS / Linux Bash / Zsh 临时走本地代理
export http_proxy="http://127.0.0.1:7897"
export https_proxy="http://127.0.0.1:7897"
curl -I https://github.com
```

---

## 阶段五：配置完成后的四步验收清单

不要看到“开关变绿”就以为万事大吉。花 2 分钟按顺序完成以下四步验收，就能提前发现隐蔽的分流或 DNS 问题：

1. **国内直连验收**：打开国内常用站点或查询国内 IP 归属地，确认显示的是你本地宽带 IP（说明没有误开全局，国内流量未绕路海外）。
2. **海外代理验收**：打开目标海外站点或终端运行 `curl -I https://www.google.com`，确认能返回 `HTTP/2 200` 且网页加载流畅。
3. **DNS 防泄漏与分流验收**：在客户端的 **连接（Connections）** 日志面板中，观察访问国内站点时规则是否命中 `DIRECT`，访问海外站点时是否命中 `PROXY` 或对应地区代理组，且没有出现异常的 `DNS` 报错。
4. **节点倍率核查**：确认你当前选中的主力节点名称上标注的倍率（如 `1x`），避免新手不小心一直挂在 `3x` 或 `5x` 专线节点上看高码率视频，几天就把整月流量耗光。

如果上述任意一步没有通过（例如订阅拉取失败、节点全部超时、浏览器提示证书错误或部分 App 无法联网），请直接按照 [机场故障排查完整指南](/troubleshooting/) 的排障树逐层定位原因。
