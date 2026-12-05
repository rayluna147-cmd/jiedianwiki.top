---
title: "Clash Meta 与 Mihomo 知识百科：Sniffer 域名嗅探、Fake-IP 与规则集机制"
shortTitle: "Clash Meta / Mihomo 百科"
description: "深度解析 Clash Meta 更名为 Mihomo 后的核心架构演进，拆解 Sniffer 域名嗅探原理、Fake-IP 与 Redir-Host 差异、六通道 DNS 防污染架构、MRS 二进制规则集（Rule-Providers）、dialer-proxy 链式代理及现代协议支持全景。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-08"
primaryKeyword: "Mihomo内核"
secondaryKeywords:
  - "Clash Meta是什么"
  - "Mihomo Sniffer域名嗅探"
  - "Fake-IP和Redir-Host区别"
  - "Mihomo MRS规则集"
  - "Clash内核演进"
answerFirst: "Mihomo（原名 Clash.Meta）是原版 Clash 与 Clash Premium 于 2023 年底停止维护后，由 MetaCubeX 社区接棒维护的主力开源代理内核（Go 语言编写）。它不是图形客户端，而是 Clash Verge Rev、CMFA、FlClash 等全平台 GUI 软件的底层引擎。Mihomo 的核心价值在于全面补齐了 VLESS-Reality、Hysteria2、TUIC、AnyTLS 等现代协议，并引入了 Sniffer 域名嗅探、高效 Fake-IP DNS 引擎以及 MRS 二进制规则集机制。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "Mihomo 处于活跃迭代中，部分实验性特性与配置字段可能在版本间演进，生产环境建议锁定稳定版（Stable Release）并参考官方 Wiki。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "MetaCubeX / mihomo 官方 GitHub 仓库"
    url: "https://github.com/MetaCubeX/mihomo"
    type: "official"
    note: "Mihomo 核心源码、发布版本（Releases）与变更日志。"
  - title: "虚空终端 Docs（Mihomo 官方文档）"
    url: "https://wiki.metacubex.one/"
    type: "official"
    note: "Mihomo 配置规范、Sniffer、DNS、TUN 与 Rule-Providers 官方权威文档。"
faqs:
  - question: "Clash Meta 和 Mihomo 是同一个东西吗？为什么要改名？"
    answer: "是的，Mihomo 就是原 Clash.Meta 的正式新名称。2023 年底原版 Clash 生态集中归档删库后，MetaCubeX 团队为了与旧品牌切割并持续维护开源社区，将内核更名为 Mihomo。现在所有主流 Clash 系客户端（如 Clash Verge Rev、FlClash、CMFA）内置的均为 Mihomo 内核。"
  - question: "Mihomo 是客户端软件吗？下载后为什么没有图形界面？"
    answer: "Mihomo 本身是一个命令行核心内核（Core / CLI），默认没有图形界面，仅提供运行时的配置解析、流量转发以及 RESTful 控制 API（可配合 Metacubexd、Zashboard、Yacd 等 Web 面板管理）。普通桌面或手机用户通常通过封装了 Mihomo 内核的 GUI 客户端（如 Clash Verge Rev、FlClash、CMFA）来使用它。"
  - question: "开启 Sniffer（域名嗅探）有什么作用？会不会影响性能？"
    answer: "当某些应用（如部分手机 App、游戏或使用自建 DoH 的浏览器）绕过本地 DNS 直接向目标 IP 发起连接时，代理内核原本只能看到一个纯 IP 地址，无法命中基于域名的分流规则。Sniffer 可以在握手阶段嗅探 TLS 的 SNI 字段、HTTP 的 Host 头或 QUIC 握手包，还原出真实域名再进行规则匹配。它仅检查连接建立时的前几个数据包，对吞吐量几乎没有感知损耗。"
  - question: "DNS 模式里的 Fake-IP 和 Redir-Host 该怎么选？"
    answer: "绝大多数场景推荐 Fake-IP。Fake-IP 会在客户端请求 DNS 时立即返回一个 198.18.0.0/16 段的虚假内网 IP，消除本地 DNS 解析等待，同时彻底规避本地 DNS 污染，将真实解析推迟到远程代理节点执行。只有在极少数依赖真实 IP 做本地校验的特殊软件（如部分 P2P 下载、内网联机或特定游戏反作弊）中，才需要通过 fake-ip-filter 将特定域名排除，或切回 Redir-Host。"
  - question: "Mihomo 中的 MRS 规则集和传统 YAML 规则有什么区别？"
    answer: "MRS（Mihomo Rule Set）是预编译的二进制域名/IP 规则文件，相比纯文本 YAML 规则，文件体积可缩小 70% 以上，启动加载从秒级压缩到毫秒级，在内存中也采用更紧凑的 Trie/Radix 结构存储，极大缓解了 OpenWrt 软路由与安卓手机的内存压力。"
relatedPaths:
  - "/clients/"
  - "/clients/clash/"
  - "/clients/clash-verge/"
  - "/clients/android/"
  - "/clients/sing-box/"
  - "/protocols/vless/"
  - "/research/subscription-compatibility/"
  - "/troubleshooting/"
---

## 一、历史脉络与实体定位：为什么必须区分 Mihomo 与 GUI 客户端

在中文网络代理讨论里，“Clash”这个词经常被混用，既有人拿它指代电脑上的图标软件，也有人拿它指代机场的 YAML 订阅格式。但一旦进入排障、写覆写配置或升级协议的深水区，**节点志 (NODE CODEX)** 建议你先把三个完全不同的工程实体分清楚：

1. **历史已归档内核**：包括开源的原版 `Clash` 和闭源但支持 TUN 的 `Clash Premium`。两者均已在 2023 年 11 月彻底停止维护并归档。它们不支持 VLESS、Hysteria2、TUIC、AnyTLS 等现代协议，规则引擎也没有 Sniffer 和 MRS 二进制规则集，继续停留在旧内核上只会导致越来越多的机场新节点无法导入或直接报错。
2. **现代主力开源内核 — Mihomo**：原名 `Clash.Meta`，由 MetaCubeX 社区基于 Go 语言接棒演进。在 2023 年底旧生态归档事件后，团队为了彻底切割历史包袱、保持开源社区持续迭代，将内核正式更名为 `Mihomo`。它本身只是一个没有窗口的命令行二进制程序（Core），负责全部硬核工作：协议加解密、本地入站监听（HTTP / SOCKS5 / Mixed / TUN / TProxy / Redirect）、内置 DNS 引擎、Sniffer 流量嗅探、规则树匹配、策略组调度以及健康探测。
3. **上层 GUI 客户端与 Web 面板（外壳）**：桌面端的 [Clash Verge Rev](/clients/clash-verge/)、Mihomo Party、FlClash，安卓端的 `CMFA（Clash Meta for Android）` 与 `FlClash`，以及路由器端的 `OpenClash`、`Nikki`、`ShellCrash`，本质上都是“套在 Mihomo 内核外面的操作壳”。客户端通过启动内核进程，再调用内核暴露的 **External Controller RESTful API**（常见默认端口如 `9090` 或 `9097`）来读取实时连接、切换策略组节点、触发测速和拉取日志。

理解这层“内核与外壳解耦”的关系非常实用：
- 当某天你发现某个新协议节点导入失败，先查的不是界面版本，而是**底层 Mihomo 内核版本号**；
- 当你在 OpenWrt 软路由或无桌面 Linux 服务器上裸跑 Mihomo 时，只需要配置好 `external-controller` 和 `secret`，就能直接用浏览器访问 `Zashboard`、`Metacubexd` 或 `Yacd-meta` 这类静态 Web 面板远程管理整台网关的流量分流。

---

## 二、协议支持全景：相比旧版 Clash 的代际跨越与链式代理

2023 年之后，网络传输环境与抗特征检测的需求快速变化，传统明文特征明显或单一 TCP 承载的旧协议在弱网和高压审查环境下越来越吃力。Mihomo 能够成为 Clash YAML 生态唯一的事实继任者，核心原因在于它几乎打通了全系现代代理协议，并且把协议能力无缝接入了统一的策略组与规则引擎。

### 1. 协议能力代际对比表

| 协议类别 | 旧版 Clash Premium（已归档） | Mihomo（原 Clash.Meta） | 关键技术细节与工程价值 |
| :--- | :---: | :---: | :--- |
| **Shadowsocks / SS-2022** | 仅旧版 SS | **完整支持（含 SS-2022）** | 支持 `2022-blake3-aes-128-gcm` 等 AEAD-2022 套件、严格时间戳防重放与 `udp-over-tcp` |
| **VMess / Trojan** | 支持 | **完整支持** | 兼容 `ws`、`grpc`、`h2`、`httpupgrade` 多种传输层，支持 uTLS `client-fingerprint` 浏览器指纹模拟 |
| **VLESS + Vision + Reality** | 不支持 | **原生支持** | 完整支持 `xtls-rprx-vision` 流控消除 TLS-in-TLS 嵌套特征，支持 Reality 免域名证书偷取目标指纹 |
| **Hysteria / Hysteria2** | 不支持 | **原生支持** | 基于 QUIC/UDP 打造，支持 Brutal 拥塞控制、弱网高吞吐抗丢包、Salamander 混淆与 `ports` 端口跳跃 |
| **TUIC v5** | 不支持 | **原生支持** | 基于 QUIC 的轻量化 0-RTT 代理协议，支持 `native` / `quic` 两种 UDP 转发模式与极低建连延迟 |
| **AnyTLS** | 不支持 | **原生支持（需较新版本）** | 针对 TLS-in-TLS 长度分布特征设计的现代填充协议，兼顾握手效率与连接复用 |
| **WireGuard / SSH** | 仅极有限支持 | **原生支持** | 可直接把自建 WireGuard 节点或 VPS 的 SSH 通道当成普通出站节点写进策略组，甚至充当链式代理落地 |

### 2. 现代传输细节：`client-fingerprint` 与 Hysteria2 端口跳跃

在 Mihomo 配置中，有两项极易被忽略但对实战稳定性影响极大的协议细节：
- **全局与节点级 TLS 指纹（`client-fingerprint`）**：Go 语言标准库 `crypto/tls` 发起的 TLS ClientHello 指纹与真实的 Chrome、Safari 浏览器存在明显差异。Mihomo 集成了 uTLS，通过在顶层配置 `global-client-fingerprint: chrome`（或在单个节点下指定 `client-fingerprint: chrome` / `firefox` / `safari` / `randomized`），可以把代理握手的 JA3/JA4 指纹伪装成主流桌面浏览器，大幅降低被精准识别的概率。
- **Hysteria2 多端口跳跃（`ports`）**：针对部分运营商对单一 UDP 端口长时间大流量实施 QoS 限速的现象，Mihomo 原生支持在 Hysteria2 节点里配置 `ports: 20000-40000` 和 `hop-interval: 30`，让客户端按间隔在服务端 DNAT 映射的端口范围内自动跳变，保持 QUIC 连接不断流的同时绕开单端口限速。

### 3. 弃用 `relay` 组，转向更灵活的 `dialer-proxy` 链式代理

早期 Clash 用户实现“机场中转 + 独享 [住宅 IP](/ip/residential/) 落地”需要建一个 `type: relay` 的策略组。但在 Mihomo 中，官方早已标记 `relay` 策略组为废弃状态，全面推荐使用节点级的 **`dialer-proxy`** 字段。

`dialer-proxy` 的优势在于颗粒度极细——它不仅能指向某一条具体节点，还能直接指向一个动态的策略组（例如 `🇺🇸 美国自动`）。只要前置机场的美国组自动测速切换到更快的入口，你的落地住宅 IP 就会自动跟着享受最快的入口通道，而且完全不影响其他普通节点的直连逻辑：

```yaml
proxies:
  - name: "🏠 美国住宅落地"
    type: socks5
    server: 203.0.113.45
    port: 10808
    username: "user"
    password: "pass"
    udp: true
    dialer-proxy: "🇺🇸 美国自动"   # 先经由机场美国中转组拨号，再连接落地出口
```

### 4. `smux` 多路复用与 `udp: true`：别盲目乱开的传输层选项

很多折腾党在翻看 Mihomo 文档时，看到 `smux`（基于 sing-mux 的连接多路复用）就习惯性把它全盘打开，以为能靠复用 TCP 连接大幅提速。但在真实网络环境中，盲目开启 `smux` 往往适得其反：
- **何时不要开 `smux`**：对于 **VLESS + XTLS-Vision**、**Hysteria2**、**TUIC** 这类本身已经针对嵌套特征或 QUIC 原生多路复用做过深度设计的协议，强行在外层再套一层 `smux` 不仅破坏 Vision 的流控特征消除，还会引发典型的 **TCP-over-TCP 队头阻塞**——只要外层单条 TCP 隧道丢了一个包，里面复用的几十个网页请求就会一起卡死等待重传；
- **何时可以考虑**：仅在节点延迟极高（如跨洲 250ms+ 直连）、单连接握手开销极其沉重，且服务端明确配合开启了同款 `smux` 协议（`h2mux` / `yamux`）与 `padding` 填充的 Shadowsocks / Trojan 场景下，才具备实测收益。
- **关于 `udp: true`**：Mihomo 中每个节点都可以单独控制是否转发 UDP 流量。除非你的机场入口明确禁止 UDP 转发，否则建议保持 `udp: true`，否则不仅所有基于 UDP 的游戏联机、Discord 语音和 Telegram 通话会直接哑火，现代网站的 HTTP/3（QUIC）握手也会被迫经历漫长的超时回退。

---

## 三、核心机制一：Sniffer（域名嗅探）如何拯救分流失效

在传统代理软件的设计假设里，规则引擎是这样知道“用户正在访问 `claude.ai`”的：操作系统先把 `claude.ai` 发给本地 DNS，内核记下这个域名与返回 IP 的对应关系，随后应用拿着 IP 建连时，内核再把 IP 翻译回 `claude.ai` 去匹配 `DOMAIN-SUFFIX` 规则。

但现代网络应用早已打破了这个理想假设。在真实使用中，至少有四种高频场景会让“纯靠 DNS 记域名”的传统机制彻底失效：
1. **浏览器或 App 内置独立 DoH**：Chrome、Firefox、Telegram 或部分手机 App 开启了自己的 DNS over HTTPS，根本不走系统 DNS，代理内核压根没见过它的域名查询，只收到一个裸 IPv4/IPv6 连接；
2. **客户端本地强缓存或硬编码 IP**：不少即时通讯、游戏客户端或 CDN SDK 会直接记住上次解析的 IP，甚至内置了 IP 列表直连；
3. **局域网透明代理跨设备缓存**：家里手机在外面用 5G 缓存了某个域名的 IP，回到家连上运行 Mihomo 的软路由 Wi-Fi 后直接拿旧 IP 发起连接；
4. **`Redir-Host` 遭遇 DNS 污染**：本地上游返回了被篡改的假 IP，导致基于 IP 的 `GEOIP` 规则彻底误判。

### 1. Sniffer 的底层解包逻辑

**Mihomo 的 Sniffer（域名嗅探）** 就是为了兜底这些“丢了域名信息”的流量而生的。当一条连接进入内核、但元数据里只有目标 IP（或强制开启了嗅探覆写）时，Sniffer 会短暂缓存并检视建连最开始的几个明文握手字节：
- **TLS 流量（默认 443、8443 等端口）**：解析 TLS ClientHello 握手包里的 **SNI（Server Name Indication）** 扩展字段；
- **HTTP 明文流量（默认 80、8080-8880 等端口）**：读取 HTTP 请求头里的 **Host** 字段；
- **QUIC 流量（基于 UDP 443，如 HTTP/3、YouTube 视频流）**：解包 QUIC Initial 加密帧（客户端初始包使用公开的协议盐值加扰，无需私钥即可解出内嵌的 TLS ClientHello），提取其中的 SNI 域名。

拿到真实域名后，Mihomo 会把这次连接的目标元数据替换为嗅探到的域名，重新扔回 `rules` 规则引擎匹配。整个过程只发生在连接建立的最初 1–2 个数据包上，一旦匹配完成并建立转发管道，后续海量加密业务数据完全不再经过嗅探逻辑，对吞吐量的影响几乎为零。

### 2. 关键配置字段逐一拆解

很多人照抄网上的 `sniffer` 配置却不知道每行参数到底干了什么，一旦遇到特殊软件断网就无从下手。核心字段的真实含义如下：

| 字段名 | 推荐设置 | 真实工程作用 |
| :--- | :---: | :--- |
| `enable` | `true` | 总开关，建议桌面端与软路由默认开启 |
| `force-dns-mapping` | `true` | 对走 DNS 映射（如 Redir-Host）进来的流量也强制执行嗅探，防止污染 IP 误导分流 |
| `parse-pure-ip` | `true` | 对压根没有经过本地 DNS 解析、直接拿纯 IP 发起的连接执行嗅探，这是挽救内置 DoH 与硬编码 IP 的关键开关 |
| `override-destination` | `true` | 嗅探到域名后，不仅用来匹配规则，还直接用域名替换发往远端节点的真实目标地址（让远端代理节点重新解析最就近的真实 IP，彻底绕过本地被污染的 IP） |
| `skip-domain` | 按需填写 | **极重要避坑字段**：指定哪些域名即使嗅探到了也不要覆写目标地址。典型代表是 `Mijia Cloud`（米家智能家居）、`+.push.apple.com`（苹果推送）、部分使用特殊域前置或双向证书校验的企业客户端 |
| `force-domain` | 按需填写 | 强制对某些特定域名启用嗅探覆写（例如某些走直连解析但需要强纠偏的域名，如 `+.v2ex.com`） |

### 3. 如何验证 Sniffer 是否真的生效？

打开上层客户端（如 Clash Verge Rev）或 Web 面板（Zashboard / Metacubexd）的 **连接（Connections）** 页面，点击某一条走 HTTPS 或 QUIC 的连接详情：
- 如果 `Host` 一栏原本显示的是纯 IP，而 `SniffHost` 字段准确显示出了域名（如 `api.github.com` 或 `claude.ai`），说明 Sniffer 已成功捕获并触发了基于域名的分流规则；
- 如果某个国内智能家居 App 或公司专有软件在开启 Sniffer 后突然连不上，就在日志或连接页找到它访问的域名，填进 `sniffer.skip-domain` 里重载配置，通常立刻恢复。

---

## 四、核心机制二：Fake-IP 与 Redir-Host 深度解剖与 DNS 防污染架构

在 Mihomo 的所有模块里，**DNS 是最容易配错、也最决定上网体感上限的核心引擎**。如果你经常觉得“节点延迟只有 30ms，但点开网页总要白屏转圈 2 秒”，或者“国内视频 App 经常缓冲卡顿”，十有八九不是节点不行，而是 DNS 模式和上游通道没配顺。

### 1. Fake-IP 与 Redir-Host 的底层工作流对比

| 对比维度 | Fake-IP 模式（绝大多数场景推荐默认） | Redir-Host 模式 |
| :--- | :--- | :--- |
| **DNS 响应机制** | 客户端询问 `google.com` 时，Mihomo 不去问任何上游 DNS，直接毫秒级从保留网段（默认 `198.18.0.1/16`）分配一个虚拟 IP 返回，并在本地内存建一张 `198.18.0.x <-> google.com` 映射表 | Mihomo 必须先向上游 DNS 查询 `google.com` 的真实 IP，拿到结果后再返回给操作系统 |
| **首包延迟表现** | **极低**：省掉了本地 DNS 往返等待，浏览器拿到假 IP 立刻发 TCP SYN，内核拦截后直接把域名送往远端节点 | **较高**：每次访问未缓存域名都要多经历一次本地或远端 DNS 解析往返 |
| **防 DNS 污染能力** | **极强**：对于命中代理规则的海外域名，本地自始至终压根不发起 DNS 查询，直接把域名交给远端海外节点去解析，从物理路径上杜绝本地污染与 DNS 泄露 | 高度依赖复杂的 `nameserver` 与 `fallback` 竞速过滤，配置稍有疏漏就会出现泄露或把污染 IP 缓存下来 |
| **兼容性副作用** | 少数软件对 `198.18.x.x` 敏感（如 STUN/TURN 语音打洞、NTP 授时、局域网 mDNS/AirDrop、部分游戏反作弊与国内连通性探针） | 几乎无应用层假 IP 兼容性问题 |
| **排障与补救方式** | 维护一份精准的 `fake-ip-filter` 白名单，让这些特殊域名绕过 Fake-IP 拿到真实 IP | 严格配合 `nameserver-policy`、`fallback-filter` 与 `sniffer` 纠偏 |

### 2. `fake-ip-filter` 为什么不能留空？

开启 Fake-IP 后，如果你发现 Windows 右下角网络图标莫名变成“无 Internet 访问”小地球、Discord/微信语音一直卡在连接中、或者 Mac 的隔空投送（AirDrop）搜不到附近设备，原因全部一样：**这些协议需要拿到真实 IP，而内核给了它们一个 `198.18.x.x` 假地址**。

把以下几类域名放进 `dns.fake-ip-filter`（让内核对它们强制返回真实 IP）几乎能消灭 99% 的 Fake-IP 副作用：
- **局域网与本地域名**：`*.lan`、`*.local`、`*.localhost`、`*.home.arpa`
- **系统网络连通性探针**：`+.msftconnecttest.com`、`+.msftncsi.com`、`connectivitycheck.gstatic.com`、`captive.apple.com`
- **NTP 时间同步服务**：`time.*.com`、`time.*.gov`、`time.*.apple.com`、`ntp.*.com`、`*.ntp.org.cn`
- **实时音视频与联机打洞（STUN）**：`+.stun.*.*`、`+.stun.*.*.*`、`+.stun.*.*.*.*`
- **常见国内游戏与本地认证回调**：`localhost.ptlogin2.qq.com`、`+.srv.nintendo.net`、`+.stun.playstation.net`、`xbox.*.microsoft.com`

### 3. 理清 Mihomo 的六大 DNS 通道，彻底告别国内 CDN 绕路

打开一份复杂的 Mihomo 配置，很多人会被 `default-nameserver`、`nameserver`、`proxy-server-nameserver`、`direct-nameserver`、`fallback`、`nameserver-policy` 六个字段绕晕。其实它们的分工极其清晰：

1. **`default-nameserver`（引导 DNS）**：只干一件事——解析你后面写的 DoH/DoT 域名（比如把 `dns.alidns.com` 解析成真实 IP）。因此这里**只能填纯 IP 地址**（如 `223.5.5.5`、`119.29.29.29`），填域名会陷入鸡生蛋死循环。
2. **`proxy-server-nameserver`（节点域名解析专用）**：专门用来解析机场节点的入口域名（比如 `hk01.example-airport.com`）。务必指向国内稳定低延迟 DNS（如腾讯 DoH 或阿里 DoH），确保机场入口解析到离你最近的国内中转 BGP/IEPL 入口 IP。
3. **`nameserver`（默认主查询池）**：国内直连流量与常规查询的主力 DNS。在 Fake-IP 模式下，因为海外域名不会在本地触发真实查询，直接把 `nameserver` 设为国内高速加密 DNS（`https://doh.pub/dns-query`、`https://dns.alidns.com/dns-query`）即可保证国内网站全部就近命中本土 CDN，绝不绕路。
4. **`direct-nameserver`（直连出站专用 DNS，新版 Mihomo 支持）**：专门给命中 `DIRECT` 规则的域名做最终真实解析。当你希望把 `nameserver` 配给海外 DNS、同时死保国内直连不绕路时，用它隔离国内解析最干净。
5. **`nameserver-policy`（按域名精确指定上游）**：最高优先级的“定向分流表”。比如把公司内网域名 `+.corp.internal` 强行指给公司内网 DNS `10.0.0.53`，或者把 `geosite:cn,private` 锁定给国内 DNS，其他走海外加密 DNS。
6. **`fallback` 与 `fallback-filter`（主要用于 Redir-Host）**：当 `nameserver` 返回的 IP 不在 `geoip:CN` 范围内（说明大概率是海外域名，国内上游返回的结果可能已被污染）时，丢弃 `nameserver` 结果，改采信 `fallback` 里配置的海外 DoH/DoT（如 `https://1.1.1.1/dns-query`、`https://dns.google/dns-query`）。注意：**在纯 Fake-IP 搭配 `no-resolve` 规则架构下，海外域名根本不走本地解析，其实完全不需要配置臃肿的 `fallback` 竞速，反而更省资源、更不容易泄露**。

---

## 五、核心机制三：Rule-Providers、MRS 二进制规则集与路由匹配

### 1. 为什么传统纯文本大 YAML 规则正在被淘汰？

早期机场订阅喜欢把几万条 `DOMAIN-SUFFIX`、`DOMAIN-KEYWORD` 和 `IP-CIDR` 规则直接平铺在单个 YAML 配置文件里。这在 16GB 内存的电脑上也许感觉不明显，但在只有 256MB–512MB 内存的 OpenWrt 软路由或内存受限的移动设备上简直是灾难：
- 订阅文件动辄 3–8 MB，每次更新下载慢且容易超时；
- 内核启动时解析几万行文本 YAML 耗时数秒，且在内存中膨胀出几十 MB 的字符串切片与哈希表，动辄触发 OOM 进程被杀。

### 2. Rule-Providers 与 MRS 二进制格式的降维优化

Mihomo 通过 **Rule-Providers（外部规则提供者）** 把“节点列表”和“分流规则”彻底解耦，并推出了专属的 **MRS（Mihomo Rule Set）** 预编译二进制格式：
- **体积骤降 70% 以上**：同样包含十几万条国内域名的 `cn` 规则集，纯文本 YAML 往往超过 2 MB，编译为 `.mrs` 二进制后仅数百 KB；
- **毫秒级加载与极低内存占用**：MRS 内部针对 `domain`（域名后缀树）与 `ipcidr`（前缀基数树）做了紧凑二进制编码，Mihomo 启动时无需逐行做 YAML 词法解析，直接反序列化进内存匹配树，加载耗时从秒级降到几十毫秒；
- **支持通过指定代理通道拉取更新**：在 `rule-providers` 中可以指定 `proxy: "🚀 节点选择"`，避免 GitHub Raw 在国内直连拉取失败导致规则集一直过期。

> 你也可以自己用命令行把本地维护的文本规则编译成 MRS：`mihomo convert-ruleset domain text my_domains.txt my_domains.mrs`，在公司内部或自建软路由里复用极其顺手。

### 3. 路由匹配顺序与 `no-resolve` 的致命细节

Mihomo 的 `rules` 列表严格遵循 **自上而下、首条命中即止（First Match）** 原则。新手写规则最容易踩的两个深坑如下：

1. **漏写 `no-resolve` 引发全局 DNS 泄露**：
   假设你的规则表里把 `GEOIP,CN,DIRECT` 放在了最后 `MATCH,PROXY` 之前，但**忘了在末尾加上 `,no-resolve`**。当你访问一个不在前面任何域名列表里的冷门海外网站（比如 `new-ai-startup.io`）时，内核走到 `GEOIP,CN,DIRECT` 这一行，为了判断这个域名的 IP 是不是中国大陆的，就会**强行在本地发起一次 DNS 查询**！这不仅平白增加延迟，还会把你的海外访问域名直接暴露给本地 DNS（DNS 泄露），甚至拿到污染 IP 导致误判。
   **铁律**：只要你是按域名分流为主、且启用了 Fake-IP，凡是写在 `MATCH` 之前的 `IP-CIDR`、`IP-CIDR6`、`GEOIP` 以及 `behavior: ipcidr` 的 `RULE-SET` 规则，**务必全部加上 `,no-resolve`**（只有本身就是纯 IP 发起的连接才会去比对 IP 规则，域名连接直接跳过交给最后的 `MATCH,PROXY` 发往远端解析）。
2. **善用逻辑组合规则（`AND` / `OR` / `NOT`）**：
   Mihomo 支持非常灵活的复合条件匹配。例如，你想把“来自局域网某台特定开发机 `192.168.1.50` 且目标端口为 `443` 的流量”定向送进某条独享线路，或者把“目标为 UDP 443 的 QUIC 流量直接拒绝以逼迫浏览器回退到更稳定的 HTTP/2 TCP”，都可以一行搞定：
   ```yaml
   rules:
     # 阻断代理目标上的 UDP 443 (QUIC)，缓解部分弱网/流媒体代理断流
     - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((GEOIP,CN,no-resolve)))),REJECT
     # 仅针对特定局域网设备走独立落地策略组
     - AND,((SRC-IP-CIDR,192.168.1.50/32),(DOMAIN-SUFFIX,openai.com)),🏠 独享落地
   ```

### 4. 高频规则类型性能差异与 `SUB-RULE` 子规则隔离

在编写自定义规则时，不同匹配算子的底层数据结构决定了它们的查找开销与误伤风险：
- **首选 `DOMAIN` 与 `DOMAIN-SUFFIX`**：底层基于哈希表与逆序域名 Trie 树，哪怕挂载十万条域名也能在微秒级完成精确查找，且边界清晰不会误伤；
- **慎用 `DOMAIN-KEYWORD` 与 `DOMAIN-REGEX`**：关键字匹配与正则表达式需要线性扫描规则集，既拖慢高并发时的路由匹配速度，又极易误杀无关域名（例如一条宽泛的 `DOMAIN-KEYWORD,google` 会把国内合法调用的某些中转回调或名称包含该字段的普通站点一并卷入代理）；
- **善用 `IP-ASN` 应对大厂动态 IP 段**：像 Telegram、Cloudflare、Netflix 这类服务经常在自家自治系统号（ASN）下轮换新 IP 段，逐条维护 `IP-CIDR` 极其费力，用 `IP-ASN,62041,PROXY,no-resolve` 配合本地 `GeoLite2-ASN.mmdb` 数据库即可一次性覆盖整片归属网络；
- **进阶利器 `SUB-RULE`（子规则表）**：当你在一台软路由上同时服务客厅电视、开发工作站和访客手机时，可以把不同内网来源的流量分别导流进各自的 `sub-rules` 子规则组（比如客厅 Apple TV 走独立流媒体规则树，开发机走独立 AI 与代码规则树），彻底避免所有设备共用一张冗长主规则表导致的策略打架。

---

## 六、策略组调度算法与 Proxy-Providers 架构

### 1. 四种主力策略组的真实行为差异

| 策略组类型 | 调度逻辑 | 最佳适用场景 |
| :--- | :--- | :--- |
| **`select`（手动选择）** | 完全由用户手工指定当前出站节点或嵌套子策略组 | 主入口组（`🚀 节点选择`）、业务分流组（`🤖 AI 专用`、`📺 流媒体`） |
| **`url-test`（自动测速择优）** | 按 `interval` 定期向 `url` 发起测试，自动切到延迟最低的节点；配合 `tolerance`（如 `50` ms）防止延迟微小波动引发频繁切换 | 地区自动组（`🇭🇰 香港自动`、`🇯🇵 日本自动`、`🇺🇸 美国自动`） |
| **`fallback`（故障转移）** | 严格按节点排列顺序优先使用第一条可用节点，只有当第一条测速超时失效时才顺延切到第二条 | 对出口 IP 稳定性要求极高（如 AI 账号、支付、远程 SSH 会话）且有主备两条线路的场景 |
| **`load-balance`（负载均衡）** | 将不同连接分摊到多个节点；强烈建议搭配 `strategy: consistent-hashing`（按目标域名哈希固定出口，避免同一网站多请求 IP 跳变触发风控），慎用 `round-robin` | 大规模并发爬虫、多线程批量下载或聚合多条小带宽节点 |

### 2. `unified-delay` 与 `tcp-concurrent` 到底怎么提升体感的？

- **`unified-delay: true`（统一延迟算法）**：旧版测速把“建立 TCP 握手 + TLS 握手 + 发送测试请求”的总耗时算在一起，导致 TLS 协议看起来比裸协议慢一倍，误导自动测速组选错节点。开启 `unified-delay` 后，内核在建连完成后再发送第二次真实 HTTP 探测并计算往返耗时，剔除了冷启动握手开销，不同协议节点之间的测速结果真正具备了横向可比性。
- **`tcp-concurrent: true`（TCP 并发竞速）**：当目标域名（或机场节点域名）解析出多个 IPv4/IPv6 地址时，传统串行模式如果第一个 IP 丢包，要干等超时才会试第二个。开启并发后，内核会同时向多个解析 IP 发起建连，保留最先握手成功的一条并立即丢弃其余连接，在多线 BGP 入口与大型海外站点上对首屏加载速度提升极为明显。

### 3. `proxy-providers` + `include-all` 实现零手工维护

如果你直接把机场订阅作为 `proxy-providers` 挂载进 Mihomo 配置（软路由与 Linux 原生部署最常用的方式），再配合策略组的 `include-all: true` 与 `filter` / `exclude-filter` 正则，就彻底告别了“机场增删一个节点就得重写整份 YAML”的苦力活：

```yaml
proxy-providers:
  main_airport:
    type: http
    url: "https://example-airport.com/api/v1/client/subscribe?token=YOUR_TOKEN"
    interval: 86400
    path: ./proxies/main_airport.yaml
    override:
      additional-prefix: "[专线A] "
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300
      lazy: true
```

### 4. `lazy: true` 与 `override`：多机场聚合的省流与防风控细节

很多玩家在聚合两三家机场、节点总数超过 150 条之后，会发现软路由或笔记本的后台网络活动一直不停，甚至莫名其妙收到机场的“高频测速异常连接提醒”。根源往往在于 `proxy-providers` 和 `url-test` 策略组里的两项精细参数没调好：
- **合理拉大探测间隔并开启 `lazy: true`**：对于 `url-test` 和 `fallback` 组，把 `interval` 设在 `300` 到 `600` 秒（5–10 分钟）已完全够用，切忌设成 `30` 秒高频狂扫；同时保持默认的 `lazy: true`，这样内核只会在该策略组真正有流量经过时才触发后台健康检查，长期闲置的冷门地区组不会白白唤醒所有节点做无意义的测速握手。
- **利用 `proxy-providers` 的 `override` 批量清洗与打标**：当同时引入两家以上机场时，它们很可能都把节点命名为 `香港 01`、`日本 02`，直接合并会产生重名冲突。在 `proxy-providers` 节点源下加入 `override` 块，无需写脚本就能批量给整家机场加上统一前缀（如 `additional-prefix: "[专线A] "`），或者一键把某家不支持 UDP 的老旧机场批量覆写为 `udp: false`、把某家机场的节点全部强行指定 `dialer-proxy` 或 `interface-name`，多源治理非常省心。

---

## 七、标准 Mihomo 生产级核心配置模板（带逐段工程注解）

下面这份配置整合了 `tun`、`sniffer`、`fake-ip dns`、`proxy-providers`、`mrs rule-providers` 以及地区正则分组，可以直接作为 Linux 桌面、服务器透明网关、OpenWrt 软路由的基准模板，也可以拆段放进 [Clash Verge Rev](/clients/clash-verge/) 的覆写配置中使用：

```yaml
# === 基础全局与性能参数 ===
mixed-port: 7890
allow-lan: false
bind-address: "*"
mode: rule
log-level: info
ipv6: false
unified-delay: true
tcp-concurrent: true
find-process-mode: strict
global-client-fingerprint: chrome
keep-alive-interval: 15

# Web 控制面板接口（可对接 Zashboard / Metacubexd）
external-controller: 127.0.0.1:9090
secret: "replace-with-strong-secret"

# 持久化保存上次手动选中的节点与 Fake-IP 缓存，重启内核不重置
profile:
  store-selected: true
  store-fake-ip: true

# === TUN 虚拟网卡模块 ===
tun:
  enable: true
  stack: mixed
  auto-route: true
  auto-detect-interface: true
  strict-route: true
  dns-hijack:
    - "any:53"
    - "tcp://any:53"
  route-exclude-address:
    - "192.168.0.0/16"
    - "10.0.0.0/8"
    - "172.16.0.0/12"
    - "100.64.0.0/10"

# === Sniffer 域名嗅探 ===
sniffer:
  enable: true
  force-dns-mapping: true
  parse-pure-ip: true
  override-destination: true
  sniff:
    HTTP:
      ports: [80, 8080-8880]
      override-destination: true
    TLS:
      ports: [443, 8443]
    QUIC:
      ports: [443, 8443]
  skip-domain:
    - "Mijia Cloud"
    - "+.push.apple.com"

# === Fake-IP 防污染 DNS 引擎 ===
dns:
  enable: true
  listen: 0.0.0.0:1053
  ipv6: false
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "localhost.ptlogin2.qq.com"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "time.*.com"
    - "ntp.*.com"
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
  proxy-server-nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query
  nameserver:
    - https://doh.pub/dns-query
    - https://dns.alidns.com/dns-query

# === 远程节点订阅源 ===
proxy-providers:
  AirportA:
    type: http
    url: "https://example-airport.com/subscribe?token=REPLACE_ME"
    interval: 86400
    path: ./proxies/airport_a.yaml
    health-check:
      enable: true
      url: https://www.gstatic.com/generate_204
      interval: 300

# === 策略组（动态正则筛选，免手工维护） ===
proxy-groups:
  - name: "🚀 节点选择"
    type: select
    proxies:
      - "🇭🇰 香港自动"
      - "🇯🇵 日本自动"
      - "🇸🇬 新加坡自动"
      - "🇺🇸 美国自动"
      - DIRECT
    include-all: true
    exclude-filter: "(?i)剩余|流量|到期|官网|套餐|过期"

  - name: "🤖 AI 专用"
    type: select
    proxies:
      - "🇺🇸 美国自动"
      - "🇯🇵 日本自动"
      - "🇸🇬 新加坡自动"
    include-all: true
    filter: "(?i)美|日|新|台|US|JP|SG|TW"
    exclude-filter: "(?i)香港|HK|剩余|到期|官网"

  - name: "🇭🇰 香港自动"
    type: url-test
    include-all: true
    filter: "(?i)香港|港|HK|Hong"
    url: https://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50

  - name: "🇯🇵 日本自动"
    type: url-test
    include-all: true
    filter: "(?i)日本|日|JP|Japan|Tokyo|Osaka"
    url: https://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50

  - name: "🇸🇬 新加坡自动"
    type: url-test
    include-all: true
    filter: "(?i)新加坡|狮城|SG|Singapore"
    url: https://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50

  - name: "🇺🇸 美国自动"
    type: url-test
    include-all: true
    filter: "(?i)美国|美|US|States"
    url: https://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50

# === MRS 二进制规则集 ===
rule-providers:
  private_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/private.mrs"
    path: ./ruleset/private_domain.mrs
    interval: 86400
  openai_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/openai.mrs"
    path: ./ruleset/openai_domain.mrs
    interval: 86400
  anthropic_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/anthropic.mrs"
    path: ./ruleset/anthropic_domain.mrs
    interval: 86400
  cn_domain:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/cn.mrs"
    path: ./ruleset/cn_domain.mrs
    interval: 86400
  cn_ip:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cn_ip.mrs
    interval: 86400

# === 最终路由表 ===
rules:
  - RULE-SET,private_domain,DIRECT
  - RULE-SET,openai_domain,🤖 AI 专用
  - RULE-SET,anthropic_domain,🤖 AI 专用
  - RULE-SET,cn_domain,DIRECT
  - RULE-SET,cn_ip,DIRECT,no-resolve
  - GEOIP,PRIVATE,DIRECT,no-resolve
  - MATCH,🚀 节点选择
```

### 模板关键工程意图逐项复盘

这套配置看似克制，但每一行都针对真实生产环境中的隐蔽痛点做了防守：
- **`profile.store-selected: true` 与 `store-fake-ip: true`**：保证内核重启或宿主机重开机后，你之前手动选定的 AI 专属节点不会重置回默认第一位，同时保留近期 Fake-IP 映射，减少唤醒瞬间的连接重建抖动；
- **`tun.strict-route: true`**：强制所有非排除网段的流量严格经由虚拟网卡路由，配合 `dns-hijack` 双协议（UDP 53 + TCP 53）封死系统的普通 DNS 逃逸通道；
- **极简双 `cn` 规则集收尾**：先用 `private_domain` 放行内网，再精准分流高价值海外业务（如 `openai_domain`、`anthropic_domain`），接着用体积仅几百 KB 的 `cn_domain.mrs` 与 `cn_ip.mrs` 兜底国内直连，最后用 `MATCH` 把全部未知海外新站点送往代理。哪怕遇到刚上线的新 AI 工具或冷门学术站，也不用天天手动补规则，同时内存占用和 CPU 消耗始终维持在极低水位。

---

## 八、Sniffer 与 Fake-IP 实战排障手册

很多用户把 Mihomo 配置跑起来之后，表面上能打开网页，但一碰到细节场景就会冒出各种怪毛病：微信语音连不上、Windows 右下角一直挂着无网络小地球、明明开了分流却在 DNS 泄露测试里看到了国内运营商 DNS、或者浏览器访问某些新站点突然报错。下面整理五类最常见的一线排障路径，帮你把底层黑盒彻底打开。

### 1. 用一条命令验证 Fake-IP 与 DNS 劫持是否真正生效

很多人以为配置文件里写了 `enhanced-mode: fake-ip`，系统就一定走上了 Fake-IP 链路，其实经常因为系统防火墙放行了 DoH、或者网卡 DNS 没被 `dns-hijack` 截获而悄然失效。打开终端运行一条最简单的诊断命令即可验明正身：

- 在 Windows PowerShell 或 macOS/Linux 终端执行 `nslookup google.com`（或 `dig google.com`）；
- **健康状态**：返回的 IPv4 地址应当落在 `198.18.0.0/16` 网段内（例如 `198.18.0.23`）。这说明操作系统的 DNS 请求确实被 Mihomo 截获并由 Fake-IP 引擎接管；
- **异常状态**：如果返回的是 `142.250.x.x` 这类真实海外 IP、或者干脆返回了一个完全不相干的污染 IP（如 `31.13.x.x`、`199.59.x.x`），说明你的 DNS 流量绕过了 Mihomo。此时优先检查三处：是否开启了 TUN 且配置了 `dns-hijack: ["any:53", "tcp://any:53"]`；浏览器设置里是否打开了“使用安全 DNS（内置 DoH）”；Windows 网卡属性里是否手动写死了第三方 DoH/加密 DNS 导致跳过 53 端口。

### 2. Fake-IP 导致特定软件、游戏或局域网服务失灵怎么修？

当你发现某款国内软件、游戏语音（STUN）、内网群晖 NAS、企业微信或苹果隔空投送在 Fake-IP 模式下表现异常时，不需要一怒之下全局退回 `redir-host`，只需做精准“摘除”：
1. 打开客户端或 Web 面板的 **连接（Connections）** 与 **日志（Logs）** 页面，复现一次故障；
2. 观察该软件刚刚请求了哪些域名（通常日志里会出现它请求某个域名后拿到了 `198.18.x.x`，紧接着在应用层报连接校验失败或超时）；
3. 把这些域名按通配符格式（`+.example.com` 表示匹配该域名及其所有子域名）追加到 `dns.fake-ip-filter` 列表中，重载内核，并顺手清理一次系统 DNS 缓存（Windows 执行 `ipconfig /flushdns`，macOS 执行 `sudo killall -HUP mDNSResponder`）。

此外，如果你在配置里开启了 `profile.store-fake-ip: true`，Mihomo 会把 `198.18.x.x` 的历史映射表持久化写进运行目录的 `cache.db` 文件中。如果某次大改配置、更换 `fake-ip-range` 网段后出现大量莫名其妙的旧域名串台，直接停掉内核删掉 `cache.db` 让它重新生成，往往立竿见影。

### 3. 开启 Sniffer 后依然分流错位或特定 App 断连的排查

Sniffer 并非万能药，在两类现代网络场景下容易出现边界行为：
- **Chrome / Firefox 的 ECH（Encrypted Client Hello）**：如果网站启用了 Cloudflare ECH 且浏览器自带的 DoH 获取到了 ECH 公钥配置，TLS ClientHello 里的真实 SNI 会被加密并伪装成公共外层域名（如 `cloudflare-ech.com`）。此时 Sniffer 只能嗅探到外层域名，无法还原真实的业务域名。解决办法是保证系统/浏览器关闭独立 DoH，让 DNS 统一经过 Mihomo 的 Fake-IP 引擎，这样内核在 DNS 阶段就已经知道了真实域名，压根不需要等 Sniffer 去猜。
- **使用特殊握手或域前置的国内 App / IoT 设备**：米家智能家居（`Mijia Cloud`）、部分银行安全控件或企业私有协议在 443 端口上传输非标准 TLS 或对目标 IP 有严格绑定，一旦 `override-destination: true` 把目标 IP 改成了嗅探域名重新解析，就可能被服务端拒连。遇到这类软件，把对应域名加入 `sniffer.skip-domain` 即可瞬间恢复正常。

### 4. 国内大厂站点打开缓慢、视频缓冲转圈的定位逻辑

出现“访问 Google 秒开，刷 B 站或淘宝反而转圈”的诡异现象，本质上都是**国内域名被海外 DNS 解析到了海外边缘节点（CDN 绕路）**，或者**国内流量误走了代理**。排查顺序固定为三步：
1. 在连接面板搜索该国内网站域名，看命中规则是不是 `DIRECT`。如果落到了 `MATCH` 走了代理，说明 `cn_domain` 规则集下载失败、过期或排在了某些宽泛代理规则之后；
2. 如果确实走了 `DIRECT`，但目标 IP 归属地显示在新加坡、美国或日本，说明你的 `dns.nameserver` 里混入了海外 DNS，或者 `dns.respect-rules` / `direct-nameserver` 配置不当导致国内域名被送去海外解析。把 `nameserver` 锁定为国内 DoH（如 `https://dns.alidns.com/dns-query`、`https://doh.pub/dns-query`）即可彻底消除绕路；
3. 如果本地宽带开启了 IPv6，但机场或本地运营商的 IPv6 路由质量极差，也可能拖慢双栈网站首屏，此时把配置中的 `ipv6: false` 与 `dns.ipv6: false` 同时关闭再测，通常会有立竿见影的改善。

### 5. `external-controller` 暴露与内核运行安全红线

很多 Linux 服务器与软路由教程为了图省事，习惯把配置文件里的外部控制端口写成 `external-controller: 0.0.0.0:9090`，而且把 `secret` 留空。这在公网环境或不受信任的局域网里属于极其危险的配置失误：
- Mihomo 的 External Controller API 拥有极高权限——不仅能读取你当前的实时访问记录、所有节点的明文服务器地址与策略组状态，还能直接通过 `PUT /configs` 接口让内核加载任意本地或远程配置文件；
- **安全规范**：桌面端单机使用时，务必将监听地址锁死在 `127.0.0.1:9090`（绝不监听 `0.0.0.0`），同时设置高强度随机 `secret` 密钥；软路由因需局域网管理必须监听局域网网卡时，也必须设置强密码 `secret`，并在防火墙上严格禁止 WAN 口入站访问 `9090` 端口。

---

## 九、Linux 服务端与 OpenWrt 软路由原生部署要点

除了通过桌面客户端间接调用，大量工程用户会直接在 Linux 服务器、树莓派或 OpenWrt 旁路由上裸跑 Mihomo 二进制。这类无界面环境有四条极具价值的实战经验：

1. **上线前务必用 `-t` 做语法预检**：改完 `/etc/mihomo/config.yaml` 后，绝对不要直接 `systemctl restart mihomo` 赌运气。先跑一遍 `mihomo -d /etc/mihomo -t`，内核会校验全部 YAML 缩进、规则引用的策略组名是否存在以及规则集格式是否合法，确认输出 `configuration file ... test is successful` 再重启服务，避免改错一行导致全屋断网。
2. **Linux `systemd` 最小权限托管**：在 Linux 桌面或服务器上用 `systemd` 托管 Mihomo 且需要开启 TUN 时，不一定非要全程以高危 `root` 身份裸奔。可以在 `mihomo.service` 单元中配合 `AmbientCapabilities=CAP_NET_ADMIN CAP_NET_BIND_SERVICE CAP_NET_RAW` 赋予专用低权限用户仅够创建虚拟网卡和绑定端口的内核能力，兼顾系统安全与 TUN 正常接管。
3. **软路由上的 TProxy vs TUN 取舍与 `dnsmasq` 联动**：在 Linux / OpenWrt 网关场景中，`TUN` 模式配置直观、跨内核版本兼容好；而基于 `nftables` 的 `TProxy` 透明代理则免去了数据包在用户态与内核态之间反复拷贝的开销，在千兆以上内网转发或低功耗 ARM 路由器（如 N1、NanoPi R2S/R4S）上 CPU 占用显著更低，但对 `nftables` 规则编写与回环防循环（`routing-mark`）要求更高。普通家用选 `TUN (stack: mixed)` 或借助 `Nikki` / `OpenClash` 插件最省心，追求极限千兆线速再折腾 `TProxy`。此外，软路由上通常会把 Mihomo 的 `dns.listen` 设为 `0.0.0.0:1053`（避开系统 53 端口），再把 OpenWrt 自带 `dnsmasq` 的上游转发指向 `127.0.0.1#1053` 并关闭 `dnsmasq` 缓存，防止 Fake-IP 映射被外层错误缓存。
4. **小内存设备严控规则膨胀**：如果路由器内存只有 256MB，**全部改用 `.mrs` 二进制规则集**，在配置中显式设置 `geodata-loader: memconservative`（内存节约加载器），关闭非必要的完整 `GeoSite.dat` 加载，并限制 `log-level: warning`，常驻内存可以稳稳压在 30–50 MB 左右，连续运行数月不崩溃。

---

## 十、Mihomo 与 sing-box 的定位对比与选型决策

如今开源代理内核圈已基本形成 **Mihomo** 与 [sing-box](/clients/sing-box/) 双雄并立的格局。如果你正在规划长期自用或多端协同架构，可以从五个维度做清晰判断：

| 对比维度 | Mihomo（原 Clash.Meta） | sing-box |
| :--- | :--- | :--- |
| **机场原生订阅生态** | **绝对主流**：绝大多数中文机场默认下发 Clash/Mihomo YAML，几乎零转换成本 | 原生提供 sing-box JSON 订阅的机场仍占少数，多数需借助 Sub-Store 或转换服务 |
| **配置语言与手写体验** | **YAML**：支持 `#` 注释、锚点复用（`&` / `*`），人类阅读与局部覆写体验极佳 | **严格 JSON**：不支持注释，手工编写较繁琐，但极其适合程序自动生成与校验 |
| **跨平台官方客户端** | 内核团队专注核心引擎，GUI 依靠繁荣的第三方社区（Clash Verge Rev、FlClash、CMFA、Stash 兼容） | 官方直接维护 iOS / macOS / Apple TV / Android 全套 SFI/SFM/SFA 原生客户端，全平台行为高度一致 |
| **规则集与资源占用** | MRS 二进制规则集大幅缩小了内存差距，但整体运行时内存仍略高于极简配置的 sing-box | 架构高度模块化、编译裁剪灵活，在极低配路由器与 iOS 50MB 内存墙下优势突出 |
| **规则路由表达力** | 经典 Clash 规则语法直观易懂，配合 `AND/OR/NOT` 与 `Sniffer` 已能覆盖 99% 场景 | 入站/出站/DNS/路由全部抽象为统一管道模型，多出站复杂编排能力更强，但学习曲线更陡 |

**实操选型结论**：如果你以商业机场订阅为主、习惯用 [Clash Verge Rev](/clients/clash-verge/) 或安卓 `CMFA`/`FlClash` 搭配 JS 覆写脚本省心上网，**Mihomo 是毫无疑问的首选**；如果你偏爱全自建节点、需要一套完全统一的 JSON 配置跑通 iOS（官方免费客户端）、macOS、Linux 和软路由，且享受高度模块化的管道编排，值得深入研究 [sing-box](/clients/sing-box/)。

---

## 十一、延伸阅读与相关条目

- 桌面端使用 Mihomo 内核的主力 GUI 实战手册：请阅读 [Clash Verge Rev 完整百科](/clients/clash-verge/) 与 [Clash 生态完整指南](/clients/clash/)。
- Android 端使用 Mihomo 内核的客户端对比：请阅读 [Android 机场客户端完整指南](/clients/android/)。
- 下一代统一内核深度拆解：请阅读 [sing-box 完整指南](/clients/sing-box/)。
- 订阅格式转换与客户端兼容性研究：请阅读 [订阅格式与客户端兼容性研究](/research/subscription-compatibility/)。
- 遇到 DNS 污染、断流或协议握手异常？请查阅 [机场故障排查完整指南](/troubleshooting/)。
