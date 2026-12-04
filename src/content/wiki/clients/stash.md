---
title: "Stash 完整指南：iOS 与 macOS 原生 Clash YAML 兼容、覆写与规则引擎"
shortTitle: "Stash 完整指南"
description: "全面解析面向苹果生态（iOS / iPadOS / macOS / tvOS）的 Clash 兼容客户端 Stash，涵盖原生 Clash YAML 订阅复用、Override 覆写机制、DNS 与嗅探调优、脚本与协议支持边界。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-11"
primaryKeyword: "Stash客户端"
secondaryKeywords:
  - "Stash iOS教程"
  - "Stash Clash YAML兼容"
  - "Stash覆写Override"
  - "Stash和小火箭区别"
  - "Stash macOS配置"
answerFirst: "Stash 是专为苹果生态（iOS、iPadOS、macOS、tvOS）打造的闭源商业代理客户端，最大特色是对 Clash / Mihomo YAML 配置文件的高保真原生兼容。如果你在 Windows、Linux 或 Android 端已经深度使用 Clash Verge Rev、FlClash 或 CMFA，使用 Stash 可以直接导入同一条机场 Clash 订阅链接，完整保留所有策略组、自动测速与分流规则，并通过独有的 Override（覆写）机制无损叠加自定义规则与 DNS 优化。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Stash 为闭源商业软件（iOS 与 macOS 版本通常分别售卖），其底层为自研 Clash 兼容核心而非直接打包 Go 版 Mihomo，对部分极新协议（如 AnyTLS）的同步存在时间差，请以官方更新日志为准。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Stash 官方文档（Stash Wiki）"
    url: "https://stash.wiki/"
    type: "official"
    note: "涵盖 Clash 配置规范、Override 覆写语法、脚本、MITM 与 DNS 配置的官方权威手册。"
  - title: "Stash — App Store 官方页面"
    url: "https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349"
    type: "official"
    note: "Stash iOS 官方应用页、版本历史与协议支持更新记录。"
faqs:
  - question: "Stash 的内核是开源的 Mihomo（Clash.Meta）吗？"
    answer: "不是。虽然 Stash 高度兼容 Clash / Mihomo 的 YAML 配置语法，但它的底层是开发者针对苹果平台自研的闭源核心（Swift/Rust/C 体系深度优化），以适应 iOS Network Extension 严苛的 50MB 内存限制并降低电池消耗。也正因为是自研核心，它对某些全新协议的跟进进度会与开源 Mihomo 存在一定时间差。"
  - question: "Stash 的“覆写（Override）”有什么用？为什么比直接改订阅文件更好？"
    answer: "机场订阅是定期自动更新的，如果你直接手动修改下载下来的 YAML 配置文件，下次更新订阅时你的修改就会被全部覆盖丢失。Stash 的 Override（覆写）允许你把自定义的额外规则（如强制某域名走指定策略组）、自定义 DNS 或去广告规则单独存为一个覆写文件；每次订阅更新后，Stash 都会自动将覆写“叠加”在最新订阅之上，实现零维护成本的个性化定制。"
  - question: "在 iPhone 上用 Stash 和 Shadowrocket（小火箭）怎么选？"
    answer: "如果你在电脑上习惯了 Clash 的策略组（例如机场预设好了香港自动、美国流媒体、AI 专用组），且不想在手机上重新维护一套 .conf 分流规则，选 Stash 最省心；如果你追求最低购买成本、只需要简单的单节点切换，或者你的机场重度依赖 AnyTLS 等极新协议，选 Shadowrocket 更稳妥。"
  - question: "买了 iOS 版 Stash，macOS 上可以免费使用吗？"
    answer: "通常不可以。Stash 的 iOS 版（含 iPadOS）与 macOS 原生版在 App Store 属于独立计费产品（Apple Silicon Mac 虽然理论上可在部分政策下运行 iOS App，但原生 macOS 版具备更完整的系统代理、TUN 虚拟网卡与菜单栏体验）。如果 macOS 预算有限，桌面端完全可以使用免费开源的 Clash Verge Rev，仅在 iOS 端购买 Stash 即可实现跨端同源 YAML 体验。"
relatedPaths:
  - "/clients/"
  - "/clients/ios/"
  - "/clients/shadowrocket/"
  - "/clients/clash-meta/"
  - "/clients/clash-verge/"
  - "/clients/macos/"
---

## 一、产品定位：把 Clash 生态完整带入 Apple 全家桶

在 2023 年之前，苹果用户一直面临一个割裂的痛点：桌面端（Windows/macOS/Linux）和 Android 端全面普及了基于 YAML 的 Clash 规则生态，但到了 iPhone 和 iPad 上，要么使用不完整支持 Clash 策略组的 `Shadowrocket`，要么重新学习一套完全不同的 `Quantumult X` / `Surge` 语法。

**Stash** 正是为了填补这一生态断层而生。从技术实体来看：
- **实体类型**：面向 iOS / iPadOS / macOS / tvOS 的**闭源商业 App**。
- **底层内核**：专为 Apple Network Extension 优化的自研 Clash 兼容内核（非 Go 版 Mihomo 简单封装）。
- **核心配置格式**：原生 `Clash YAML` + 专属 `Stash Override（.stoverride）`。

对于同时持有 Windows/Android 设备和 iPhone 的多端用户来说，Stash 最大的价值在于**“一份订阅、全端通用、心智统一”**——无需订阅转换，直接把机场的 Clash 订阅链接粘贴进去，你在电脑上熟悉的策略组、地区图标、自动测速（`url-test`）与故障转移（`fallback`）会在 iPhone 上原样呈现。

---

## 二、核心机制：Override（覆写）如何优雅定制机场订阅

直接编辑机场订阅的 YAML 是大忌（每次更新订阅都会被冲掉）。Stash 最受赞誉的工程设计就是 **Override（覆写）体系**，它支持对原始 YAML 进行非破坏性的增量修改。

### 覆写能做什么？
1. **前置插入规则（`rules` prepend）**：在不破坏机场原有分流的前提下，将特定域名（例如公司内网、自建 NAS、特定 AI 平台）强制插入到规则列表最顶部，优先命中。
2. **统一优化 DNS 与嗅探**：部分机场下发的 YAML 仍沿用老旧 DNS 配置，通过覆写可以强制启用更快的 DoH/DoQ 与域名嗅探。
3. **挂载轻量去广告与 HTTP 重写**：通过社区维护的 `.stoverride` 文件（语法高度兼容 Surge 模块，支持 `http.mitm`、`http.script` 与 `http.url-rewrite`），为 Stash 赋予类似 Quantumult X/Surge 的页面净化能力。

### 标准 Stash 覆写（`.stoverride`）配置示例

以下是一个实用的 Stash 覆写模板，演示了如何在不改动机场订阅的前提下，强制指定关键域名分流并优化 DNS：

```yaml
name: 节点志移动端基础覆写
desc: 强制优化 DNS 解析并补充高频直连与代理规则（不覆盖机场原有策略组）

dns:
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "+.stun.*.*"
    - "time.*.com"
    - "ntp.*.com"

# 覆写中的 rules 会自动前置插入到机场订阅原有 rules 的最上方
rules:
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,chatgpt.com,PROXY
```

> **提示**：上述示例中的 `PROXY` 策略组名称需与你机场订阅中的主策略组名一致（例如部分机场叫 `🚀 节点选择` 或 `Proxy`）。如果不确定名称，可在 Stash 的策略页查看精确组名后再修改。

---

## 三、规则引擎、Fake-IP 与移动网络优化

Stash 的规则引擎继承了 Clash 的高可读性，同时针对移动网络（Wi-Fi 与 5G 频繁切换）做了多项贴合 iOS 特性的增强：

1. **Fake-IP 与本地回退**：默认采用 `fake-ip` 模式以压低移动网络下的首包加载延迟；同时针对苹果系统自身的推送（APNs）、iCloud 与局域网投屏（AirPlay），Stash 在底层做了默认豁免处理，减少了手动维护 `fake-ip-filter` 的负担。
2. **按需规则（SSID 策略）**：支持配置“连接特定 Wi-Fi 时自动暂停代理或切换为直连模式”，非常适合家中已部署旁路由/软路由（如 OpenWrt + Mihomo）的用户——回家自动直连走软路由，出门切 5G 自动接管。
3. **Rule-Providers 远程规则集**：原生支持 Clash 的 `rule-providers`，可独立定期更新外部规则库，避免主配置文件过于臃肿。
4. **可视化仪表盘**：Stash 提供了直观的实时网速曲线、策略组延迟一览、活跃连接（Connections）检视与实时请求日志，排查某条流量走了哪个节点一目了然。

---

## 四、协议支持与生态兼容性边界

尽管 Stash 兼容 Clash YAML，但因为采用**自研闭源核心**而非直接内嵌开源 Mihomo，在评估机场兼容性时仍需核对具体协议边界：

| 协议 / 特性 | Stash 支持状态 | 说明 |
| :--- | :--- | :--- |
| **Shadowsocks / SS-2022** | 原生支持 | 稳定成熟，适合各类中转与专线机场 |
| **VMess / Trojan** | 原生支持 | 完整兼容 WS / gRPC / TLS 等传输方式 |
| **VLESS (含 Reality)** | 原生支持 | 支持现代主流 VLESS-Reality 配置参数 |
| **Hysteria2 / TUIC** | 原生支持 | 支持基于 QUIC 的新一代高速 UDP 协议 |
| **WireGuard** | 原生支持 | 可作为普通代理节点或链式代理落地节点使用 |
| **AnyTLS** | **支持状态不明 / 随版本演进** | 截至本条目更新时，请以 App Store 官方最新版本更新日志为准，切勿在未核实前默认兼容 |
| **部分 Mihomo 专属实验字段** | 部分兼容 | 如极少数 Mihomo 特有的高级 `dialer-proxy` 变体或新式规则操作符，可能需微调语法 |

---

## 五、Stash 常见故障快速排查

| 故障现象 | 常见原因 | 排查与解决措施 |
| :--- | :--- | :--- |
| **导入机场订阅时报错“配置解析失败”** | 误导入了 Base64 通用订阅（非 YAML），或机场 YAML 中包含不规范的缩进/非法字段 | 确认在机场后台复制的是 **Clash / Mihomo 专用订阅链接**；若仍报错，可尝试开启 Stash 的配置校验详情查看具体报错行。 |
| **启用多个社区 Override 后代理闪退** | 触发 iOS Network Extension 50MB 内存上限（通常是叠加了超大广告规则集或重型 JS 脚本） | 逐个关闭 `.stoverride` 覆写开关定位元凶；移除包含数万条纯文本域名的冗余去广告覆写。 |
| **5G 切换 Wi-Fi 后部分 App 断网** | 旧连接句柄未刷新或运营商 IPv6 与节点不匹配 | 在 Stash 设置中确认开启网络切换重置；若落地节点不支持 IPv6，在覆写中显式设置 `ipv6: false`。 |
| **部分节点在电脑 Mihomo 正常，在 Stash 中消失** | 这些节点使用了 Stash 当前版本尚未支持的协议（如 AnyTLS 或特殊加密） | 查看机场面板中这些节点的协议类型，并在 App Store 检查 Stash 是否有新版本更新。 |

---

## 六、延伸阅读与相关条目

- 对比 iPhone 上全部主流客户端：请阅读 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 深入理解 Clash YAML 背后的现代内核原理：请阅读 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 桌面端免费开源替代方案：请阅读 [Clash Verge Rev 百科](/clients/clash-verge/) 与 [macOS 机场客户端指南](/clients/macos/)。
- 对比轻量全协议方案：请阅读 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
