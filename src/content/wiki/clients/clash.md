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

## 一、Clash 家族谱系：历史停更与现代继承者

由于 2023 年底的删库事件，新手在搜索“Clash 机场”时极易混淆已停更的历史项目与当前活跃的现代客户端。下面一张表彻底厘清整个 Clash 生态的演进脉络：

| 类别 | 项目名称 | 维护状态 | 技术说明与使用建议 |
| :--- | :--- | :--- | :--- |
| **已停更内核** | **Clash 原版 (`Dreamacro/clash`)** | **已永久停更** | 2023 年 11 月归档删除，不支持 VLESS-Reality、Hysteria2、AnyTLS 与 SS-2022，**禁止新部署** |
| **已停更客户端** | **Clash for Windows (CFW) / ClashX / Clash for Android (原版)** | **已永久停更** | 已停止更新且搜索引擎充斥仿冒投毒站，**请彻底卸载并迁移** |
| **现代主力内核** | **[Mihomo（原 Clash.Meta）](/clients/clash-meta/)** | **高度活跃** | 社区主导的现代标准继承内核，全面支持 VLESS/Reality/Hysteria2/AnyTLS/SS-2022、MRS 二进制规则集与高级路由 |
| **桌面主力客户端** | **[Clash Verge Rev](/clients/clash-verge/)** / **Mihomo Party** | **高度活跃** | 基于 Mihomo 内核的跨平台（Windows/macOS/Linux）主力 GUI 客户端 |
| **移动端主力客户端** | **FlClash** / **Clash Meta for Android** / **[Stash (iOS/macOS)](/clients/stash/)** | **高度活跃** | 完整兼容 Clash/Mihomo 订阅与规则集体系的移动端生态 |

---

## 二、Clash YAML 配置文件的五大核心区块

一份完整的 Clash（Mihomo）机场订阅本质上是一个结构清晰的 **YAML 文件**，由五个逻辑层自上而下协同工作：

1. **基础运行参数（General）**：定义混合监听端口（`mixed-port`）、运行模式（`mode: rule`）、日志级别、TUN 虚拟网卡与外部控制 API。
2. **DNS 引擎（`dns`）**：决定域名如何无污染解析、启用 `fake-ip` 虚拟地址池，以及通过 `nameserver-policy` 将国内域名交由国内 DoH/UDP 解析、海外域名交由加密 DoH 解析。
3. **代理节点池（`proxies` 与 `proxy-providers`）**：存放所有具体节点（SS、Trojan、VMess、VLESS、Hysteria2、AnyTLS 等），或通过 `proxy-providers` 远程动态拉取外部机场订阅实现“多机场聚合”。
4. **策略组（`proxy-groups`）**：将零散节点按地区（香港/日本/新加坡/美国）、用途（AI 专用/流媒体/日常代理）或调度算法（手动选择/自动测速/故障转移）编排为可切换的逻辑出口。
5. **分流规则（`rules` 与 `rule-providers`）**：按**自上而下、首次命中即停止**的原则，将每一条网络请求精准路由至 `DIRECT`（直连）、`REJECT`（广告拦截）或某个指定策略组。

---

## 三、策略组（`proxy-groups`）核心类型详解

理解策略组类型，是从“能连上”进阶到“稳、快、不触发风控”的关键：

| 策略组类型 (`type`) | 调度机制 | 最佳适用场景 | 注意事项 |
| :--- | :--- | :--- | :--- |
| **`select`**（手动选择） | 由用户手动点选固定节点或嵌套子策略组 | 主力入口、AI 服务（Claude/OpenAI）、网银与流媒体 | 出口 IP 绝对稳定，最不容易触发账号风控 |
| **`url-test`**（自动测速） | 定期向 `url` 发起测试，自动切至延迟最低节点 | 普通网页浏览、高频搜索、区域内自动优选 | 建议设置合理 `tolerance`（如 `50ms`），避免节点间高频抖动切换 |
| **`fallback`**（故障转移） | 固定使用列表第一个健康节点，宕机时顺延切换 | 需要高可用且出口 IP 尽量不变的开发/远程办公 | 需将最稳定节点排在列表首位 |
| **`load-balance`**（负载均衡） | 按 `consistent-hashing`（按域名哈希）或 `round-robin` 分摊流量 | 多节点并发大文件下载 | **切勿用于登录态网站或 AI/支付服务**，易因 IP 跳变封号 |

---

## 四、现代 Mihomo 分流配置实战范例

以下展示一份精简、规范、可直接作为学习模板的 Mihomo 配置核心片段（含 `Fake-IP` 防污染、`MRS` 高性能二进制规则集与 `AI` 独立分流）：

```yaml
mixed-port: 7897
allow-lan: false
mode: rule
log-level: warning
unified-delay: true
tcp-concurrent: true

# 1. DNS 配置（Fake-IP 模式，兼顾低延迟与防泄露）
dns:
  enable: true
  listen: 127.0.0.1:1053
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "time.*.com"
    - "ntp.*.com"
    - "+.stun.*.*"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  proxy-server-nameserver:
    - https://doh.pub/dns-query

# 2. 代理节点（实际使用时通常由机场订阅自动填充）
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

# 3. 策略组编排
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
    proxies:
      - "香港 IEPL 01"
      - "美国原生 VLESS"

  - name: "AI 专用"
    type: select
    proxies:
      - "美国原生 VLESS"
      - "节点选择"

# 4. 现代 MRS 二进制规则集（加载速度远超传统大型 YAML）
rule-providers:
  openai:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.mrs"
    path: ./ruleset/openai.mrs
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

# 5. 分流规则（自上而下匹配，越精细的规则越靠前）
rules:
  - RULE-SET,openai,AI 专用
  - DOMAIN-SUFFIX,claude.ai,AI 专用
  - DOMAIN-SUFFIX,anthropic.com,AI 专用
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - MATCH,节点选择
```

---

## 五、分流规则的核心语法与性能技巧

编写或阅读 Clash 分流规则时，掌握以下 4 条工程原则可以避免 90% 的分流异常：

1. **域名规则优先于 IP 规则**：`DOMAIN`（完整域名）、`DOMAIN-SUFFIX`（域名后缀）和 `DOMAIN-KEYWORD`（关键词）在握手前即可直接命中，**不触发本地 DNS 解析**；而 `IP-CIDR` 或 `GEOIP` 会迫使内核先解析出目标 IP。
2. **善用 `no-resolve` 参数**：在 `IP-CIDR` 或 `RULE-SET`（ipcidr 类型）末尾加上 `,no-resolve`（如 `RULE-SET,cn_ip,DIRECT,no-resolve`），表示**仅当请求本身直接访问 IP 时才匹配，避免因域名请求触发多余的本地 DNS 解析与潜在泄露**。
3. **优先采用 MRS 二进制规则集**：传统上万行的纯文本 YAML 规则集在启动和重载时会消耗大量内存与解析时间；Mihomo 原生支持的 `.mrs` 二进制格式体积缩小 80% 以上，几乎实现毫秒级加载。
4. **明确 `MATCH` 兜底策略**：规则表最后一行 `MATCH,节点选择`（黑名单/漏网之鱼走代理）适合绝大多数用户；如果追求极度节省流量，也可以将兜底设为 `DIRECT`（白名单模式），仅对明确列入海外规则集的域名走代理。

---

## 六、多机场聚合：`proxy-providers` 工程实践

对于同时持有两家或以上机场订阅（例如一家主力 [IEPL 专线机场](/routes/iepl/) 搭配一家廉价直连大流量备用机场）的进阶用户，最规范的管理方式并非把所有节点手工复制到同一个文件，而是利用 Clash 原生的 **`proxy-providers`（外部节点提供者）** 机制。

通过在本地配置中声明多个 `proxy-providers`，客户端会自动按设定周期（如每 12 小时）独立拉取各家机场的节点列表，并在策略组中通过 `use` 字段和 `filter` 正则动态引用：
- **按地区自动归类**：例如设置 `filter: "(?i)香港|HK"`，无论机场后续新增还是下线了哪些香港节点，策略组都会自动同步刷新，无需人工维护；
- **成本与倍率隔离**：可以通过 `exclude-filter: "0\.1x|到期|剩余|官网"` 过滤掉机场用于展示套餐信息的提示节点，或者单独把高倍率专线节点归入“主力办公组”，把低倍率大流量节点归入“大文件下载/流媒体组”；
- **避免单点故障**：配合 `fallback` 故障转移组，将主力机场组设为首选、备用机场组设为次选，当主力入口临时维护时，业务流量会在秒级内自动无缝切往备用机场。

---

## 七、订阅生态、安全边界与第三方转换避坑指南

1. **优先使用机场原生 Mihomo / Clash Meta 订阅**：现代正规机场面板（如 Xboard、V2Board 新版、SSPanel-UIM）均已能根据客户端 `User-Agent`（如 `clash-verge/v2.x` 或 `clash.meta`）自动下发完整的 Mihomo YAML 订阅，无需经过第三方转换。
2. **警惕不受信任的公共在线订阅转换站**：使用陌生第三方网页版 `subconverter` 转换订阅时，你的机场订阅 Token 与全部节点密码会以明文经过对方服务器，存在极高的**订阅盗刷与流量被窃风险**。如确有合并多个机场订阅的需求，请优先使用客户端内置的 **全局覆写（Merge/JS）**、`proxy-providers` 或在本地/私有服务器自建 **Sub-Store**。
3. **识别过时订阅模板的典型症状**：如果导入订阅后发现机场明明提供 [VLESS-Reality 或 Hysteria2](/protocols/vless/) 节点，但你的 Clash 列表里却完全看不到这些节点，通常是因为订阅链接经过了老旧版本转换后端，被自动过滤掉了原版 Clash 不认识的新协议。解决方法是直接复制机场后台的“Clash Meta / 通用订阅”原链，并在 [Clash Verge Rev](/clients/clash-verge/) 中保持 Mihomo 内核为最新版本。更多关于订阅格式与兼容性分析，请参阅 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
