---
title: "Clash 机场完整指南：家族谱系、YAML 结构、策略组与分流规则百科"
shortTitle: "Clash 生态完整指南"
description: "Clash 生态权威技术百科：厘清已停更的原版 Clash/CFW 与现代继承者 Mihomo（Clash Meta）的家族谱系，系统拆解 Clash YAML 核心结构、Fake-IP DNS、策略组类型、Rule-Providers 分流规则集与订阅转换避坑指南。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-06"
primaryKeyword: "Clash机场"
secondaryKeywords:
  - "Clash教程"
  - "Clash配置YAML"
  - "Clash策略组"
  - "Clash分流规则"
  - "Mihomo内核"
answerFirst: "“Clash 机场”指的是提供 Clash YAML 标准订阅格式的代理服务商。需要注意的是，原版 Clash 内核（Dreamacro/clash）与 Clash for Windows（CFW）已于 2023 年底永久停止维护；如今整个 Clash 生态已由社区继承内核 Mihomo（原 Clash.Meta）全面接棒，驱动着 Clash Verge Rev、FlClash、Mihomo Party 与 Stash 等现代全平台客户端。理解 Clash 的 YAML 配置结构、策略组调度与 Rule-Providers 分流机制，是掌握现代代理分流的核心基础。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "MetaCubeX/mihomo Official Wiki Documentation"
    url: "https://wiki.metacubex.one/"
    type: "official"
    note: "Mihomo（原 Clash.Meta）官方文档，涵盖完整 YAML 语法、策略组、DNS 与 Rule-Providers 规范。"
  - title: "MetaCubeX/meta-rules-dat Official Rule Sets"
    url: "https://github.com/MetaCubeX/meta-rules-dat"
    type: "official"
    note: "Mihomo 官方维护的 MRS/YAML 规则集与 GeoSite/GeoIP 数据库。"
  - title: "clash-verge-rev Official GitHub Repository"
    url: "https://github.com/clash-verge-rev/clash-verge-rev"
    type: "official"
    note: "当前桌面端最具代表性的 Mihomo 图形化客户端。"
  - title: "Loyalsoldier/clash-rules Community Rule Providers"
    url: "https://github.com/Loyalsoldier/clash-rules"
    type: "third_party"
    note: "中文社区广泛使用的经典 Clash 规则集项目。"
faqs:
  - question: "原版 Clash 和 Clash for Windows 删库后，“Clash 机场”还能正常用吗？"
    answer: "完全可以。删库停更的是原版 Clash 内核及 Clash for Windows 客户端软件，而不是 Clash YAML 订阅标准。目前绝大多数机场下发的订阅已全面升级兼容 Mihomo（原 Clash.Meta）内核。用户只需将旧客户端替换为 Clash Verge Rev、FlClash、Stash 或 Mihomo Party，即可无缝继续使用所有 Clash 机场订阅。"
  - question: "Clash 中的 Rule（规则）、Global（全局）和 Direct（直连）三种模式有什么区别？"
    answer: "Rule（规则模式）是日常唯一推荐的模式，客户端按 YAML 中的规则自动将国内流量直连、海外流量走代理；Global（全局模式）会强制把所有流量（含国内视频、网银、局域网请求）全部发往 GLOBAL 策略组选定的节点，不仅拖慢国内访问还会疯狂消耗机场流量，仅在排查规则遗漏时临时使用；Direct（直连模式）则相当于暂时关闭代理分流，所有流量直接本地出站。"
  - question: "策略组里的 url-test（自动测速）和 fallback（故障转移）有什么区别？"
    answer: "url-test 会定时向指定测试地址发请求，自动切换到当前延迟最低的节点，适合追求响应速度的场景，但在多节点延迟接近时可能频繁切换出口 IP（易触发 ChatGPT、银行或流媒体风控）；fallback 则按节点列表顺序固定使用第一个可用节点，只有当主节点彻底宕机不可达时才切换到下一个，最适合需要固定出口 IP 的 AI 服务与办公场景。"
  - question: "什么是 Fake-IP？它和 Redir-Host 有什么区别？"
    answer: "Fake-IP 是一种虚拟 IP 映射机制：当本机请求 google.com 时，Clash DNS 不等待真实海外解析，而是瞬间返回一个 198.18.0.0/16 网段的假 IP，等应用连接该假 IP 时再由内核把原始域名直接交给远端代理节点解析。它能彻底杜绝本地 DNS 污染并大幅降低首包延迟；而 Redir-Host 需要先拿到真实 IP 再转发，在复杂网络下更容易发生 DNS 泄露或解析慢。"
  - question: "为什么导入机场订阅后，有些国内网站或 AI 服务（如 Claude/ChatGPT）分流不准？"
    answer: "机场自带的默认规则集往往更新较慢或未细分 AI/流媒体策略组。最优雅的解决方式不是手动修改易被订阅更新覆盖的原 YAML 文件，而是使用客户端（如 Clash Verge Rev）的“全局覆写（Merge/Script）”功能，注入自定义规则或最新的 MRS 规则集。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-verge/"
  - "/clients/clash-meta/"
  - "/clients/windows/"
  - "/clients/macos/"
  - "/research/subscription-compatibility/"
featured: true
order: 28
---

## 一、Clash 家族谱系与历史分水岭：从 2023 删库风暴到 Mihomo 时代

新手第一次听说“Clash 机场”，常常误以为 Clash 是一家提供节点的商业服务商，或者以为网上搜出来的任何带“Clash”字样的软件都出自同一个团队。其实都不是。**Clash 本质上是一套用 Go 语言开创的规则代理内核与 YAML 配置标准**，而所谓“Clash 机场”，指的是在后台直接提供 Clash YAML 标准订阅链接、帮你写好节点和分流规则的代理服务商。

要看懂今天的 Clash 生态，绕不开 2023 年 11 月那场震动整个中文代理圈的“删库停更事件”。当时，原版 Clash 内核（`Dreamacro/clash`）以及围绕它构建的三大老牌图形客户端——**Clash for Windows (CFW)**、**ClashX**、**Clash for Android (原版 CFA)**——几乎在同一时间宣布永久停止维护并归档删除了代码仓库。

但一套被全网数百万用户和几乎所有机场面板深度绑定的 YAML 规则标准，不可能一夜之间消失。接过火炬的，是此前已经在社区高速迭代的增强分支 **Clash.Meta**——为了彻底告别历史包袱，项目随后正式更名为 **[Mihomo](/clients/clash-meta/)**。今天我们在全平台使用的几乎所有活跃“Clash 客户端”，底层驱动的其实都是 Mihomo 内核（或是 iOS 端高度兼容 Clash 语法的自研内核）。

下面这张谱系表，帮你彻底分清哪些是**必须卸载的历史古董**，哪些是**2026 年的活跃主力**：

| 生态分层 | 项目名称 | 维护状态 | 技术说明与选型建议 |
| :--- | :--- | :--- | :--- |
| **已停更内核（历史）** | **Clash 原核 (`Dreamacro/clash`)** | **已永久停更** | 2023 年 11 月归档，完全不支持 VLESS-Reality、Hysteria2、AnyTLS、SS-2022 与 MRS 规则集，**严禁新部署** |
| **已停更客户端（历史）** | **Clash for Windows (CFW) / ClashX / Clash for Android (原版 CFA)** | **已永久停更** | 停止维护多年且无安全补丁，搜索引擎充斥高仿投毒站，**请彻底卸载并迁移** |
| **现代主力内核** | **[Mihomo（原 Clash.Meta）](/clients/clash-meta/)** | **高度活跃** | 社区主导的现代标准内核，全面支持 VLESS/Reality/Hysteria2/AnyTLS/SS-2022、MRS 二进制规则集、域名嗅探与现代链式代理 |
| **桌面端主力客户端** | **[Clash Verge Rev](/clients/clash-verge/)** / **Mihomo Party** / **FlClash** | **高度活跃** | 覆盖 [Windows](/clients/windows/)、[macOS](/clients/macos/) 与 [Linux](/clients/linux/)，均内置 Mihomo 内核，支持服务模式 TUN 与覆写脚本 |
| **移动端主力客户端** | **FlClash** / **Clash Meta for Android (CMFA)** / **[Stash (iOS/macOS)](/clients/stash/)** | **高度活跃** | 安卓端原生支持 Mihomo 全部语法；iOS 端 Stash 原生兼容 Clash YAML、策略组与 Override 覆写 |
| **软路由与网关插件** | **OpenClash** / **Nikki (OpenWrt)** / **Mihomo systemd** | **高度活跃** | 面向 OpenWrt 与 Linux 旁路由的透明代理方案，支持 TUN 与 nftables TProxy |

> **历史软件避坑红线**：如果你现在打开搜索引擎查“Clash for Windows 下载”，排在前几页的“CFW 官网”“Clash 中文网”几乎清一色是第三方仿冒站，不少安装包里甚至被植入了剪贴板加密货币劫持木马或后门。如果你还在用旧版 CFW、ClashX 或原版 CFA，不仅会遇到新机场节点刷不出来的尴尬，还背着实打实的安全风险，请立刻迁移至 [Clash Verge Rev](/clients/clash-verge/)、FlClash 或 Stash。

---

## 二、三种运行模式真相：Rule、Global 与 Direct 怎么用才不翻车

打开任何一款 Clash 系客户端，最显眼的三个开关永远是 **Rule（规则）**、**Global（全局）** 和 **Direct（直连）**。听起来像小学英语一样简单，但实际排查故障时，至少有三成新手踩过这三个模式的坑：

1. **Rule（规则模式）——日常唯一推荐的工作模式**  
   所有流量都会经过配置里的 `rules` 分流引擎逐条比对：国内网站、网银、局域网设备直接走 `DIRECT` 本地宽带出站；广告域名走 `REJECT` 静默丢弃；海外网站、AI 服务、流媒体分别被送进对应的策略组。既不拖慢淘宝和微信，又省机场流量。
2. **Global（全局模式）——仅用于临时排障，且藏着一个经典陷阱**  
   切换到 Global 后，内核直接跳过所有 `rules` 规则，把你电脑和手机上的**全部流量**（包括 B 站、网银、甚至某些未排除的本地请求）一股脑扔给一个名为 **`GLOBAL`** 的内置策略组。
   - **新手最常踩的坑**：很多人发现某个海外小众网站打不开，听网友说“切全局试试”，于是切到 `Global` 模式，结果发现**还是打不开**！原因在于他们只切换了模式，却忘了点进代理列表里那个 **`GLOBAL` 策略组**，把它默认的 `DIRECT` 改成具体的海外节点。切了 Global 却让 GLOBAL 指向 DIRECT，等于白忙活一场。
3. **Direct（直连模式）——等价于临时暂停分流**  
   所有经过代理端口或 TUN 网卡的流量直接本地出站，不走任何机场节点。适合下载超大国内文件、打国内联机网游或者出境漫游时临时停用代理，而不用彻底退出客户端软件。

此外，在桌面端使用 Clash 客户端时，还要区分 **系统代理（System Proxy）** 和 **TUN 虚拟网卡模式**：系统代理只修改操作系统的 HTTP/SOCKS5 代理设置，管得住浏览器但管不住终端命令行（`curl`/`git`/`ssh`）、游戏和不少原生桌面软件；而 TUN 模式在网络层创建一张虚拟网卡，把整机 TCP/UDP 流量全部收编进 Mihomo 内核，适合开发者和游戏玩家。

---

## 三、Clash YAML 配置文件的五大核心区块深度拆解

一份完整的 Clash（Mihomo）订阅本质上就是一个结构严谨的 **YAML 文本文件**（注意 YAML 对空格缩进极其敏感，严禁混用 Tab 制表符）。不管一份机场订阅有 200 行还是 20,000 行，拆开来看都逃不出下面这五个逻辑区块：

### 1. 基础运行参数（General）

放在文件最顶部，决定内核怎么监听端口、如何调度底层连接：
- `mixed-port: 7897`：最省心的混合监听端口，同一个端口同时接受 HTTP 和 SOCKS5 协议入站；
- `unified-delay: true`：统一延迟测试模式，消除不同协议（如 SS 与 VLESS/TLS）在首次握手轮次上的计算偏差，让延迟数字更贴近真实打开网页的体感；
- `tcp-concurrent: true`：当一个域名解析出多个 IP 时同时发起 TCP 竞速连接，谁先连上用谁，对跨国高延迟链路的首包提速非常明显；
- `find-process-mode: strict`：在桌面端启用进程名匹配，允许你在规则里直接写 `PROCESS-NAME,Telegram.exe,代理组`；
- `profile.store-selected: true` 与 `store-fake-ip: true`：前者让内核把你手动选过的策略组节点存进 `cache.db`，重启软件后不会每次都还原成默认第一个节点；后者持久化 Fake-IP 映射表，减少重启后的 DNS 断层。

### 2. DNS 引擎与防污染机制（`dns`）

很多人觉得 Clash 配置里最难懂的就是 `dns` 这一段，其实抓准两个核心概念就豁然开朗了：

**第一，`Fake-IP` 与 `Redir-Host` 的本质区别**  
- **Redir-Host（传统模式）**：当你访问 `google.com` 时，Clash 必须先向远端 DNS 服务器查询到它的真实 IP，再把真实 IP 返回给浏览器；浏览器发起连接时，Clash 再对照缓存还原出域名去匹配规则。这套流程不仅多了一轮 DNS 等待延迟，而且在复杂网络下容易触发本地 DNS 泄露或拿到被污染的假 IP。
- **Fake-IP（现代首选模式）**：浏览器查询 `google.com` 时，Clash 根本不等外部 DNS 回复，**毫秒级直接塞给浏览器一个 `198.18.0.0/16` 网段的虚拟假 IP**（例如 `198.18.0.12`），同时在内存里记下 `198.18.0.12 <-> google.com`。浏览器拿到假 IP 立刻发起连接，数据包进到 Mihomo 内核后，内核查表还原出 `google.com` 命中代理规则，直接把域名交给远端海外落地节点去解析和访问！本地压根不发起海外 DNS 查询，**零污染、零 DNS 泄露、首包延迟极低**。

**第二，三类 DNS 服务器的分工（防止配置写出死循环）**  
- `default-nameserver`：必须是**纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`），专门用来解析后面 DoH/DoT 加密域名服务器（比如 `dns.alidns.com`）自身的 IP。如果你这里也填域名，就会陷入“先有鸡还是先有蛋”的解析死循环。
- `proxy-server-nameserver`：专门用来解析你机场节点域名（比如 `hk01.airport.com`）的 DNS。强烈建议填国内高速 DoH（如 `https://doh.pub/dns-query`），确保节点入口能就近解析到最优国内中转 IP。
- `nameserver` 与 `nameserver-policy`：日常解析主力。在 Fake-IP 模式下，`nameserver` 负责解析走 `DIRECT` 的国内域名和 `fake-ip-filter` 里的放行域名，填国内 DoH（阿里/腾讯）即可；如果要进一步精细控制，可以通过 `nameserver-policy` 把 `geosite:cn` 指定给国内 DNS，把海外域名指定给 `https://1.1.1.1/dns-query` 或 `https://dns.google/dns-query`。

### 3. 域名嗅探（`sniffer`）

在移动 App、游戏和部分桌面软件里，程序有时不走系统 DNS，而是直接硬编码连向某个 IP 地址（或者自己内置了 DoH）。这时候域名规则（`DOMAIN-SUFFIX`）会全部失效，流量只能退化到 `IP-CIDR` 或 `MATCH`。开启 Mihomo 的 `sniffer` 后，内核会在连接建立的瞬间窥探 TLS 握手的 `SNI` 字段或 HTTP 的 `Host` 头，把真实域名“嗅探”出来再重新送进分流规则匹配。对于开启了 TUN 模式的用户，`sniffer: { enable: true }` 几乎是必选项。

### 4. 代理节点池（`proxies` 与 `proxy-providers`）

存放所有具体出站节点的连接参数（支持 SS/SS-2022、VMess、Trojan、VLESS-Reality、Hysteria2、TUIC、AnyTLS、WireGuard 等），或者通过 `proxy-providers` 动态从多个外部订阅链接拉取节点。

### 5. 策略组（`proxy-groups`）与分流规则（`rules` / `rule-providers`）

策略组负责把零散的几十上百个节点编排成“香港组”“日本组”“AI 专用”“自动测速”等逻辑出口；分流规则负责把每一条网络请求精准指派给对应的策略组、`DIRECT` 或 `REJECT`。这两块也是决定你日常上网稳不稳、封不封号的核心战场。

---

## 四、策略组（`proxy-groups`）调度算法与防风控实战

很多用户导入机场订阅后，觉得反正“自动选择”亮着绿灯就万事大吉了，结果没用两天 ChatGPT 账号被风控踢下线、PayPal 触发安全验证、看 Netflix 看一半突然跳报错。根源往往就出在策略组类型没选对。

| 策略组类型 (`type`) | 底层调度机制 | 最佳适用场景 | 实战避坑要点 |
| :--- | :--- | :--- | :--- |
| **`select`**（手动选择） | 严格固定在用户手动点选的某个节点或嵌套子组上 | 主力日常出口、**AI 服务（OpenAI/Claude）**、海外银行、电商后台 | 出口 IP 纹丝不动，风控安全度最高 |
| **`url-test`**（自动测速） | 按 `interval` 周期对组内节点测速，自动切换至延迟最低的节点 | 普通网页浏览、Google 搜索、同地区多节点自动优选 | 务必设置 `tolerance: 50`（或 `100`）与 `lazy: true`，防止延迟抖动 5ms 就疯狂切节点、同时减少移动端耗电 |
| **`fallback`**（故障转移） | 永远固定使用列表里**排在第一位**的健康节点，只有它彻底宕机不可达才顺延切第二个 | 需要高可用且出口 IP 尽量不变的远程办公、SSH 开发、API 调用 | 把最稳的节点排在列表第一位，把备用机场节点排在后面兜底 |
| **`load-balance`**（负载均衡） | 按 `consistent-hashing`（同域名固定走同节点）或 `round-robin`（轮询）把流量分摊给多个节点 | 无状态多线程大文件下载、并发爬虫 | **绝对禁止用于登录态网站、流媒体、AI 与支付平台**，高频跨节点 IP 跳变极易触发封号 |

### 进阶技巧：现代链式代理（`dialer-proxy`）取代老旧 `relay`

早年的原版 Clash 里有一个叫 `relay` 的策略组类型，用来把两个节点串起来实现“中转 + 落地”链式代理；但在现代 Mihomo 内核中，`relay` 已被官方标记为废弃，取而代之的是更灵活、支持 UDP 且兼容全协议的 **`dialer-proxy`** 字段。

这玩意儿在实际工作里极其好用。举个最典型的场景：你买了一家延迟 20ms、晚高峰稳如狗的香港 [IEPL 专线](/routes/iepl/) 机场，但它的出口是万人骑的机房 IP，登不上 Claude 或 TikTok；同时你又花了几美元买了一台极其干净的美国 [住宅 IP](/ip/residential/) 小鸡，可惜国内直连那台小鸡丢包 30% 慢得像蜗牛。

用 `dialer-proxy`，只需在你的美国住宅落地节点配置里加一行 `dialer-proxy: "香港专线组"`：

```yaml
proxies:
  - name: "美国干净住宅落地"
    type: vless
    server: us-home.example.com
    port: 443
    uuid: 9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d
    tls: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "YourPublicKey"
      short-id: "1a2b3c4d"
    # 核心一行：指定先通过机场的“香港专线组”去连接这台美国住宅落地机
    dialer-proxy: "香港专线组"
```

加上这一行之后，你的流量会先通过高速稳定的香港专线出境，再从香港毫秒级直连到美国干净住宅 IP 落地。你同时拥有了专线机场的速度和独享住宅 IP 的纯净度，而且完全不需要在服务器上折腾复杂的转发面板。

---

## 五、现代 Mihomo 完整配置范例与核心字段解读

下面给出了一份可直接作为学习基准的现代 Mihomo 配置模板，整合了 `Fake-IP` 防污染、`sniffer` 域名嗅探、`MRS` 二进制规则集、AI 独立防风控分组以及 `lazy: true` 省电测速：

```yaml
# ==========================================
# 1. 基础运行参数
# ==========================================
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning
unified-delay: true
tcp-concurrent: true
find-process-mode: strict
global-client-fingerprint: chrome

profile:
  store-selected: true
  store-fake-ip: true

# ==========================================
# 2. 域名嗅探（解决纯 IP 直连绕过域名规则）
# ==========================================
sniffer:
  enable: true
  parse-pure-ip: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]

# ==========================================
# 3. DNS 引擎（Fake-IP 模式，兼顾低延迟与防泄露）
# ==========================================
dns:
  enable: true
  listen: 127.0.0.1:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.home.arpa"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "localhost.ptlogin2.qq.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  proxy-server-nameserver:
    - https://doh.pub/dns-query

# ==========================================
# 4. 代理节点（日常使用由机场订阅或 proxy-providers 填充）
# ==========================================
proxies:
  - name: "香港 IEPL 01"
    type: ss
    server: hk.example.com
    port: 24431
    cipher: aes-128-gcm
    password: "example-password"
    udp: true
  - name: "美国原生 VLESS"
    type: vless
    server: us.example.com
    port: 443
    uuid: 9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d
    tls: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "YourPublicKey"
      short-id: "1a2b3c4d"

# ==========================================
# 5. 策略组编排
# ==========================================
proxy-groups:
  - name: "节点选择"
    type: select
    proxies:
      - "自动优选"
      - "香港 IEPL 01"
      - "美国原生 VLESS"
      - DIRECT

  - name: "自动优选"
    type: url-test
    url: "https://www.gstatic.com/generate_204"
    interval: 300
    tolerance: 50
    lazy: true
    proxies:
      - "香港 IEPL 01"
      - "美国原生 VLESS"

  - name: "AI 专用"
    type: select
    proxies:
      - "美国原生 VLESS"
      - "节点选择"

# ==========================================
# 6. 现代 MRS 二进制规则集（体积小、毫秒级加载）
# ==========================================
rule-providers:
  openai:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.mrs"
    path: ./ruleset/openai.mrs
    interval: 86400
  anthropic:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/anthropic.mrs"
    path: ./ruleset/anthropic.mrs
    interval: 86400
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn.mrs
    interval: 86400
  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400

# ==========================================
# 7. 分流规则（自上而下匹配，首次命中即停）
# ==========================================
rules:
  - RULE-SET,openai,AI 专用
  - RULE-SET,anthropic,AI 专用
  - DOMAIN-SUFFIX,gemini.google.com,AI 专用
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,节点选择
```

---

## 六、分流规则核心语法、执行顺序与 MRS 性能飞跃

很多用户看分流规则一头雾水，其实 Clash 规则引擎的执行逻辑极其朴素：**从第一行往下逐条扫描，只要命中了第一条符合条件的规则，立刻执行对应的策略并停止往下匹配**。如果所有规则都没命中，最后一定会被兜底规则 `MATCH` 接住。

### 1. 常用规则类型速查

| 规则语法 | 匹配含义 | 示例 |
| :--- | :--- | :--- |
| **`DOMAIN`** | 精确匹配完整域名（不含子域名） | `DOMAIN,api.openai.com,AI 专用` |
| **`DOMAIN-SUFFIX`** | 匹配域名后缀（含主域名与所有子域名，最常用） | `DOMAIN-SUFFIX,claude.ai,AI 专用` |
| **`DOMAIN-KEYWORD`** | 域名中包含某个关键词即命中（慎用，容易误伤） | `DOMAIN-KEYWORD,github,节点选择` |
| **`RULE-SET`** | 引用 `rule-providers` 中声明的远程或本地规则集 | `RULE-SET,cn_domain,DIRECT` |
| **`IP-CIDR` / `IP-CIDR6`** | 匹配目标 IP 段 | `IP-CIDR,192.168.0.0/16,DIRECT,no-resolve` |
| **`GEOIP`** | 按 GeoIP 数据库匹配目标 IP 所属国家/地区 | `GEOIP,CN,DIRECT,no-resolve` |
| **`PROCESS-NAME`** | 按桌面端发起请求的进程名匹配（需开启进程探测） | `PROCESS-NAME,qbittorrent.exe,DIRECT` |
| **`MATCH`** | 放在规则表最后一行，兜底所有未命中的流量 | `MATCH,节点选择` |

### 2. 写规则必须死守的四条工程铁律

1. **越精细的规则越靠前，域名规则永远放在 IP 规则前面**  
   如果你把 `RULE-SET,cn_domain,DIRECT` 写在了 `DOMAIN-SUFFIX,claude.ai,AI 专用` 前面倒是互不冲突，但如果你把某个宽泛的 `DOMAIN-KEYWORD` 或 `GEOIP` 写在了精细的流媒体/AI 规则前面，后面的精细规则就永远不会被执行到。同时，域名规则在连接建立前就能直接判断，零 DNS 开销；IP 规则则放到后面做补充兜底。
2. **所有 `IP-CIDR`、`GEOIP` 和 ipcidr 类型的 `RULE-SET` 末尾务必加上 `,no-resolve`**  
   这是 Clash 圈最容易踩也最隐蔽的 DNS 泄露坑。如果一条 `GEOIP,CN,DIRECT` 没写 `,no-resolve`，当浏览器访问一个不在域名列表里的海外小众站点（如 `some-new-ai.io`）时，Mihomo 为了判断它是不是中国 IP，**不得不先在本地对这个海外域名发起一次 DNS 解析**！这不仅拖慢了访问速度、极易撞上本地运营商的 DNS 污染，还造成了隐私泄露。加上 `,no-resolve` 后，IP 规则只对那些本身就是直接访问 IP 的连接生效，域名请求直接跳过它进入最终的 `MATCH` 交由远端节点解析。
3. **全面转向 `.mrs` 二进制规则集**  
   早期 Clash 社区习惯用纯文本 YAML 存放上万条国内域名和广告拦截规则，每次重启客户端或重载配置，光解析文本和建内存索引就要卡顿好几秒，在软路由和手机上更是吃掉上百兆内存。Mihomo 原生推出的 `.mrs`（Meta Rule Set）二进制格式把同样规模的规则体积压缩了 80% 以上，加载耗时降到毫秒级，内存占用大幅缩水，新写配置一律优先选 `format: mrs`。
4. **黑名单兜底 vs 白名单兜底怎么选**  
   - **黑名单模式（`MATCH,节点选择`）**：前面放行国内域名和国内 IP，剩下的漏网之鱼全部走代理。优点是所有冷门海外新网站（比如刚上线的新 AI 工具、海外个人博客）开箱就能打开，适合 90% 的日常用户；缺点是极少数新注册的国内小网站可能偶尔漏网走了代理。
   - **白名单模式（`MATCH,DIRECT`）**：前面只把明确列入海外规则集的域名送去代理，剩下的全走直连。优点是极其省机场流量、绝不误伤任何国内网站和内网服务；缺点是遇到没被规则集收录的冷门海外站点时，必须自己手动加规则。

---

## 七、多机场聚合（`proxy-providers`）与全局覆写工程实践

用 Clash 用久了，很快会遇到两个现实痛点：第一，自己辛辛苦苦在机场订阅 YAML 里加了十几条 AI 和公司内网直连规则，结果第二天点了一下“更新订阅”，机场下发的新文件瞬间把你改的内容覆盖得干干净净；第二，手里同时买了两家机场（比如一家昂贵的专线机场用来写代码和用 AI，一家便宜的大流量直连机场用来看 4K YouTube 和拉 Docker 镜像），每次想切机场都要换整个配置文件，麻烦得要命。

这两个痛点，在现代 Mihomo 生态里都有极其优雅的标准工程解法。

### 1. 告别手动改订阅：用“全局覆写（Merge / Script）”无损注入规则

在 [Clash Verge Rev](/clients/clash-verge/)、Mihomo Party、FlClash 或 [Stash](/clients/stash/) 中，都原生内置了 **覆写（Override / Merge / Script）** 机制。它的核心思想是：**把机场订阅当作只读的“原料”，永远不去直接编辑它；而是单独写一段极短的本地覆写脚本，每次内核加载订阅时，客户端自动把你的自定义规则、DNS 调优或策略组无损拼接到机场配置里。**

比如在 Clash Verge Rev 的“全局扩展脚本（JavaScript）”里写十几行代码，把 `claude.ai`、`openai.com` 强行插到 `rules` 数组最顶部（`unshift`），并把所有 `url-test` 策略组的 `lazy` 设为 `true`。之后不管机场怎么更新订阅、换多少次节点，你的定制规则永远雷打不动地生效。

### 2. 多机场聚合：`proxy-providers` + 正则过滤与倍率隔离

如果你同时持有两家或以上机场订阅，最规范的做法不是手工复制粘贴节点，而是利用 Clash 原生的 **`proxy-providers`（外部节点提供者）**，在一个本地主配置里同时动态拉取多家机场：

```yaml
proxy-providers:
  airport_iepl:
    type: http
    url: "https://iepl-airport.example.com/sub?token=aaa"
    path: ./proxies/iepl.yaml
    interval: 43200
    health-check:
      enable: true
      url: "https://www.gstatic.com/generate_204"
      interval: 600
      lazy: true
    # 自动剔除机场用来展示到期时间、剩余流量的无效提示节点
    exclude-filter: "(?i)到期|剩余|官网|重置|套餐|流量|群组"

  airport_bulk:
    type: http
    url: "https://bulk-airport.example.com/sub?token=bbb"
    path: ./proxies/bulk.yaml
    interval: 43200
    health-check:
      enable: true
      url: "https://www.gstatic.com/generate_204"
      interval: 600
      lazy: true
    exclude-filter: "(?i)到期|剩余|官网|重置"

proxy-groups:
  - name: "主力办公容灾"
    type: fallback
    use:
      - airport_iepl
      - airport_bulk
    filter: "(?i)香港|HK|新加坡|SG"

  - name: "大流量下载与4K"
    type: url-test
    tolerance: 80
    lazy: true
    use:
      - airport_bulk
    filter: "(?i)0\\.1x|0\\.2x|0\\.5x|大流量|直连"
```

这套架构跑起来之后，价值非常直观：
- **彻底告别手工维护节点**：哪家机场新增了节点、换了中转域名，每 12 小时自动同步刷新，正则按地区和倍率自动归位；
- **花最少的钱办最稳的事**：日常开发、SSH、开会和查资料走高稳专线，看 4K 流媒体和下大文件自动分流到便宜的低倍率机场；
- **消除单点故障**：配合 `fallback` 故障转移组，哪怕主力机场半夜临时割接维护，备用机场秒级顶上，连线上会议都不会掉线。

---

## 八、订阅生态、第三方转换安全红线与排障速查

### 1. `User-Agent` 魔法：同一个链接为什么下发的内容不一样？

很多新手发现，把机场的“通用订阅链接”复制进浏览器直接打开是一堆看不懂的乱码（Base64），但贴进 Clash Verge Rev 却神奇地变成了一份排版工整的 Mihomo YAML 配置。

秘密在于 HTTP 请求头里的 **`User-Agent`**：现代主流机场面板（Xboard、V2Board 新版、SSPanel-UIM 等）会识别客户端发来的 `User-Agent` 字段。如果识别到是 `clash-verge/v2.x`、`mihomo` 或 `clash.meta`，面板就会吐出包含 VLESS-Reality、Hysteria2 和 AnyTLS 节点的完整 Mihomo YAML；但如果识别到老旧的 `ClashforWindows`，面板要么把新协议节点全部静默过滤掉，要么直接报错。

如果你在 [Linux 终端](/clients/linux/) 用 `curl` 拉取订阅，或者遇到导入后发现机场明明买了 Hysteria2 节点却在列表里完全看不到，十有八九就是拉取时的 `User-Agent` 不对，或者订阅链接经过了过时的旧版转换后端。务必在请求时使用现代客户端原链，并保持客户端内置的 Mihomo 内核处于最新稳定版。更多跨格式协议映射细节，可参阅 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。

### 2. 第三方在线订阅转换（`subconverter`）的真实安全风险

搜索引擎里随便一搜就能找到几十个免费的“在线 Clash 订阅转换网站”，方便把老机场的 Base64 链接转成 Clash YAML。但很多新手没意识到一件事：**你贴进网页输入框的那串订阅链接里，包含着你机场账号的明文 Token；对方服务器替你拉取节点进行转换时，你全部节点的域名、端口、密码和 UUID 都会毫无保留地明文流经陌生人的后端服务器。**

每年都有黑产搭建免费订阅转换站专门收集用户提交的机场链接，后台批量扫一遍，把优质的专线大流量套餐拿去倒卖或自己跑爬虫刷干。防坑底线很明确：
- 优先直接使用机场原生提供的 Clash/Mihomo 订阅入口；
- 确实需要自定义规则模板或聚合多家机场，优先使用客户端本地的 **全局覆写** 与 **`proxy-providers`**，完全不经过任何第三方服务器；
- 如果需要跨端（比如把多机场统一转给 iOS 的小火箭、圈 X 和安卓的 CMFA），在自己的本地电脑、Docker 或私有 VPS 上自建开源的 **Sub-Store**，把钥匙牢牢攥在自己手里。

### 3. Clash 生态高频故障速查表

| 故障现象 | 最常见根因 | 排查与解决步骤 |
| :--- | :--- | :--- |
| **导入配置报错 `yaml: line xx: found character that cannot start any token`** | YAML 缩进使用了 Tab 制表符、冒号后漏了空格，或机场订阅拉取到了 Cloudflare 拦截 HTML 页面 | 先用浏览器或 `curl` 检查订阅链接是否返回了真实 YAML；手写配置时严格使用 2 空格缩进，冒号后必须保留一个英文空格，可用 `mihomo -t` 校验。 |
| **机场明明有 VLESS-Reality / Hysteria2 节点，列表里却看不到** | 使用了已停更的旧版 Clash/CFW，或订阅经过了不支持新协议的旧版转换后端 | 彻底卸载旧版客户端，升级至 [Clash Verge Rev](/clients/clash-verge/)、FlClash 或 CMFA 最新版；直接复制机场后台的原生 Mihomo/通用订阅链接。 |
| **开启 TUN + Fake-IP 后，局域网里的 NAS、打印机或公司内网域名连不上** | 内网域名被 Fake-IP 拦截返回了 `198.18.x.x` 假 IP | 将内网域名后缀（如 `*.lan`、`*.corp.internal`）加入 `dns.fake-ip-filter`，并确保局域网私有 IP 段在 `rules` 顶部命中 `DIRECT`。 |
| **每次重启客户端，手动选好的节点又变回默认第一个** | 配置中未开启 `profile.store-selected: true`，或配置目录没有写入 `cache.db` 的权限 | 在配置文件中加入 `profile: { store-selected: true }`；Linux 服务部署需检查 `/etc/mihomo` 目录对 `mihomo` 用户可写。 |
| **打开代理后，BT 下载或网盘客户端把机场流量瞬间跑光** | 未把大流量下载软件排除出代理，导致流量走 `MATCH` 进了海外节点 | 在桌面端 `rules` 顶部添加进程直连规则（如 `PROCESS-NAME,qbittorrent.exe,DIRECT`）并确保国内网盘域名走 `DIRECT`；安卓端直接在分应用代理中排除该 App。更多系统级排查思路见 [机场故障排查手册](/troubleshooting/)。 |
