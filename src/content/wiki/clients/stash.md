---
title: "Stash 完整指南：iOS 与 macOS 原生 Clash YAML 兼容、覆写与规则引擎"
shortTitle: "Stash 完整指南"
description: "全面解析面向苹果生态（iOS / iPadOS / macOS / tvOS）的 Clash 兼容客户端 Stash，涵盖原生 Clash YAML 订阅复用、Override 覆写工程体系、DNS 与 Fake-IP 深度调优、MITM 脚本生态、软路由 SSID 协同与协议支持边界。"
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
    answer: "不是。虽然 Stash 高度兼容 Clash / Mihomo 的 YAML 配置语法，但它的底层是开发者针对苹果平台自研的闭源核心（基于原生系统框架与底层网络栈深度优化），以适应 iOS Network Extension 严苛的 50MB 内存限制并降低电池消耗。也正因为是自研核心，它对某些全新协议的跟进进度会与开源 Mihomo 存在一定时间差。"
  - question: "Stash 的“覆写（Override）”有什么用？为什么比直接改订阅文件更好？"
    answer: "机场订阅是定期自动更新的，如果你直接手动修改下载下来的 YAML 配置文件，下次更新订阅时你的修改就会被全部覆盖丢失。Stash 的 Override（覆写）允许你把自定义的额外规则（如强制某域名走指定策略组）、自定义 DNS 或去广告规则单独存为一个覆写文件；每次订阅更新后，Stash 都会自动将覆写“叠加”在最新订阅之上，实现零维护成本的个性化定制。"
  - question: "在 iPhone 上用 Stash 和 Shadowrocket（小火箭）怎么选？"
    answer: "如果你在电脑上习惯了 Clash 的策略组（例如机场预设好了香港自动、美国流媒体、AI 专用组），且不想在手机上重新维护一套 .conf 分流规则，选 Stash 最省心；如果你追求最低购买成本、只需要简单的单节点切换，或者你的机场重度依赖极新协议与轻量级抓包，选 Shadowrocket 更稳妥。"
  - question: "买了 iOS 版 Stash，macOS 上可以免费使用吗？"
    answer: "通常不可以。Stash 的 iOS 版（含 iPadOS、tvOS）与 macOS 原生版在 App Store 属于独立计费产品。虽然 Apple Silicon Mac 理论上可通过部分方式运行移动端应用，但原生 macOS 版具备更完整的系统代理、TUN 虚拟网卡、进程分流与菜单栏交互体验。如果桌面端预算有限，macOS 完全可以使用免费开源的 Clash Verge Rev，仅在 iOS 端购买 Stash 即可实现跨端同源 YAML 体验。"
  - question: "开启多个社区去广告覆写后，Stash 经常在后台悄悄断开怎么办？"
    answer: "这几乎都是触发了 iOS Network Extension 的 50MB 内存硬上限（Jetsam 强杀）。大型纯文本去广告规则集或包含复杂正则表达式的 HTTP Rewrite 脚本会迅速吃光可用内存。排查方法是先关闭所有第三方覆写，只保留基础 DNS 与少量自定义规则，再逐个开启测试，并用轻量级域名规则集替代动辄十几万行的全量去广告列表。"
  - question: "家里已经部署了 OpenWrt 软路由，手机上用 Stash 会不会冲突？"
    answer: "如果不做任何设置，手机连上家里 Wi-Fi 后会经过“手机 Stash 代理 -> 软路由再次分流”的双重隧道，不仅延迟翻倍，还容易引发 DNS 环路或 Fake-IP 冲突。解决办法是在 Stash 中配置“按需连接 / SSID 策略”，把家里 Wi-Fi 的名称加入直连或暂停接管名单，实现回家自动切回软路由、出门 5G 自动启用 Stash 的无缝切换。"
  - question: "Stash 支持通过链式代理（dialer-proxy）给机场节点套一层住宅 IP 落地吗？"
    answer: "支持。Stash 兼容 Clash / Mihomo 生态中主流的代理链写法（如在落地节点配置中指定 dialer-proxy 指向机场策略组或中转节点），可以通过 Override 覆写把自购的静态住宅 SOCKS5/WireGuard/VLESS 节点注入到机场订阅中，再将特定 AI 或跨境业务域名分流至该落地节点。"
relatedPaths:
  - "/clients/"
  - "/clients/ios/"
  - "/clients/shadowrocket/"
  - "/clients/clash-meta/"
  - "/clients/clash-verge/"
  - "/clients/macos/"
  - "/clients/quantumult-x/"
  - "/research/subscription-compatibility/"
---

## 一、产品定位与内核架构：为什么苹果生态需要原生的 Clash 兼容客户端

在桌面端（Windows、macOS、Linux）和 Android 生态里，基于 YAML 的 Clash 规则体系早已成为事实上的行业通用语言。几乎所有主流商业机场在用户面板中提供的第一顺位订阅，都是预设好地区策略组、自动测速组与流媒体分流规则的 Clash YAML 链接。然而在相当长一段时间里，苹果移动生态却存在明显的使用割裂：iPhone 和 iPad 上要么使用偏重单节点切换的 [Shadowrocket（小火箭）](/clients/shadowrocket/)，要么投入精力学习一套完全独立的 [Quantumult X](/clients/quantumult-x/) 或 Surge 的 `.conf` 语法。如果你平时在公司用 Windows 跑 [Clash Verge Rev](/clients/clash-verge/)，回家用 Android 平板或软路由跑 [Mihomo（原 Clash.Meta）](/clients/clash-meta/)，一拿到 iPhone 就得重新维护一套分流逻辑，这种跨端心智切换的成本非常高。

**Stash** 的核心价值，就是把完整的 Clash YAML 规则生态高保真地带入 Apple 全家桶（iOS、iPadOS、macOS、tvOS）。从软件工程与架构定位来看，理解 Stash 需要先明确三个底层事实：

1. **闭源商业应用，非开源套壳**：Stash 并非把开源的 Go 语言版 Mihomo 直接编译成动态库套个壳放上 App Store，而是开发者面向 Apple 生态自研的闭源代理内核。之所以不直接照搬 Go 版内核，最现实的工程约束来自 iOS 系统的 **Network Extension 50MB 内存墙**。Go 语言自带垃圾回收（GC）运行时，在加载大型规则集、高并发连接以及 TLS 握手高峰期，内存峰值很容易瞬间突破 50MB 触发 iOS 系统的 Jetsam 机制，导致 VPN 进程在后台毫无征兆地闪退。自研原生核心在内存分配、连接复用与电池唤醒频率上做了大量贴合苹果硬件特性的裁剪，这是 Stash 能够在高负载规则下保持低内存占用的根本原因。
2. **原生配置格式与增量覆写双轨制**：Stash 直接消费标准的 `Clash YAML` 订阅文件，同时引入了专属的 `Stash Override（.stoverride）` 覆写层。你可以把机场订阅当成“只读的底层镜像”，把个人定制的 DNS、内网直连、AI 专用分流、去广告脚本全部放进覆写层。这种分层思路和桌面端 Clash Verge Rev 的“全局扩展脚本 / 覆写配置”异曲同工，但 Stash 在移动端给出了更直观的开关界面与模块化管理体验。
3. **跨苹果四端的协同能力**：除了主力场景 iPhone 与 iPad，Stash 还提供独立的 macOS 原生版本以及 tvOS 版本。对于客厅有 Apple TV 的用户，tvOS 版 Stash 可以直接接管流媒体盒子的海外流量，甚至作为家庭局域网内轻量级透明网关使用，省去了折腾旁路由硬件的门槛。不过在购买预算上要注意，iOS 版（含 iPadOS、tvOS）与 macOS 原生版在 App Store 属于分开计费的产品；如果桌面端已经习惯免费的 Clash Verge Rev，完全可以只买一份 iOS 版 Stash，用同一条机场订阅跑通全端。

对于多设备重度用户来说，选择 Stash 本质上是在为**“一份订阅、全端通用、零订阅转换折腾”**买单。只要你日常已经习惯了 Clash 的策略组逻辑（例如“香港自动”、“日本流媒体”、“OpenAI 专用”、“兜底漏网之鱼”），打开 Stash 粘贴订阅链接的那一刻，所有节点、分组和自动测速策略就会原样出现在手机屏幕上。

---

## 二、初始部署与订阅管理：从导入配置到多机场托管的完整工作流

初次上手 Stash 时，绝大多数配置报错都源于一个低级但高频的误区：**把机场后台的“通用订阅（Base64）”或者“Shadowrocket 订阅”误当成 Clash 订阅导入了 Stash**。Stash 只能解析结构化的 YAML 配置文件，在机场后台复制链接时，必须明确点击“复制 Clash 订阅”或“导入到 Clash / Mihomo / Stash”。

### 1. 标准订阅导入与拉取排查
在 Stash 首页点击当前配置文件卡片，进入“配置文件列表”，点击右上角从 URL 下载即可导入机场订阅。实际操作中经常会遇到以下几种典型状况：
- **首次下载提示连接超时或 SSL 握手失败**：许多机场的订阅下发域名在国内宽带环境下处于间歇性阻断状态。如果手机当前没有任何可用代理，可以先在机场面板中寻找“备用订阅域名”或开启机场提供的中转订阅链接；若手里已经有一个临时可用的旧节点或另一家备用机场，可以先在 Stash 里连接备用机场，再在订阅设置里勾选“通过代理更新”或直接发起拉取，等新订阅落地后再切换为主配置。
- **机场按 User-Agent 识别客户端格式**：部分机场使用单一订阅地址，通过识别请求头里的 `User-Agent` 来决定下发 Clash YAML 还是 Base64 文本。Stash 默认发送的 UA 包含 `Stash` 和 `Clash` 标识，绝大多数主流机场面板（如 Xboard、V2Board、SSPanel）都能准确识别并下发兼容 Mihomo 协议（含 VLESS-Reality、Hysteria2）的 YAML。如果遇到老旧机场面板只认 `ClashMeta` 而不认 `Stash` 导致只下发了旧协议节点，可以在编辑订阅属性时，检查是否需要手动调整订阅链接参数（例如在 URL 末尾按机场说明附加 `&flag=meta` 或 `&flag=clash`）。
- **流量余量与到期时间展示**：合规的机场订阅会在 HTTP 响应头中返回 `subscription-userinfo` 字段（包含已用上传、已用下载、总流量与过期时间戳）。Stash 会自动解析并在首页卡片顶部直观展示剩余流量进度条与到期倒计时，无需频繁打开浏览器登录机场网页。

### 2. 自动更新周期与多机场管理策略
长期使用代理的老手通常至少备有“一家主力专线机场 + 一家按量计费备用机场”。在 Stash 中管理多套订阅，建议遵循以下习惯：
- **合理设置自动更新间隔**：将主力订阅的更新间隔设为 `24 小时` 即可。部分用户喜欢把更新周期拉短到 1 小时，这不仅毫无必要，反而会在机场入口短暂波动或夜间维护期间频繁触发拉取失败甚至覆盖掉原本可用的节点缓存；遇到机场临时公告换入口时，手动下拉刷新一次即可。
- **善用 iCloud 同步，但警惕冲突覆盖**：Stash 支持通过 iCloud 同步配置文件、本地覆写文件与图标资源。如果你同时在 iPhone、iPad 和 Mac 上使用 Stash，开启 iCloud 同步后，在一台设备上写好的 `.stoverride` 覆写规则几秒钟就能同步到其他设备。唯一要注意的是，**不要在两台设备上同时打开编辑同一个本地覆写文件**，否则 iCloud 的文件版本机制容易产生冲突副本；最佳实践是在大屏的 Mac 或 iPad 上集中编辑并验证，iPhone 端只做同步消费。
- **利用 `proxy-providers` 聚合多机场**：如果你不想在两家机场的配置文件之间来回切换，而是想在一个面板里同时调度 A 机场的香港专线和 B 机场的美国原生落地，可以自己写一份极简的本地框架 YAML，通过 Clash 标准的 `proxy-providers` 字段分别远程拉取两家机场的节点列表，再用正则表达式按关键词（如 `(?i)港|HK`、`(?i)美|US`）归类到不同的策略组。Stash 原生支持 `proxy-providers`，且支持单独为每个节点集设置健康检查（`health-check`）频率。

---

## 三、Override（覆写）工程体系：无损定制机场订阅的核心武器

如果说“兼容 Clash YAML”是 Stash 的入场券，那么 **Override（覆写）体系** 就是它真正拉开体验差距的核心生产力工具。

很多新手在使用代理客户端时都有过惨痛教训：辛辛苦苦在机场下载的配置文件里手动加上了十几条公司内网直连规则、改好了 DNS 服务器，结果第二天机场自动更新订阅，所有手动改动瞬间蒸发。Override 的设计哲学与前端 CSS 样式层叠或容器镜像的 OverlayFS 如出一辙——**机场订阅永远作为只读底层，你的所有个性化改造全部写在独立的 `.stoverride` 文件中，每次订阅更新后，Stash 在内存中自动把覆写层实时合并到最新订阅之上**。

### 1. 覆写合并的底层语义
编写或排查 Stash 覆写之前，必须吃透不同 YAML 字段的合并逻辑，否则很容易写出“看似生效实则被吞”的配置：
- **标量与映射字段（覆盖/深度合并）**：像 `ipv6`、`log-level`、`dns` 这类键值对象，覆写文件中声明的字段会直接覆盖原始订阅中的同名字段；未声明的字段则保留原订阅的默认值。
- **路由规则 `rules`（前置插入 Prepend）**：这是最符合直觉也最实用的设计。覆写文件里写的 `rules` 会被**自动插入到机场原有 `rules` 列表的最顶部**。由于规则引擎按从上到下的顺序首次命中即停止，你在覆写里写的一条 `DOMAIN-SUFFIX,claude.ai,AI专用` 或 `DOMAIN-SUFFIX,nas.home.arpa,DIRECT`，优先级天然高于机场自带的任何兜底规则或宽泛规则。
- **代理节点与策略组（追加/精准修改）**：除了直接追加自定义 `proxies`（例如自己搭建的 VLESS-Reality 节点或买来的住宅 IP SOCKS5 节点），Stash 还支持针对已存在的策略组进行非破坏性注入（例如把自建落地节点追加到机场的某个策略组中，或新增一个专门的策略组引用机场原有节点）。
- **多份覆写的叠加顺序**：当你同时启用了 3 个或 5 个 `.stoverride` 文件时（比如一个基础 DNS 优化、一个 AI 分流、一个去广告模块、一个局域网直连），它们之间存在明确的先后覆盖关系。如果两个覆写同时修改了 `dns.nameserver`，排在后面的覆写会胜出；如果都写了 `rules`，靠后的覆写规则通常会插在更前面。因此，**把“通用底层优化（DNS/Fake-IP）”与“业务分流规则”拆分为职责单一的独立覆写文件，并避免不同覆写重复定义同一段 DNS 配置**，是保持长期清爽不踩坑的关键。

### 2. 生产级 Stash 覆写（`.stoverride`）实战模板
下面给出一段经过长期日常验证的生产级基础覆写模板。它不破坏机场原有的节点和地区分组，同时完成了四件高价值工作：升级加密国内 DNS、加固 `fake-ip-filter` 防止局域网和通话异常、注入高频 AI/开发工具与公司内网分流规则、挂载自定义远程规则集：

```yaml
name: 节点志移动端核心覆写
desc: 统一优化加密 DNS、加固 Fake-IP 放行名单，并前置注入高频直连与 AI 代理规则
category: 节点志基础配置

# 如节点落地不支持 IPv6，建议在移动端显式关闭，减少双栈回退造成的加载卡顿
ipv6: false

dns:
  enable: true
  ipv6: false
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # 针对特定域名指定专用上游 DNS，兼顾内网解析与海外准确度
  nameserver-policy:
    "+.internal.company.local": 10.0.0.53
    "+.home.arpa": 192.168.1.1
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "time.*.com"
    - "time.*.gov"
    - "ntp.*.com"
    - "+.push.apple.com"
    - "localhost.ptlogin2.qq.com"
    - "dns.msftncsi.com"
    - "www.msftncsi.com"

# 挂载按需精简的远程规则集（需确保策略组名与你的机场订阅一致）
rule-providers:
  ai-platforms:
    behavior: domain
    format: yaml
    url: https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/category-ai-!cn.yaml
    interval: 86400

# 覆写中的 rules 会自动前置插入到机场订阅原有 rules 最顶部
rules:
  # 1. 本地内网与自建服务强制直连
  - DOMAIN-SUFFIX,local,DIRECT
  - DOMAIN-SUFFIX,home.arpa,DIRECT
  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve

  # 2. 防止部分国内高频应用误入代理或解析异常
  - DOMAIN-SUFFIX,icbc.com.cn,DIRECT
  - DOMAIN-SUFFIX,cmbchina.com,DIRECT

  # 3. 高频 AI 与开发者平台显式锁定指定策略组（请按实际机场组名替换）
  - RULE-SET,ai-platforms,PROXY
  - DOMAIN-SUFFIX,anthropic.com,PROXY
  - DOMAIN-SUFFIX,claude.ai,PROXY
  - DOMAIN-SUFFIX,openai.com,PROXY
  - DOMAIN-SUFFIX,chatgpt.com,PROXY
  - DOMAIN-SUFFIX,github.com,PROXY
```

> **实操提醒**：不同机场的策略组命名五花八门，有的叫 `PROXY`，有的叫 `🚀 节点选择`，还有的单独划分了 `🤖 AI 专用` 或 `🇺🇸 美国节点`。保存覆写前，务必先在 Stash 的“策略”页面看清机场订阅里的精确组名（连同 Emoji 和空格都必须一字不差），否则配置校验会直接提示找不到目标策略组。如果希望一份覆写通吃多家不同命名的机场，也可以先统一在覆写里把目标指向 `DIRECT` 或自己新建的策略组，或者借助 Stash 支持的覆写参数占位机制做适配。

### 3. 注入自建落地节点与链式代理（`dialer-proxy`）
对于需要访问风控极严的 AI 账号、跨境电商店铺或海外银行的用户，普通商业机场的共享出口 IP 往往容易触发验证甚至封号。借助 Stash 覆写，你可以保留机场的高速专线作为前段通道，在末端接上自己购买的 [原生 IP](/ip/native/) 或 [住宅 IP](/ip/residential/) 节点：

```yaml
name: 机场专线中转自建住宅落地
desc: 通过 dialer-proxy 将自建落地节点嵌套在机场香港/美国节点之后

proxies:
  - name: "美国静态住宅落地"
    type: socks5
    server: 203.0.113.10
    port: 10800
    username: "demo-user"
    password: "demo-password"
    udp: true
    # 指定前段中转出口：可以是机场的某个具体节点名，也可以是机场的策略组名
    dialer-proxy: "PROXY"

rules:
  - DOMAIN-SUFFIX,openai.com,美国静态住宅落地
  - DOMAIN-SUFFIX,claude.ai,美国静态住宅落地
```

这种写法的精妙之处在于：你的手机流量先走机场的 [IEPL](/routes/iepl/) 或 [IPLC](/routes/iplc/) 专线极速出海，到达机场海外节点后，再由该节点加密转发给你的静态住宅服务器访问目标网站。既解决了住宅 IP 直连回国丢包严重、延迟爆表的问题，又彻底规避了机场共享 IP 被风控的尴尬，而且每次机场更新订阅时，这条链式配置会自动重新挂载，完全无需手动重配。

---

## 四、DNS 解析引擎与 Fake-IP 深度调优

移动端代理卡顿、网页首屏转圈三秒才出内容、国内视频 App 加载到海外 CDN 节点，八成以上的根源都不在代理节点速度本身，而在 **DNS 解析链路没配顺**。理解 Stash 的 DNS 与 Fake-IP 机制，能帮你解决日常 80% 的疑难杂症。

### 1. 为什么移动端强烈推荐使用 Fake-IP 模式
传统的 `redir-host` 模式在收到 App 发起的域名请求时，代理核心必须先等本地或远端 DNS 返回真实 IP，再拿这个 IP 去匹配 `GEOIP,CN` 或 `IP-CIDR` 规则，最后决定直连还是走代理。在 4G/5G 蜂窝网络下，一次跨网 DNS 查询动辄消耗 40–150ms，如果遇到丢包重试，用户直观感受就是“点开网页白屏卡半天”。

在 **Fake-IP** 模式下，Stash 收到 DNS 请求后，会以微秒级速度立刻从 `198.18.0.0/16` 保留网段中吐出一个虚假的本地 IP 给 App，同时在内存里记下“这个假 IP 对应 `api.github.com`”。紧接着 App 向这个假 IP 发起 TCP/UDP 连接，Stash 截获数据包后瞬间反查出真实域名：
- 如果命中直连规则，Stash 直接用国内 DNS 解析出最贴近你当前运营商（电信/联通/移动）的真实 CDN IP 并直连；
- 如果命中代理规则，Stash 直接把**原始域名**（而非 IP）封装进代理协议发给海外节点，由海外节点在当地完成 DNS 解析。

这种机制一举实现了两个目标：**首包延迟压到最低**，以及**彻底杜绝本地 DNS 污染与 DNS 泄露**。因为海外域名压根没有在本地宽带运营商的 DNS 服务器上发起过明文查询，海外网站看到的解析来源也完全落在你的落地节点所在地区。

### 2. `default-nameserver` 与 `nameserver` 的分工陷阱
许多用户照抄网上的 DNS 片段时，会把 `https://dns.alidns.com/dns-query` 这种域名形式的 DoH 地址填进 `default-nameserver`，结果一启动 Stash 全网断联。这里有一个不可打破的自举逻辑：
- **`default-nameserver` 只能填纯 IP 地址**（例如 `223.5.5.5`、`119.29.29.29`）。它的唯一职责是解析后续 `nameserver` 里那些 DoH/DoT 服务器的域名（比如把 `dns.alidns.com` 解析成 IP），以及在必要时解析代理服务器自身的入口域名。
- **`nameserver` 负责日常直连域名解析**。推荐配置国内大厂的低延迟 DoH（如阿里 DoH、腾讯 DNSPod DoH），既避免了运营商 53 端口 UDP 劫持，又保留了精准的 EDNS 地域调度，确保看 B 站、抖音、淘宝时分到的都是本省高速 CDN 节点。
- **不要盲目往 `nameserver` 里塞国外公共 DNS（如 `8.8.8.8` / `1.1.1.1`）**：如果在直连组里混入国外 DNS 且并发竞速，一旦国外 DNS 响应更快，国内网站就会被解析到海外甚至绕美节点，导致国内 App 变慢、网易云音乐版权受限或网银风控。

### 3. `fake-ip-filter` 必放行场景清单
Fake-IP 虽然高效，但并非所有协议都能容忍“拿到一个假 IP”。以下几类业务必须放行真实 IP 解析（尽管 Stash 内置了一批针对苹果生态的默认豁免，但自己写覆写时把关键项显式补齐更稳妥）：
- **局域网发现与投屏协议**：`*.lan`、`*.local`、AirPlay、mDNS、HomeKit 智能家居以及家用 NAS 的内网域名（`*.home.arpa`）。如果这些域名返回了 `198.18.x.x`，手机就无法在局域网内发现电视、打印机或群晖/飞牛 NAS。
- **实时音视频与 P2P 穿透（STUN/TURN）**：微信语音、FaceTime、Zoom、游戏联机语音高度依赖 STUN 服务器探测本机公网出口地址，将 `+.stun.*.*` 加入过滤名单能显著减少“语音接通但听不到声音”或频繁重连的现象。
- **时间同步与网络连通性检测**：`ntp.*.com`、`time.*.com` 保证系统时钟准确（VMess 等协议对时间误差超过 90 秒会直接拒绝握手）；`captive.apple.com` 与 `msftncsi` 保证连上酒店、机场、高铁公共 Wi-Fi 时能正常弹出认证登录页面，而不会因为假 IP 导致认证页死活刷不出来。

---

## 五、规则引擎、Rule-Providers 与策略组高阶玩法

掌握了覆写与 DNS 后，进阶优化的重点在于让分流规则既精准又轻量，避免在手机端造成无谓的电量消耗和内存压力。

### 1. 常用规则类型与 `no-resolve` 的黄金法则
Stash 兼容 Clash 体系下绝大多数主流规则指令，日常最常用的是 `DOMAIN`（精确匹配）、`DOMAIN-SUFFIX`（域名后缀匹配）、`DOMAIN-KEYWORD`（关键词匹配）、`IP-CIDR` / `IP-CIDR6`（IP 网段匹配）、`GEOIP`（地理位置 IP 匹配）以及 `RULE-SET`（引用远程规则集）。在 macOS 版 Stash 上，还可以额外使用 `PROCESS-NAME` 按应用程序进程名精准分流（例如让 `qbittorrent` 强制直连、让 `Cursor` 或 `git` 强制走指定开发节点）；而在 iOS 上由于苹果沙盒权限限制，应用层无法像 Android 那样按 App 包名做进程分流，因此 iOS 端高度依赖域名规则与 IP 规则。

写 IP 类规则时，有一个老手必守的铁律：**凡是出现在域名规则之前的 `IP-CIDR` 或 `GEOIP` 规则，如果目标是直连或拦截局域网/特定段，尽量加上 `,no-resolve` 参数**。
原因很直接：当一个域名请求进入规则引擎自上而下匹配时，一旦遇到不带 `no-resolve` 的 `IP-CIDR` 规则，核心就会被迫暂停匹配、立刻发起一次真实 DNS 解析去拿到 IP 以判断是否命中该网段。如果这条规则排在前面，会导致所有本该直接按域名走代理的海外请求都在本地触发一次多余的 DNS 查询，不仅拖慢速度，还可能造成 DNS 泄露。加上 `no-resolve` 后，该条 IP 规则只对原本就是纯 IP 访问的流量生效，域名流量直接跳过继续往下匹配。

### 2. `rule-providers` 的三种格式与内存开销对比
过去很多人习惯把几万条规则直接硬编码塞进主 YAML 的 `rules:` 里，不仅文件臃肿难以维护，每次加载还会消耗大量内存。现代做法是通过 `rule-providers` 挂载远程独立规则集，并按需选择 `behavior` 类型：
- **`domain` 类型**：仅包含纯域名和域名后缀，内核可以用高效的前缀树（Trie）结构存储，匹配时间复杂度极低、内存占用极小。
- **`ipcidr` 类型**：仅包含纯 IP 网段，底层采用基数树（Radix Tree）检索，性能极佳。
- **`classical` 类型**：混合了域名、关键词、IP、端口等多种规则语法，解析与匹配开销远大于前两者。

**实用建议**：在 iPhone 上使用 Stash 时，能用 `domain` + `ipcidr` 拆分加载的规则集，尽量不要选用动辄几兆字节的巨型 `classical` 规则集。同时，把 `rule-providers` 的自动更新周期 `interval` 设为 `86400`（每天一次）甚至 `604800`（每周一次），减少后台无意义的网络唤醒。

### 3. 策略组选型：`url-test` 与 `fallback` 的移动续航权衡
机场下发的 Clash 订阅里，常见三类自动策略组：
- **`url-test`（自动测速选优）**：每隔一段时间（如 300 秒）向所有候选节点并发发起测试请求，自动切到延迟最低的节点。缺点是如果在移动网络下节点延迟波动较大，或者机场把 `tolerance`（容差）设得过小，会导致频繁切换出口 IP——这对普通刷网页无所谓，但对登录了风控严格网站（如 ChatGPT、Claude、PayPal、海外银行）的用户是灾难，IP 几分钟一跳极易触发账号封控。
- **`fallback`（故障转移）**：按预设列表顺序优先死守第一个节点，只有当第一个节点彻底超时不通时，才顺延切到第二个节点。对于看重 IP 稳定性的 AI 与办公场景，`fallback` 远比 `url-test` 靠谱。
- **`select`（手动选择）**：零后台测速开销，最省电，IP 最稳定。

在手机端，如果发现某个机场订阅内置了十几个 `url-test` 组且每个组把 `interval` 设得很短（例如 60 秒），可以在 Stash 设置里适当调低后台测速频率，或者在常用业务策略组中直接手动锁定一条延迟平稳、负载适中的专线节点。

---

## 六、HTTP 重写、MITM 解密与脚本生态

除了作为纯代理客户端，Stash 还吸收了 Surge 与 Quantumult X 生态最受欢迎的进阶特性：**HTTP URL Rewrite（请求重写）、MITM（中间人 HTTPS 解密）以及 JavaScript 脚本引擎**。这使得 Stash 不仅仅能“分流翻墙”，还能完成精细的网页净化、重定向修复与接口调试。

### 1. 社区模块兼容性与典型场景
Stash 的 `.stoverride` 文件可以直接定义 `http.mitm`、`http.url-rewrite`、`http.header-rewrite` 和 `http.script` 字段，并且社区存在大量专门面向 Stash 维护的覆写库（不少也能直接从 Surge 的 `.sgmodule` 平滑转换）。日常最具实用价值的轻量级场景包括：
- **开屏与信息流接口净化**：拦截部分国内资讯、社交或工具类 App 下发开屏广告配置的 JSON 接口，直接返回空响应（`reject` / `reject-dict`），省去每次打开软件等待 5 秒倒计时的烦躁。
- **链接自动重定向与去追踪参数**：将短链、移动端强制跳转页或带有冗余追踪后缀（如 `utm_*`、`spm`）的 URL 自动清洗并重定向到清爽的原始链接。
- **开发者接口调试与 Mock**：移动端前端或 App 开发者可以利用 Stash 的 `http.script` 拦截测试环境的 API 响应，快速修改返回字段或查看明文请求头，在手机上实现轻量级 Charles / Proxyman 的部分抓包能力。

### 2. MITM 证书配置与必须坚守的安全红线
要对 HTTPS 流量执行重写或脚本修改，必须开启 MITM 功能：在 Stash 的“覆写 -> MITM”页面生成一份**只属于你自己设备的本地自签名根证书（CA）**，点击安装描述文件，然后务必进入 iOS 的 `设置 -> 通用 -> 关于本机 -> 证书信任设置` 中手动打开对该根证书的完全信任开关（漏掉这一步是新手配置 MITM 不生效的最常见原因）。

使用 MITM 必须严守三条安全与稳定性红线：
1. **严格限定 `hostname` 白名单**：只把确需重写或去广告的特定域名放进 `mitm.hostname` 列表，**绝对不要图省事填入 `*`（全局解密所有 HTTPS 流量）**。全局 MITM 不仅会成倍增加 CPU 解密开销、让手机发热掉电，更会导致绝大多数启用了 SSL Pinning（证书固定）的银行 App、支付工具、微信以及系统核心服务直接报错断网。
2. **绝不导入来历不明的私钥证书**：MITM 根证书相当于设备的最高加密信任锚，必须由 Stash 在本地随机生成，切勿导入第三方共享出来的 `.p12` 证书文件。
3. **警惕重型去广告覆写拖垮 50MB 内存墙**：iOS Network Extension 的 50MB 内存限制是硬红线。如果你同时开启了五六个“全网最强去广告”“全 App 解锁”大合集覆写，里面动辄塞满数万条正则匹配与重型 JS 脚本，Stash 随时会在切后台或刷图文流时被系统强杀断网。克制是移动端长期稳定运行的前提——只保留你每天真正高频使用的 2–3 个轻量覆写，远离大而全的“缝合怪”规则包。

---

## 七、按需连接（SSID 策略）、软路由协同与 Apple TV 网关实战

苹果生态用户往往不只拥有一台 iPhone，而是同时拥有 MacBook、iPad、Apple TV，甚至家里已经折腾了 OpenWrt 旁路由。Stash 针对多设备协同与家庭网络环境提供了几项非常贴心的工程能力。

### 1. SSID 策略：与家庭软路由的无缝衔接
如果你家里已经部署了 OpenWrt + Mihomo 或 HomeProxy 软路由，全屋 Wi-Fi 本身就具备透明代理分流能力。此时如果手机回到家依然开着 Stash，流量就会先在手机上加密封装一次，发给软路由再走一遍规则匹配，轻则延迟翻倍、内网测速跑不满千兆，重则因为双层 Fake-IP 映射冲突导致网页打不开。

在 Stash 中可以通过**按需连接（On-Demand / SSID 策略）**彻底解决这一痛点：
- 进入 Stash 设置中的“按需连接”或配置 `ssid-policy`：将家里的主 Wi-Fi 名称（以及 5GHz 频段名称，如果有区分）设为 **`DIRECT`（全局直连）或直接自动断开代理**；
- 将蜂窝移动数据以及未知的外部公共 Wi-Fi 设为 **`RULE`（规则模式）**。
设置完成后，你跨进家门连上 Wi-Fi 的瞬间，Stash 会自动退居二线，把分流权彻底交还给家里的千兆软路由；出门走出电梯切回 5G 网络时，Stash 在一秒内无感接管，全程无需手动掏出手机点一次开关。

### 2. macOS 版 Stash：系统代理、增强模式与局域网共享
在 macOS 上，Stash 提供了两种核心流量接管方式：
- **系统代理模式（HTTP/SOCKS5）**：仅接管遵循 macOS 系统代理设置的应用（Safari、Chrome、Edge 等），资源占用极低，适合纯浏览器轻度办公。
- **TUN 虚拟网卡（增强模式）**：创建 `utun` 虚拟网络接口，接管全机 TCP 与 UDP 流量。对于经常在终端跑 `git clone`、`brew install`、`docker pull`、`npm`、`pip` 或使用不支持系统代理的桌面客户端的开发者，开启增强模式后无需再逐个配 `export http_proxy`，所有命令行工具都能自动遵循 Clash 分流规则。此外，macOS 版还支持在菜单栏实时查看网速曲线、快速切换策略组，并可开启“允许局域网连接”作为临时局域网代理服务器供测试机使用。

### 3. tvOS 版 Stash：客厅 Apple TV 的极简流媒体方案
过去在 Apple TV 上看 Netflix、Disney+、YouTube 4K，最头疼的就是必须买一台额外的软路由做旁路由。自从 tvOS 17 开放了 VPN 接口，**Stash for tvOS** 成为了客厅大屏最省心的方案之一：
- **同步极其轻松**：只要 Apple TV 与 iPhone 登录同一个 Apple ID 并开启 iCloud，或者通过局域网扫二维码/局域网 URL 下发，就能把手机上调好的机场订阅与流媒体分流覆写直接推给 Apple TV，完全不需要用遥控器对着电视屏幕一格一格敲长链接。
- **解锁策略组一键切区**：在电视上用遥控器就能直接切换“新加坡组”“台湾组”“美国组”“日本组”，看港区 Netflix 或美区 HBO Max 随时切换，画质直出 4K Dolby Vision。
- **性能与硬件边界**：Apple TV（尤其是搭载 A15 芯片的 4K 三代）单核性能远超绝大多数百元级 OpenWrt 软路由，跑千兆宽带下的 Shadowsocks、Trojan 或 VLESS-Reality 游刃有余。唯一要注意的是，如果家中电视只连 Wi-Fi 且离路由器较远，建议优先插上有线千兆网口，减少无线丢包对 4K 高码率流媒体缓冲的影响。

---

## 八、协议支持矩阵与生态兼容边界

尽管 Stash 在配置文件语法层面与 Mihomo 保持高度一致，但因为采用**闭源原生自研核心**而非直接内嵌 Go 版 Mihomo，当你的机场或自建节点使用了前沿协议或 Mihomo 专属高级特性时，必须清楚它的兼容边界，避免盲目升级服务端后导致手机端失联。

| 协议 / 核心特性 | Stash 支持状态 | 实战表现与注意事项 |
| :--- | :--- | :--- |
| **Shadowsocks / SS-2022** | 原生完整支持 | 最成熟稳定，配合中转/专线机场在移动端延迟低、CPU 占用极小，续航表现最佳 |
| **VMess / Trojan** | 原生完整支持 | 完整兼容 WS、gRPC、HTTPUpgrade、TLS 等主流传输组合，老牌机场全兼容 |
| **VLESS（含 Reality / XTLS-Vision）** | 原生完整支持 | 现代自建与中高端机场主力协议，支持 uTLS 指纹伪装与 Reality 无证书抗探测 |
| **Hysteria2** | 原生完整支持 | 基于 QUIC 的高速 UDP 协议，弱网高丢包直连场景提速明显，但需注意国内部分运营商蜂窝网的 UDP QoS 限速 |
| **TUIC v5** | 原生完整支持 | 低延迟 QUIC 代理协议，同样适合直连线路，但移动端高频 UDP 发包耗电略高于 TCP 类协议 |
| **WireGuard** | 原生完整支持 | 可作为普通出站节点使用，也极适合搭配 `dialer-proxy` 作为链式代理的末端落地节点 |
| **AnyTLS** | **随版本演进 / 需核对更新日志** | 属于较新演进的反流量长度特征协议，闭源自研核心的跟进节奏通常晚于开源 Mihomo 与 sing-box，启用前请务必核对 App Store 最新版本号说明 |
| **Mihomo 专属实验字段** | 部分兼容 | 如极少数 Mihomo 近期新增的复杂 `sub-rules` 嵌套、特殊 `smux` 变体或新式规则逻辑操作符，导入时可能被忽略或报错，需通过覆写微调 |

**移动端协议选型建议**：在 iPhone 上日常通勤使用，如果你的机场同时提供多协议入口，**在专线/中转线路上优先选择 Shadowsocks、Trojan 或 VLESS-Reality**，而非盲目迷信 Hysteria2。原因很现实：国内三大运营商在晚高峰和基站切换场景下对 UDP 流量的 QoS 限速和丢包惩罚普遍重于 TCP，且 QUIC 协议在手机端保持高频心跳的功耗高于常规 TCP 长连接。只有在海外直连 VPS 丢包严重（超过 5%）的场景下，Hysteria2 的暴力拥塞控制才具备不可替代的优势。

---

## 九、横向选型对比：Stash vs Shadowrocket vs Quantumult X vs Surge vs sing-box（SFI）

苹果 App Store 上聚集了整个代理行业质量最高的一批客户端，选错工具往往意味着多花冤枉钱或增加长期维护成本。下面从真实使用场景出发，把 Stash 与另外四款主流 iOS 客户端做一次不带滤镜的横向对照：

| 对比维度 | Stash | Shadowrocket（小火箭） | Quantumult X | Surge | sing-box（SFI） |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **收费模式** | 一次性买断（iOS/macOS 分开计费） | 一次性买断（门槛最低，约 $2.99） | 一次性买断（中等价位） | 高端商业软件（高价买断 + 年度大版本升级费） | **完全免费开源** |
| **原生配置格式** | **Clash / Mihomo YAML** + `.stoverride` | Base64 / 单节点 URI + 简易 `.conf` | 专属 `.conf`（高度模块化） | 专属 `.conf` + `.sgmodule` | **sing-box JSON** + SRS 二进制规则集 |
| **机场 Clash 订阅复用** | **开箱即用，100% 保留策略组** | 不保留策略组（展平为单节点列表） | 需依赖订阅转换（如 Sub-Store） | 需依赖订阅转换或机场专用 Surge 托管 | 需机场原生支持或通过 Sub-Store 转换 |
| **覆写 / MITM / 脚本** | **强**（兼容大量 Surge 模块与社区覆写） | 基础支持（够用但生态弱于三巨头） | **极强**（去广告与脚本社区最活跃） | **行业标杆**（功能最全、抓包调试最强） | 无内建 HTTP 重写与 MITM 脚本体系 |
| **新协议跟进速度** | 中等偏快（自研闭源核心） | **极快**（几乎第一时间跟进新协议） | 偏慢（侧重稳定协议与重写生态） | 稳健偏保守（重企业级稳定而非尝鲜） | **最快**（本身就是上游开源主力内核） |
| **iOS 内存控制** | 优秀（原生核心，注意控覆写数量） | 极佳（极其轻量，老旧机型也流畅） | 优秀（注意控制巨型去广告分流） | 极佳（工程完成度最高） | **极佳**（SRS 规则集专为突破 50MB 墙设计） |

**直接给结论，帮你三秒做决定**：
- **买 Stash**：你在 Windows/Linux/Android 已经用惯了 Clash Verge Rev / FlClash / CMFA，只想把同一条机场 Clash 订阅粘贴到 iPhone、iPad 和 Apple TV 上立刻用上相同的策略组，同时希望拥有优雅的 Override 覆写与适度去广告能力。
- **买 Shadowrocket**：预算敏感，只需要稳定连上单节点刷刷外网，或者你的机场重度依赖极新协议、经常需要扫二维码导入单条自建节点。详见 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
- **买 Quantumult X**：你对 Clash 订阅无执念，反而非常热衷于手机端深度去广告、各类 App 响应重写脚本与极致高颜值 UI。详见 [Quantumult X 完整指南](/clients/quantumult-x/)。
- **买 Surge**：预算充足、同时重度使用 macOS 与 iOS、需要顶级抓包调试工具（Ponte 内网穿透、Subnet 精细网络管理、企业级 HTTP 调试台）。
- **用免费 SFI（sing-box）**：不愿花钱买闭源软件、熟悉 JSON 或习惯用 Sub-Store 自动化生成全平台配置、追求极致低内存占用。详见 [sing-box 完整指南](/clients/sing-box/)。

---

## 十、高频故障排查与诊断手册

在 Stash 中遇到“连上了但打不开网页”“某几个 App 突然转圈”或“代理莫名其妙断开”，不要第一时间盲目重装软件或删订阅。Stash 内置了非常直观的**请求日志（Requests）**与**活跃连接（Connections）**视图，顺着连接记录查，90% 的问题都能在两分钟内定位根因。

| 故障现象 | 高频根因分析 | 实操排查与修复步骤 |
| :--- | :--- | :--- |
| **导入机场订阅时报错“配置解析失败”** | 误复制了 Base64 通用订阅；或机场 YAML 中存在缩进错误、非法字符、未声明的策略组引用 | 确认机场后台复制的是 **Clash / Mihomo 专用订阅**；点击报错详情查看具体行号，若是机场端语法缺陷，临时切用备用机场或联系机场工单修复。 |
| **开启代理后后台经常自动断开、状态栏 VPN 图标消失** | 触发 iOS Network Extension **50MB 内存墙**被系统强杀；常见诱因是叠加了过多大型去广告覆写或巨型 `classical` 规则集 | 进入覆写列表，**全部关闭第三方去广告与脚本覆写**，仅保留主订阅观察半天；若恢复稳定，再逐个开启二分排查，剔除内存大户。 |
| **5G 与 Wi-Fi 切换后部分 App 断网或一直转圈** | 旧 TCP 连接句柄未及时重置；或蜂窝网络分配了 IPv6 而机场落地节点不支持 IPv6 | 在基础覆写中显式设置 `ipv6: false` 与 `dns.ipv6: false`；切换网络后若偶发卡死，开关一次飞行模式或重新连接 Stash 验证是否为运营商 IPv6 兼容性问题。 |
| **国内微信发图慢、银行 App 提示网络异常或高德定位漂移** | 路由规则缺失导致部分国内业务误走代理；或 Fake-IP 拦截了特定探测/STUN 域名；或 `nameserver` 混入了国外 DNS | 打开 Stash 的 **请求（Requests）** 页面，复现操作并搜索该 App 的请求域名：若显示走了 `PROXY`，将其主域名通过覆写前置加入 `DIRECT`；若显示 `DIRECT` 仍慢，检查 `dns.nameserver` 是否全部为国内 DoH。 |
| **部分节点在电脑 Mihomo 正常，在 Stash 列表里直接消失** | 这些节点使用了 Stash 当前版本尚未支持的协议（如刚推出的 AnyTLS 或特定实验传输层参数） | 核对机场节点详情中的协议字段，前往 App Store 检查 Stash 是否有新版本待更新；在官方尚未支持前，改用该机场的 VLESS-Reality、Trojan 或 SS-2022 节点。 |
| **开启 MITM 后特定 App 提示“证书无效”或无法登录** | 目标域名被误纳入 `mitm.hostname`（尤其是使用了泛匹配），触发了 App 内置的 SSL Pinning（证书固定）校验 | 检查所有已开启覆写的 `mitm.hostname` 列表，移除冲突域名或添加排除项（`-domain.example.com`）；同时确认 iOS 证书信任设置中的 Stash 根证书已开启信任。 |
| **连上酒店、高铁或机场公共 Wi-Fi 弹不出认证登录页** | Fake-IP 接管了系统的 Captive Portal 探测域名，导致 iOS 误以为已经联网或无法跳转到内网认证网关 | 将 `captive.apple.com` 及常见认证域名加入 `fake-ip-filter`，或者在连接公共 Wi-Fi 认证期间临时关闭 Stash，认证通过后再重新开启。 |

> **排障黄金动作**：每次遇到某个具体网站或 App 访问异常，立刻打开 Stash 底部导航栏的 **分析 -> 请求（Requests）**，看最新刷出来的那几条记录——重点核对三列信息：**目标域名是什么、命中的是哪一条规则（Rule）、最终发往了哪个出口策略组（Policy）**。只要看懂这三列，你就彻底告别了“瞎猜重启大法”。

---

## 十一、延伸阅读与相关条目

- 横向对比 iPhone 与 iPad 上全部主流代理客户端：请阅读 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 深入理解 Clash YAML 背后的现代开源核心原理：请阅读 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 桌面端免费开源同源替代方案：请阅读 [Clash Verge Rev 百科](/clients/clash-verge/) 与 [macOS 机场客户端指南](/clients/macos/)。
- 对比苹果生态另外两款经典商业工具：请阅读 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/) 与 [Quantumult X 完整指南](/clients/quantumult-x/)。
- 了解不同订阅格式与多端客户端的兼容边界：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
- 更多断流、DNS 泄露与订阅拉取异常处理：请查阅 [机场故障排查完整指南](/troubleshooting/)。
