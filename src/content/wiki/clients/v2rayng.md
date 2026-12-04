---
title: "v2rayNG 完整指南：Android 轻量化代理、分应用白名单与耗电优化"
shortTitle: "v2rayNG 完整指南"
description: "Android 平台装机量最高的开源轻量代理客户端 v2rayNG 实操指南，涵盖 Xray-core 内核特性、Base64 订阅导入、分应用代理（白名单/绕过）精细配置、自定义路由与移动续航优化方案。"
category: "clients"
sectionCode: "03"
entryCode: "CLI-13"
primaryKeyword: "v2rayNG"
secondaryKeywords:
  - "v2rayNG安卓教程"
  - "v2rayNG分应用代理"
  - "v2rayNG耗电优化"
  - "v2rayNG路由设置"
  - "v2rayNG和Clash区别"
answerFirst: "v2rayNG 是由开源开发者 2dust 维护的 Android 轻量级代理客户端，底层封装 Xray-core 并通过系统 VpnService 接管流量。它没有臃肿的跨平台渲染引擎与复杂的策略组概念，主打极低内存占用、秒级冷启动与通用订阅（Base64 / 单节点 URI 链接）即贴即用。配合精细的“分应用代理”白名单与合理的国产 ROM 后台保活策略，v2rayNG 依然是 Android 手机追求极致省电与稳定单节点代理的首选工具。"
publishedAt: "2026-12-04"
updatedAt: "2026-12-04"
author: "节点志技术编辑部"
status: "active"
maintenanceNote: "v2rayNG 基于 Xray-core 构建，对 VLESS-Reality、Hysteria2 等主流协议支持完善；对于 AnyTLS 等新兴协议的支持进度取决于上游 Xray-core 或特定分支内核的合并状态，使用前请核对 GitHub 最新 Release 日志。"
evidenceLevel:
  - "official"
  - "editorial"
sources:
  - title: "2dust / v2rayNG 官方 GitHub 仓库"
    url: "https://github.com/2dust/v2rayNG"
    type: "official"
    note: "官方开源代码、ARM64 APK 发行版下载及版本更新说明。"
  - title: "XTLS / Xray-core 官方文档"
    url: "https://xtls.github.io/"
    type: "official"
    note: "v2rayNG 底层代理核心的协议、路由与 DNS 技术规范。"
faqs:
  - question: "v2rayNG 下载页面里有很多 APK 文件，手机应该装哪一个？"
    answer: "2020 年以后发布的绝大多数主流 Android 手机（高通骁龙、联发科天玑、麒麟、三星 Exynos 等 64 位处理器）均应优先下载文件名包含 arm64-v8a 的 APK（如 v2rayNG_x.x.x_arm64-v8a.apk），体积更小且性能最优；如果不确定老旧设备的架构，可下载 universal 通用包。"
  - question: "v2rayNG 能直接导入机场的 Clash YAML 订阅吗？"
    answer: "新版 v2rayNG 已逐步增强对部分常见订阅格式的容错解析，但它的原生设计对象始终是通用 Base64 节点列表与标准分享链接（vless://、vmess://、trojan://、ss://、hysteria2://），并不支持 Clash 的策略组（proxy-groups）自动分流。在机场后台复制链接时，请优先选择“通用订阅（Base64 / V2Ray）”而非 Clash 专用订阅。"
  - question: "v2rayNG 支持 AnyTLS 和 Hysteria2 协议吗？"
    answer: "Hysteria2 已在较新版本的 v2rayNG 中得到原生支持；而 AnyTLS 属于较新演进的协议，v2rayNG 对其的支持取决于上游内核与客户端发行版的同步进度（目前标注为随版本演进/待核对状态）。如果你的机场主力使用 AnyTLS，建议同时备选基于 Mihomo 或 sing-box 内核的客户端（如 FlClash、CMFA 或 Hiddify）。"
  - question: "为什么开启 v2rayNG 后，国内微信或银行 App 变慢甚至提示网络异常？"
    answer: "两个常见原因：一是“预定义规则”处于全局模式而非“绕过局域网及大陆地址”；二是即使走了直连规则，所有数据包依然经过了本地 VpnService 虚拟网卡中转，部分银行 App 会检测系统 VPN 状态或对本地 DNS 解析敏感。最佳实践是在 v2rayNG 的“分应用代理”中直接将国内银行、支付、网盘与大型视频 App 排除在 VPN 之外。"
relatedPaths:
  - "/clients/"
  - "/clients/android/"
  - "/clients/v2rayn/"
  - "/clients/clash-meta/"
  - "/clients/sing-box/"
  - "/troubleshooting/"
---

## 一、定位与架构：为什么极简的 v2rayNG 历久弥新

在 Android 客户端日益向全功能、跨平台重型 UI 演进的趋势下，`v2rayNG` 始终坚持原生 Android（Kotlin）开发与极简交互哲学：

- **实体类型**：开源 Android 原生 GUI 客户端。
- **底层内核**：深度封装 **Xray-core**（并在新版中扩展支持 Hysteria2 等常见现代协议组件）。
- **流量接管机制**：调用 Android 系统 `VpnService` 创建本地虚拟网卡（`tun`），将选定应用的流量导向本地核心处理。
- **配置格式**：原生面向 **Base64 节点订阅**、单条协议 URI 链接以及标准 V2Ray / Xray JSON 配置。

与 [CMFA / FlClash](/clients/android/) 相比，v2rayNG 舍弃了需要持续后台轮询测速的策略组（`url-test` / `fallback`），换来的是**极低的常驻内存占用、更少的 CPU 唤醒次数以及在低配或老旧手机上极其稳健的后台存活率**。

---

## 二、快速上手：订阅导入与核心参数设置

### 1. 导入订阅与真连接测速
1. 打开 v2rayNG，点击左上角菜单图标 `☰` -> **订阅分组设置** -> 点击右上角 `+` 号。
2. 填写备注名称（如“主力机场”），在 `可选地址 (Url)` 中粘贴机场后台提供的 **通用订阅（Base64 / V2Ray 订阅）**，点击右上角 `✓` 保存。
3. 返回主界面，点击右上角 `⋮` 菜单 -> **更新订阅**，节点列表即会加载出来。
4. 点击右上角 `⋮` -> **测试全部配置真连接**，等待测速完成后再选择 **按测试结果排序**，点选延迟最低的可用节点，点击右下角圆形启动按钮并同意系统的 VPN 连接授权即可。

### 2. 必查的四项基础设置
进入左上角菜单 `☰` -> **设置**：
- **预定义规则**：设为 **绕过局域网及大陆地址**（`Bypass LAN and mainland China`），切勿长期停留在“全局”。
- **域名策略**：推荐 `IPIfNonMatch`（先按域名规则匹配，未命中再解析 IP 匹配 GeoIP，兼顾分流精度与速度）。
- **启用流量探测（Sniffing）**：务必保持**开启**。它类似于 Mihomo 的 Sniffer，能从 TLS SNI 和 HTTP Host 中嗅探真实域名，大幅降低手机 App 因直接连接 IP 导致的分流失效。
- **启用本地 DNS**：开启，并可在“自定义远端 DNS”与“国内 DNS”中保持默认或使用稳定 DoH（注意关闭 Android 系统自带的“私人 DNS”以避免 853 端口冲突）。

---

## 三、核心优势实战：分应用代理（白名单 vs 绕过模式）

`分应用代理（Per-App Proxy）` 是 v2rayNG 最实用、也最省电的功能。由于它是直接在 Android `VpnService` 驱动层过滤应用 UID，被排除的 App 流量**根本不会进入虚拟网卡**，既零额外 CPU 耗电，也完全规避 App 的 VPN 环境检测。

进入 `设置 -> 分应用代理`，先开启总开关，再根据使用习惯二选一：

### 方案 A：仅代理模式（白名单模式 — 极致省电推荐）
- **操作**：勾选 **分应用代理**，**不要勾选**“绕过模式（Bypass mode）”，然后在应用列表中仅勾选需要访问海外网络的 App。
- **典型勾选清单**：
  - 浏览器（Chrome / Firefox / Edge）
  - 国际社媒与通讯（Telegram、X、Discord、WhatsApp、Instagram）
  - 流媒体与 AI（YouTube、Netflix、Spotify、ChatGPT、Claude）
  - Google 生态依赖（Google Play 商店、Google Play 服务、Google 服务框架）
- **效果**：微信、支付宝、抖音、高德地图、国内银行 App 等全部 100% 走物理网卡直连，推送零延迟，耗电几乎与不挂代理持平。

### 方案 B：绕过模式（黑名单模式 — 省心通用推荐）
- **操作**：同时勾选 **分应用代理** 与 **绕过模式**，在列表中勾选“不需要走代理的国内高频 App”。
- **典型排除清单**：国内银行与证券 App、支付宝/云闪付、网约车与地图导航、哔哩哔哩/爱奇艺/腾讯视频、百度网盘/迅雷等大流量下载软件。
- **效果**：新安装的海外小众 App 无需每次手动加白名单，自动享受代理分流，同时避免了国内大流量视频和敏感金融 App 经过虚拟网卡。

---

## 四、进阶技巧：自定义路由规则精简参考

对于需要针对特定域名强制代理（例如某些机场默认 `geosite` 未及时收录的新兴 AI 域名）的用户，可以进入 `☰ -> 路由设置 -> 自定义规则`，添加一条高优先级规则。v2rayNG 内部规则采用 Xray-core 语法逻辑：

```json
{
  "remarks": "AI 平台强制走代理",
  "outboundTag": "proxy",
  "domain": [
    "domain:openai.com",
    "domain:chatgpt.com",
    "domain:anthropic.com",
    "domain:claude.ai",
    "domain:perplexity.ai"
  ],
  "enabled": true
}
```

> **提示**：路由规则按**从上到下**的顺序依次匹配。将自定义的强制代理或强制直连规则拖动到列表最顶部，即可覆盖底部的默认 `geosite:cn` 与 `geoip:cn` 规则。此外，在 `☰ -> 资产文件` 中定期点击右上角更新 `geosite.dat` 与 `geoip.dat`，有助于保持国内 IP 库与域名库的准确度。

---

## 五、Android 续航优化与断流排查清单

为了在手机端获得全天候无感续航，建议完成以下四项系统与客户端配合调优：

1. **优先使用 TCP 承载协议应对弱网续航**：在移动蜂窝网络下，若非高丢包跨国直连线路，常规中转/专线场景使用 `Trojan`、`Shadowsocks` 或 `VLESS-Reality` 通常比高频发包的 UDP 协议更省电且更少触发运营商 UDP QoS 断流。
2. **关闭系统私人 DNS**：进入 Android `设置 -> 网络和互联网 -> 私人 DNS`，设为“关闭”或“自动”，防止与 v2rayNG 的本地 DNS 劫持冲突。
3. **完成国产 ROM 后台保活**：在系统电池设置中将 v2rayNG 设为“无限制”，开启“自启动”，并在多任务卡片上加锁，防止锁屏 5 分钟后被系统 Doze 机制休眠杀进程。
4. **排查“有延迟但打不开网页”**：
   - 先用右上角“测试全部配置真连接”替代纯 Tcping；
   - 检查手机系统时间是否开启自动同步（VMess 对时间误差极其敏感）；
   - 临时关闭 `设置 -> 启用 IPv6 路由` 测试是否为移动蜂窝 IPv6 兼容性问题。

---

## 六、延伸阅读与相关条目

- 横向对比 Android 四大主力客户端（v2rayNG、CMFA、FlClash、Hiddify）：请阅读 [Android 机场客户端完整指南](/clients/android/)。
- 桌面端同系多内核工具：请阅读 [v2rayN 完整指南](/clients/v2rayn/)。
- 需要完整 Clash 策略组与自动测速体验？请了解 [Clash Meta 与 Mihomo 知识百科](/clients/clash-meta/)。
- 遇到订阅更新失败或网络异常？请查阅 [机场故障排查完整指南](/troubleshooting/)。
