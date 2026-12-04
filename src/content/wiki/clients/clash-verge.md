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
featured: true
order: 29
---

## 一、为什么 Clash Verge Rev 成为桌面端公认主力？

在原版 Clash 内核与 `Clash for Windows (CFW)` 于 2023 年 11 月永久停更后，桌面端开源代理生态完成了彻底洗牌。**Clash Verge Rev** 凭借四项硬核工程优势，迅速成为 [Windows](/clients/windows/)、[macOS](/clients/macos/) 与 [Linux](/clients/linux/) 三大桌面平台的事实标准：

1. **Tauri + Rust 极轻量化架构**：摒弃了动辄占用 300–500 MB 内存的 Electron 运行时，改用操作系统原生 WebView 与 Rust 后端，常驻内存大幅降低，启动速度极快；
2. **原生内置 Mihomo（Clash Meta）内核**：开箱即完整支持 [Shadowsocks 2022](/protocols/ss/)、[Trojan](/protocols/trojan/)、[VLESS + Vision + Reality、Hysteria2 与 AnyTLS](/protocols/vless/) 等全系现代协议，并支持一键在线升级内核；
3. **成熟的 Service Mode（服务模式）**：优雅解决跨平台 TUN 虚拟网卡提权难题，配合开机自启实现“无感全局分流”；
4. **工业级全局覆写体系（Merge + JavaScript Script）**：无需依赖不安全的第三方订阅转换网站，即可在本地用几行配置或脚本完成自定义分流、DNS 防污染与多节点分组。

---

## 二、首次配置完整步骤（5 分钟上手）

### 第 1 步：验证官方来源并安装

务必仅从 GitHub 官方仓库 `clash-verge-rev/clash-verge-rev` Releases 页面下载：
- **Windows**：常规电脑选 `Clash.Verge_x.x.x_x64-setup.exe`；ARM64 笔记本选 `arm64-setup.exe`；
- **macOS**：Apple Silicon（M1–M4）务必选 `aarch64.dmg`，旧款 Intel Mac 选 `x64.dmg`；
- **Linux**：Ubuntu/Debian 选 `.deb`，Fedora/RHEL 选 `.rpm`，通用选 `.AppImage`。

### 第 2 步：导入机场订阅

1. 点击左侧导航栏 **订阅（Profiles）**；
2. 将机场后台复制的 **Clash 订阅链接** 粘贴至顶部输入框，点击 **导入（Import）**；
3. 导入成功后，右键该订阅卡片 → **编辑信息**，建议设置 **更新间隔（Update Interval）** 为 `1440`（每 24 小时自动静默更新一次订阅节点）。

### 第 3 步：安装服务模式与开启代理

1. 进入左侧 **设置（Settings）**：
   - **仅浏览器上网**：直接打开 **系统代理（System Proxy）** 开关即可；
   - **全机接管（游戏/终端/Discord/WSL2/UWP）**：先点击 **服务模式（Service Mode）** 右侧的盾牌图标 → 点击 **安装（Install）** 并通过系统管理员授权 → 待盾牌变为绿色激活状态后，再打开 **虚拟网卡模式（TUN Mode）** 开关。
2. 进入左侧 **代理（Proxies）**，确认右上角运行模式为 **规则（Rule）**，点击测速图标（延迟测试）并选择低延迟节点即可开始使用。

---

## 三、核心高阶功能：全局扩展覆写（Merge 与 Script）

许多机场默认下发的 YAML 订阅存在两类痛点：**DNS 配置简陋（导致国内解析变慢或海外泄露）**，以及**缺少针对特定域名（如公司内网、Claude/OpenAI、特定开发镜像源）的自定义分流规则**。

如果直接编辑机场订阅文件，下次点击“更新订阅”时所有改动都会被瞬间清空。Clash Verge Rev 提供了**永不被订阅更新覆盖**的局部/全局覆写机制（位于 **订阅 → 右上角“全局扩展配置 / 全局扩展脚本”**）。

### 方案 A：全局扩展配置（Merge YAML，适合轻量覆盖）

适合覆盖基础参数、优化 TUN 设置或追加少量域名规则（如 `prepend-rules` 会在机场原有规则最前方插入）：

```yaml
# 全局扩展配置 (Merge) 示例
unified-delay: true
tcp-concurrent: true

# 在机场原有规则之前强行插入自定义规则（优先级最高）
prepend-rules:
  - "DOMAIN-SUFFIX,claude.ai,节点选择"
  - "DOMAIN-SUFFIX,anthropic.com,节点选择"
  - "DOMAIN-SUFFIX,openai.com,节点选择"
  - "DOMAIN-SUFFIX,internal.company.com,DIRECT"
  - "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve"

# 优化 TUN 参数：排除局域网与 Tailscale 网段，防止内网互访中断
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  route-exclude-address:
    - "192.168.0.0/16"
    - "10.0.0.0/8"
    - "172.16.0.0/12"
    - "100.64.0.0/10"
```

### 方案 B：全局扩展脚本（JavaScript Script，进阶极客神器）

当你需要动态读取机场节点名称（例如自动筛选出所有美国/日本/新加坡节点，组建一个专属的“AI 专用”策略组，并自动注入防污染 DNS 与最新规则）时，**全局扩展脚本（`main(config)`）**是终极解法：

```javascript
// Clash Verge Rev 全局扩展脚本示例
function main(config) {
  if (!config.proxies || !Array.isArray(config.proxies)) {
    return config;
  }

  // 1. 启用现代并发与统一延迟测速
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;

  // 2. 自动筛选适合 AI 服务的非香港/非中国地区节点（美/日/新/台）
  const aiNodeRegex = /美国|日本|新加坡|台湾|US|JP|SG|TW/i;
  const excludeRegex = /倍率|到期|剩余|官网|香港|HK/i;
  const aiProxies = config.proxies
    .map((p) => p.name)
    .filter((name) => aiNodeRegex.test(name) && !excludeRegex.test(name));

  // 3. 动态注入 "AI 专用" 策略组（若匹配到节点）
  if (aiProxies.length > 0 && Array.isArray(config["proxy-groups"])) {
    const hasAiGroup = config["proxy-groups"].some((g) => g.name === "AI 专用");
    if (!hasAiGroup) {
      config["proxy-groups"].unshift({
        name: "AI 专用",
        type: "select",
        proxies: aiProxies,
      });
    }
  }

  // 4. 在规则表最前方插入 AI 与开发常用高优先级规则
  const customRules = [
    "DOMAIN-SUFFIX,openai.com,AI 专用",
    "DOMAIN-SUFFIX,chatgpt.com,AI 专用",
    "DOMAIN-SUFFIX,claude.ai,AI 专用",
    "DOMAIN-SUFFIX,anthropic.com,AI 专用",
    "DOMAIN-SUFFIX,gemini.google.com,AI 专用",
  ];
  config.rules = [...customRules, ...(config.rules || [])];

  return config;
}
```

> **调试技巧**：保存脚本后，可在该订阅卡片上右键选择 **测试脚本 / 查看运行时配置（Runtime Config）**，即可实时预览脚本合并后的最终 YAML，并在出现语法错误时直接定位行号。

---

## 四、关键参数调优建议

| 设置项 | 推荐值 | 工程原因 |
| :--- | :--- | :--- |
| **TUN 网络栈 (`stack`)** | `mixed`（默认推荐）或 `system` | `mixed` 用系统栈处理 TCP（最高吞吐）、用 gVisor 处理 UDP（最佳兼容性），兼顾性能与稳定 |
| **统一延迟 (`unified-delay`)** | `true` | 去除初次 TLS/TCP 握手抖动影响，让面板显示的测速延迟更贴近真实日常响应速度 |
| **TCP 并发 (`tcp-concurrent`)** | `true` | 当目标域名解析出多个 IP（IPv4/IPv6）时并发建连并择优，显著改善网页首屏加载速度 |
| **静默启动 + 开机自启** | 按需开启 | 配合服务模式，开机后台静默接管网络，无需弹窗干扰 |
| **局域网连接 (`allow-lan`)** | 个人电脑默认 `false`；需共享给手机/Switch 时开 `true` | 在公共 Wi-Fi 下关闭 `allow-lan` 可防止同网段陌生设备蹭用你的本地代理端口 |

---

## 五、DNS 防污染与局部规则精细化管理

除了全局脚本外，Clash Verge Rev 在日常高强度使用中还有两项极其实用的进阶能力，能显著提升网页打开速度与排查效率：

### 1. 善用“连接（Connections）”面板实时排查分流

很多时候网页打不开、AI 服务提示“所在地区不可用”或下载速度跑不满，问题并不在于节点本身，而是**分流规则命中了错误的出口**。打开 Clash Verge Rev 左侧的 **连接（Connections）** 页面，输入目标网站域名（如 `openai` 或 `github`）即可实时查看：
- **命中规则（Rule）**：该请求究竟是走了 `DIRECT`、`MATCH` 还是你自定义的 `AI 专用` 规则；
- **实际链路（Chains）**：流量最终经过了哪一个具体节点（例如误走到了不支持 ChatGPT 的香港节点）；
- **协议与来源进程（Process）**：在开启 TUN 模式后，可以直接看到具体是哪个本地程序（如 `chrome.exe`、`git.exe`、`Cursor.exe`）发起了请求，方便针对特定进程编写 `PROCESS-NAME` 分流规则。

### 2. 为单个订阅绑定独立扩展配置

如果你在客户端中同时导入了多份机场订阅（例如一份日常主力订阅、一份专门用于海外办公的独享住宅 IP 订阅），可以在某一张订阅卡片上右键选择 **编辑规则 / 扩展覆写**，仅对该订阅单独应用覆写配置而不影响全局其他订阅。这种“全局默认覆写 + 单订阅独立覆写”的分层结构，让多订阅切换变得极其清爽。

---

## 六、Clash Verge Rev 高频故障排查指南

1. **导入订阅报错 `error sending request` 或 `tls handshake eof`**  
   - 机场订阅域名本身可能被本地网络阻断，或本地尚未连通代理。可尝试在导入框右侧切换“使用系统代理 / 直连”重试，或使用机场提供的备用防封订阅域名；如仍失败，参考 [机场故障排查完整指南](/troubleshooting/) 检查本地 DNS。
2. **安装服务模式失败或一直显示灰色未连接**  
   - **Windows**：检查是否被火绒、360 或 Defender 拦截了 `clash-verge-service.exe`；可先在服务模式弹窗中点击 **卸载（Uninstall）**，右键以管理员身份启动一次 Clash Verge Rev 再重新安装服务。  
   - **macOS**：检查 **系统设置 → 通用 → 登录项与扩展** 中是否允许了 Clash Verge 后台项目运行。
3. **开启 TUN 模式后所有网页能打开，但部分软件提示证书错误或无法登录**  
   - 检查是否同时开启了其他 VPN 软件或网络加速器（如 UU/雷神加速器），多张虚拟网卡会争夺默认路由表；游戏加速器与 Clash Verge Rev 的 TUN 模式不应同时开启。
4. **节点全部显示 `Timeout`（超时），但手机同款订阅正常**  
   - 第一步：检查电脑系统时间是否准确（特别是双系统用户，时间误差超过 30–90 秒会导致 SS-2022/VMess 全部失效）；  
   - 第二步：在 **设置 → Clash 内核** 中检查内核版本，若订阅包含 `AnyTLS` 或最新 `VLESS` 参数，升级至最新 Mihomo 内核即可解决。
5. **切换节点后旧网页依然报错或 IP 未变化**  
   - 现代浏览器与桌面应用广泛使用 HTTP/2 与 HTTP/3（QUIC）长连接复用。切换节点后，建议点击 **连接（Connections）** 页面右上角的“关闭全部连接”按钮强制断开旧会话，再刷新页面即可立即生效。
6. **需要彻底迁移电脑或备份个人配置**  
   - 点击 **设置 → 备份设置（Backup）**，Clash Verge Rev 原生支持 **本地 ZIP 一键导出** 以及 **WebDAV（如坚果云、Nextcloud）云端同步**，换机时直接一键恢复全部订阅与全局覆写脚本。
