---
title: "Quantumult X 完整指南：策略分流、Rewrite 重写、资源解析器与协议边界"
shortTitle: "Quantumult X 完整指南"
description: "深入解析 iOS 高阶代理与网络调试客户端 Quantumult X（圈 X）的架构特性、策略分流语法、Rewrite 重写与 MITM 原理、资源解析器（Resource Parser）用法及现代代理协议支持边界。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-10"
primaryKeyword: "Quantumult X"
secondaryKeywords:
  - "圈X使用教程"
  - "Quantumult X资源解析器"
  - "Quantumult X重写去广告"
  - "Quantumult X支持VLESS和Hysteria2吗"
  - "Quantumult X策略分流"
answerFirst: "Quantumult X（俗称“圈 X”）是 iOS 平台最负盛名的高阶网络代理与 HTTP 调试工具之一（外区 App Store 买断价约 $7.99）。它的核心护城河在于精细的策略组可视化、极其强大的 Rewrite（重写）/ MITM（中间人解密）/ JavaScript 脚本生态，以及通过“资源解析器”动态转换异构订阅的能力。但其配置门槛高于 Shadowrocket，且对部分新一代代理协议（如 Hysteria2、AnyTLS 等）的原生支持跟进相对保守，购买与部署前务必先核对机场协议清单与 App Store 最新版本更新日志。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Quantumult X 为闭源商业软件，VLESS 细分特性、Hysteria2 与 AnyTLS 等协议支持状态随版本演进存在不确定性，本文严格基于公开更新记录与边界事实客观标注，使用前请以 App Store 最新更新日志为准。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Quantumult X — App Store 官方页面"
    url: "https://apps.apple.com/us/app/quantumult-x/id1443988620"
    type: "official"
    note: "Cross Utility Ltd. 发布的官方应用页与版本更新说明。"
  - title: "Quantumult X 官方示例配置仓库"
    url: "https://github.com/crossutility/Quantumult-X"
    type: "official"
    note: "官方维护的 filter、rewrite、sample.conf 与配置语法说明文档。"
faqs:
  - question: "Quantumult X 和 Shadowrocket（小火箭）最本质的区别是什么？"
    answer: "Shadowrocket 主打“极简上手 + 协议全覆盖”，买来导入订阅就能用；Quantumult X 主打“深度网络定制 + 脚本重写生态”，除了代理分流外，还能配合 MITM 解密 HTTPS 流量执行 JS 脚本、URL 重定向、去开屏广告和定时任务（Task）。如果你只需要稳定科学上网且机场大量使用 Hysteria2/AnyTLS 等新协议，小火箭更合适；如果你热爱折腾规则、重写与可视化策略组，圈 X 更有乐趣。"
  - question: "为什么直接把机场的 Clash 或通用订阅粘贴到 Quantumult X 里经常识别不到节点？"
    answer: "Quantumult X 原生只识别自身专属的配置文件语法（server_remote / server_local），并不直接解析 Clash YAML 格式。当机场没有专门提供 Quantumult X 订阅链接时，必须在圈 X 中挂载社区维护的“资源解析器（Resource Parser）”，由解析器在本地自动将 Clash YAML、SS/VMess/Trojan 通用订阅翻译为圈 X 节点语法。"
  - question: "Quantumult X 支持 VLESS-Reality、Hysteria2 和 AnyTLS 吗？"
    answer: "这是选型时最需要谨慎核实的边界：Quantumult X 对 Shadowsocks、SSR、VMess、Trojan 支持非常成熟；对 VLESS 为部分/分阶段支持；而对 Hysteria2 与 AnyTLS 等较新的传输协议，其原生支持节奏明显慢于 Shadowrocket 和 Mihomo/sing-box 生态（部分版本可能尚未支持或仅支持特定参数）。如果你的机场主力节点是 Hysteria2 或 AnyTLS，建议先查阅 App Store 最新版本日志，或考虑 Shadowrocket / Stash。"
  - question: "在 Quantumult X 中开启 MITM（生成并信任根证书）安全吗？"
    answer: "MITM 证书由你本机 Quantumult X 本地随机生成，私钥仅保存在你的 iPhone 本地，只要你不把导出的私钥分享给他人，就不会被第三方远程监听。但需要注意的是，启用 MITM 后不要盲目订阅来历不明的第三方重写脚本（尤其是涉及金融、支付或账号登录域名的 hostname），以免恶意脚本窃取请求头中的 Cookie 或 Token。"
relatedPaths:
  - "/clients/"
  - "/clients/ios/"
  - "/clients/shadowrocket/"
  - "/clients/stash/"
  - "/research/subscription-compatibility/"
  - "/protocols/vless/"
---

## 一、定位与核心竞争力：超越传统“代理软件”的边界

在 iOS 代理软件阵营中，`Quantumult X`（由 Cross Utility 开发，社区昵称“圈 X”）的定位从来不是一款只负责连通节点的入门工具，而是一套集成了**精细策略路由、HTTP/HTTPS 流量改写与 JavaScript 脚本引擎**的移动端网络工具箱。

从实体分类来看：
- **实体类型**：iOS / iPadOS（兼容 Apple Silicon macOS）**闭源商业 App**。
- **底层内核**：开发者自研闭源核心，支持高度优化的 `Network Extension` 内存控制。
- **原生配置格式**：专属的 `Quantumult X Conf`（分段式文本配置，非 Clash YAML）。

---

## 二、核心架构四大支柱

### 1. 精细化策略分流（Policy & Filter）
Quantumult X 将“规则（Filter）”与“策略（Policy）”严格分离：
- **Filter（分流规则）**：负责匹配域名、关键词、IP-CIDR 或 GEOIP，支持按远程列表（`filter_remote`）订阅自动更新。
- **Policy（策略组）**：支持手动选择（`static`）、按延迟自动测速（`url-latency-benchmark`）、按地区正则筛选节点（`img-url` 搭配 `server-tag-regex`）以及多级嵌套。其主界面的彩色延迟卡片与自定义图标（Icon）是圈 X 最具辨识度的交互体验。

### 2. 资源解析器（Resource Parser）：跨生态的“翻译官”
由于 Quantumult X 不原生支持机场普遍下发的 Clash YAML，也不一定直接兼容所有五花八门的订阅参数，开发者在软件底层设计了极具巧思的 **Resource Parser（资源解析器）** 机制。
- 当圈 X 拉取远程节点订阅（`server_remote`）、远程分流（`filter_remote`）或远程重写（`rewrite_remote`）时，如果配置了 `resource_parser_url`，内核会先将远程拉回的原始文本交给该 JavaScript 解析器处理，再把翻译后的标准圈 X 语法载入内存。
- 借助社区成熟的通用资源解析器（如 `sub-store` 或经典圈 X 解析脚本），用户可以直接导入绝大多数通用 Base64 甚至部分 Clash 订阅，并顺手实现节点重命名、按关键词过滤倍率节点等高级清洗操作。

### 3. Rewrite（重写）与 MITM（中间人解密）
这是无数进阶玩家坚持使用 Quantumult X 的核心理由：
- **URL Rewrite**：无需解密或仅需轻度匹配，即可将特定 URL 重定向（`302` / `307`）或直接拒绝（`reject` / `reject-200` / `reject-img`），实现极低耗电的网页与 App 广告屏蔽。
- **Script Rewrite（JS 脚本重写）**：配合本机安装的 MITM 根证书，对指定的 `hostname` 解密 HTTPS 请求或响应体，通过 JavaScript 动态修改 JSON 响应（例如移除信息流广告字段、净化网页弹窗、接口调试）。

### 4. Task（定时脚本引擎）
Quantumult X 内置了类 Cron 的定时任务调度器（`[task_local]`），可定时运行社区 JavaScript 脚本完成流量查询、节点状态检测、机场剩余流量通知或各类自动化信息聚合。

---

## 三、Quantumult X 核心配置结构示例

以下是一个精简的 Quantumult X 主配置片段，展示了 `server_remote`（结合解析器）、`policy`、`filter_remote` 与 `mitm` 的标准组织方式：

```ini
[general]
# 指定资源解析器，用于兼容转换非原生订阅格式
resource_parser_url=https://raw.githubusercontent.com/KOP-XIAO/QuantumultX/master/Scripts/resource-parser.js
server_check_url=http://www.gstatic.com/generate_204
geo_location_checker=http://ip-api.com/json/?lang=zh-CN, https://raw.githubusercontent.com/KOP-XIAO/QuantumultX/master/Scripts/IP_API.js
dns_exclusion_list=*.cmpassport.com, *.jegotrip.com.cn, *.icitymobile.mobi, id6.me

[dns]
server=223.5.5.5
server=119.29.29.29
doh-server=https://doh.pub/dns-query

[policy]
# 自动按节点名称中的关键词归类香港节点并测速择优
url-latency-benchmark=🇭🇰 香港自动, server-tag-regex=(香港|HK|Hong Kong), check-interval=600, tolerance=50
static=🚀 节点选择, 🇭🇰 香港自动, direct, proxy
static=🤖 AI 平台, 🚀 节点选择

[server_remote]
# 导入机场订阅，通过 parser=true 触发资源解析器转换
https://example-airport.com/api/v1/client/subscribe?token=YOUR_TOKEN, tag=主力机场, update-interval=86400, opt-parser=true, enabled=true

[filter_remote]
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/OpenAI/OpenAI.list, tag=OpenAI, force-policy=🤖 AI 平台, update-interval=86400, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/ChinaMax/ChinaMax.list, tag=国内直连, force-policy=direct, update-interval=86400, enabled=true

[filter_local]
geoip, cn, direct
final, 🚀 节点选择

[rewrite_remote]
# 按需启用精简重写规则，切忌同时挂载过多重型去广告列表导致内存溢出

[mitm]
# 仅在确实需要脚本解密时填写具体域名，严禁滥用通配符 * 解密全局流量
hostname = 
```

---

## 四、协议支持边界：选型前必须正视的现实

在 **节点志 (NODE CODEX)** 的兼容性评估体系中，必须客观指出 Quantumult X 在 2026 年协议生态中的**能力边界**：

| 代理协议 | Quantumult X 支持状态 | 实操说明 |
| :--- | :--- | :--- |
| **Shadowsocks (SS)** | 原生完整支持 | 稳定成熟，支持主流 AEAD 加密与插件 |
| **ShadowsocksR (SSR)** | 原生支持 | 兼容历史遗留协议 |
| **VMess** | 原生完整支持 | 支持 WS / TLS / HTTP 等主流传输 |
| **Trojan** | 原生完整支持 | 稳定性极佳，配合圈 X 表现出色 |
| **VLESS (含 Reality)** | **部分支持 / 随版本演进** | 并非所有 VLESS 传输组合与最新流控参数都第一时间同步，使用前需核对当前版本日志 |
| **Hysteria2** | **支持状态不明 / 跟进较慢** | 与 Shadowrocket、Stash、Mihomo 相比，圈 X 对 QUIC 类新协议跟进非常保守，切勿想当然认为开箱即用 |
| **AnyTLS** | **支持状态不明 / 待验证** | 截至本条目更新时，不建议默认其支持 AnyTLS，请以 App Store 官方最新更新记录为准 |

> **选型建议**：如果你的机场以 **Shadowsocks / Trojan / VMess** 为主力专线协议，Quantumult X 依然是体验极其优雅的顶级客户端；如果你的机场已经全面转向 **Hysteria2** 或 **AnyTLS**，或者依赖大量新兴 VLESS-Reality 节点，请优先评估 [Shadowrocket](/clients/shadowrocket/) 或 [Stash](/clients/stash/)。

---

## 五、安全规范与排障要点

1. **MITM 安全红线**：绝对不要在 `[mitm]` 的 `hostname` 中随意添加银行、支付（支付宝/微信）、Apple ID 或邮件服务域名；使用社区重写规则前，先检查其来源仓库是否可信。
2. **订阅拉取为空或节点缺失**：首先确认该条 `server_remote` 是否开启了 `opt-parser=true`（即启用资源解析器）；其次检查机场节点协议是否超出了圈 X 的支持边界（超出支持范围的节点会被解析器自动丢弃）。
3. **规则生效排查**：善用圈 X 主界面右下角的“风车/日志”或“网络活动（Network Activity）”视图，点击具体域名请求即可看到命中的是哪一条 `filter`、走了哪个 `policy` 以及是否触发了 `rewrite`，这是定位分流异常最直接的排障武器。

---

## 六、延伸阅读与相关条目

- 全面对比 iOS 端多款商业与免费客户端：请阅读 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 需要全协议兼容与极简上手？请阅读 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
- 习惯 Clash YAML 与 Override 覆写？请阅读 [Stash 完整指南](/clients/stash/)。
- 深入了解订阅格式与客户端解析差异：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
