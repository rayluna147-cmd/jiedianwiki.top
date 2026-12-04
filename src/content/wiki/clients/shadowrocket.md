---
title: "Shadowrocket（小火箭）完整指南：订阅导入、分流配置、链式代理与排障"
shortTitle: "Shadowrocket 小火箭指南"
description: "iOS 平台装机量最高的代理客户端 Shadowrocket（小火箭）权威百科与实操手册，系统讲解多格式订阅导入、全局路由策略、自定义 .conf 分流规则、中转链式代理配置、按需连接与常见故障排查。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-09"
primaryKeyword: "Shadowrocket小火箭"
secondaryKeywords:
  - "小火箭使用教程"
  - "Shadowrocket分流配置"
  - "小火箭链式代理"
  - "Shadowrocket订阅更新失败"
  - "iOS小火箭路由模式"
answerFirst: "Shadowrocket（俗称“小火箭”）是 iOS / iPadOS 平台上协议兼容性最全面、入门门槛最低的闭源商业代理客户端（外区 App Store 买断价约 $2.99）。它采用自研核心，通过 iOS Network Extension 实现系统级流量接管，不仅原生支持 SS/SSR/VMess/Trojan 以及现代的 VLESS-Reality、Hysteria2 和 AnyTLS，还同时兼容 Base64、SIP008、Shadowrocket Conf 与部分 Clash YAML 订阅。日常使用只需“导入订阅 -> 全局路由设为配置 -> 按需替换为成熟分流规则”即可稳定运行。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Shadowrocket 为闭源商业软件，新协议参数及模块语法随 App Store 版本迭代更新，建议保持客户端为最新正式版。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Shadowrocket — App Store 官方应用页"
    url: "https://apps.apple.com/us/app/shadowrocket/id932747118"
    type: "official"
    note: "由 Shadow Launch Technology Limited 发布，记录定价、支持协议列表与版本历史。"
  - title: "Shadowrocket 官方帮助文档（内置及 FAQ 规范）"
    url: "https://shadowlaunch.com/"
    type: "official"
    note: "开发者官方网站与基础配置格式说明。"
faqs:
  - question: "Shadowrocket 的“全局路由”应该选配置、代理、直连还是场景？"
    answer: "95% 的日常场景应选择“配置（Config）”，即严格按照当前激活的 .conf 规则文件执行国内外智能分流；选择“代理（Proxy）”会将所有国内外流量强行送往海外节点（极度耗费流量且拖慢国内 App）；选择“直连（Direct）”则所有流量不走代理；选择“场景（Scene）”可根据 Wi-Fi SSID 或蜂窝网络自动切换不同路由策略与节点。"
  - question: "为什么我用小火箭测速（连通性测试）显示有毫秒延迟，但打开网页还是没网？"
    answer: "首先请进入“设置 -> 延迟测试方法”，将默认的 TCP 改为 CONNECT（或 HTTP 真连接测试），因为纯 TCP 握手通畅不代表节点实际能正常解密转发；其次检查全局路由是否误选了“直连”；最后排查本地配置文件是否损坏，或节点服务器端口/系统时间是否存在异常。"
  - question: "Shadowrocket 支持直接导入机场的 Clash 订阅吗？"
    answer: "新版 Shadowrocket 已具备对标准 Clash YAML 订阅的兼容解析能力，可以直接提取其中的节点列表。但需要注意，它并不会完整接管 Clash 复杂的策略组（proxy-groups）逻辑，而是倾向于将节点展平并配合小火箭自身的 .conf 分流文件工作。如果你机场提供“通用订阅（Base64）”或“Shadowrocket 专用订阅”，优先使用这两者更稳定。"
  - question: "小火箭里如何配置链式代理（前置机场节点 + 落地住宅 IP）？"
    answer: "在 Shadowrocket 中实现链式代理非常直观：先将你的落地节点（如原生/家宽/住宅 IP 节点）添加到节点列表，点击该落地节点右侧的感叹号图标进入编辑页，找到“代理通过（Proxy）”选项，选择一条高速稳定的机场中转节点保存。连接时只需选中这个落地节点，流量就会先经由机场中转，再由落地节点出口访问目标网站。"
  - question: "更换新 iPhone 后，Shadowrocket 需要重新花钱购买吗？"
    answer: "不需要。Shadowrocket 是一次性买断制软件，购买记录绑定在你的外区 Apple ID 上。在新 iPhone 的 App Store 登录同一个已购外区 Apple ID，搜索 Shadowrocket 点击云朵图标即可免费重新下载；节点订阅与自定义配置可通过开启 iCloud 同步或在“设置 -> 备份”中导出恢复。"
relatedPaths:
  - "/clients/"
  - "/clients/ios/"
  - "/clients/stash/"
  - "/clients/quantumult-x/"
  - "/ip/residential/"
  - "/protocols/vless/"
  - "/troubleshooting/"
---

## 一、定位与架构：为什么小火箭是 iOS 生态的常青树

在 iOS 代理客户端阵营中，`Shadowrocket`（中文社区通称“小火箭”）是一款极为特殊的存在：它的定价（约 \$2.99）远低于 `Quantumult X`、 `Loon` 和 `Surge`，却保持着全平台最快的新协议跟进速度和最广泛的机场面板适配度。

从技术架构拆解，我们需要明确它的四个实体属性：
- **实体类型**：iOS / iPadOS（及 Apple Silicon Mac 兼容运行）平台的**闭源商业 App**。
- **底层内核**：开发者自研的闭源网络核心，通过苹果 `Network Extension (NEPacketTunnelProvider)` 接管整机流量，在 iOS 严格的 **50MB 后台内存墙** 内表现极其克制。
- **协议覆盖**：支持传统 `Shadowsocks / SSR / VMess / Trojan`，同时原生跟进了 `SS-2022`、`VLESS (XTLS-Vision & Reality)`、`Hysteria2`、`TUIC`、`WireGuard`、`SSH` 以及新一代 `AnyTLS` 协议。
- **配置格式**：同时支持单节点 URI 链接、通用 Base64 订阅、SIP008、Clash YAML（节点提取兼容）以及自有的 INI 风格 `.conf` 规则配置文件。

---

## 二、标准入门流程：订阅导入与基础必调参数

### 1. 导入机场订阅的三种方式
1. **一键拉起导入**：在 Safari 浏览器登录机场后台，点击“一键导入 Shadowrocket”（本质是触发 `sub://` URL Scheme），系统会自动跳转小火箭并完成订阅添加。
2. **手动粘贴订阅链接**：点击小火箭首页右上角 `+` 号 -> `类型` 选择 **Subscribe（订阅）** -> 在 `URL` 栏粘贴机场提供的通用订阅地址（若机场提供多条链接，优先选 Shadowrocket 专用或通用 Base64 链接）-> 填写备注名称 -> 点击右上角保存。
3. **扫描二维码**：适合自建单节点（如 `vless://` 或 `hy2://`）快速导入，点击首页左上角扫码图标即可。

### 2. 新装必改的四项关键设置
导入订阅后，不要急着直接长时间挂机，建议先进入底部 **设置（Settings）** 完成四项调优：
- **订阅自动更新**：进入 `设置 -> 订阅`，开启 **打开时更新** 与 **自动后台更新**，避免机场更换入口 IP 后节点全红。
- **真连接测速方法**：进入 `设置 -> 延迟测试方法`，将默认的 `TCP` 改为 **CONNECT**。纯 TCP 仅检测服务器端口是否开放（在被干扰或密码错误时依然会返回低延迟假象），而 `CONNECT` 会真实经过加密握手并请求测试 URL，结果更可信。
- **全局路由模式**：返回首页，确保 **全局路由** 设为 **配置（Config）**，切勿长期停留在“代理（全局）”模式。
- **关闭冗余日志与按需处理 IPv6**：在 `设置 -> TUN / 隧道` 中，若你的蜂窝网络启用了 IPv6 但机场节点不支持，建议将 `包含所有网络` 保持默认、关闭不必要的 `IPv6 支持` 以消除网页首包卡顿。

---

## 三、规则引擎深析：理解 Shadowrocket 的 `.conf` 分流配置

小火箭内置的 `default.conf` 规则极其精简，仅包含基础的 GeoIP 兜底，对很多国内 CDN、苹果服务、流媒体和 AI 平台的精细分流并不完善。理解 `.conf` 文件的结构，能让你轻松定制或审查任何社区分流规则。

一个标准的 Shadowrocket `.conf` 配置文件采用类 INI 分段结构，核心由 `[General]`、`[Rule]`、`[URL Rewrite]` 和 `[MITM]` 组成：

```ini
# Shadowrocket 精简生产级分流配置示例 (.conf)
[General]
bypass-system = true
skip-proxy = 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local, captive.apple.com
tun-excluded-routes = 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/4, 255.255.255.255/32
dns-server = https://doh.pub/dns-query, https://dns.alidns.com/dns-query
fallback-dns-server = system
ipv6 = false
prefer-ipv6 = false
dns-direct-system = false
icmp-auto-reply = true
always-reject-url-rewrite = false
private-ip-answer = true

[Rule]
# 1. 广告与隐私追踪拦截（按需精简，避免触发 50MB 内存墙）
DOMAIN-SUFFIX,doubleclick.net,REJECT

# 2. 强制走代理的高价值海外服务与 AI 平台
DOMAIN-SUFFIX,openai.com,PROXY
DOMAIN-SUFFIX,chatgpt.com,PROXY
DOMAIN-SUFFIX,anthropic.com,PROXY
DOMAIN-SUFFIX,claude.ai,PROXY
DOMAIN-SUFFIX,google.com,PROXY
DOMAIN-SUFFIX,github.com,PROXY
DOMAIN-SUFFIX,youtube.com,PROXY

# 3. 引入远程规则集（RULE-SET），自动维护国内外列表
RULE-SET,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/Apple/Apple.list,DIRECT
RULE-SET,https://raw.githubusercontent.com/blackmatrix7/ios_rule_script/master/rule/Shadowrocket/ChinaMax/ChinaMax_Domain.list,DIRECT

# 4. 局域网与国内 IP 兜底（注意加上 no-resolve 防止海外域名在本地触发 DNS 泄露）
IP-CIDR,192.168.0.0/16,DIRECT,no-resolve
IP-CIDR,10.0.0.0/8,DIRECT,no-resolve
GEOIP,CN,DIRECT,no-resolve

# 5. 最终兜底策略（白名单模式：未命中直连规则的流量统一走代理）
FINAL,PROXY
```

### 白名单分流 vs 黑名单分流怎么选？
- **白名单模式（`FINAL,PROXY`，即“绕过大陆”）**：规则先放行明确的中国大陆域名与 `GEOIP,CN`，其余所有未识别流量默认走 `PROXY`。优点是访问冷门海外网站、新上线 AI 工具或学术站点从不漏网；缺点是极少数新注册的国内小网站可能误走代理。**绝大多数用户推荐此模式。**
- **黑名单模式（`FINAL,DIRECT`，即“仅代理常见海外”）**：只把列表里的海外大站（Google、YouTube、X 等）送入 `PROXY`，其余全部直连。优点是国内访问绝对纯净、极省机场流量；缺点是遇到冷门海外站点必须手动加规则。

---

## 四、高阶实战：链式代理（前置中转 + 落地住宅 IP）

在跨境电商、海外账号运营、流媒体解锁或降低 AI 平台风控的场景中，用户经常拥有一个高纯净度的自建落地节点（如 [住宅 IP / 家宽 IP](/ip/residential/)），但该节点从国内直连延迟极高甚至丢包严重。此时，利用 Shadowrocket 内置的 **链式代理（Chained Proxy）** 功能，可以完美实现“机场专线中转加速 + 独享落地 IP 出口”。

### 配置步骤
1. **准备两条节点**：
   - **前置节点（入口/中转）**：一条来自优质机场的 [IEPL / BGP 中转节点](/routes/relay/)（例如“香港 IEPL 01”或“美国优化中转”），确保国内直连低延迟、不丢包。
   - **落地节点（出口）**：你的独享原生/住宅 IP 节点（例如自建的 SOCKS5 / Shadowsocks / VLESS-Reality 节点）。
2. **绑定代理链**：
   - 在小火箭首页找到**落地节点**，点击其右侧的 `ⓘ` 详情图标。
   - 向下滚动找到 **代理通过（Proxy）** 选项，点击进入并选择刚才准备好的**前置机场节点**。
   - 点击右上角保存。
3. **启用并验证**：
   - 返回首页，直接选中**落地节点**并开启连接开关。
   - 此时真实流量路径为：`iPhone -> 机场前置节点 -> 独享落地节点 -> 目标网站`。
   - 打开 IP 检测网站验证出口 IP 是否已变为落地节点 IP，同时感受延迟是否显著低于直连落地。

> **注意事项**：部分基于 UDP 的协议（如 Hysteria2）作为前置节点转发某些特殊落地协议时，可能会遇到 UDP 转发受限问题。链式代理最稳妥的组合是 **前置节点采用 TCP 承载的 Trojan / Shadowsocks / VLESS，落地节点采用 SOCKS5 / SS / VLESS**。

---

## 五、实用进阶功能：场景路由、模块与局域网共享

1. **场景路由（Scene）与按需连接（On-Demand）**：
   - 在 `设置 -> 按需连接` 中开启该功能后，可配置“蜂窝网络自动开启代理”、“连接到公司/家里指定 Wi-Fi（已部署软路由）时自动关闭代理”，彻底告别手动切换开关。
2. **模块（Modules）轻量化覆写**：
   - 类似 Surge 的模块机制，小火箭支持在 `配置 -> 模块` 中挂载 `.sgmodule` 文件，在不改动主 `.conf` 的前提下叠加去广告规则、特定站点重写或自定义 Host。但务必谨记 iOS **50MB 内存墙**，模块切忌贪多。
3. **局域网代理共享**：
   - 进入 `设置 -> 代理 -> 代理共享`，开启 **启用共享**。同一 Wi-Fi 下的 Switch、PS5 或电脑只需将 HTTP/SOCKS5 代理指向页面显示的 iPhone 局域网 IP 和端口（默认 `1082`），即可共享小火箭的代理通道。

---

## 六、Shadowrocket 常见故障深度排查清单

| 故障现象 | 根因分析 | 解决步骤 |
| :--- | :--- | :--- |
| **更新订阅提示“请求超时”或“SSL 错误”** | 机场订阅域名被本地运营商阻断，或证书过期 | 尝试切换 5G 蜂窝网与 Wi-Fi；先开启一个当前还能用的旧节点，再开启“代理更新订阅”拉取最新列表；若仍失败，联系机场获取最新防屏蔽备用订阅域名。 |
| **开启连接后顶部 VPN 图标闪退** | 挂载了过大的规则集/模块触发 iOS 50MB 内存墙，或 `.conf` 存在语法错误 | 在“配置”页临时切回内置 `default.conf` 测试；禁用所有第三方模块；若恢复正常，则逐一精简超大规则集。 |
| **所有节点测速均为“超时”** | 手机系统时间错误、订阅已过期/流量耗尽，或测速 URL 被拦截 | 检查 `设置 -> 通用 -> 日期与时间` 是否开启“自动设置”；进入小火箭 `设置 -> 延迟测试方法`，更换测试 URL（如 `http://www.gstatic.com/generate_204`）；登录机场面板核对剩余流量。 |
| **ChatGPT / Claude 提示地区不可用或风控** | 当前所选节点 IP 被风控，或 AI 域名未命中代理规则导致走直连 | 确认 `.conf` 中 `openai.com`、`chatgpt.com`、`anthropic.com`、`claude.ai` 均指向 `PROXY`；切换至新加坡、日本或美国等支持地区的节点；开启无痕模式或清理 App 缓存重试。 |
| **部分国内 App（如银行、打车、国内视频）加载极慢** | 误将全局路由设为了“代理”，或远程 `ChinaMax` 直连规则下载失败 | 将首页全局路由改回 **配置**；在“配置”页点击当前 `.conf` 旁的 `ⓘ` -> `更新远程规则`，确保国内直连列表已成功缓存到本地。 |

---

## 七、延伸阅读与相关条目

- 对比 iPhone 上所有主流付费与免费方案：请阅读 [iPhone / iOS 机场客户端完整指南](/clients/ios/)。
- 想在 iPhone 上直接沿用电脑端 Clash YAML 订阅？请阅读 [Stash 完整指南](/clients/stash/)。
- 需要更强的 MITM 抓包与脚本重写能力？请阅读 [Quantumult X 完整指南](/clients/quantumult-x/)。
- 遇到更广泛的网络断流或 DNS 污染问题？请查阅 [机场故障排查完整指南](/troubleshooting/)。
