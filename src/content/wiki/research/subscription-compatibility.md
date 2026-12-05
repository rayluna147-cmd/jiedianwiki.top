---
title: "机场订阅与客户端兼容性研究：Clash YAML、Base64、sing-box JSON 与 UA 识别"
shortTitle: "订阅格式与客户端兼容性研究"
description: "深度研究机场订阅分发机制与客户端生态兼容性，系统对比 Base64 URI、Clash/Mihomo YAML 与 sing-box JSON 三大订阅格式，剖析 User-Agent 动态下发原理、sing-box 跨版本 Schema 断层、新协议字段差异、第三方订阅转换风险与命令行级排障实战。"
category: "research"
sectionCode: "08"
entryCode: "RES-02"
primaryKeyword: "机场订阅兼容性"
secondaryKeywords:
  - "Clash YAML 订阅格式"
  - "sing-box JSON 订阅"
  - "Base64 通用订阅"
  - "订阅 User-Agent 识别"
  - "Mihomo 协议兼容性"
answerFirst: "「订阅链接无法导入」或「导入后部分节点消失/报错」，绝大多数情况下并非节点失效，而是订阅服务端下发的配置格式、新协议字段与客户端底层内核版本不匹配所致。现代机场普遍采用「单链接 + HTTP User-Agent 动态识别」机制，根据来访客户端自动返回 Base64、Clash/Mihomo YAML 或 sing-box JSON 配置；当 UA 识别错误、客户端内核已停更，或机场面板的 sing-box 模板滞后于新版 Schema 变更时，就会触发 VLESS-Reality、Hysteria2、AnyTLS 等新协议解析断层。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "随 Mihomo、sing-box、Shadowrocket、Stash 与 Quantumult X 的最新协议字段规范持续修订。"
evidenceLevel:
  - "official"
  - "third_party"
  - "editorial"
sources:
  - title: "Mihomo (Clash.Meta) Official Configuration Reference"
    url: "https://wiki.metacubex.one/config/"
    type: "official"
    note: "Mihomo 内核对 YAML 订阅结构、VLESS/Hysteria2/AnyTLS 等扩展协议字段的权威规范。"
  - title: "sing-box Official Configuration Documentation"
    url: "https://sing-box.sagernet.org/configuration/"
    type: "official"
    note: "sing-box JSON 配置结构与跨版本破坏性变更（Migration）参考文档。"
  - title: "SIP002 - Shadowsocks URI Scheme"
    url: "https://shadowsocks.org/doc/sip002.html"
    type: "official"
    note: "Shadowsocks 标准分享链接（Base64 URI 订阅的组成基础）规范。"
  - title: "RFC 9110 - HTTP Semantics (User-Agent Header)"
    url: "https://datatracker.ietf.org/doc/html/rfc9110"
    type: "official"
    note: "HTTP 请求头 User-Agent 语义标准，机场面板动态分流下发订阅的技术基础。"
faqs:
  - question: "为什么同一个机场订阅链接，导入 Clash Verge Rev 和导入 v2rayN 看到的内容完全不一样？"
    answer: "因为机场面板（如 V2Board、Xboard、SSPanel）会读取客户端拉取订阅时发送的 HTTP `User-Agent` 请求头。当它识别到 `clash-verge` 或 `ClashMeta` 时，会动态渲染并下发包含分流规则和策略组的完整 Clash YAML 配置；当它识别到 `v2rayN` 或常规通用客户端时，则下发仅包含节点列表的 Base64 编码分享链接。"
  - question: "为什么把机场订阅导入老版 Clash for Windows 后，Hysteria2 和 VLESS 节点全部消失或报错？"
    answer: "原版 Clash 内核（Clash Premium / Clash Core）已于 2023 年底归档停更，原生不支持 VLESS-Reality、Hysteria2、TUIC v5、SS-2022 以及 AnyTLS 等现代协议。老版内核解析到未知 `type` 或未知字段时会直接抛出 YAML 解析错误或静默忽略节点。解决方法是升级至基于 **Mihomo（Clash.Meta）** 或 **sing-box** 内核的现代客户端（如 Clash Verge Rev、FlClash、v2rayN 新版）。"
  - question: "为什么 sing-box 客户端导入机场订阅经常提示字段废弃或格式错误？"
    answer: "sing-box 处于高速演进期，不同次版本（如 1.8 → 1.10 → 1.11 → 1.12）对 DNS 规则、outbound 字段与 `rule_set` 语法存在较多破坏性变更（Breaking Changes）。如果机场面板生成的 sing-box JSON 模板停留在旧版语法，就会在新版 sing-box 客户端上直接校验失败。此时需要核对客户端内核版本，或通过机场面板更新模板、使用本地可控转换工具指定目标 sing-box 版本生成。"
  - question: "什么是订阅响应头里的 `Subscription-Userinfo`？为什么有些客户端不显示剩余流量？"
    answer: "`Subscription-Userinfo` 是机场面板在返回订阅内容时附带的自定义 HTTP 响应头（格式如 `upload=xxx; download=xxx; total=xxx; expire=xxx`），用于向客户端传递已用流量、总流量与到期时间戳。如果客户端不显示流量，通常是因为使用了第三方订阅转换工具时未透传该响应头，或机场面板未按标准格式输出该头部。"
  - question: "可以把机场订阅链接放进网上的免费在线订阅转换网站吗？"
    answer: "强烈不建议。订阅链接中的 `token` 就是你账号的明文通行证，提交给陌生公共转换后端会导致凭据暴露、流量被盗刷，甚至被恶意注入劫持规则。此外，许多老旧转换后端会吞掉 Hysteria2 端口跳跃、AnyTLS 等新字段以及流量响应头。更稳妥的做法是直接使用机场原生订阅，配合客户端本地覆写（Override）自定义分流。"
relatedPaths:
  - "/clients/"
  - "/clients/clash-meta/"
  - "/clients/sing-box/"
  - "/clients/clash-verge/"
  - "/troubleshooting/"
featured: false
order: 19
---

在日常使用代理工具时，绝大多数用户把“订阅（Subscription）”理解成一个“复制到客户端里点一下更新的链接”。可真到了工程排障现场你会发现，高达半数以上的“导入失败”“节点少了一大半”“规则全乱了”“客户端直接红字报错”，根本不是远端节点挂了，而是**订阅分发链路上的格式与版本兼容断层**。

从系统架构来看，订阅 URL 本质上是一套**动态配置协商接口（Configuration Negotiation API）**：它一头连着机场后端的面板数据库（Xboard、V2Board、SSPanel、Remnawave 等），另一头连着十几种不同操作系统、五六套底层代理内核（Mihomo、sing-box、Xray-core、Shadowrocket、Surge、Quantumult X）。只要中间任何一环在 HTTP 请求头识别、配置 Schema 版本或新协议字段命名上对不上暗号，整条订阅就会当场罢工。

这篇文章不做泛泛的概念介绍，直接把订阅分发机制拆到 HTTP 报文、YAML/JSON 字段与客户端内核校验这一层，把你平时遇到的各种诡异报错讲透，并给出能直接上手验证的命令行排障方案。

---

## 一、机场订阅的底层交互机制：单链接 + UA 动态下发

早期代理生态非常割裂，一家机场的后台往往要摆出五六个独立的复制按钮：“Shadowsocks 链接”“V2Ray 链接”“Clash 专用链接”“小火箭链接”“QuanX 链接”。用户一复制错就报错，工单量居高不下。

后来，主流面板（V2Board、Xboard、SSPanel-UIM、Marzban、Remnawave 等）统一收敛为**单入口订阅 + HTTP `User-Agent` 动态内容协商**机制。同一个 URL，不同的客户端发去 GET 请求，服务端返回的文本结构完全不同：

```text
[客户端发起 HTTP GET 请求]
  GET /api/v1/client/subscribe?token=a1b2c3d4e5f6 HTTP/1.1
  Host: sub.example.com
  User-Agent: clash-verge/v2.2.3   <── 服务端决定下发哪种格式的核心依据
        │
        ▼
[机场订阅分发网关 / 面板渲染引擎]
  ├── 显式参数优先检查：URL 是否携带 &flag=meta / &flag=sing-box / &flag=clash
  ├── UA 匹配 Clash / Mihomo / Stash / FlClash ──► 渲染 Mihomo YAML（proxies + proxy-groups + rules）
  ├── UA 匹配 sing-box / SFI / SFA / SFM / Hiddify ──► 渲染 sing-box JSON（outbounds + route + dns）
  ├── UA 匹配 Quantumult%20X / Surge / Loon ──► 渲染对应苹果生态专属配置格式
  └── UA 匹配 Shadowrocket / v2rayN / v2rayNG / 未知 UA ──► 退化返回通用 Base64 节点 URI 列表
        │
        ▼
[HTTP 200 OK 响应]
  Content-Type: text/plain; charset=utf-8
  Subscription-Userinfo: upload=1073741824; download=5368709120; total=107374182400; expire=1798761600
  Profile-Update-Interval: 24
  Content-Disposition: attachment; filename*=UTF-8''NodeCodex%20Sub
  Profile-Web-Page-Url: https://panel.example.com
  <响应体：对应格式的纯文本配置>
```

### 1. UA 识别的三个真实工程暗坑

这套机制看起来很聪明，但在实际运行中经常因为正则匹配写得太粗糙而翻车：

1. **关键词大小写与新客户端漏配**：老版本的 V2Board 或早期自研面板，后端代码里只写了 `str_contains($ua, 'Clash')`（区分大小写）或只认 `ClashforWindows`。当用户换用新一代客户端（如 `clash-verge/v2.2.3`、`mihomo/1.19`、`FlClash/0.8`）时，如果后端没把新 UA 加进白名单，面板就会把请求当成“未知客户端”，直接甩回一坨 Base64 字符串。Clash Verge Rev 拿到 Base64 后虽然部分版本会尝试兼容转换，但极易丢失分流规则、策略组，或者直接抛出 `invalid yaml` 报错。
2. **显式 `&flag=` 参数覆盖失效或冲突**：为了绕开 UA 识别不准，许多面板支持在订阅链接末尾手动拼接 `?token=xxx&flag=meta` 或 `&flag=sing-box`。但要注意，不同面板的参数名并不统一：V2Board/Xboard 常用 `flag=`，SSPanel 常用 `clash=1` 或 `sub=3`，一旦把 A 面板的参数套到 B 面板上，完全不会生效。
3. **CDN / WAF 拦截非浏览器 UA**：不少机场为了防 DDoS，把订阅域名套在了 Cloudflare 或其他 WAF 后面。如果 WAF 开启了 Bot Fight Mode 或针对非浏览器 `User-Agent` 的速率限制，客户端拉取订阅时发出的 `clash-verge/v2.2.3` 或 `sing-box/1.11` 会直接触发 403 Forbidden 或返回一段 Cloudflare JS 质询 HTML 页面。客户端把 HTML 当 YAML 解析，报出来的错误往往是莫名其妙的 `mapping values are not allowed in this context`（第 1 行第 1 列解析失败）。

### 2. 订阅响应头（Response Headers）的元数据协议

除了正文配置，客户端界面上显示的“已用流量、总流量、到期时间、订阅名称、自动更新间隔”，全部靠 HTTP 响应头传递：

- **`Subscription-Userinfo`**：业界约定俗成的非标头部，标准格式为 `upload=<字节>; download=<字节>; total=<字节>; expire=<Unix秒级时间戳>`。
  - 如果面板把 `expire` 留空或设为 `0`，客户端通常会渲染为“长期有效 / 不限时”；
  - 如果你发现客户端里不显示流量条，90% 是因为经过了不规范的第三方订阅转换，把原响应头丢弃了；或者机场为了隐藏精确剩余流量，干脆把流量信息塞进了一个假节点名里（例如把第一个节点命名为 `剩余流量：82.4 GB`、`套餐到期：2026-12-31`）。
- **`Profile-Update-Interval`**：单位为小时（如 `12`、`24`），告诉客户端每隔多久在后台自动拉取一次新配置。部分机场为了压低服务器请求压力，会设成 `48` 或 `72`；但在节点高频维护期，用户必须手动点击更新。
- **`Content-Disposition`**：遵循 RFC 5987 编码规范（`filename*=UTF-8''...`），用于自动命名导入后的配置文件。如果服务端未正确做 URL 编码，中文订阅名在 Windows 客户端里常常会变成一串乱码。
- **`Profile-Web-Page-Url` 与 `Support-Url`**：让用户在客户端右键点击订阅卡片就能直接跳转官网或工单页，在订阅域名可用但主域名被墙的应急场景下很实用。

---

## 二、三大主流订阅格式深度解剖与工程权衡

跨平台客户端虽然多达几十款，但底层订阅正文已经彻底收敛为三大阵营：**Base64 通用 URI**、**Clash / Mihomo YAML** 与 **sing-box JSON**。三者的设计哲学完全不同，决定了它们各自的适用边界。

### 1. 横向结构全景对比

| 评估维度 | Base64 通用 URI | Clash / Mihomo YAML | sing-box JSON |
| :--- | :--- | :--- | :--- |
| **数据结构形态** | 多行协议分享链接（`ss://`、`vmess://`、`vless://`、`trojan://`、`hy2://`）整体做 Base64 编码 | 缩进敏感的结构化 YAML 文档，包含 `proxies`、`proxy-groups`、`rules`、`dns`、`sniffer` | 强类型严格校验 JSON 文档，包含 `inbounds`、`outbounds`、`route`、`dns`、`experimental` |
| **是否自带分流规则** | **否**（只管给节点，分流规则完全交给客户端本地决定） | **是**（服务端可下发完整策略组、延迟测速组、国内直连与流媒体分流规则） | **是**（支持 `.srs` 二进制规则集 `rule_set`、细粒度 DNS 路由与协议嗅探） |
| **主要代表客户端** | [v2rayN](/clients/v2rayn/)、[v2rayNG](/clients/v2rayng/)、[Shadowrocket](/clients/shadowrocket/)、Nekoray | [Clash Verge Rev](/clients/clash-verge/)、FlClash、Mihomo Party、[Stash](/clients/stash/)、Surfboard | [sing-box](/clients/sing-box/) 官方客户端（SFI/SFA/SFM）、Hiddify、GUI.for.SingBox |
| **新协议字段扩展** | 依赖社区非标 Query 参数约定（如 `pbk`、`sid`、`fp`、`mport`），各客户端偶有命名分歧 | 极强（[Mihomo](/clients/clash-meta/) 已成为事实标准，文档清晰统一） | 极强（原生率先支持众多前沿传输层、多路复用与底层系统路由特性） |
| **容错与向后兼容** | **极高**（遇到不认识的协议行直接跳过，绝不连累其他节点） | **高**（Mihomo 持续向后兼容旧字段，但已停更的老版 Clash 原核会直接崩溃） | **偏低**（次版本间 JSON Schema 破坏性变更频繁，旧模板在新内核上常直接拒载） |

### 2. Base64 通用 URI 阵营：最皮实，也最简陋

把一段 Base64 订阅解码后，你会看到一行一个节点 URI。这个阵营的历史包袱最重，不同协议的编码风格完全不统一：

```text
# 1. Shadowsocks SIP002 标准格式（明文密码与加密方式做 Base64 放在 @ 前）
ss://YWVzLTI1Ni1nY206cGFzc3dvcmQ=@hk01.example.com:8388#HK-01

# 2. VMess 历史格式（v2rayN 发明的“整段 JSON 再做一次 Base64”，可读性极差）
vmess://eyJ2IjoiMiIsInBzIjoiSlAtMDEiLCJhZGQiOiJqcDAxLmV4YW1wbGUuY29tIiwicG9ydCI6IjQ0MyIsImlkIjoiLi4uIn0=

# 3. VLESS + XTLS-Vision + Reality 社区通用 URI（可读性最好，全部走 URL Query 参数）
vless://<uuid>@sg01.example.com:443?encryption=none&flow=xtls-rprx-vision&security=reality&sni=www.apple.com&fp=chrome&pbk=<public_key>&sid=<short_id>&type=tcp#SG-Reality

# 4. Hysteria2 分享链接（注意部分客户端写 hysteria2://，部分简写为 hy2://，端口跳跃参数更不统一）
hysteria2://<password>@us01.example.com:443?insecure=0&sni=us01.example.com&mport=20000-40000#US-Hy2
```

**工程优缺点剖析**：
- **最大优点是“故障隔离”**：如果机场在 50 个节点里新增了 3 个 `anytls://` 节点，哪怕你的 v2rayNG 版本较旧不认识 `anytls`，客户端解析时只会静默忽略这 3 行，其余 47 个节点照常工作，不会整个订阅炸掉。
- **最大短板是“无法表达拓扑与规则”**：Base64 订阅里没有 `proxy-groups`（策略组），没有 `rules`（分流规则），也无法表达链式代理（前置机场 + 后置独享落地）。用 v2rayN 或 Shadowrocket 导入 Base64 订阅后，你的国内直连、广告拦截、AI 分流全靠客户端自己维护的本地路由规则；如果本地规则陈旧，就会出现国内网站绕道走代理、流量暴增的问题。

### 3. Clash / Mihomo YAML 阵营：桌面与跨平台的事实标准

原版 Clash（Clash Core / Clash Premium）在 2023 年底彻底归档停更后，开源社区无缝接棒的 **Mihomo（原 Clash.Meta）** 成为了今天整个 YAML 订阅生态的唯一绝对标准。

一份现代 Mihomo YAML 订阅不仅下发节点，还把整套路由引擎配置一并打包给客户端：

```yaml
proxies:
  - name: "HK-IEPL-01"
    type: vless
    server: hk01.example.com
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    network: tcp
    tls: true
    udp: true
    flow: xtls-rprx-vision
    servername: www.microsoft.com
    client-fingerprint: chrome
    reality-opts:
      public-key: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
      short-id: "a1b2c3d4"

  - name: "US-Hy2-01"
    type: hysteria2
    server: us01.example.com
    port: 443
    ports: 20000-40000        # Mihomo 的端口跳跃字段名为 ports
    password: "your-password"
    up: "50 Mbps"
    down: "200 Mbps"
    sni: us01.example.com
    skip-cert-verify: false
```

**工程优缺点剖析**：
- **开箱即用体验极佳**：机场已经把自动测速组（`url-test`）、故障转移组（`fallback`）、流媒体独立策略组以及国内直连规则全配好了，新手导入后切到 `Rule` 模式就能直接用。
- **暗藏的“配置劫持”与“臃肿”隐患**：因为 YAML 里的 `rules` 和 `dns` 是服务端下发的，如果机场的默认规则写得极差（比如漏掉苹果 iCloud、国内云盘或本地局域网段，甚至把某些域名强行指向特定广告/劫持 DNS），你的所有设备都会跟着遭殃。所以进阶用户通常不会全盘照单全收，而是用客户端的**本地覆写（Merge / Script Override）**接管 `dns` 和 `rules`，只保留服务端下发的 `proxies` 节点列表。
- **YAML 语法容错脆性**：YAML 对缩进空格、冒号后空格、特殊字符（比如节点名里带未加引号的冒号 `:`、方括号 `[` 或井号 `#`）极其敏感。不少小机场运维在后台随手把节点名改成 `香港: 01 [IEPL]` 却没做字符串转义，立刻导致全站所有 Clash 系客户端集体解析报错。

### 4. sing-box JSON 阵营：强类型工程洁癖与版本迁移阵痛

sing-box 是近年来技术栈最现代、性能与内存占用表现极佳的新一代通用代理平台（同时覆盖 Windows、macOS、Linux、iOS、Android 与 OpenWrt 软路由）。但它采用的是极度严格的 **Go Struct 强类型 JSON 校验**——任何未知字段、废弃字段或类型不匹配（比如把数字写成字符串），内核都会直接拒绝启动，绝不“凑合跑起来”。

更让普通用户头疼的是，sing-box 在 1.8 到 1.12 的高速迭代中，连续引入了多次**破坏性配置变更（Breaking Changes）**：

1. **`geoip` / `geosite` 内置数据库彻底移除（1.8 起废弃，1.12 彻底移除）**：早期机场模板里写满的 `"geoip": ["cn"]`、`"geosite": ["cn"]` 在新版 sing-box 中直接报错无法启动，必须全面迁移为基于 `.srs` 二进制规则集的 `rule_set` 引用。
2. **协议嗅探与 DNS 劫持全面迁移至 `route.rules` 的 `action` 模型（1.11 起）**：旧版里写在 `inbounds` 里的 `"sniff": true` 以及写在 `route.rules` 里的 `"outbound": "dns-out"` 被标记为废弃，新版要求统一改写为规则动作：

```json
{
  "route": {
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "rule_set": "geosite-cn", "outbound": "direct" }
    ]
  }
}
```

3. **Legacy 特殊 outbound（`block` / `dns`）移除**：旧模板在 `outbounds` 里声明 `"type": "block"` 和 `"type": "dns"`，新版本改由路由动作 `"action": "reject"` 与 `"action": "hijack-dns"` 替代。

**这就是为什么你经常看到这种诡异现象**：同一个机场的 sing-box 订阅，在半年前装的 1.9 客户端里好好的，你手一痒去 App Store 或 GitHub 升级到了 sing-box 1.11/1.12，点击启动瞬间满屏红字 `decode config: unknown field ...` 或 `deprecated feature`。根源不在客户端有 Bug，而在于**机场面板内置的 sing-box 下发模板没有同步跟进新版 Schema**。

---

## 三、2026 现代协议与客户端内核的兼容性断层矩阵

过去三年，跨境代理协议的迭代速度远超客户端更新速度。当机场为了抗封锁和提升弱网吞吐，把节点从传统的 Shadowsocks / VMess 批量升级到 **SS-2022、VLESS-Reality、Hysteria2、TUIC v5 与 AnyTLS** 时，客户端生态直接裂开了明显的代际断层。

### 1. 核心协议 × 底层内核兼容总表

| 代理协议 / 传输特性 | 原版 Clash（已停更） | Mihomo（Clash.Meta） | sing-box（新版） | Xray-core（v2rayN/NG） | Shadowrocket（iOS） | Stash（iOS/macOS） | Quantumult X（iOS） |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Shadowsocks AEAD** | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| **Shadowsocks-2022** | **不支持** | 支持 | 支持 | 支持 | 支持 | 支持 | 部分支持（视版本） |
| **VMess / Trojan** | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 | 支持 |
| **VLESS + Reality** | **不支持** | 支持 | 支持 | **原生首发** | 支持 | 支持 | 有限/较晚适配 |
| **Hysteria2（含端口跳跃）** | **不支持** | 支持（`ports`） | 支持（新版支持） | 需调用外部内核 | 支持（`mport`） | 支持 | 有限支持 |
| **TUIC v5** | **不支持** | 支持 | 支持 | 需调用外部内核 | 支持 | 支持 | 不支持 |
| **AnyTLS** | **不支持** | 支持（新版内核） | 支持（新版内核） | 视内核版本 | 视版本适配 | 视版本适配 | 不支持 |
| **链式代理（`dialer-proxy`）** | 仅极简 `relay` | **原生强支持** | **原生（`detour`）** | 支持（`sockopt`） | 支持（`relay`） | 支持 | 支持 |

（完整各平台客户端选型推荐，可查阅 [全平台客户端索引与兼容矩阵](/clients/)。）

### 2. 三个高频“导入成功却连不上”的协议字段断层实战案例

很多时候订阅并没有报错，节点也全都显示在列表里，但真测速就是一片超时（Timeout）。下面三个真实工程案例，覆盖了目前八成以上的协议级兼容坑：

#### 案例一：Hysteria2 端口跳跃（Port Hopping）的字段命名分裂
为了对抗运营商对单一 UDP 端口的 QoS 限速，现代 Hysteria2 节点普遍启用了端口跳跃（比如每 30 秒在 `20000-40000` 端口间随机切换）。但不同格式对端口范围的字段命名完全没对齐：
- **Mihomo YAML** 用 `ports: 20000-40000`（且搭配主端口 `port: 443`）；
- **Shadowrocket URI** 用查询参数 `mport=20000-40000`；
- **sing-box 1.11+ JSON** 用 `"server_ports": ["20000:40000"]`（注意中间是冒号 `:` 而不是短横线 `-`！）。

一旦机场面板或第三方转换器把 `20000-40000` 原封不动塞进 sing-box JSON，或者在 Mihomo YAML 里漏写了 `ports`，轻则直接语法校验失败，重则端口跳跃静默失效，导致晚高峰单 UDP 端口被运营商限速到几百 KB/s。

#### 案例二：VLESS-Reality 的 `flow` 与 uTLS 指纹（`client-fingerprint`）缺失
VLESS + Reality 的防探测核心在于两件事：一是模拟真实浏览器的 TLS 握手指纹（uTLS，常见为 `chrome`、`firefox`、`safari`、`randomized`）；二是在 TCP 传输层启用 `xtls-rprx-vision` 流控消除 TLS-in-TLS 长度特征。
如果机场服务端强制开启了 Vision 流控，但订阅模板里漏掉了 `flow: xtls-rprx-vision`，或者某些老旧转换器把 `client-fingerprint` 字段吞掉了，客户端握手瞬间就会收到远端发回的 `EOF` 或 `TCP RST`，表现为“延迟测速永远超时，但 Ping 服务器 IP 又是通的”。

#### 案例三：Shadowsocks-2022 的密钥长度与多用户冒号拼接
传统的 Shadowsocks AEAD 密码可以是任意长度的明文字符串（比如 `my_password_123`），但 **Shadowsocks-2022**（如 `2022-blake3-aes-128-gcm` 或 `2022-blake3-aes-256-gcm`）严格要求使用 Base64 编码的固定字节长度预共享密钥（16 字节或 32 字节），且在多用户服务端（如机场面板）中采用 `服务端PSK:用户PSK` 的冒号拼接格式。
如果用户把 SS-2022 订阅导入只支持老版 SS 的客户端（例如古老的 Shadowsocks-Windows 或停更的原版 Clash），客户端不仅连不上，甚至会因为无法解析加密算法名称而把整批节点全部隐藏。

---

## 四、命令行与内核离线校验：像工程师一样 60 秒定位订阅故障

遇到订阅拉不下来、导入报错或节点不全，千万别反复卸载重装客户端，更不要盲目买新机场。打开终端，用四条 `curl` 命令和一条内核校验命令，一分钟内就能把锅精准扣在“本地网络”“机场 WAF”“UA 识别错误”还是“YAML/JSON 语法错误”头上。

### 1. 用 `curl` 模拟不同 UA 直探服务端真实返回

> 安全提醒：下面命令仅在你自己的本地终端运行，直连机场官方订阅接口，**切勿**把包含真实 `token` 的完整链接发给陌生人或粘贴到公开论坛。

```bash
# 第一步：模拟 Clash Verge Rev / Mihomo 拉取，同时打印 HTTP 响应头（-i）和前 40 行正文
curl -i -s -L -A "clash-verge/v2.2.3" \
  "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" | head -n 45

# 第二步：如果上一步返回的是一坨乱码（Base64），改用经典大写 UA ClashMeta 复测
curl -i -s -L -A "ClashMeta" \
  "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" | head -n 45

# 第三步：模拟 sing-box 1.11 拉取，确认是否返回合法 JSON（以 { 开头）
curl -s -L -A "sing-box/1.11.0" \
  "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" | head -n 30

# 第四步：模拟通用客户端拉取 Base64 订阅并直接本地解码查看前 15 条原始节点 URI
curl -s -L -A "v2rayN/7.0" \
  "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" | base64 -d | head -n 15
```

### 2. 常见 `curl` 输出结果判读对照表

| 终端看到的现象 | 真实根因 | 立即生效的解决动作 |
| :--- | :--- | :--- |
| **`curl: (35) OpenSSL SSL_connect: Connection reset by peer`** 或超时 | 订阅域名已被当地运营商 DNS 污染或 SNI 阻断 | 1) 先用备用节点或手机流量开启代理后再更新订阅；2) 登录官网防失联页更换机场提供的**备用订阅域名** |
| **HTTP 403 / 503 且正文是 `<!DOCTYPE html>` + `Cloudflare` / `Just a moment`** | 订阅域名触发了 WAF 防爬盾，拦截了脚本/客户端 UA | 在客户端订阅设置中尝试切换自定义 UA（如改为 `ClashMeta` 或常见浏览器后缀），或联系机场工单放行订阅路径 WAF |
| **HTTP 401 / 404 或正文返回 `{"message":"token is error"}`** | 订阅 `token` 已被重置、套餐已过期被清退，或复制链接时漏了字符 | 重新登录机场官网复制最新订阅链接，并核对套餐到期时间与剩余流量 |
| **模拟 `clash-verge` 返回 Base64，但模拟 `ClashMeta` 返回正常 `proxies:` YAML** | 机场面板后端的 UA 正则规则过旧，不认识新客户端名称 | 在 Clash Verge Rev / FlClash 的订阅设置里，手动把该订阅的 `User-Agent` 覆写为 `ClashMeta`，或在链接末尾加 `&flag=meta` |
| **返回 `proxies:` 正常，但客户端导入报 `yaml: line 142: ...`** | 机场面板下发的 YAML 存在语法错误（如节点名含未转义特殊字符）或废弃字段 | 保存到本地文件，执行下方第 3 步的内核离线校验，定位精确报错行号 |

### 3. 本地内核离线校验：精准抓出哪一行配置有问题

桌面端用户可以直接调用客户端自带的内核二进制文件做离线配置校验（不会改动任何系统代理设置）：

```bash
# 1. 下载订阅到本地临时文件（假设为 Mihomo YAML）
curl -s -L -A "ClashMeta" "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" -o test_sub.yaml

# 2. 用 mihomo 内核的 -t (test) 参数做全量语法与字段校验
mihomo -t -f test_sub.yaml

# 3. 如果是 sing-box 订阅，下载后用 sing-box check 校验
curl -s -L -A "sing-box/1.11.0" "https://sub.example.com/api/v1/client/subscribe?token=YOUR_TOKEN" -o test_sub.json
sing-box check -c test_sub.json
```

执行 `mihomo -t` 或 `sing-box check` 后，内核会直接吐出精确到行号和字段名的错误原因，例如：
- `level=fatal msg="Parse config error: proxy 12: unknown proxy type: anytls"` → 说明你的 Mihomo 内核版本太旧，升级客户端或内核即可；
- `FATAL[0000] decode config at test_sub.json: outbound[3]: unknown field "ports"` → 说明机场模板把 Mihomo 字段写进了 sing-box JSON，或者客户端版本与模板不对齐。

拿到这句精确报错，无论是自己写覆写脚本修复，还是发给机场工单要求运维修正模板，都能一击命中，省去大量扯皮时间。

---

## 五、外部规则集（MRS / SRS）与订阅中的 DNS 兼容暗坑

当你把订阅格式、UA 识别和协议字段全部对齐之后，客户端终于能正常导入并测出延迟了。可很多用户很快会遇到第二波更隐蔽的故障：**订阅导入没报错，节点也能通，但打开国内网页变慢、微信图片转圈、Windows 右下角图标变成“无互联网访问”的小地球，或者家里局域网的 NAS 和打印机突然连不上了。**

这类问题的罪魁祸首，绝大多数不是节点质量，而是机场订阅正文里夹带的**远程规则集加载死锁**与 **DNS / Fake-IP 配置缺陷**。

### 1. 文本规则集 vs 二进制规则集（MRS / SRS）与拉取死锁

早期的 Clash YAML 订阅习惯把两三万条 `DOMAIN-SUFFIX` 和 `IP-CIDR` 直接硬塞进同一个配置文件里，导致单份订阅体积动辄 2–4 MB。在内存充裕的台式机上倒无所谓，可放到内存只有 256 MB 或 512 MB 的 OpenWrt 软路由、老款手机或 iOS Network Extension（苹果系统对 VPN 扩展进程严格限制了约 50 MB 的内存红线，超出即被系统强杀闪退）上，解析几万行纯文本正则瞬间就会触发 OOM（内存溢出）崩溃。

为了解决内存与启动速度瓶颈，现代生态全面转向了**外部规则集（`rule-providers` / `rule_set`）+ 二进制编译格式**：
- **Mihomo 阵营的 `.mrs`（Mihomo Rule Set）**：将域名树（Domain Trie）与 IP 前缀树（CIDR Radix Tree）预先编译成紧凑二进制文件，加载耗时从数秒压缩到几十毫秒，内存占用直降 70% 以上。它严格区分三种行为类型（`behavior`）：`domain`（纯域名树匹配，速度最快）、`ipcidr`（纯 IP 段匹配）与 `classical`（混合旧式语法，不支持编译为 `.mrs`）。
- **sing-box 阵营的 `.srs`（sing-box Rule Set）**：设计思路异曲同工，配合 `download_detour` 参数决定通过直连还是代理去下载远端 `.srs` 文件。

**最经典的工程死锁就藏在这里**：不少机场下发的 YAML 或 JSON 模板里，把 `rule-providers` 的远程地址直接指向了 `https://raw.githubusercontent.com/...`。如果你是在一台刚装好客户端、本地还没有任何缓存文件的电脑上首次导入订阅，客户端启动时会先去拉取这套国内直连规则集——此时代理还没完全就绪，直连 `raw.githubusercontent.com` 又被当地运营商阻断，结果规则集下载失败、内容为空！

接下来灾难发生了：**由于“国内直连规则集”是空的，客户端只能把所有国内流量全部匹配到末尾的 `MATCH,PROXY` 兜底规则上**。你会亲眼看到 B 站、淘宝、微信语音和百度网盘全都在绕道香港或美国节点，不但延迟暴增，昂贵的代理流量几小时就被刷穿。

**规避手段**：检查机场下发配置中的 `rule-providers` 地址，确认客户端已开启“使用代理更新外部规则集”，或者在本地覆写配置里将规则集 URL 替换为国内可稳定直连的 CDN 镜像地址，并保留至少一份本地持久化缓存。

### 2. Fake-IP 与 DNS 配置错误引发的“伪断网”

几乎所有现代 Clash/Mihomo 与 sing-box 订阅都会在配置中启用 **`fake-ip` 模式**（即在用户发起域名解析时，本地代理内核不等待真实远端 DNS 返回，而是毫秒级直接返回一个保留网段如 `198.18.0.0/16` 的虚拟 IP，同时在内存里记录“虚拟 IP ↔ 真实域名”的映射，等业务流量真正到达内核时再把真实域名送给远端节点去解析）。

这套设计能彻底消灭本地 DNS 污染并显著降低首包延迟，但一旦机场模板里的 `dns:` 模块写得粗糙，就会连环引爆三个典型故障：

1. **`proxy-server-nameserver` 缺失导致的“鸡生蛋死锁”**：现代机场节点大多使用域名（如 `hk01.example.com`）而非裸 IP。如果订阅里的 `dns` 配置只写了加密的海外 DoH（如 `https://dns.google/dns-query`）作为 `nameserver`，却忘了配置国内可直连的 `default-nameserver`（如 `223.5.5.5`）或 `proxy-server-nameserver` 来解析机场入口节点本身的域名，内核就会陷入死循环——想连节点得先解析节点域名，想解析节点域名又得先连上代理节点。最终结果是整组节点全部超时。
2. **`fake-ip-filter` 过滤名单不全导致系统组件失常**：某些系统底层服务（例如 Windows 用来判断网络是否连通的 NCSI 探测域名 `dns.msftncsi.com`、macOS/iOS 的连通性检测、NTP 时间同步服务器、游戏联机 STUN 服务、局域网 `*.local` / `*.lan` 域名以及部分国内网银安全控件）非常依赖拿到真实的物理 IP，一旦拿到 `198.18.x.x` 虚拟地址就会立刻判定网络异常或拒绝握手。这就是“明明网页都能秒开，Windows 任务栏却一直显示无网络小地球，或者局域网打印机死活连不上”的根本原因。
3. **与本地网络环境（如公司内网 / 校园网认证）冲突**：在需要 Web Portal 认证的校园网或带有私有内部域名的企业办公网里，如果机场订阅强行接管了全部 UDP 53 端口且没把公司内部后缀放进 `fake-ip-filter` 和 `nameserver-policy`，内网 OA、GitLab 和认证跳转页全都会彻底失联。

### 3. 为什么苹果调试系客户端（Quantumult X / Surge / Loon）与开源阵营长期分叉？

很多 iOS 用户疑惑：“为什么同一家机场给 Clash 和 sing-box 适配得飞快，但 [Quantumult X](/clients/quantumult-x/) 总是少节点、不支持新协议，甚至连订阅格式都长得完全不一样？”

这背后不是开发者懒惰，而是两套截然不同的**产品基因与架构定位**：
- **Mihomo 与 sing-box 是纯正的“开源多协议路由内核”**，社区驱动，哪个抗封锁传输协议（VLESS-Reality、Hysteria2、AnyTLS）在前沿战场跑出来了，几周内就会被合并进主线代码，所有基于它们套壳的 GUI 客户端同步获得能力。
- **Surge、Quantumult X、Loon 则是苹果生态的“网络调试与自动化工具套件”**，它们的核心护城河在于极其精细的 HTTP/HTTPS 抓包、本地 MITM 解密重写（Rewrite）、定时脚本（Scripting）与苹果系统级省电调优，配置文件也沿用了经典的 INI 分段结构（`[server_local]`、`[filter_remote]`、`[rewrite_local]`）。由于闭源商业维护成本与苹果审核/内存机制的约束，它们对部分高变动前沿协议（如早期 Reality、TUIC、AnyTLS 或复杂端口跳跃）的跟进节奏往往明显慢于开源双雄；唯独 [Shadowrocket](/clients/shadowrocket/) 与 [Stash](/clients/stash/)（Stash 底层直接兼容 Clash/Mihomo 生态）在新协议跟进上保持了极高敏捷度。

因此，如果你主力使用 iOS，且选购的机场主打 VLESS-Reality、Hysteria2 或 AnyTLS 等现代协议，**优先把 Shadowrocket（吃 Base64 通用订阅）或 Stash（吃 Mihomo YAML 订阅）作为主力接收端**，能避开绝大部分协议缺口。

---

## 六、第三方订阅转换（Subconverter）的隐藏风险与本地覆写实战

很多老教程动辄教用户：“把你的订阅链接复制到某免费在线订阅转换网站，转成 Clash 或 sing-box 就能用了。”放到 2026 年的今天，这种做法已经同时踩中了**安全红线**和**兼容性雷区**。

### 1. 为什么陌生公共 Subconverter 后端是高危黑盒？

当你把 `https://sub.example.com/api/v1/client/subscribe?token=YOUR_SECRET_TOKEN` 粘贴进一个来历不明的在线转换网站时，发生的事情远比“格式转换”复杂：
- **订阅凭据明文暴露**：转换后端必须先用你的完整 URL 去向机场拉取配置，这意味着你的个人 `token` 直接穿过对方服务器的访问日志（Nginx/Caddy Access Log）。哪怕站长本人无恶意，一旦该公共转换服务被黑客入侵或日志泄露，你的机场流量立刻会被批量爬虫扫走盗刷。
- **规则投毒与流量劫持**：公共转换后端掌握了最终下发给你的 `rules` 和 `dns` 配置。恶意后端完全可以在几千行规则里悄悄插进两条规则：把某交易所、邮箱或云后台的域名指向攻击者自己的钓鱼代理节点，普通用户肉眼根本不可能逐行检查几千行 YAML。
- **无情阉割新协议与响应头**：网上大量免费转换站依然跑着 2022–2023 年编译的老旧 `tindy2013/subconverter` 二进制，既不认识 AnyTLS，也不认识 Hysteria2 端口跳跃与新版 sing-box `rule_set` 语法；更常见的是转换服务没有正确透传 `Subscription-Userinfo` 响应头，导致你转换完导入客户端后，剩余流量和到期时间全消失了。

### 2. 现代订阅处理的两种安全范式

在今天成熟的客户端生态里，95% 的用户根本不需要外部在线转换网站：

1. **范式一（推荐绝大多数用户）：机场原生订阅 + 客户端本地覆写（Override / Merge）**
   - 直接把机场原生的 Mihomo YAML 订阅导入 [Clash Verge Rev](/clients/clash-verge/)、Mihomo Party 或 FlClash（iOS 用 Stash）；
   - 如果你不满意机场自带的分流规则、DNS 设置或策略组，直接在客户端本地编写一小段**覆写配置（Merge YAML 或 JavaScript 覆写脚本）**。每次更新订阅时，客户端自动拉取机场最新的节点列表，然后在你自己的电脑/手机内存里套上你的私有规则。
   - **好处**：订阅 `token` 绝不经过任何第三方服务器；机场新增任何新协议节点都能第一时间原汁原味下发；流量响应头 100% 保留。
2. **范式二（适合多机场聚合 / 深度玩家）：本地自托管 Sub-Store**
   - 如果你同时维护 3 家以上机场（比如主力专线 + 备用不限时 + 自建独享落地 VPS），需要把多条订阅合并、去重、按正则过滤高倍率节点、再统一输出给不同设备，请使用开源的 **Sub-Store**，并且**部署在自己的本地电脑、家庭 NAS、软路由或私有 VPS 上**（通过 Docker 一键启动，并配置强鉴权路径）。绝不要把多条主力机场的 `token` 一起托管到别人的公开节点上。

### 3. Clash Verge Rev / Mihomo 本地 JavaScript 覆写实战范例

为了让你直观感受“本地覆写”有多强大，下面是一段经过工程验证的极简 JavaScript 覆写逻辑（可直接粘贴到 Clash Verge Rev 的“全局扩展脚本”或单订阅扩展脚本中）。它只做三件最实用的事：自动清洗面板塞进来的“剩余流量/到期时间”假节点、补齐容易导致伪断网的 `fake-ip-filter` 与国内入口解析器，以及强制把苹果云盘与常见国内镜像域名钉死在直连：

```javascript
function main(config) {
  // 1. 过滤机场塞在节点列表里的信息提示假节点（防止自动测速组选中无效节点）
  const excludePattern = /剩余流量|套餐到期|官网|防失联|重置|通知/i;
  if (Array.isArray(config.proxies)) {
    config.proxies = config.proxies.filter((p) => !excludePattern.test(p.name));
  }

  // 2. 加固 DNS 解析与 Fake-IP 过滤清单，避免 Windows 小地球与局域网失联
  config.dns = config.dns || {};
  config.dns["default-nameserver"] = ["223.5.5.5", "119.29.29.29"];
  config.dns["proxy-server-nameserver"] = ["https://dns.alidns.com/dns-query", "223.5.5.5"];
  const extraFakeIpFilters = [
    "*.lan",
    "*.local",
    "dns.msftncsi.com",
    "www.msftncsi.com",
    "www.msftconnecttest.com",
    "+.ntp.org",
    "time.*.com",
  ];
  const existingFilters = Array.isArray(config.dns["fake-ip-filter"])
    ? config.dns["fake-ip-filter"]
    : [];
  config.dns["fake-ip-filter"] = Array.from(new Set([...existingFilters, ...extraFakeIpFilters]));

  // 3. 在规则最顶部注入高优先级直连规则，防止云盘后台同步偷跑流量
  const prependRules = [
    "DOMAIN-SUFFIX,icloud.com,DIRECT",
    "DOMAIN-SUFFIX,icloud-content.com,DIRECT",
    "DOMAIN-SUFFIX,steamcontent.com,DIRECT",
  ];
  config.rules = [...prependRules, ...(config.rules || [])];

  return config;
}
```

用了这类本地覆写脚本之后，哪怕你每半年换一次机场，你的 DNS 行为、局域网兼容性和核心分流习惯都能 100% 保持原样，彻底告别“换家机场就要重新折腾半天规则”的重复劳动。

---

## 七、订阅更新策略、跨设备同步与失联自救机制

把订阅成功导入并调通只是第一步，真正决定日常体验是否省心的，是后续几个月的**订阅运维与同步习惯**。很多用户平时好好的，一到机场线路割接或更换新手机时就手忙脚乱，核心在于平时没有建立规范的更新与容灾机制。

### 1. 订阅自动更新间隔的黄金区间
很多客户端允许用户自定义自动更新间隔，有人为了“随时拿到最新节点”把间隔设成 1 小时甚至 15 分钟，结果很快触发机场 WAF 的频率限制（HTTP `429 Too Many Requests`），或者在晚高峰面板波动时把原本可用的本地缓存配置覆盖成了一份残缺的空文件；反过来，也有人从不更新订阅，三个月后机场更换了国内 BGP 入口 IP，旧配置里写死的旧入口彻底失联。

工程上的合理做法是：
- **桌面端与移动端主力客户端**：遵循机场响应头 `Profile-Update-Interval` 的建议，通常落在 **12–24 小时**，或者关闭无脑定时刷新、在需要时手动触发；
- **开启“更新失败保留旧配置”保护**：确保客户端在遇到非 200 状态码、空正文或 YAML/JSON 校验失败时，绝对不会覆盖磁盘上正在正常工作的上一版配置；
- **每次手动大改覆写脚本前留一份备份**：把已验证稳定的覆写脚本与分流规则独立存档，防止升级客户端时被默认模板重置。

### 2. 跨设备配置同步的隐私底线
当一个人同时拥有 Windows 台式机、MacBook、iPhone 和 Android 手机时，最容易犯的安全低级错误就是把包含完整订阅链接（甚至已经下载展开的 YAML 节点文件）传到公开的 GitHub 仓库、公开图床或微信文件传输助手之外的第三方剪贴板。

**正确做法**：只同步**不含个人节点凭据的纯覆写脚本 / 分流规则**（这部分可以放心放进 Git 仓库管理版本）；而包含个人 `token` 的机场订阅链接，应当仅通过端到端加密的密码管理器（如 Bitwarden / 1Password / KeePassXC）在个人设备间同步。iOS 生态的 Shadowrocket 与 Stash 可直接依赖个人苹果账号的 iCloud 私有同步，无需绕道外部服务器。

### 3. 订阅域名被阻断时的“破冰”自救链路
机场的订阅域名属于高频公开入口，长期暴露在公网下很容易遭遇局部运营商 DNS 污染或 SNI 拦截。一旦订阅域名直连打不开，千万不要急着删除客户端里现有的旧配置文件——这是最致命的错误，因为一旦删掉旧配置，你就彻底失去了代理通道，陷入“没代理打不开官网找新订阅、没新订阅连不上代理”的死锁。

正确的破冰顺序是：
1. **保留现有配置，逐个测速寻找“幸存节点”**：哪怕主力香港/日本组全挂了，列表末尾的冷门直连节点（如美国、德国或新加坡低倍率节点）往往使用独立入口，依然可以勉强连通；
2. **开启客户端“通过代理更新订阅”开关**：先挂上这个幸存节点，再点击更新订阅，此时拉取请求会绕过国内运营商的 DNS 污染直接抵达机场后端，立刻拉回最新的可用入口列表；
3. **切换异构网络或备用机场**：如果所有旧节点全军覆没，可以临时切到手机 5G 蜂窝网络（三大运营商之间的局部阻断策略往往不同步），或者直接启用第二家异构备用机场拉取主机场的新订阅域名。

---

## 八、全平台客户端订阅落地避坑清单

最后，把不同操作系统的典型订阅坑浓缩成一份速查表，照着配可以避开绝大多数日常麻烦：

- **Windows / macOS / Linux 桌面端**：
  - 彻底卸载 2023 年停更的原版 Clash for Windows 与原版 ClashX，统一迁移至基于 Mihomo 内核的 [Clash Verge Rev](/clients/clash-verge/) / FlClash / Mihomo Party，或支持多内核切换的 [v2rayN](/clients/v2rayn/) 新版。
  - 更新订阅前，在订阅设置中勾选“允许通过代理更新（如果已有可用节点）”或备好免代理的机场备用订阅域名，避免订阅域名被墙后陷入“没代理更新不了订阅、不更新订阅连不上代理”的死锁。
- **iOS / iPadOS 移动端**：
  - [Shadowrocket](/clients/shadowrocket/) 极其适合 Base64 通用订阅，对新协议（VLESS-Reality、Hysteria2、AnyTLS）跟进速度全平台名列前茅，但记得在“设置 → 订阅”中开启“打开时更新”，并定期更新本地分流配置（如使用社区维护的常规分流规则），不要长期裸奔在陈旧默认规则下。
  - [Stash](/clients/stash/) 与 Surge/Loon 体系则优先吃 Clash/Mihomo YAML 或原生专属订阅；若遇到部分 Mihomo 极新字段不兼容，可在订阅设置中观察日志提示并微调本地覆写。
  - 官方 **sing-box for iOS (SFI)** 务必关注 App Store 自动更新带来的大版本 Schema 变更——如果主力机场还没升级 1.11/1.12 模板，切忌盲目第一时间更新 SFI 主版本。
- **Android 移动端**：
  - 推荐 Clash Meta for Android（CMFA）、FlClash、[v2rayNG](/clients/v2rayng/) 或 sing-box for Android（SFA），全部从 GitHub 官方 Release 或 F-Droid 下载，绝不安装机场官网私自打包的来路不明魔改 APK（安全边界见 [机场风险与替代方案研究](/research/risk-alternatives/)）。
- **OpenWrt 软路由 / 透明代理网关**：
  - 软路由环境（OpenClash、nikki、HomeProxy）对配置报错的容忍度极低，一次非法 YAML 就可能导致全屋断网。强烈建议开启“配置更新前先执行内核校验（`mihomo -t`）”，校验不通过则自动回滚上一版可用配置，绝不直接覆盖重启内核。

如果你在排查完订阅格式与 UA 识别后，依然遇到节点延迟飙升、断流或 DNS 异常，可以顺着 [机场故障排查完整指南](/troubleshooting/) 的六层排障树继续向下定位。
