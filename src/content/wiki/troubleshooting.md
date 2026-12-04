---
title: "机场故障排查完整指南：订阅失效、节点超时、DNS 污染与系统代理排障树"
shortTitle: "机场故障排查指南"
description: "工程级机场与代理客户端故障排查手册：按“本地网络 → 订阅拉取 → 客户端内核与时间 → 节点握手 → DNS 污染与分流 → 系统代理/TUN 冲突”六层排障树定位问题，附带可直接执行的 CLI 诊断命令与 Mihomo DNS 修复配置。"
category: "troubleshooting"
sectionCode: "07"
entryCode: "TRB-01"
primaryKeyword: "机场故障排查"
secondaryKeywords:
  - "机场连不上怎么办"
  - "订阅更新失败"
  - "节点全部超时"
  - "Clash无法上网"
  - "DNS污染排查"
answerFirst: "面对“机场突然连不上”或“节点全红”，切忌盲目重装系统或反复卸载客户端。按工程排障树从近到远逐层隔离即可在 5 分钟内锁定根因：1) 关掉代理测本地宽带是否通畅；2) 核对系统时间误差与客户端内核是否过旧；3) 区分“订阅拉取失败（面板域名受限）”与“节点握手超时（入口/端口波动）”；4) 检查客户端日志中的 DNS 解析与分流命中；5) 排查浏览器代理插件、安全软件或残留 TUN 虚拟网卡冲突。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "Mihomo (Clash Meta) DNS 与 Fake-IP 排障规范"
    url: "https://wiki.metacubex.one/config/dns/"
    type: "official"
    note: "Fake-IP、Redir-Host、nameserver-policy 与防止 DNS 泄漏/污染的官方配置标准。"
  - title: "RFC 8484: DNS Queries over HTTPS (DoH)"
    url: "https://datatracker.ietf.org/doc/html/rfc8484"
    type: "official"
    note: "加密 DNS 解析防止 UDP 53 端口明文劫持与污染的底层协议规范。"
  - title: "节点志订阅格式与客户端兼容性研究"
    url: "https://jiedianwiki.top/research/subscription-compatibility/"
    type: "editorial"
    note: "解析订阅解析失败、旧内核不支持新协议导致的空节点与报错问题。"
faqs:
  - question: "电脑昨天还好好的，今天关掉代理后连国内网页都打不开了，怎么回事？"
    answer: "这是最典型的“异常退出导致系统代理残留”。当代理客户端崩溃、被杀毒软件强杀或直接强制关机时，操作系统网络设置里还残留着 127.0.0.1:7897 的代理地址，而本地监听端口已经关闭。解决方法：重新打开客户端正常关闭“系统代理”开关，或手动进入 Windows“设置 → 网络和 Internet → 代理”关闭“使用代理服务器”。"
  - question: "点击“更新订阅”一直提示 failed to fetch / EOF / TLS handshake timeout，怎么办？"
    answer: "这说明你的本地宽带暂时无法直接访问机场的订阅域名（而非所有节点都挂了）。解决方法有三个：1) 如果现有节点里还有能通的，先连上一个可用节点，在客户端勾选“通过代理更新订阅”；2) 登录机场最新官网（或防失联页）复制新的备用订阅域名；3) 检查是否把订阅链接复制残缺或前后多出了空格。"
  - question: "为什么所有节点测速都是 Timeout，但别人说这家机场没挂？"
    answer: "高概率是以下四个本地原因之一：1) 电脑/手机系统时间与标准时间相差超过 90 秒（TLS/VMess 会直接拒绝握手）；2) 客户端内核版本过旧，不支持服务商新切换的 VLESS-Reality、Hysteria2 或 AnyTLS 协议；3) 套餐流量已用尽或已过期；4) 测速 URL（如 gstatic 204）被拦截，需实际访问网页验证。"
  - question: "网页打得开，但终端里的 git / npm / pip / curl 全部超时，是什么原因？"
    answer: "因为你只开启了“系统代理（System Proxy）”，而绝大多数命令行工具默认不会读取操作系统的 HTTP 代理设置。解决方法：要么在客户端开启 TUN 虚拟网卡模式，要么在当前终端手动导出 HTTP_PROXY 和 HTTPS_PROXY 环境变量指向客户端本地混合端口。"
  - question: "开启 TUN 模式后，访问公司内网、路由器后台（192.168.1.1）或国内网站反而变慢甚至打不开？"
    answer: "通常是 TUN 模式的 DNS 配置不当（例如把国内域名发给了海外加密 DNS 解析，导致 CDN 分配到海外节点）或私有网段（192.168.0.0/16、10.0.0.0/8）未加入跳过规则。正确配置 Mihomo 的 nameserver-policy（国内域名走国内 DoH，海外域名走海外 DoH）与 route-exclude-address 即可解决。"
relatedPaths:
  - "/airport-guide/"
  - "/clients/"
  - "/clients/clash-verge/"
  - "/clients/sing-box/"
  - "/protocols/"
  - "/routes/"
  - "/research/subscription-compatibility/"
featured: true
order: 6
---

代理网络一旦出现故障，表面症状往往只有一句话——“上不去网了”。但在这句话背后，可能隐藏着 **本地宽带断网、系统代理残留、订阅域名受阻、客户端内核不兼容、系统时间漂移、节点入口波动、DNS 污染、TUN 路由冲突** 等十几种截然不同的根因。

本手册按照网络分层模型构建了一套**自底向上、由近及远**的工程排障树。遇到问题时，不需要盲猜，顺着树状路径逐项排除即可快速定位。

---

## 一、机场故障六层排障树（总览）

```text
[故障现象：无法访问目标站点 / 节点全红 / 订阅报错]
  │
  ├─ Layer 1：关闭代理，国内普通网页能否打开？
  │    ├─ 否 ──> 检查本地宽带/Wi-Fi，并清理残留系统代理设置（127.0.0.1:xxxx）
  │    └─ 是 ──> 进入 Layer 2
  │
  ├─ Layer 2：账号状态与系统时间是否正常？
  │    ├─ 流量耗尽 / 套餐过期 / 触发审计封号 ──> 登录面板核查余额与公告
  │    ├─ 设备时间误差 > 90 秒 ──> 开启系统自动校准时间（NTP）
  │    └─ 均正常 ──> 进入 Layer 3
  │
  ├─ Layer 3：订阅能否正常拉取与解析？
  │    ├─ 拉取报错（EOF / Timeout / 403）──> 走现有节点代理更新 或 更换机场备用订阅域名
  │    ├─ 解析报错 / 节点为空 ──> 升级客户端内核（Mihomo / sing-box）或核对订阅格式
  │    └─ 正常 ──> 进入 Layer 4
  │
  ├─ Layer 4：单节点握手与跨网连通性（切换不同地区/协议节点）
  │    ├─ 仅个别地区超时 ──> 该落地机维护或单线路波动，切换其他地区节点
  │    ├─ 全节点超时但他人可用 ──> 检查防火墙/杀毒软件拦截、UDP QoS（针对 Hy2）或换手机 5G 交叉对比
  │    └─ 全节点且多网络均不可用 ──> 机场入口大面积维护或失联，启用备用机场
  │
  ├─ Layer 5：节点能通，但特定网站打不开或极慢（DNS 与分流层）
  │    ├─ 切到 Global 模式能开，Rule 模式不能开 ──> 分流规则缺失或域名未命中代理组
  │    ├─ 返回错误 IP（如 127.0.0.1 / 假海外 IP）──> 发生 DNS 污染，改用 Fake-IP + 加密 DoH 分流
  │    └─ 提示 403 / 验证码循环 / 地区不可用 ──> 出口 IP 风控或非目标地区原生 IP，更换清洁落地节点
  │
  └─ Layer 6：浏览器能开，但终端/游戏/部分 App 无法联网（接管层）
       └─ 系统代理仅覆盖浏览器 ──> 开启客户端 TUN 模式 或 在终端配置 HTTP_PROXY 环境变量
```

---

## 二、六类高频故障的症状、根因与精准修复

### 故障 1：关闭客户端后，全机彻底断网（连国内网站都打不开）

- **典型报错**：浏览器提示 `ERR_PROXY_CONNECTION_FAILED`。
- **根本原因**：代理客户端异常崩溃或被强杀，未自动清除操作系统注册表/网络配置里的 `127.0.0.1:7897`（或 `7890` / `10808`）系统代理条目。
- **修复命令 / 步骤**：
  - **Windows**：打开 `设置 → 网络和 Internet → 代理 → 手动设置代理`，点击关闭；或用 PowerShell 一键检查系统代理状态：
    ```powershell
    Get-ItemProperty -Path "HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings" | Select-Object ProxyEnable, ProxyServer
    ```
  - **macOS**：进入 `系统设置 → 网络 → 当前 Wi-Fi/以太网 → 详细信息 → 代理`，关闭 Web 代理（HTTP）、安全 Web 代理（HTTPS）与 SOCKS 代理。
  - **浏览器侧**：检查 Chrome / Edge 是否安装了 SwitchyOmega、ZeroOmega 等代理插件并锁死在某个旧端口上，将其切回“系统代理”或“直接连接”。

---

### 故障 2：订阅更新失败（`EOF` / `context deadline exceeded` / `403` / `Parse Error`）

订阅拉取本质上是一次普通的 HTTPS GET 请求，失败通常分两种情况：

| 报错特征 | 真实含义 | 对应解决办法 |
| :--- | :--- | :--- |
| `EOF` / `TLS handshake timeout` / `connection reset` | 机场当前订阅域名在你的本地宽带环境下被阻断或重置 | 1) 开启客户端“使用代理更新订阅”（前提是旧节点里还有能连的）；2) 登录机场最新官网或通知频道获取新订阅域名；3) 切手机热点更新一次 |
| `HTTP 403` / `HTTP 404` / `Invalid token` | 订阅链接被重置过、套餐过期、或 URL 复制不完整 | 重新登录机场后台复制完整订阅链接；确认套餐未过期 |
| `yaml: unmarshal errors` / `unsupported proxy type` | 客户端内核过旧，不认识订阅里的新协议（如 `vless`、`hysteria2`、`anytls`、`ss-2022`） | 升级至新版 [Clash Verge Rev](/clients/clash-verge/)（Mihomo 内核）、[sing-box](/clients/sing-box/) 或 [Shadowrocket](/clients/shadowrocket/)；详见 [订阅兼容性研究](/research/subscription-compatibility/) |
| 节点列表导入成功但数量为 0 | 下发了非目标客户端的格式（例如把 Base64 裸节点直接塞进要求 YAML 的旧版本） | 确认订阅链接参数（如 `&flag=clash` / `&flag=meta`）是否匹配当前客户端 |

---

### 故障 3：节点全部显示超时（Timeout），实际连不上

按以下优先级逐一排查，不要跳过第一步：

1. **检查系统时钟**：TLS 握手与 VMess 协议要求客户端与服务端时间差通常不得超过 **90 秒**。双系统（Windows + Linux）切换后极易出现 8 小时时区漂移。请手动点击一次系统“立即同步时间”。
2. **交叉验证本地网络（宽带 vs 手机 5G）**：如果家里的电信/移动宽带全红，切手机 5G 热点却秒通，说明问题出在**本地宽带 DNS、光猫/路由器防火墙或特定运营商对 UDP/某入口 IP 的临时 QoS**（例如 Hysteria2 在部分移动宽带晚高峰可能遭遇 UDP 限速，此时切换到 TCP 系的 Trojan / VLESS-Reality / SS-2022 即可恢复）。
3. **验证测速机制是否误报**：许多客户端默认用 `https://www.gstatic.com/generate_204` 测速。如果机场屏蔽了该 URL 或节点仅对特定探测包限速，面板会显示 Timeout，但实际打开网页完全正常。可尝试在客户端设置中将测速地址切换为 `http://cp.cloudflare.com/generate_204`。
4. **排查本地安全软件与端口占用**：确认客户端监听端口（如 `7897`）未被其他程序占用，且 Windows Defender 或第三方安全软件没有把 `mihomo.exe` / `sing-box.exe` 拦截在防火墙外。

---

### 故障 4：DNS 污染、DNS 泄漏与国内网站变慢

**典型症状**：
- 代理已开启，但访问某些海外域名时浏览器提示 `ERR_CONNECTION_RESET` 或证书不匹配；
- 访问国内网站（如视频站、网盘、电商）反而变慢，或者图片加载极慢（因为国内域名被海外 DNS 解析到了海外 CDN 节点）。

**工程根因**：传统 UDP 53 端口明文 DNS 请求在跨境链路上极易被抢答返回虚假 IP（DNS 污染）；反之，如果把所有域名都丢给 `8.8.8.8` 解析，国内网站又会丢失本地 CDN 就近调度（EDNS 失效）。

**标准修复方案（Mihomo / Clash Meta 推荐 DNS 分流模板）**：

```yaml
dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "ntp.*.com"
    - "time.*.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  # 国内常规域名走国内加密 DoH，保障本地 CDN 速度
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
  # 海外/非中国域名走代理或海外加密 DNS，彻底杜绝污染
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    "geosite:geolocation-!cn":
      - https://dns.cloudflare.com/dns-query
      - https://dns.google/dns-query
```

---

### 故障 5：TUN 虚拟网卡模式异常与多工具冲突

开启 TUN 模式后出现断网、局域网打印机/NAS 连不上、或与公司 VPN/Docker 冲突，常见原因与对策如下：

- **禁止双 TUN 并行**：绝对不要同时开启商业 VPN（WireGuard/OpenVPN）、游戏加速器与代理客户端的 TUN 模式，系统默认路由（`0.0.0.0/0`）会被互相覆盖。
- **排除局域网与容器网段**：确保 `192.168.0.0/16`、`10.0.0.0/8`、`172.16.0.0/12`、`127.0.0.0/8` 命中 `DIRECT` 且不走 Fake-IP 劫持。
- **Windows 权限检查**：Clash Verge Rev 开启 TUN 前，必须先以管理员权限安装并启动 **Service Mode（服务模式）**；若卸载客户端后虚拟网卡残留，可在“设备管理器 → 网络适配器”中卸载残留的 `Meta` / `Wintun` 网卡后重启。

---

### 故障 6：网页能打开，但特定平台报 `403` / 验证码循环 / 地区受限

这通常**不是代理连不上，而是出口 IP 质量与分流地区不匹配**：
- **触发 Cloudflare 人机验证循环或 AI 平台拒绝服务**：说明当前共享落地 IP 的滥用评分过高，或你选中的地区（如香港）不在该服务的支持列表中。**解法**：切换到新加坡、日本、美国或台湾节点，优先选用风控更低的 [原生或家宽/住宅落地节点](/ip/native/)。
- **流媒体只显示自制剧**：当前节点为普通数据中心广播 IP，未获得目标区域的版权库解锁。需在客户端分流规则中将该流媒体域名单独指向支持解锁的地区分组。

---

## 三、工程师常用的 4 条 CLI 快速诊断命令

当你不确定问题出在“本地端口”“DNS 解析”还是“远端节点”时，直接打开终端运行以下四条命令即可拿到确凿证据（以本地代理端口 `7897` 为例）：

```bash
# 1. 验证客户端本地监听端口是否存活（返回 HTTP 200 说明代理链路完整通畅）
curl -I -x http://127.0.0.1:7897 --connect-timeout 8 https://www.google.com

# 2. 查看当前经代理出去的真实出口 IP、ASN 与归属地（排查地区不符与风控）
curl -s -x http://127.0.0.1:7897 https://ipinfo.io/json

# 3. 测量通过代理访问目标站点的各阶段耗时（DNS / TCP建连 / TLS握手 / 首包 TTFB）
curl -o /dev/null -s -x http://127.0.0.1:7897 \
  -w "dns:%{time_namelookup}s | connect:%{time_connect}s | tls:%{time_appconnect}s | ttfb:%{time_starttransfer}s | total:%{time_total}s\n" \
  https://github.com

# 4. 排查本地 DNS 解析是否返回异常私有/污染 IP
nslookup github.com
```

### 如何解读第 3 条命令的耗时输出？

- **`connect` 很高（> 1s）**：本机到机场国内入口的链路或入口负载存在严重拥堵。
- **`connect` 很快但 `tls` / `ttfb` 很高（> 2s）**：国内入口正常，但**跨境中转段或境外落地机到目标站点**严重丢包/过载。
- **全部很快但浏览器依然打不开**：问题出在浏览器自身（QUIC/HTTP3 干扰、旧插件接管、浏览器内置安全 DNS 冲突）——尝试在无痕模式下测试即可验证。

---

## 四、客户端日志高频报错词典（秒读报错含义）

在 Clash Verge Rev、sing-box 或 v2rayN 的 `Logs` 面板里，绝大多数报错都集中在以下 6 条常见日志中：

| 日志报错关键词 | 底层工程含义 | 第一优先级处理动作 |
| :--- | :--- | :--- |
| `i/o timeout` / `context deadline exceeded` | 客户端发出连接请求后在规定时间内未收到服务端回包 | 切换其他地区节点测试；若全节点如此，切手机热点排查本地宽带与防火墙 |
| `unexpected EOF` / `connection reset by peer` | 连接在握手或传输中途被远端服务端或中间网络链路强行断开 | 核对设备系统时间误差；更新订阅确认入口端口是否已变更；尝试由 UDP 协议切回 TCP 系协议 |
| `x509: certificate has expired / unknown authority` | TLS 证书校验失败（常见于系统时间错误、过期证书或本地拦截代理） | 立即校准操作系统日期与时间；排查是否开启了抓包工具（Fiddler/Charles）或企业网络 SSL 审计 |
| `connection refused` | 目标主机明确拒绝了该端口的 TCP 连接 | 机场该节点进程崩溃/维护中，或本地配置的代理端口（如 `7897`）尚未启动监听 |
| `no such host` | 域名 DNS 解析失败，无法拿到目标服务器的 IP 地址 | 检查节点入口域名是否失效，或核对 `proxy-server-nameserver` 是否配置了可达的国内 DNS（如 `223.5.5.5`） |
| `rejected` / `match REJECT` | 连接被客户端分流规则主动拦截，或触发了机场服务端审计规则 | 在连接日志中查看命中的具体规则；若是误杀正常域名，将其加入自定义直连/代理白名单 |

---

## 五、向工单或社区求助时，应该提供哪 4 项信息？

如果按上述六层排查后确认是服务商侧问题，提交工单时附上以下四项最小信息集，通常能一次性得到有效回复，而不是反复收到“请更新订阅试试”的模板答复：

1. **本地环境**：宽带运营商（电信/联通/移动）+ 所在大区（如华东/华南）+ 操作系统与客户端版本；
2. **精确故障时段**：例如“2026-12-04 21:10–21:40 晚高峰”；
3. **受影响范围**：是单节点、单地区（如仅日本节点），还是全节点均超时；
4. **客户端脱敏日志**：隐藏个人订阅 `token` 后，截取报错瞬间客户端的 `Logs` 片段或上述 `curl` 耗时输出。

如果是因为客户端版本过旧或初次配置遗漏导致的报错，建议回到 [新手机场配置总指南](/airport-guide/) 对照核查；若怀疑当前服务商出现长期大面积失联与跑路前兆，请及时阅读 [机场风险与替代方案研究](/research/risk-alternatives/) 做好备用切换。
