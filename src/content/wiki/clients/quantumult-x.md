---
title: "Quantumult X 完整指南：策略分流、Rewrite 重写、资源解析器与协议边界"
shortTitle: "Quantumult X 完整指南"
description: "深入解析 iOS 高阶代理与网络调试客户端 Quantumult X（圈 X）的架构特性、策略分流语法、Rewrite 重写与 MITM 原理、资源解析器（Resource Parser）用法、网络活动抓包排障及现代代理协议支持边界。"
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
  - question: "开启 Quantumult X 的去广告重写后，为什么有些 App 反而打不开或直接闪退？"
    answer: "通常有两个原因：一是第三方去广告重写规则过于激进，误杀了 App 的正常初始化接口；二是该 App 启用了 SSL Pinning（证书固定），当它被错误加入 MITM hostname 列表时，App 检测到不是自家官方证书便会主动断开连接。可在“网络活动”里定位具体域名，临时关闭对应重写或从 MITM hostname 中剔除该域名即可恢复。"
relatedPaths:
  - "/clients/"
  - "/clients/ios/"
  - "/clients/shadowrocket/"
  - "/clients/stash/"
  - "/research/subscription-compatibility/"
  - "/protocols/vless/"
  - "/troubleshooting/"
---

## 一、定位与核心竞争力：超越传统“代理软件”的边界

在 iOS 代理客户端阵营中，由 Cross Utility Ltd. 开发的 `Quantumult X`（中文社区昵称“圈 X”）始终占据着极其独特的位置。它外区 App Store 买断价约 \$7.99，比 [Shadowrocket（小火箭）](/clients/shadowrocket/) 贵出一倍多，上手门槛也明显更高，却依然拥有一批极度忠实的进阶用户。

原因在于，圈 X 从诞生之初就不是一款“贴完订阅就扔在后台吃灰”的纯翻墙开关，而是一套集成了**精细策略路由、可视化节点卡片、HTTP/HTTPS 流量改写（Rewrite）、中间人解密（MITM）、JavaScript 脚本引擎与定时任务调度器（Task）**的移动端网络调试工具箱。

在掏钱购买之前，先用客观标尺看清它的实体属性与适配人群：
- **实体类型**：iOS / iPadOS（兼容 Apple Silicon macOS）平台的**闭源商业 App**。
- **底层内核**：开发者自研闭源核心，在 iOS 严格的 **50MB `Network Extension` 内存红线** 下具备极佳的底层内存控制能力（前提是用户自己不滥用巨型重写和规则）。
- **原生配置格式**：完全独立的分段式文本配置（`Quantumult X Conf`），不原生解析 Clash YAML。
- **谁最适合买 Quantumult X**：你的主力机场采用 **Shadowsocks / Trojan / VMess** 等成熟协议；你希望在手机上拥有最赏心悦目的彩色延迟策略卡片；你需要利用 Rewrite、MITM 与 JS 脚本做接口调试、去开屏/信息流广告、URL 重定向或自动化定时任务。
- **谁应该果断绕道**：你只想花最少的钱、两分钟导完订阅稳定连上网，或者你的主力机场已经全面转向 **Hysteria2 / AnyTLS / 新兴 VLESS 参数**——这种情况下，优先考虑 [Shadowrocket](/clients/shadowrocket/) 或 [Stash](/clients/stash/) 会省心得多。

---

## 二、核心架构四大支柱深度拆解

想真正驾驭 Quantumult X，而不是每天到处找别人打包好的“懒人配置”盲目套用，必须先把支撑它运行的四大架构支柱摸透。

### 1. 策略（Policy）与分流（Filter）严格解耦

圈 X 把“流量匹配规则”与“节点调度策略”拆得非常干净：
- **Filter（分流规则）**：位于 `[filter_local]` 和 `[filter_remote]`，负责判断一个请求命中哪条域名、关键词、IP-CIDR 或 GEOIP，并把流量指向一个命名的策略组（例如 `🤖 AI 平台` 或 `direct`）；
- **Policy（策略组）**：位于 `[policy]`，负责决定具体把流量发给哪一条真实节点。圈 X 提供五种极具实用价值的策略组类型：
  1. **`static`（手动选择）**：最常用的主入口组与业务分流组，允许手动点选具体节点或嵌套子策略组；
  2. **`url-latency-benchmark`（延迟测速自动择优）**：定期向 `server_check_url` 发起测试，自动切到延迟最低的可用节点，配合 `tolerance=50`（单位毫秒）防止节点延迟微小波动引发频繁切换；
  3. **`available`（故障转移）**：严格按列表顺序优先使用第一个可用节点，仅当主节点超时挂掉时才顺延切换到下一个，极适合对出口 IP 稳定性要求苛刻的 AI 账号或登录态业务；
  4. **`round-robin`（轮询负载均衡）**：将并发请求依次分散到多个节点（注意：日常登录网站与 AI 平台切勿使用轮询，出口 IP 频繁跳变极易触发风控封号）；
  5. **`ssid`（按 Wi-Fi 名称切换策略）**：例如连上家里已部署软路由的 `Home_5G` Wi-Fi 时自动切 `direct`，出门切蜂窝网络时自动走 `🚀 节点选择`。

配合 `server-tag-regex=(香港|HK|Hong Kong)` 正则表达式，策略组可以自动从所有订阅节点里动态捞取对应地区的线路，并搭配 `img-url` 显示自定义地区图标，完全不需要机场每改一次节点名就手工改一次配置。

### 2. 资源解析器（Resource Parser）：跨生态的“实时翻译官”

新手第一次接触 Quantumult X 时，十有八九会栽在同一个坑里：把机场的 Clash YAML 链接或者通用 Base64 订阅贴进 `[server_remote]`，结果点击更新后**一个节点都没导出来**。

这是因为圈 X 内核原生只认自己的节点语法。为了解决跨生态兼容问题，开发者在内核底层设计了极为巧妙的 **Resource Parser（资源解析器）** 机制：
- 在 `[general]` 中通过 `resource_parser_url=...` 挂载一个 JavaScript 解析脚本（社区最经典的是开源的 `resource-parser.js`，或者搭配自托管的 `Sub-Store` 服务）；
- 当圈 X 拉取远程订阅（`server_remote`）、远程分流（`filter_remote`）或远程重写（`rewrite_remote`）时，只要该条目末尾标了 `opt-parser=true`，内核就会先把拉回来的原始文本喂给解析器脚本，由脚本在手机本地即时把 Clash YAML、Base64、SIP008 甚至 Surge/Loon 规则实时翻译成标准圈 X 语法再载入内存。

**进阶实操技巧**：主流资源解析器支持直接在订阅 URL 末尾追加 `#` 参数指令来批量清洗节点。例如，在订阅地址后拼接过滤与重命名指令，可以在导入瞬间自动剔除“剩余流量”“到期提醒”“高倍率”伪节点、统一补齐国旗 Emoji 甚至给不同机场批量加上 `[机场A]` 前缀，彻底省去手工整理节点的麻烦。

### 3. Rewrite（重写）与 MITM（中间人解密）

这是无数高阶 iOS 用户离不开圈 X 的核心护城河。它的流量改写能力按轻重程度分为三个梯度，**性能开销从低到高差异巨大**：

| 重写动作类型 | 是否需要 MITM 解密 HTTPS | 底层行为与性能开销 | 典型应用场景 |
| :--- | :---: | :--- | :--- |
| **`reject` / `reject-200` / `reject-img` / `reject-dict` / `reject-array`** | 匹配路径需 MITM；纯域名拦截可改走 `filter` | 直接在内核层返回连接拒绝、空 200 状态、1×1 透明像素图、空 JSON 对象 `{}` 或空数组 `[]`，**无需启动 JS 引擎，内存与耗电极低** | 屏蔽 App 开屏广告、占位图、统计上报与信息流广告接口（推荐优先使用） |
| **`302` / `307`（URL 重定向）** | 匹配 HTTPS 路径需 MITM | 在本地直接改写目标 URL 并返回重定向响应，零脚本开销 | 自动把移动端阉割网页重定向到纯净版/桌面版、跳过外链二次确认拦截页 |
| **`script-request-header` / `script-response-body` 等 JS 脚本重写** | **必须开启 MITM** | 拉起内置 JavaScript 引擎读取并动态修改 HTTP 请求头、请求体或响应体 JSON | 精细剔除复合 JSON 响应里的混排广告卡片、接口调试 Mock 数据、网页元素净化 |

**核心工程准则**：在写或挑去广告规则时，**能用纯域名 `filter`（`reject`）解决的绝不开 MITM；能用无脚本的 `reject-dict` / `reject-img` 解决的绝不挂重型 `script-response-body`**。这是把圈 X 压在 50MB 内存墙之内、同时保持手机不发热的黄金法则。

### 4. Task（定时脚本引擎）与 Gallery

Quantumult X 内置了一套轻量级类 Cron 定时任务引擎（`[task_local]`），可以按分钟、小时或每天固定时间自动触发社区 JavaScript 脚本并推送系统通知。日常最实用的场景包括：
- 每天早上自动查询主力机场的剩余流量、重置日期与已用比例并弹窗提醒；
- 定期检测独享落地 IP 的纯净度或流媒体解锁状态；
- 聚合汇率、天气或特定服务端健康状态推送。

注意不要往 `[task_local]` 里塞进几十个高频运行的无关脚本（例如每 5 分钟跑一次的签到或抓取脚本），既容易触发目标站风控，也会显著增加 iOS 后台唤醒耗电。

---

## 三、从零构建一套稳定克制的 Quantumult X 生产级配置

圈 X 的主配置文件虽然区块多，但只要理清每个区块的职责，整份配置其实非常清爽。下面给出一套去除了冗余花哨功能、可直接落地的生产级精简主配置框架，覆盖了 DNS、动态正则策略组、资源解析器、核心分流与安全 MITM 留白：

```ini
# ==========================================
# Quantumult X 生产级精简配置模板
# ==========================================

[general]
# 1. 指定社区通用资源解析器，用于在本地翻译机场 Clash / Base64 订阅
resource_parser_url=https://raw.githubusercontent.com/KOP-XIAO/QuantumultX/master/Scripts/resource-parser.js

# 2. 节点连通性与延迟测试地址（建议使用轻量 204 端点）
server_check_url=http://www.gstatic.com/generate_204
network_check_url=http://www.gstatic.com/generate_204

# 3. 节点落地归属地查询接口（在圈 X 策略页长按节点测试时展示真实出口地区与 ISP）
geo_location_checker=http://ip-api.com/json/?lang=zh-CN, https://raw.githubusercontent.com/KOP-XIAO/QuantumultX/master/Scripts/IP_API.js

# 4. 排除由圈 X DNS 接管的特殊域名（如运营商一键登录认证、苹果推送与本地设备）
dns_exclusion_list=*.cmpassport.com, *.jegotrip.com.cn, *.icitymobile.mobi, id6.me, *.local, *.lan

# 5. 排除虚拟网卡路由的私网与组网网段，确保 NAS、路由器与 Tailscale 直通
excluded_routes=192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, 100.64.0.0/10

# 6. 丢弃部分易引发弱网断流的 UDP 443 (QUIC) 端口（按需启用）
udp_drop_list=443

[dns]
# 禁用系统默认可能被污染的明文 DNS，优先使用国内低延迟加密 DoH
no-system
server=223.5.5.5
server=119.29.29.29
doh-server=https://doh.pub/dns-query

[policy]
# 按地区正则自动归类并测速择优（自动剔除倍率/到期提示等非节点信息）
url-latency-benchmark=🇭🇰 香港自动, server-tag-regex=(?=.*(香港|港|HK|Hong))^(?!.*(剩余|到期|官网|流量)).*$, check-interval=600, tolerance=50
url-latency-benchmark=🇯🇵 日本自动, server-tag-regex=(?=.*(日本|日|JP|Japan|Tokyo))^(?!.*(剩余|到期|官网|流量)).*$, check-interval=600, tolerance=50
url-latency-benchmark=🇸🇬 新加坡自动, server-tag-regex=(?=.*(新加坡|狮城|SG|Singapore))^(?!.*(剩余|到期|官网|流量)).*$, check-interval=600, tolerance=50
url-latency-benchmark=🇺🇸 美国自动, server-tag-regex=(?=.*(美国|美|US|States))^(?!.*(剩余|到期|官网|流量)).*$, check-interval=600, tolerance=50

# 手动主入口与业务分流组
static=🚀 节点选择, 🇭🇰 香港自动, 🇯🇵 日本自动, 🇸🇬 新加坡自动, 🇺🇸 美国自动, direct, proxy
static=🤖 AI 平台, 🇺🇸 美国自动, 🇯🇵 日本自动, 🇸🇬 新加坡自动, 🚀 节点选择
static=💻 开发服务, 🚀 节点选择, 🇯🇵 日本自动, 🇺🇸 美国自动, direct

[server_remote]
# 导入机场订阅：务必开启 opt-parser=true 触发资源解析器转换
https://example-airport.com/api/v1/client/subscribe?token=YOUR_TOKEN, tag=主力机场, update-interval=86400, opt-parser=true, enabled=true

[filter_remote]
# 高价值业务与国内外分流远程规则集（建议保持精简，切忌堆砌过多超大列表）
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/OpenAI/OpenAI.list, tag=OpenAI, force-policy=🤖 AI 平台, update-interval=86400, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/Claude/Claude.list, tag=Claude, force-policy=🤖 AI 平台, update-interval=86400, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/GitHub/GitHub.list, tag=GitHub, force-policy=💻 开发服务, update-interval=86400, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/Apple/Apple.list, tag=Apple直连, force-policy=direct, update-interval=86400, enabled=true
https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/QuantumultX/ChinaMax/ChinaMax.list, tag=国内直连, force-policy=direct, update-interval=86400, enabled=true

[filter_local]
# 本机自定义补充规则与最终兜底
host-suffix, gemini.google.com, 🤖 AI 平台
host-suffix, anthropic.com, 🤖 AI 平台
ip-cidr, 192.168.0.0/16, direct
ip-cidr, 10.0.0.0/8, direct
ip-cidr, 100.64.0.0/10, direct
geoip, cn, direct
final, 🚀 节点选择

[rewrite_remote]
# 仅按需启用经过审计的精简远程重写，保持关闭闲置条目

[rewrite_local]
# 本地少量精确重写示例（详见第四节）

[task_local]
# 定时任务按需添加

[mitm]
# 仅在确需 HTTPS 重写时填写精确域名；严禁使用全局通配符 *
hostname =
```

> **配置导入小贴士**：在 Quantumult X 主界面点击右下角“风车”图标进入设置 -> 找到 **配置文件 -> 编辑** 或 **下载**，即可粘贴上述框架并把 `[server_remote]` 中的订阅 URL 替换为你自己的机场链接。首次修改完记得点击右上角保存，再回到风车页手动点一次 **更新所有资源**，让解析器拉取节点并缓存全部远程分流列表。

---

## 四、MITM 证书配置、Rewrite 实战范例与安全红线

### 1. 启用 MITM 的完整三步（漏掉最后一步必报错）

如果你的配置里用到了需要解密 HTTPS 内容的重写规则，必须先在 iPhone 上完成自签名根证书的生成与系统级信任：
1. 打开圈 X 设置（右下角风车）-> 滑动找到 **MITM** 区域 -> 点击 **生成证书** -> 点击 **配置证书**（Safari 会下载一个描述文件，点“允许”）；
2. 打开 iPhone 的 **系统设置 -> 通用 -> VPN 与设备管理**，找到刚下载的 Quantumult X 描述文件，点击右上角 **安装** 并输入锁屏密码；
3. **关键收尾**：打开 iPhone **系统设置 -> 通用 -> 关于本机 -> 最底部“证书信任设置”**，将刚安装的 Quantumult X 证书开关拨为绿色完全信任。完成后回到圈 X 把 **重写（Rewrite）** 与 **MitM** 两个总开关一并打开。

### 2. 真实可用的本地 Rewrite 语法范例

相比无脑订阅来历不明的几千行大杂烩重写，自己能看懂并维护几条干净的 `[rewrite_local]` 规则既安全又省内存：

```ini
[rewrite_local]
# 1. 极轻量拦截某站点开屏/广告接口，直接返回空 JSON 对象 {} 防止 App 报错重试
^https?:\/\/ad\.example\.com\/api\/v1\/splash url reject-dict

# 2. 拦截跟踪埋点像素图，直接返回 1x1 透明图片
^https?:\/\/track\.example\.com\/pixel\.gif url reject-img

# 3. URL 重定向：自动剥离外链跳转确认页或转向纯净版本
^https?:\/\/m\.example\.com\/redirect\?target=(.*) url 302 $1

# 4. 配合 MITM 对指定接口执行响应体 JS 脚本清洗
^https?:\/\/api\.example\.com\/v2\/feed url script-response-body https://your-trusted-repo.example/clean_feed.js

[mitm]
hostname = ad.example.com, track.example.com, m.example.com, api.example.com
```

### 3. 理解 SSL Pinning（证书固定）与 MITM 安全红线

在开启 MITM 折腾重写时，有两条硬常识必须记牢：
- **什么是 SSL Pinning（证书固定）**：为了防范中间人攻击，绝大多数银行 App、支付宝、微信、部分大型社交与政务应用会在客户端代码里把自家官方服务器证书的指纹写死。如果你不小心把这类 App 的域名塞进了 `[mitm]` 的 `hostname`（或者图省事写了宽泛通配符），圈 X 用本地自签证书替换后，App 校验指纹不通过就会**直接拒绝联网、提示网络异常甚至闪退**。这不是软件 Bug，而是 App 的安全自保机制。解决办法很简单：立刻把该域名从 `hostname` 中移除（或在 `hostname` 中用减号前缀排除，如 `-*.bank.example.com`）。
- **不可逾越的隐私红线**：虽然 MITM 根证书私钥只保存在你的 iPhone 本地、不存在官方远程窃听问题，但**运行在 MITM 之上的第三方 JavaScript 脚本拥有查看你明文请求头（Cookie / Authorization Token）和响应体的权限**。因此：
  1. **绝对禁止**把银行、证券、支付、Apple ID、iCloud、个人主邮箱、密码管理器及公司 SSO 登录域名放进 `[mitm]`；
  2. **绝对禁止**在 `[mitm]` 的 `hostname` 中写全局通配符 `*`；
  3. 仅订阅来自 GitHub 公开源码、有社区长期审查记录的重写脚本；使用 `BoxJs` 等本地脚本持久化管理工具时，也切忌开启公网暴露或随意导入未知订阅。

---

## 五、协议支持边界：2026 年选型前必须正视的诚实评估

在 **节点志 (NODE CODEX)** 的客户端评测体系里，我们始终坚持把每款商业软件的**能力边界**明明白白摊在桌面上。Quantumult X 尽管在策略交互与重写生态上堪称艺术品，但它在**新兴代理协议的跟进节奏上确实明显偏保守**。如果你已经买了机场，或者正准备续费某个主打新协议的机场，购买圈 X 前请务必对照下面这张客观现状表：

| 代理协议 | Quantumult X 支持状态 | 实操表现与边界说明 |
| :--- | :--- | :--- |
| **Shadowsocks (SS)** | **原生完整支持** | 极其稳定成熟，支持主流 AEAD 加密与常见混淆插件，表现堪称顶级 |
| **ShadowsocksR (SSR)** | **原生支持** | 完整兼容历史遗留协议 |
| **VMess** | **原生完整支持** | 支持 WebSocket、TLS、HTTP 等主流传输层，稳定性出色 |
| **Trojan** | **原生完整支持** | 配合专线中转机场体验极佳，握手干脆、耗电低 |
| **VLESS（含 Reality）** | **部分支持 / 随版本分阶段演进** | 并非所有 VLESS 传输组合、最新流控参数或加密扩展都会第一时间同步，导入前务必核对 App Store 当前版本更新日志 |
| **Hysteria2** | **支持状态不明 / 跟进保守** | 与 Shadowrocket、Stash 以及 Mihomo / sing-box 生态相比，圈 X 对基于 QUIC 的新型高吞吐协议跟进缓慢，切勿想当然认为开箱即用 |
| **AnyTLS** | **支持状态不明 / 待验证** | 截至本条目更新时，不建议默认其支持 AnyTLS，务必以 App Store 最新官方发布说明为准 |

### 当机场协议超出圈 X 边界时会发生什么？

很多用户买了主打 `Hysteria2` 或 `AnyTLS` 的平价机场后，满怀期待地配置了资源解析器导入圈 X，结果发现**导入后的节点列表要么直接为空，要么 50 条节点里只剩下了 3 条旧协议节点**。

这并不是资源解析器坏了，而是解析器在翻译订阅时，主动检测并丢弃了 Quantumult X 内核不支持的协议节点，防止写入无效语法导致整个配置报错无法启动。

**务实选型建议**：
- 如果你使用的主力机场是成熟稳定的 **IEPL / BGP 专线机场**，节点协议以 **Shadowsocks / Trojan / VMess** 为主，Quantumult X 依然是 iOS 上综合手感最优雅、可玩性最高的选择；
- 如果你的主力机场已经全面转向 **Hysteria2**、**AnyTLS** 或高频迭代的 **VLESS-Reality** 节点，或者你有很多自建新协议节点，不要强行用圈 X 硬扛——直接选用 [Shadowrocket](/clients/shadowrocket/) 或支持 Mihomo/Clash 生态的 [Stash](/clients/stash/)，才是尊重自己时间的理性决策。

---

## 六、网络活动（Network Activity）抓包与分流排障实战

比起盲目换配置、反复重启手机，学会看懂 Quantumult X 内置的 **网络活动（Network Activity）** 面板，你就能在 30 秒内定位几乎所有分流和重写故障。

### 1. 打开与筛选实时请求

在圈 X 主界面底部导航栏进入 **网络活动（或从风车页进入实时日志）**，顶部搜索框支持按域名、策略名、状态码或请求方法快速过滤。复现一次异常操作后，点开对应的单条连接记录，重点看清五个核心字段：
1. **URL / Host**：确认请求发往的精确域名和路径；
2. **DNS 解析耗时与结果**：看本地 DNS 解析用了多少毫秒、有没有超时，或者是不是解析到了一个离谱的海外 IP 导致国内 App 变慢；
3. **Rule（命中规则）**：一眼看穿它究竟命中了哪一条 `filter_remote` 或 `filter_local`（例如本该走 `🤖 AI 平台` 的域名却落到了 `final`，说明规则列表里漏了该域名）；
4. **Policy & Server（最终策略与落地节点）**：确认实际承载流量的具体节点名称，以及 TCP/TLS 握手耗时和总响应时间；
5. **Rewrite / HTTP 状态码**：如果该请求触发了某条去广告重写或 JS 脚本，页面会明确标注命中的重写规则与最终返回状态（如 `200`、`302` 或 `REJECT`）。

### 2. 三类高频排障演示

- **场景 A：某国内 App 图片加载不出来或按钮点击没反应**  
  在网络活动中搜该 App 域名，如果看到大片红色 `REJECT` 或 `reject-dict`，点开详情直接就能看到是哪一条去广告重写误杀了它。把那条重写规则注释掉，或者在 `[filter_local]` 顶部给该域名加一条高优先级 `direct` 放行即可恢复。
- **场景 B：ChatGPT / Claude 提示所在地区不可用**  
  在网络活动中搜 `openai`、`chatgpt` 或 `anthropic`，检查所有相关域名（包括静态资源和认证域名）的出站节点是否全部落在了美/日/新等支持地区。只要其中有一个关键接口漏走了香港节点或 `direct`，整套会话就会触发区域拦截。
- **场景 C：明明连上了高速节点，打开网页却总要卡顿 2 秒才出字**  
  点开任意一条慢请求详情，如果发现 **DNS 耗时** 独占了 1500ms 以上，而后续 TCP 连接只花了 40ms，立刻就能锁定锅在 `[dns]` 上游响应慢或超时，把 `[dns]` 换成国内低延迟 `doh-server`（腾讯 DoH / 阿里 DoH）并加上 `no-system` 通常瞬间丝滑。

---

## 七、内存控制（50MB 红线）、耗电优化与备份迁移

与所有 iOS 代理客户端一样，Quantumult X 的底层隧道进程同样运行在苹果系统严格管控的 `NEPacketTunnelProvider` 沙盒内，**一旦后台内存突破 50MB 的 Jetsam 警戒线，iOS 会瞬间强杀隧道进程**，表现为顶部 VPN 图标突然消失、正在看的视频或下载中断、几秒后自动重新拉起。

圈 X 自身底盘很省内存，绝大多数触发 50MB 闪断的案例，都是用户自己把配置堆得太臃肿造成的。坚持以下四条减法原则，你的圈 X 可以连续挂机数周稳如磐石：

1. **严控远程分流列表（`filter_remote`）体量**：不要把几十个互相重叠的去广告、隐私保护、全网分流列表全勾上。一套精简的 `ChinaMax` + `Apple` + 少量高价值业务（如 OpenAI / Claude / GitHub）规则集，总条数控制在几万条以内，内存占用极其健康；
2. **用无脚本重写替代重型 JS**：排查 `[rewrite_remote]` 中长期用不到的功能性重写（例如早就卸载的 App 的去广告脚本），果断设为 `enabled=false`；能用 `reject-200` / `reject-dict` 解决的绝不运行 JS 引擎；
3. **关闭非排障期间的重度抓包与冗余 MITM 域名**：每多解密一个高流量域名（特别是视频、直播或大图信息流域名），CPU 实时加解密与内存缓冲压力都会成倍增加，耗电也会显著上升；
4. **合理设置资源更新周期**：将 `server_remote`、`filter_remote`、`rewrite_remote` 的 `update-interval` 设为 `86400`（24 小时）或更长，避免后台频繁触发解析器脚本造成瞬时内存尖峰。

**备份与换机迁移**：在圈 X 设置页开启 **iCloud 同步** 后，主配置文件与自定义脚本会自动保存在私人 iCloud Drive 的 `Quantumult X` 文件夹中；建议每次大改配置前，顺手把当前 `.conf` 导出保存一份带日期后缀的本地副本，换新 iPhone 或不小心改崩语法时一秒回滚。

---

## 八、Quantumult X 高频故障排查清单

| 故障现象 | 常见根因 | 标准排查与解决步骤 |
| :--- | :--- | :--- |
| **导入机场订阅后节点列表为空，或只显示寥寥几条节点** | 未配置资源解析器 / 未开启 `opt-parser=true`，或机场节点协议超出了圈 X 支持边界 | 1. 核对 `[general]` 中 `resource_parser_url` 链接可正常访问；<br>2. 确认 `[server_remote]` 该条订阅末尾带有 `opt-parser=true`；<br>3. 检查机场节点协议是否为 Hysteria2 / AnyTLS 等圈 X 尚未原生支持的协议（不支持的节点会被解析器自动过滤丢弃）。 |
| **开启了 Rewrite 和 MITM，但去广告或重定向完全不生效** | 证书未在“证书信任设置”开启完全信任，或目标域名未列入 `[mitm]` 的 `hostname` | 1. 前往 iPhone `系统设置 -> 通用 -> 关于本机 -> 证书信任设置` 确认圈 X 根证书已打开绿色开关；<br>2. 检查对应重写的目标域名是否已正确加入 `[mitm]` 的 `hostname`；<br>3. 确认主界面顶部的重写开关和 MITM 开关均处于开启状态。 |
| **开启 MITM 后，某款银行、社交或大厂 App 提示无网络或闪退** | 触发了该 App 的 **SSL Pinning（证书固定）**，或去广告规则误杀其核心接口 | 先在圈 X 临时关闭 MITM 总开关验证；若关闭后立刻恢复，说明该 App 域名被误加入了 `hostname`，将其从 `[mitm]` 剔除（或使用 `-域名` 排除语法）即可。 |
| **策略页所有节点测速全是超时，但同一机场在电脑上正常** | 手机系统时间偏差、机场订阅过期，或 `server_check_url` 测试地址异常 | 1. 检查 iPhone `日期与时间` 是否开启自动设置；<br>2. 在 `[general]` 中确认 `server_check_url=http://www.gstatic.com/generate_204` 未被误改为不可达地址；<br>3. 点击“更新所有资源”拉取最新节点入口 IP，并核对机场剩余流量。 |
| **VPN 图标隔几分钟就闪烁重连，后台切回来就断流** | 同时挂载了过多超大远程分流/去广告重写，触发 **iOS 50MB 内存墙** | 暂时关闭所有 `rewrite_remote` 与超大去广告 `filter_remote`，观察稳定性；确认恢复后，精简合并规则列表，淘汰重型 JS 重写。 |
| **更新远程规则或解析器脚本时一直报错超时** | GitHub Raw 域名直连不稳定，拉取资源失败 | 先连上一条可用节点，再进入圈 X 设置点击 **更新所有资源**；或将 GitHub 规则链接替换为稳定的镜像源 / 自己托管的规则地址。 |
| **国内网站与 App 明显变慢，甚至定位漂移到海外** | 误将运行模式设为“全部代理”，或国内直连规则集未成功加载 | 1. 确认圈 X 主界面右上角运行模式为 **分流（Filter）**（彩色图标），而非 **全部代理（Proxy）**（黄色/红色全局图标）；<br>2. 检查 `[filter_remote]` 中的 `ChinaMax` 国内直连规则是否已开启并成功拉取，且 `[filter_local]` 底部保留了 `geoip, cn, direct`。 |

---

## 九、延伸阅读与相关条目

- 全面对比 iPhone 上所有主流付费与免费客户端：请阅读 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 需要全协议兼容（含 Hysteria2 / AnyTLS）与极简上手？请阅读 [Shadowrocket（小火箭）完整指南](/clients/shadowrocket/)。
- 习惯 Clash YAML 订阅与 Override 覆写？请阅读 [Stash 完整指南](/clients/stash/)。
- 深入了解各类订阅格式转换与客户端解析差异：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
- 排查更底层的协议握手失败、DNS 污染与线路抖动：请查阅 [机场故障排查完整指南](/troubleshooting/)。
