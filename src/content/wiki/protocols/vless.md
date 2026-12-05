---
title: "VLESS、Reality、Hysteria2 与 AnyTLS 新一代代理协议完整百科"
shortTitle: "VLESS / Reality / Hy2 / AnyTLS"
description: "旗舰级新一代代理协议全景百科：深度拆解 VLESS 无加密轻量架构、XTLS-Vision 防 TLS-in-TLS 流控、Reality 借壳真实证书伪装与选靶法则、Hysteria2 Brutal QUIC 弱网加速与端口跳跃、AnyTLS 动态填充与空闲连接池复用，附选型矩阵、Mihomo/sing-box 实战配置与一线排障手册。"
category: "protocols"
sectionCode: "04"
entryCode: "PRO-05"
primaryKeyword: "VLESS协议"
secondaryKeywords:
  - "VLESS Reality"
  - "XTLS Vision"
  - "Hysteria2"
  - "AnyTLS"
  - "TUIC v5"
  - "新一代代理协议"
answerFirst: "2023–2026 年的新一代代理协议围绕两大核心痛点演进：一是以 VLESS + XTLS-Vision + Reality 和 AnyTLS 为代表的“消除 TLS-in-TLS 统计指纹、免域名证书抗探测与连接池低延迟”TCP 路线；二是以 Hysteria2（及 TUIC v5）为代表的“基于 QUIC/HTTP3 突破跨国高丢包弱网瓶颈”UDP 路线。它们已成为现代公网直连自建与新一代多协议机场的绝对主力，必须搭配 Mihomo、sing-box 或 Xray-core 等现代内核使用。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "XTLS/Xray-core Official VLESS & XTLS-Vision Documentation"
    url: "https://xtls.github.io/config/outbounds/vless.html"
    type: "official"
    note: "Xray 官方 VLESS 协议规范与 XTLS-Vision 流控设计文档。"
  - title: "XTLS/REALITY Protocol Specification"
    url: "https://github.com/XTLS/REALITY"
    type: "official"
    note: "REALITY 协议官方仓库，阐明无域名借用真实 TLS 1.3 证书链与防主动探测机制。"
  - title: "Hysteria 2 Official Protocol Specification"
    url: "https://v2.hysteria.network/docs/developers/Protocol/"
    type: "official"
    note: "Hysteria2 官方协议规范，包含 HTTP/3 伪装、Brutal 拥塞控制、端口跳跃与 Salamander 混淆说明。"
  - title: "anytls/anytls-go Official Repository"
    url: "https://github.com/anytls/anytls-go"
    type: "official"
    note: "AnyTLS 协议官方仓库、动态填充方案（Padding Scheme）与空闲连接池规范。"
  - title: "MetaCubeX/mihomo & SagerNet/sing-box Protocol Support"
    url: "https://wiki.metacubex.one/config/proxies/"
    type: "official"
    note: "Mihomo 与 sing-box 对 VLESS、Reality、Hysteria2、TUIC v5 与 AnyTLS 的客户端配置标准。"
faqs:
  - question: "VLESS、Reality 和 XTLS-Vision 之间是什么关系？为什么经常一起出现？"
    answer: "三者处于不同协议层级：VLESS 是无内层加密的轻量级代理协议（负责 UUID 鉴权与目标转发）；Reality 是传输层安全方案（取代传统 TLS 证书，免域名借用真实目标网站证书链）；XTLS-Vision 是流控算法（flow: xtls-rprx-vision），负责在握手期通过随机填充消除 TLS-in-TLS 双层握手特征并在数据传输期直通减少加解密损耗。三者组合（VLESS + Vision + Reality）构成了当前公网直连 TCP 代理的标杆。"
  - question: "Hysteria2 速度那么快，为什么不能完全替代 VLESS 或 Shadowsocks？"
    answer: "Hysteria2 底层基于 UDP/QUIC，在跨境高丢包线路上通过 Brutal 拥塞控制可以实现极高的单线程拉满速度；但部分国内宽带运营商、高校校园网或企业防火墙会对 UDP 实施严苛的 QoS 限速甚至彻底丢弃 UDP 流量，导致 Hysteria2 频繁断流或握手失败。因此最稳健的策略是同时保留 TCP 协议（VLESS-Reality/AnyTLS/SS）与 Hysteria2 互为备份。"
  - question: "AnyTLS 是什么新协议？它和 Trojan、VLESS-Vision 相比有什么优势？"
    answer: "AnyTLS 是 2025 年兴起并在 2026 年快速普及的轻量级 TCP 代理协议，专门针对 TLS-in-TLS 长度特征识别与多并发短连接延迟进行优化。它通过服务端下发可编程动态填充规则（Padding Scheme）抹平内层 TLS 握手包长指纹，并内置预热空闲连接池复用机制，无需深度耦合单一内核状态机，已被 Mihomo、sing-box 与 Shadowrocket 原生支持。"
  - question: "使用 VLESS-Reality、Hysteria2 或 AnyTLS 需要更换什么客户端？"
    answer: "已于 2023 年停更的原版 Clash 内核（Clash for Windows、ClashX）与旧版 v2ray-core 均不支持这些新协议。桌面端请使用内置最新 Mihomo 内核的 Clash Verge Rev，或支持 Xray/sing-box 多内核的 v2rayN；移动端推荐使用 FlClash、v2rayNG、Shadowrocket、Stash 或 sing-box 官方客户端。"
  - question: "Hysteria2 的上行/下行带宽（up / down）参数可以随便填很大吗？"
    answer: "绝对不要虚标过大的带宽值。Hysteria2 的 Brutal 拥塞控制会按你设定的速率强行发包，如果把 up/down 填得远超实际宽带物理上限，会立刻引发光猫缓冲区膨胀（Bufferbloat）、高丢包与反向降速，甚至触发运营商或机房对 UDP 泛洪的限速封禁。应严格按实际物理带宽的 80%~90% 填写。"
  - question: "VLESS-Reality 可以套 Cloudflare CDN 救活被墙 IP 吗？"
    answer: "不能。Reality 依赖客户端与服务端之间端到端的 TLS 1.3 ClientHello 字段透传（尤其是 SessionId 认证凭据），而 Cloudflare CDN 会在边缘节点终结 TLS 并重新回源，直接破坏 Reality 握手。如需套 Cloudflare CDN，应选用 VLESS + XHTTP/WS + TLS 或 VMess + WS + TLS。"
relatedPaths:
  - "/protocols/"
  - "/protocols/trojan/"
  - "/protocols/v2ray/"
  - "/protocols/ss/"
  - "/clients/clash-verge/"
  - "/clients/sing-box/"
  - "/clients/v2rayn/"
  - "/clients/shadowrocket/"
  - "/routes/direct/"
  - "/troubleshooting/"
featured: true
order: 24
---

## 一、为什么 2023–2026 年成为代理协议的分水岭？

回顾过去十余年的代理协议演进史，每一代协议的诞生都精准踩在当时的网络痛点上：第一代 [Shadowsocks（SS）](/protocols/ss/) 解决了轻量级加密转发问题，第二代 [VMess](/protocols/v2ray/) 与 [Trojan](/protocols/trojan/) 解决了传输层解耦、单端口多用户与标准 HTTPS 伪装问题。

但进入 2023–2026 年后，无论是个人海外 VPS 公网直连自建，还是面对严苛晚高峰与多端并发的商业机场，传统协议同时撞上了三堵绕不过去的墙：

1. **TLS-in-TLS 统计指纹暴露**：互联网 95% 以上的流量都已全面 HTTPS 化。传统 Trojan 与 VMess+TLS 在外层 TLS 隧道里包裹内层业务 TLS 握手时，内层 ClientHello/ServerHello 的包长序列与交互时序会透过外层密文完整暴露给机器学习流量分析模型；
2. **自有域名与 CA 证书的运维脆性**：部署正规 TLS 节点必须购买域名、配置 DNS、签发并定期续签证书、维护逼真的回落网站。一旦域名遭遇 SNI 阻断，整组直连节点即刻瘫痪；
3. **跨国弱网下的 TCP 拥塞崩溃**：在晚高峰丢包率动辄 5%~15% 的普通公网直连线路（如电信 163 骨干网直连美西/欧洲 VPS）上，哪怕开启了 Linux BBR 拥塞控制，传统 TCP 代理的单线程吞吐依然会断崖式跌到几 Mbps，连 1080p 视频都频繁缓冲。

围绕这三大硬伤，现代代理协议迅速分化并成熟为两条并行不悖的主线：
- **TCP 隐身与零指纹路线**：以 **VLESS + XTLS-Vision + Reality**、**VLESS + XHTTP** 和 **AnyTLS** 为代表，专注消除 TLS-in-TLS 特征、拿掉证书门槛并把首字节延迟（TTFB）压到极致；
- **UDP 弱网暴力穿透路线**：以 **Hysteria2**（以及更温和的 **TUIC v5**）为代表，基于标准 QUIC / HTTP/3 彻底摆脱 TCP 队头阻塞，把晚高峰高丢包线路硬拉出百兆单线程。

---

## 二、VLESS 与 XTLS-Vision：极简无冗余与消除 TLS-in-TLS

### 1. VLESS 的“减法”哲学

**VLESS** 由 Xray-core 团队在 2020 年推出，名字里的 `LESS` 直白地宣告了它的设计目标——把 [VMess](/protocols/v2ray/) 身上所有冗余的历史包袱全砍掉：

- **彻底剥离内层加密（`encryption: none`）**：VLESS 协议自身不执行任何对称加解密，强制要求运行在安全传输层（TLS 1.3 或 Reality）之上。这样一来，外层 TLS 负责全部机密性与防篡改，彻底消除了 VMess + TLS 那种“内层 AEAD + 外层 TLS”双重加解密的 CPU 与内存浪费；
- **告别时间戳陷阱**：虽然沿用了 128 位 UUID 作为单端口多用户鉴权凭据，但 VLESS 直接传输 16 字节二进制 UUID，不再绑定 ±90 秒 UTC 时间戳校验。客户端电脑哪怕主板电池没电慢了半小时，只要 TLS 证书还在有效期内依然秒连；
- **预留可扩展字段（Addons / Flow）**：VLESS 协议头采用极简二进制编码并预留了扩展字段，专门用来承载像 `xtls-rprx-vision` 这样的现代流控状态机，为后续抗封锁升级留足了空间。

> **安全红线**：正因为 VLESS 本身完全不加密，**绝对严禁在裸 TCP（无 TLS、无 Reality）上直接裸奔 VLESS**。即便是在国内中转链路中，缺少外层加密的 VLESS 也意味着目标域名和载荷以明文经过公网或中转机，存在严重泄密与审计拦截风险。

### 2. XTLS-Vision 流控：精准拆解 TLS-in-TLS 的手术刀

当你把 VLESS 架在标准 TLS 1.3 或 Reality 之上时，几乎所有现代教程和一键脚本都会强制加上一行配置：`flow: xtls-rprx-vision`。它究竟在底层干了什么？

当你的浏览器通过 VLESS 隧道去访问一个 HTTPS 网站（比如 GitHub 或 YouTube）时，Vision 流控模块会实时窥探这条连接内部的明文协议头，把整个生命周期拆成两个阶段区别对待：

1. **内层 TLS 握手阶段（动态填充打乱指纹）**：Vision 识别出内层正在发生 TLS 1.3 握手（ClientHello、ServerHello、Certificate、Finished 等特征鲜明的小包交互）。在这个极短的窗口期里，Vision 会自动给内层握手数据包注入**随机长度的填充字节（Padding）**，把原本规律得像教科书一样的“517 字节上行 → 3KB 下行 → 80 字节上行”包长序列彻底搅碎成无规律的密文块。外部统计分类器再也无法通过包长分布分辨这到底是“代理隧道套娃”还是“普通浏览器正在刷图文网页”；
2. **应用数据传输阶段（直通减少拷贝损耗）**：一旦检测到内层 TLS 1.3 握手彻底完成、进入真正加密的 `Application Data` 阶段，Vision 立刻停止填充干预，并将底层的加解密与转发切换为高效的直通拷贝路径，最大限度减少内存复制与 CPU 开销。

**一线配置避坑**：`xtls-rprx-vision` 强依赖外层是**原始 TCP + TLS 1.3（或 Reality）**的字节流形态。**千万不要**在 `VLESS + WebSocket`、`VLESS + gRPC` 或 `VLESS + XHTTP` 里强行填 `flow: xtls-rprx-vision`，也**千万不要**给开启了 Vision 的节点叠加 `Mux` 多路复用——否则客户端要么直接报错拒绝启动，要么破坏 Vision 状态机导致握手无限超时。

### 3. VLESS + XHTTP（原 SplitHTTP）：需要套 CDN 时的现代替代品

如果因为 VPS IP 被墙或企业内网只放行标准 HTTP 代理，导致你必须把流量套进 Cloudflare CDN，那么 Reality 和 Vision 都用不上。过去大家只能退回 `VMess/VLESS + WS + TLS`，但 WebSocket 存在 4 字节帧掩码运算损耗与 Early Data 长度限制。

Xray-core 推出的 **XHTTP（早期曾称 SplitHTTP）** 专门为此而生：它基于纯标准 HTTP/1.1、HTTP/2 或 HTTP/3 POST/GET 流传输代理数据，不仅完全免去了 WebSocket 的掩码开销、天然兼容主流 CDN 和 Nginx 反向代理，还支持极具想象力的**上下行分离（XMUX / DownloadSettings）**——例如上行请求走一条高匿 CDN 链路，下行大流量视频从另一条低延迟回源路径回来。对于需要穿透严苛企业代理或 Cloudflare CDN 的场景，VLESS + XHTTP + TLS 已成为比 WS+TLS 更现代的选择（需客户端升级至较新版 Xray-core 或支持 XHTTP 的内核）。

---

## 三、REALITY：免域名、零自签证书的“借壳”TLS 革命

如果说 XTLS-Vision 堵住了“内层特征泄露”，那么 Xray 团队在 2023 年推出的 **REALITY** 则直接掀翻了“服务端 TLS 证书”这张桌子。

在 Reality 出现之前，部署任何基于 TLS 的自建代理（Trojan、VMess+TLS、VLESS+TLS），都逃不开买域名、配 DNS、申请并续签证书、搭伪装网站这四座大山。更致命的是，无论你的伪装网站搭得多精致，你拿出来的永远是一张**挂着你个人冷门小域名的 Let's Encrypt 证书**——在防火墙的主动探测与白名单机制面前，一个平时没人访问的小博客突然每天跑几十 GB 流量，本身就写满了破绽。

### 1. Reality 握手全流程：“偷梁换柱”的密码学艺术

部署 Reality 时，你**不需要买域名，不需要申请任何证书，也不需要在 VPS 上装 Nginx 搭伪装站**。它的核心工作流可以拆成四步：

1. **服务端选靶与密钥生成**：你在海外 VPS 上挑一个真实存在、高信誉、支持 TLS 1.3 + X25519 + H2 的大型外部网站作为伪装目标（`dest` / `serverNames`，例如微软、苹果或同地区云厂商的合规官网），同时生成一对 **X25519 非对称密钥**（私钥 `privateKey` 死守在服务端，公钥 `publicKey` 和自定义的短标识 `shortId` 写进客户端配置）；
2. **合法客户端发起隐蔽握手**：客户端强制通过 **`uTLS`** 模拟真实 Chrome、Firefox 或 Safari 的 TLS 1.3 `ClientHello`，并利用服务端公钥计算出一个带时间戳和短 ID 的临时加密认证凭据，**极其隐蔽地塞进 TLS 1.3 ClientHello 原本就用来放随机数的 `SessionId` 字段（32 字节）里**发给 VPS 的 443 端口；
3. **服务端验真与临时信任接管**：VPS 收到 ClientHello 后，瞬间用本地私钥尝试解密 `SessionId`。如果解密校验通过、确认是自己人，服务端立刻以“临时受信任模式”直接和客户端完成 TLS 1.3 握手并进入 VLESS + Vision 加密隧道；
4. **任何陌生探测者都会撞上“真身”**：如果发来连接的是防火墙主动探测机、公网扫描器、重放攻击脚本或者好奇直接访问 IP:443 的普通浏览器，服务端解不开 `SessionId`，就会**毫不犹豫地把整个原始 TCP 连接透明转发给真实的外部目标网站（`dest:443`）**。

这一步的威力有多夸张？探测者发起 TLS 握手后，收到的**数字证书、CA 证书链、OCSP 状态、ALPN、HTTP/2 响应头乃至整个网页 HTML，100% 是从微软、苹果或真实大站服务器实时透传回来的真品**。没有自签证书、没有中间人篡改痕迹、没有伪造页面漏洞——从外部视角看，你的 VPS 就像一台纯粹的透明四层反代节点，防主动探测能力几乎做到了理论天花板。

### 2. Reality 选靶（`dest` / `sni`）的五条实战铁律

很多新手照着脚本一键搭完 Reality，结果用两天就被限速或者根本连不上，80% 的问题都出在“靶站域名随便乱填”。老手选靶通常会严守下面五条铁律：

1. **必须满足协议硬门槛**：目标站点必须原生支持 **TLS 1.3**、密钥交换支持 **X25519** 且支持 **HTTP/2（h2）**，不能强制重定向到其他域名（例如访问 `a.com` 301 跳去 `www.b.com`）。可以用 `openssl s_client -connect 目标域名:443 -tls1_3 -alpn h2` 或社区开源的 `RealiTLScanner` 工具直接验证；
2. **绝对不要选“在墙内已经被封的网站”**：新手最常犯的乌龙是把 `www.google.com` 或 `www.youtube.com` 填成 Reality 的 SNI。记住，ClientHello 里的 SNI 字段在公网上是明文可见的！把已经被 SNI 阻断的域名发出去，还没到你的 VPS 就已经在国际出口被直接 RST 掐断了；
3. **尽量避开套了 Cloudflare 的站点与热门“烂大街”域名**：套了 Cloudflare 的站点容易在部分机房触发 CDN 回环拦截或额外绕路；而全网教程都在抄的同一个冷门测试域名如果被几十万人同时拿来做 SNI，也会人为制造出异常的“高流量冷门 SNI”特征；
4. **遵循“就近低延迟”原则**：Reality 面对主动探测时需要把流量从你的 VPS 实时转发到目标站点。如果这台 VPS 在东京，你却选了一台在欧洲延迟 260ms 的靶站，不仅探测回源延迟露馅，握手异常排查也麻烦。最理想的是用 `RealiTLScanner` 扫描你 VPS 同机房网段（同 ASN）或同城延迟 **≤ 5ms** 的真实商业站点、本地银行/大学/科技公司官网或大型云服务合规入口；
5. **客户端必须开启 uTLS 指纹**：Reality 强依赖模拟真实浏览器的 ClientHello 结构（特别是 `SessionId` 填充方式），如果客户端配置里漏了 `client-fingerprint: chrome`（或 `firefox`/`safari`），握手会直接报错失败。

### 3. VLESS-Reality 服务端部署关键参数（Xray-core 实战）

在海外 VPS 上部署 VLESS + Vision + Reality 时，服务端密钥与短标识直接用 Xray 自带命令生成即可：

```bash
# 生成 X25519 密钥对（Private key 留服务端，Public key 给客户端）
xray x25519

# 生成 8 字节（16 位十六进制）随机 shortId
openssl rand -hex 8
```

下面是一份精简但完整的 Xray-core 服务端入站参考，注意 `realitySettings` 里几个容易被忽略的安全项：

```json
{
  "inbounds": [
    {
      "listen": "0.0.0.0",
      "port": 443,
      "protocol": "vless",
      "settings": {
        "clients": [
          {
            "id": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
            "flow": "xtls-rprx-vision"
          }
        ],
        "decryption": "none"
      },
      "streamSettings": {
        "network": "tcp",
        "security": "reality",
        "realitySettings": {
          "show": false,
          "dest": "www.microsoft.com:443",
          "xver": 0,
          "serverNames": [
            "www.microsoft.com"
          ],
          "privateKey": "YourRealityPrivateKeyKeepSecret",
          "shortIds": [
            "1a2b3c4d"
          ]
        }
      }
    }
  ]
}
```

这里有三个实操细节值得特别留心：一是 `show` 在生产环境必须为 `false`，否则调试日志会刷爆硬盘；二是 `xver` 必须保持 `0`（因为外部真实靶站并不接收你发过去的 PROXY Protocol 头，改成 `1` 会直接把回落探测弄坏）；三是 `shortIds` 列表里尽量不要保留空字符串 `""`，强制要求客户端携带明确的十六进制 `shortId`，可以再多拦一层盲扫探测。

---

## 四、Hysteria2（与 TUIC v5）：QUIC/HTTP3 弱网暴力加速

搞定了 TCP 侧的隐身与免证书，接下来面对的是最折磨直连用户的物理现实：**晚高峰跨境丢包**。

哪怕你的 VLESS + Reality 伪装得天衣无缝，只要你手里的海外 VPS 走的是普通电信 163、联通 4837 拥堵段或移动普通直连，到了晚上 8 点到 11 点国际出口丢包率飙升到 5%~15%，任何基于 TCP 的协议都会陷入灾难：TCP 协议为了保证严格有序交付，只要丢了一个包，接收端后续已经收到的几十个包都必须卡在缓冲区里干等重传（**队头阻塞 Head-of-Line Blocking**），同时发送端拥塞控制算法（即便开了 BBR）也会不断收缩发送窗口，最终 500M 宽带单线程测速连 10Mbps 都跑不到。

**Hysteria2** 就是为了把这种“垃圾弱网线路”榨干到物理极限而生的现代 UDP 代理协议。

### 1. Hysteria2 的四大核心技术武器

1. **标准 HTTP/3（QUIC）真实伪装**：初代 Hysteria 使用自定义的 UDP 报文头，在现代 DPI 面前极易被识别。Hysteria2 彻底重写了协议栈，把鉴权信令、TCP 代理流与 UDP 代理包全部规范封装在标准的 **QUIC + HTTP/3** 之上。如果探测者向 Hysteria2 端口发送普通 HTTP/3 请求或错误密码，服务端不仅不会露馅，还可以像 Trojan 一样通过 `masquerade` 配置透明反代一个真实网站，或者返回标准的 HTTP/3 404/静态文件响应；
2. **Brutal 激进拥塞控制**：这是 Hysteria2 封神的根本原因。传统拥塞控制（Cubic、BBR）把“丢包”当成“网络堵死了，我应该礼貌降速”的信号；而 Brutal 彻底反其道而行之——你告诉客户端和服务端你想要的精确目标速率（例如 `down: 300 Mbps`），一旦监测到当前链路丢包率为 10%，Brutal 不仅不降速，反而主动把发送速率提高到 `1 / (1 - 0.1) ≈ 1.11` 倍来强行补足丢掉的数据包。凭借 QUIC 天然的无跨流队头阻塞特性加上 Brutal 的硬核补包，Hysteria2 经常能在 15% 丢包的普通直连美西 VPS 上，晚高峰单线程照样拉满 200~300Mbps 看 4K 秒开；
3. **端口跳跃（Port Hopping）反制运营商 UDP QoS**：国内三大家宽运营商（尤其是电信和移动）对 UDP 流量有着极其敏感的动态限速机制——当你持续对着海外同一个 IP 的单一 UDP 端口（比如 `443`）狂拉几十秒大流量后，运营商网关会自动把这条流打上“异常 UDP 泛洪”标签，瞬间把速度掐死到 500KB/s 甚至直接丢包断流。Hysteria2 的破解之道非常巧妙：在服务端用两条 `iptables` / `nftables` DNAT 规则，把一个大范围端口段（例如 `20000-40000/udp`）全部转发到 Hysteria2 监听的 `443` 端口；客户端则在配置里写上 `ports: 20000-40000` 与切换周期（如 `hop-interval: 30`）。每隔几十秒，客户端利用 QUIC 的 **Connection Migration（连接迁移）**特性，在**完全不断开现有网页和视频流的前提下，无缝换一个全新目标端口继续传输**，让运营商基于单端口会话的 QoS 限速规则彻底扑空；
4. **Salamander 混淆（`obfs: salamander`）**：部分地区的运营商或校园网不看单端口，而是直接识别并一刀切限速标准 QUIC 协议特征。此时可以在两端同时启用 `salamander` 混淆层，把标准 QUIC 包加密成全随机字节流绕过 QUIC 识别。但代价也很明确——开启 Salamander 后流量不再表现为合法 HTTP/3，如果所在网络本身不限速标准 QUIC，**默认不要开启 Salamander**，保留纯正的 HTTP/3 伪装反而更安全。

### 2. Brutal 带宽参数的致命陷阱：切忌虚标！

在所有 Hysteria2 的排障工单里，排名第一的新手误区就是把 `up` 和 `down` 往死里填大——家里明明是 300M 下行 / 30M 上行的宽带，配置里顺手填了个 `up: 500 Mbps`、`down: 1000 Mbps`，以为“填得越大跑得越快”。

结果往往适得其反：**Brutal 是真的会按你填的速率往光猫里灌包的**。当你实际物理上行只有 30Mbps 却让 Brutal 按 500Mbps 发包时，瞬间就会把家庭光猫和运营商接入交换机的队列彻底塞爆，引发灾难性的**缓冲区膨胀（Bufferbloat）**：延迟从 150ms 飙升到 2000ms+、本地丢包率突破 50%，Brutal 监测到 50% 丢包后又继续加倍疯狂重发，形成死循环，最终不仅速度比正常慢十倍，还极容易把 VPS 机房的防 DDoS 清洗策略触发导致机器被临时黑洞。

**正确填法**：先在直连状态下测出你当前宽带真实的物理上行与下行带宽（注意国内家宽上行通常只有 30~50Mbps），然后把 Hysteria2 客户端的 `up` 和 `down` 严格填为**物理带宽的 80%~90%**（例如 300M 下行 / 30M 上行，就填 `down: 250 Mbps`、`up: 25 Mbps`）。如果实在懒得算，或者是在不同宽带/5G 之间频繁切换的手机端，直接**留空不填 `up`/`down`**，Hysteria2 会自动回退到温和的 BBR 拥塞控制，虽然弱网极限速度略逊于 Brutal，但绝不会因为带宽不匹配把自己堵死。

### 3. 顺带认识同门兄弟：TUIC v5

在现代多协议机场和 sing-box 生态里，你还会经常看到另一个基于 QUIC 的协议——**TUIC v5**。它和 Hysteria2 同属 UDP/QUIC 阵营，但设计取向完全不同：
- Hysteria2 走的是“Brutal 暴力抗丢包 + HTTP/3 伪装”路线，专治晚高峰垃圾弱网；
- **TUIC v5** 默认采用标准的 **BBR 拥塞控制**（不暴力抢占带宽，对机房邻居和运营商更温和），主打 **0-RTT 极速握手** 与极其高效的 **原生 UDP 中继模式（`udp-relay-mode: native`）**——把内层游戏/语音 UDP 包直接映射到 QUIC Datagram 帧里透传，免去二次可靠重传带来的延迟抖动。

如果你手里有一条本身丢包不高（例如优质 BGP 中转或 CN2 GIA / 9929 线路），但想追求最跟手的网页打开速度和最稳的 FPS 联机游戏 UDP 体验，TUIC v5 往往比激进的 Hysteria2 更顺滑；反之在普通高丢包直连线路上，依然是 Hysteria2 称王。

### 4. Hysteria2 的适用边界

UDP 协议天生有个硬伤：它高度依赖本地网络放行 UDP 国际出口。在严格封锁所有非 53 端口 UDP 的**企业办公内网**、部分**高校校园网**，或者某些省份晚高峰直接对国际 UDP 实施无差别 90% 丢弃的宽带环境下，Hysteria2 再强也无米下炊。所以成熟的玩家永远不会只装一个 Hysteria2——**TCP 协议（VLESS-Reality / AnyTLS / SS）保底，Hysteria2 负责弱网提速**，才是经得起考验的双保险。

### 5. UDP 转发机制深度对比：XUDP、QUIC Datagram 与 Native 模式

很多玩家在配置文件里见过 `"packet_encoding": "xudp"`（VLESS）或者 `"udp_relay_mode": "native"`（TUIC），却不清楚它们对联机游戏、Discord 语音、FaceTime 和 DNS 查询到底有什么影响。拆开底层看，三大现代阵营处理 UDP 的思路截然不同：

- **VLESS 的 XUDP（GlobalID 映射复用）**：早期代理转发 UDP 时，客户端每向一个新的目标 IP/端口发一个 UDP 包，都得重新建一条外层 TCP 连接，不仅延迟爆炸，而且在服务端映射出来的源端口不断变化，导致联机游戏和语音通话永远是严格 NAT（Symmetric NAT / NAT4），匹配困难甚至语音掉线。Xray 推出的 **XUDP** 为同一个源 UDP 套接字分配统一的 `GlobalID`，让服务端复用同一个出口 UDP 端口向不同目标收发数据包，从而在 TCP 代理隧道之上模拟出了接近 **FullCone（NAT1）** 的映射行为。但底层依然是 UDP-over-TCP，遇到外层 TCP 丢包重传时仍会产生抖动。
- **Hysteria2 的 QUIC Datagram 原生透传**：Hysteria2 底层本身就是 UDP/QUIC，它直接利用 RFC 9221 的 **QUIC Unreliable Datagram** 扩展把内层 UDP 载荷发出去——不强行重传过期的游戏坐标包或语音帧，既彻底避免了 TCP-over-TCP 式的雪崩卡顿，又能维持极低抖动。缺点是受限于 QUIC 最大传输单元（MTU），如果内层 UDP 包过大且中间宽带链路 MTU 偏小，容易触发分片或静默丢弃。
- **TUIC v5 的 `native` 与 `quic` 双模式**：`native` 模式与 Hysteria2 类似，走不可靠 QUIC Datagram 追求最低实时延迟，适合 FPS 竞技游戏与实时语音；`quic` 模式则把每个 UDP 会话拆进独立的 QUIC Stream 里做可靠传输，适合对丢包零容忍但不在乎几十毫秒抖动的场景。实际部署中，几乎所有联机与日常场景都应保持 `native` 模式。

---

## 五、AnyTLS：面向高并发与动态填充的新锐 TCP 协议

2025 年以来，一个名叫 **AnyTLS** 的新协议在 Mihomo、sing-box、Shadowrocket 以及新一代机场圈子里迅速蹿红。很多用户第一次在订阅里看到 `type: anytls` 时都会纳闷：已经有 Trojan 和 VLESS + Vision 了，为什么还要造一个 AnyTLS？

答案藏在协议工程的“两难困境”里：
- **Trojan** 架构极简、跨内核移植极其容易，但它拿 **TLS-in-TLS** 毫无办法；
- **VLESS + XTLS-Vision** 漂亮地解决了 TLS-in-TLS，但代价是把流控状态机与 Xray-core 的底层连接处理深度绑死。别的内核（Mihomo、sing-box、Shadowrocket）想要完整复刻 Vision，代码复杂度高、维护成本大，而且 Vision 架构下很难优雅地做**预热连接池复用**。

**AnyTLS** 跳出了“在代理层去拆包识别内层 TLS 握手”的思路，用三个非常克制、干净的工程设计同时打通了抗识别与低延迟：

### 1. 服务端下发的可编程动态填充（Padding Scheme）

AnyTLS 压根不费劲去窥探内层跑的是不是 TLS 握手，而是直接从统计学结果入手：**既然 TLS-in-TLS 指纹暴露集中在连接刚建立后的前几个数据包上，那我就直接把前几个数据包的字节长度按随机区间补齐打乱。**

客户端连上 AnyTLS 服务端后，服务端可以动态下发一份极其紧凑的 `Padding Scheme` 规则（例如规定第 0 个包补齐到 `100-111` 字节区间、第 1 个包补齐到 `500-900` 字节区间、第 2 个包拆分成两段随机长度发送，第 6 个包之后停止填充恢复零开销直通）。这种设计带来两大好处：
- **不依赖内层协议解析**：无论你隧道里跑的是 HTTPS、SSH 还是私有加密协议，前几个包的包长指纹都被统一抹平，彻底消除 TLS-in-TLS 特征；
- **极易跨内核实现与动态热更新**：客户端只需几十行代码就能完美实现填充解析器，而且服务端可以根据对抗形势随时调整填充策略，无需全网用户升级客户端。

### 2. 原生空闲连接池复用（Session Pooling）

这是 AnyTLS 在日常体感上最让人惊艳的杀手锏。

用传统 Trojan 或 VLESS-Reality 刷网页时，哪怕底层延迟只有 50ms，每次浏览器向一个新域名发起连接，客户端都得老老实实走一遍完整的 `TCP 三次握手 + TLS 1.3 握手`（耗时 2 个 RTT，也就是 100ms+），然后才开始发请求。当你打开一个需要并发加载十几个外部资源的网页，或者频繁调用 ChatGPT / Claude API 时，这种重复握手累积起来的等待感非常明显。

AnyTLS 在协议层原生内置了**预热空闲连接池**：
- 客户端在后台默默维持若干条已经完成 TCP + TLS 1.3 握手的空闲安全通道（由 `min-idle-session` 控制，比如常驻 2 条）；
- 当浏览器或终端发起新请求时，客户端直接从池子里抓一条已经握好手的现成通道瞬间发包，**建连握手耗时直接归零（0-RTT 体感）**；
- 单个请求结束并关闭后，这条底层 TLS 隧道并不会立刻销毁，而是被放回空闲池等待下一个请求复用，直到超过 `idle-session-timeout` 无人使用才优雅释放；
- 不同于 Mux.Cool 把几十条流硬塞进一条 TCP 导致的拥塞雪崩，AnyTLS 的连接池是**“一条并发业务流独占一条已预热的底层 TLS 连接，用完归还给池子给下一条流用”**——既彻底消灭了 TCP-over-TCP 的队头阻塞，又白赚了 0-RTT 握手加速！

### 3. 极简鉴权与参数调优注意

AnyTLS 采用极简的 SHA-256 密码哈希鉴权，不依赖时间戳，单端口多用户接入商业机场面板和 Trojan 一样丝滑，因此 2025–2026 年间迅速被 **Mihomo（v1.19.2+）**、**sing-box（v1.12+）**、**Shadowrocket** 与 **Stash** 全面原生支持。

> **调优提醒**：在客户端配置 AnyTLS 时，`min-idle-session` 建议保持在 `2`~`5` 之间，`idle-session-check-interval` 和 `idle-session-timeout` 保持默认的 `30` 秒即可。千万不要为了贪图极速把 `min-idle-session` 设成 `50` 甚至 `100`——如果机场有几千个用户每个人都挂着 50 条空闲 TLS 死占着服务器文件描述符和内存，很快就会把落地机拖垮（负责任的服务端通常也会强制限制单用户最大空闲会话数）。

---

## 六、2026 新一代协议全景选型矩阵与组合方案

把当前所有主流协议放到同一张工程坐标系里，优劣与边界一目了然：

| 协议组合 | 底层传输 | 抗 DPI / 防主动探测 | 晚高峰高丢包表现 | 需要域名证书 | 客户端生态 | 最佳适用场景 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **VLESS + Vision + Reality** | TCP + TLS 1.3 | **极强（借壳真实证书 + 消除 TLS-in-TLS）** | 中等（依赖 BBR） | **不需要** | 极广（Xray/Mihomo/sing-box） | **公网直连自建 TCP 首选主力** |
| **VLESS + XHTTP + TLS** | TCP / H2 / H3 | 强（标准 HTTP，支持上下行分离） | 中等 | 需要 | 广（需较新内核） | **套 Cloudflare CDN、过严格企业代理** |
| **Hysteria2** | UDP (QUIC/H3) | 强（标准 H3 伪装 + 端口跳跃） | **极强（Brutal 抗丢包）** | 需要（支持自签但推荐正规） | 极广（现代内核全支持） | **普通直连弱网、晚高峰高丢包拉满速度** |
| **TUIC v5** | UDP (QUIC) | 中强（标准 QUIC） | 较强（BBR + 原生 UDP） | 需要 | 广（Mihomo/sing-box/小火箭） | **优质线路极速 0-RTT、联机游戏 UDP** |
| **AnyTLS** | TCP + TLS 1.3 | **强（可编程动态 Padding）** | 中等（连接池极大降 TTFB） | 需要 | 快速普及（Mihomo/sing-box/小火箭） | **新一代多协议机场、高并发低延迟办公** |
| **Shadowsocks 2022** | TCP / UDP | 中（纯高熵流，无伪装外壳） | 取决于物理线路 | 不需要 | 极广（现代内核全支持） | **[IEPL/IPLC 专线](/routes/iepl/) 极速零开销承载** |
| **标准 Trojan** | TCP + TLS 1.3 | 中强（标准 HTTPS，但有 TLS-in-TLS） | 取决于物理线路 | 需要 | **最广（近乎 100% 设备）** | **商业中转/专线机场、兼容老旧硬件** |

### 三类真实用户的黄金组合建议

1. **海外 VPS 公网直连自建用户**：一台 VPS 上同时跑 **`VLESS + Vision + Reality`（监听 443/tcp）** + **`Hysteria2`（监听 443/udp + 20000-40000 端口跳跃）**。日常低延迟稳定办公走 Reality，晚高峰看 4K 或下载大文件卡顿时一键切到 Hysteria2，既不用买域名折腾 Nginx（Hy2 仅在自用内网/直连可配合正规证书或自有小域名，更规范则配一张免费子域名证书），又能完美覆盖“禁 UDP 网络”和“高丢包弱网”两种极端情况；
2. **商业多协议机场用户**：如果你的机场同时下发 SS/Trojan、AnyTLS、VLESS-Reality 与 Hysteria2，优先在 [Clash 策略组](/clients/clash/) 中以 **专线 SS/Trojan 或 AnyTLS** 作为日常主力（抖动最低、首屏最快），把 **Hysteria2** 放在独立的“高速下载 / 弱网备选”分组里按需手动切换，不要让自动测速（`url-test`）在 TCP 和 UDP 协议之间频繁横跳导致业务 IP 变动触发风控；
3. **重度企业内网 / 校园网受限用户**：遇到封杀 UDP 与所有非标端口的网络环境，果断放弃 Hysteria2/TUIC，优先选用监听标准 `443/tcp` 的 **VLESS + Reality**、**AnyTLS** 或 **VLESS + XHTTP/WS + TLS**。

### 多协议混合订阅的策略组编排实战（防风控与防抖动）

当你的订阅里同时混杂了 AnyTLS、VLESS-Reality、Trojan 和 Hysteria2 四种协议时，最容易犯的错误就是把它们一股脑塞进一个 `url-test`（自动选最低延迟）策略组，还把测速间隔设成 60 秒。这种做法在实战里会引发三个明显恶果：

- **频繁切换出口 IP 触发账号风控**：ChatGPT、Claude、PayPal、海外银行和跨境电商后台对登录会话的 IP 稳定性极度敏感。如果 `url-test` 因为晚高峰几毫秒的抖动，在新加坡 AnyTLS、日本 Reality 和美西 Hysteria2 之间来回横跳，你的账号很快就会撞上 Cloudflare 无限人机验证甚至直接被封禁；
- **TCP 与 UDP 延迟测速模型不可直接横比**：Hysteria2 基于 QUIC，在某些运营商网络下刚握手时的首包测速延迟看似很低，但持续大流量跑 30 秒后可能遭遇运营商 UDP 限速；如果 `url-test` 仅凭单次 HTTP 204 测速把它选为主力，实际浏览体验反而可能卡顿；
- **正确做法是按业务拆分策略组**：
  1. **AI 服务与金融登录组（`select` 手动锁定）**：固定绑定到一台 IP 纯净度高（参考 [原生 IP](/ip/native/) 与 [家宽 IP](/ip/residential/)）、协议为专线 SS/Trojan 或稳定 AnyTLS 的单一地区节点，绝不参与自动切换；
  2. **日常主力浏览组（`fallback` 故障转移或长间隔 `url-test`）**：优先放低抖动的 AnyTLS / VLESS-Reality / 专线节点，把 `tolerance`（容差）设到 `50ms`~`100ms`，`interval` 设在 `300`~`600` 秒，只有主节点真挂了或慢到不可接受才切换；
  3. **流媒体与高速下载组（独立 `select`）**：把 Hysteria2 节点单独归入此组，晚高峰看 4K YouTube 或拉取大型 Docker 镜像 / 模型权重时直接切过去拉满物理带宽，用完互不干扰。

### 进阶玩法：链式代理（中转前置 + 自建 VLESS-Reality / AnyTLS 落地）

很多开发者和重度 AI 用户面临一个经典矛盾：商业机场的 [IEPL/IPLC 专线](/routes/iepl/) 延迟低、晚高峰极其稳定，但因为成千上万用户共用出口 IP，很容易被 Claude、ChatGPT、GitHub Copilot 或海外金融服务风控；反过来，自己买的海外[原生 IP](/ip/native/)或[住宅家宽](/ip/residential/) VPS 出口极其干净，但直连回国绕路严重、晚高峰丢包卡得没法用。

借助现代内核的**链式代理（Chaining）**能力，你可以把两者的优点完美缝合在一起：
- **底层前置（Relay / Front）**：使用商业机场的一条高速香港/新加坡专线节点（如 SS/Trojan/AnyTLS），负责把你的流量稳稳地送出国内、跨过晚高峰拥堵段；
- **顶层落地（Landing）**：在自己那台干净的海外小鸡上部署 **VLESS + Vision + Reality** 或 **AnyTLS**，在客户端配置里给落地节点加上一行 `dialer-proxy: "机场专线组"`（Mihomo 写法）或 `"detour": "airport-iepl"`（sing-box 写法）。

配置生效后，你的流量先穿过机场专线抵达海外，再从专线出口加密直连你的独享落地机，最后以你自己的纯净独享 IP 访问目标服务。这样做不仅彻底避开了公网直连丢包，而且因为内层还有一道 VLESS-Reality 或 AnyTLS 的端到端 TLS 1.3 加密，前置机场连你最终访问了哪些域名、传输了什么内容都完全看不到，既稳速又保护隐私。

> **链式排坑提醒**：配置链式代理时，前置中转节点尽量选择 **TCP 协议**，落地机也优先选 **VLESS-Reality / AnyTLS / SS** 等 TCP 协议；不要用 Hysteria2 当落地机去套 TCP 前置（UDP-over-TCP 再套 QUIC 会造成严重的协议栈内耗和 MTU 分片丢包）。同时确保前置节点开启了 `udp: true`（若落地机需转发 UDP）。

---

## 七、现代客户端标准配置实战（Mihomo & sing-box）

### 1. Mihomo (Clash Meta) 三合一综合配置（YAML）

适用于 [Clash Verge Rev](/clients/clash-verge/)、Mihomo Party 以及 Linux 端 [Mihomo](/clients/linux/)（请确保 Mihomo 内核升级至 **v1.19.2+** 以完整支持 AnyTLS 与端口跳跃）：

```yaml
proxies:
  # 1. VLESS + XTLS-Vision + Reality（公网直连 TCP 标杆）
  - name: "日本直连 VLESS-Reality"
    type: vless
    server: 203.0.113.10
    port: 443
    uuid: 9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d
    network: tcp
    tls: true
    udp: true
    # 必须配合 tcp + tls/reality 使用，严禁与 ws/grpc/mux 混用
    flow: xtls-rprx-vision
    # 填选定的高信誉外部伪装靶站域名（须支持 TLS 1.3 + X25519 + H2）
    servername: www.microsoft.com
    # Reality 强制要求启用 uTLS 浏览器指纹
    client-fingerprint: chrome
    reality-opts:
      public-key: "YourRealityPublicKeyBase64UrlEncoded"
      short-id: "1a2b3c4d"

  # 2. Hysteria2（弱网 QUIC 加速 + 端口跳跃防运营商 UDP QoS）
  - name: "美西弱网 Hysteria2"
    type: hysteria2
    server: us-hy2.example.com
    port: 443
    # 配合服务端 iptables/nftables DNAT 映射范围实现定时端口跳跃
    ports: 20000-40000
    hop-interval: 30
    password: "your-hy2-password"
    # 严格按本地物理宽带真实速率的 80%~90% 填写，切勿虚标引发 Bufferbloat
    up: "30 Mbps"
    down: "250 Mbps"
    sni: us-hy2.example.com
    skip-cert-verify: false
    # 仅在确认运营商精准限速标准 QUIC 时才取消注释启用 Salamander
    # obfs: salamander
    # obfs-password: "your-obfs-password"

  # 3. AnyTLS（可编程动态填充 + 预热空闲连接池低延迟）
  - name: "新加坡 AnyTLS"
    type: anytls
    server: sg-any.example.com
    port: 443
    password: "your-anytls-password"
    client-fingerprint: chrome
    sni: sg-any.example.com
    skip-cert-verify: false
    udp: true
    alpn:
      - h2
      - http/1.1
    # 空闲连接池参数：保持 2~5 条预热连接即可兼顾 0-RTT 体感与服务端负载
    idle-session-check-interval: 30
    idle-session-timeout: 30
    min-idle-session: 2
```

### 2. sing-box 三合一出站配置（JSON）

适用于 [sing-box](/clients/sing-box/) 原生客户端（需 **v1.12+** 支持 AnyTLS）及 [v2rayN](/clients/v2rayn/)（切换 sing-box 内核）：

```json
{
  "outbounds": [
    {
      "type": "vless",
      "tag": "vless-reality",
      "server": "203.0.113.10",
      "server_port": 443,
      "uuid": "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
      "flow": "xtls-rprx-vision",
      "packet_encoding": "xudp",
      "tls": {
        "enabled": true,
        "server_name": "www.microsoft.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        },
        "reality": {
          "enabled": true,
          "public_key": "YourRealityPublicKeyBase64UrlEncoded",
          "short_id": "1a2b3c4d"
        }
      }
    },
    {
      "type": "hysteria2",
      "tag": "hy2-out",
      "server": "us-hy2.example.com",
      "server_port": 443,
      "server_ports": [
        "20000:40000"
      ],
      "hop_interval": "30s",
      "up_mbps": 30,
      "down_mbps": 250,
      "password": "your-hy2-password",
      "tls": {
        "enabled": true,
        "server_name": "us-hy2.example.com"
      }
    },
    {
      "type": "anytls",
      "tag": "anytls-out",
      "server": "sg-any.example.com",
      "server_port": 443,
      "password": "your-anytls-password",
      "idle_session_check_interval": "30s",
      "idle_session_timeout": "30s",
      "min_idle_session": 2,
      "tls": {
        "enabled": true,
        "server_name": "sg-any.example.com",
        "utls": {
          "enabled": true,
          "fingerprint": "chrome"
        }
      }
    }
  ]
}
```

### 3. Hysteria2 服务端端口跳跃 `nftables` 实战规则

如果你在海外 Linux VPS 上自建 Hysteria2，想快速开启 `20000-40000` 端口跳跃映射到 `443/udp`，相比老旧的 `iptables`，现代 Debian 12 / Ubuntu 24.04 推荐使用更轻量的 `nftables`：

```bash
# 添加 IPv4 UDP 端口跳跃 DNAT 规则（将 eth0 替换为你的公网网卡名，如 ens3）
nft add table inet hysteria_hop
nft add chain inet hysteria_hop prerouting { type nat hook prerouting priority dstnat \; }
nft add rule inet hysteria_hop prerouting iifname "eth0" udp dport 20000-40000 counter redirect to :443
```

同时别忘了在 VPS 云厂商（AWS、Oracle Cloud、Google Cloud 等）的网页安全组里放行 `20000-40000/udp` 入站流量——很多新手只在系统防火墙里放行了端口，却忘了云厂商外部安全组拦截，结果开完端口跳跃立刻全部超时。

---

## 八、一线部署与使用排障清单

1. **VLESS-Reality 节点端口能通，但测速全部超时或报 `invalid reality handshake`**
   - **优先查指纹**：确认客户端显式填写了 `client-fingerprint: chrome`（或 `firefox`/`safari`），缺失 uTLS 指纹时 Reality 根本无法构造合法握手包；
   - **核对公私钥别填反**：客户端只能填服务端生成的 **`public-key`（公钥）**，把 `private-key` 填到客户端是最常见的新手乌龙；
   - **核对 `short-id`**：服务端如果配置了具体的十六进制 `shortIds` 列表（不含空字符串 `""`），客户端必须填完全匹配的一项（偶数位长度的十六进制字符）；
   - **核查靶站可用性**：在 VPS 终端执行 `curl -I --tlsv1.3 https://你的靶站域名` 确认机房到靶站的 TLS 1.3 回源通畅，同时确认该域名在墙内没有被 SNI 阻断。
2. **Hysteria2 刚开始跑得飞快，过一两分钟速度断崖式跌到几百 KB/s 甚至断流**
   - 95% 是触发了国内宽带运营商针对单端口大流量 UDP 的动态 QoS 限速。排查是否已在服务端与客户端同时启用**端口跳跃（`ports` + `hop-interval`）**，并在 VPS 安全组中放行了对应 UDP 端口段；
   - 如果开了端口跳跃依然被掐速，尝试检查 `up`/`down` 是否虚标过高（先临时调低到真实带宽的 70% 测试，甚至留空走 BBR 对比），或者开启 `obfs: salamander` 测试是否是运营商针对 QUIC 特征实施了限速。
3. **导入机场订阅后报错 `unsupported proxy type: anytls` 或 `hysteria2`，节点直接消失**
   - 说明你的客户端或底层内核版本过旧，或者还在使用已于 2023 年 11 月停更的 `Clash for Windows` / `ClashX`。
   - 桌面端请直接迁移至 [Clash Verge Rev](/clients/clash-verge/)（并在设置里将 Mihomo 内核更新至最新稳定版）或 [v2rayN](/clients/v2rayn/)；移动端升级至最新版 [Shadowrocket](/clients/shadowrocket/)、FlClash、v2rayNG 或 [sing-box](/clients/sing-box/)。
4. **开启了 VLESS + Vision，但连接极慢甚至直接报错 `flow is not supported`**
   - 检查是否误把 `flow: xtls-rprx-vision` 配在了 `network: ws`、`network: grpc`、`network: xhttp` 或开启了 `smux`/`mux` 的节点上。Vision 只支持纯 `tcp` + `tls`/`reality` 且必须关闭 Mux。
5. **在部分公司网络或校园网里，AnyTLS 和 VLESS-Reality 正常，但 Hysteria2 始终延迟 `-1`（超时）**
   - 这是网络边界防火墙直接丢弃了出境 UDP 流量（常见于企业防火墙只开放 80/443 TCP）。无需反复折腾 Hysteria2 参数，直接切回 TCP 协议分组（VLESS-Reality、AnyTLS 或 443 端口的 Trojan）即可。
6. **在 Windows/macOS 客户端上用 Hysteria2 或 TUIC v5 时，部分网页打不开或丢包异常**
   - 检查客户端是否开启了 TUN 模式的 MTU 适配（默认通常为 `9000` 或 `1500`，部分老旧宽带 PPPoE 拨号链路下将 TUN MTU 适当调低至 `1400` 或 `1280` 能避免 UDP QUIC 大包分片被中间路由器直接丢弃）。更多跨平台排障技巧请参考 [机场故障排查完整指南](/troubleshooting/)。

---

## 九、写在最后：持续演进的工程视角

代理协议与深度包检测之间从来不存在“一劳永逸的银弹”。从十年前的裸 Shadowsocks，到 V2Ray 的模块化传输层，到 Trojan 的真实 HTTPS 回落，再到今天 VLESS-Reality 借壳证书、Hysteria2 的 QUIC 弱网穿透与 AnyTLS 的可编程填充和连接池，每一次代际跃迁都在解决上一代最棘手的物理或统计特征弱点。

随着真实浏览器的 TLS 1.3 生态全面推进后量子混合密钥交换（如 `X25519MLKEM768`）与 ECH（Encrypted Client Hello），代理内核的 `uTLS` 指纹库与传输层也在紧跟着迭代。对于普通用户和一线运维而言，比起盲目追逐各种小众魔改冷门协议，保持三点好习惯要实用得多：**坚持使用活跃维护的现代开源内核（Mihomo / sing-box / Xray-core）、按“TCP 稳态主力 + UDP 弱网备选”做好策略隔离、定期更新客户端以同步最新指纹与安全补丁**——做到这三点，足以从容应对绝大多数复杂网络环境。
