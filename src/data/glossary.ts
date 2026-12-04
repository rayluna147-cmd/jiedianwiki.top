export interface GlossaryItem {
  id: string;
  term: string;
  en: string;
  category: '线路' | 'IP' | '协议' | '客户端' | '套餐与订阅';
  definition: string;
  relatedHref: string;
}

export const GLOSSARY: GlossaryItem[] = [
  {
    id: 'iepl',
    term: 'IEPL 专线',
    en: 'International Ethernet Private Line',
    category: '线路',
    definition: '国际以太网专线，基于二层以太网点对点传输，跨海段不经过公网路由与传统跨境审查边界，延迟稳定且晚高峰抗抖动能力强。',
    relatedHref: '/routes/iepl/',
  },
  {
    id: 'iplc',
    term: 'IPLC 专线',
    en: 'International Private Leased Circuit',
    category: '线路',
    definition: '国际私有租用线路，传统运营商提供的端到端独享物理或 SDH 专线，与 IEPL 同属内网跨境，但计费和接口形态偏传统电信标准。',
    relatedHref: '/routes/iplc/',
  },
  {
    id: 'bgp',
    term: 'BGP 多线入口',
    en: 'Border Gateway Protocol Multi-Homed',
    category: '线路',
    definition: '机房同时接入电信、联通、移动等多家运营商并通过 BGP 协议动态选路，解决跨网绕路与单运营商高峰拥堵问题。',
    relatedHref: '/routes/bgp/',
  },
  {
    id: 'cn2-gia',
    term: 'CN2 GIA',
    en: 'ChinaNet Next Carrying Network Global Internet Access',
    category: '线路',
    definition: '中国电信最高等级的民用/政企公网出口线路（AS4809），全程走 59.43 路由节点，晚高峰丢包率远低于普通 163 骨干网。',
    relatedHref: '/routes/direct/',
  },
  {
    id: 'native-ip',
    term: '原生 IP',
    en: 'Native IP',
    category: 'IP',
    definition: 'WHOIS 注册归属国家/地区与服务器实际物理所在地区完全一致的 IP 地址；注意原生 IP 仍可能是数据中心（Hosting）IP，不等同于住宅 IP。',
    relatedHref: '/ip/native/',
  },
  {
    id: 'residential-ip',
    term: '住宅 IP / 家宽 IP',
    en: 'Residential / Home Broadband IP',
    category: 'IP',
    definition: '由当地居民宽带 ISP（如 Comcast、NTT、HKT）分配给家庭宽带的 IP 地址，ASN 类型为 ISP 而非 Hosting，风控信任度最高。',
    relatedHref: '/ip/residential/',
  },
  {
    id: 'mihomo',
    term: 'Mihomo 内核',
    en: 'Mihomo (formerly Clash.Meta)',
    category: '客户端',
    definition: '原 Clash 核心归档后由社区延续维护的开源代理内核，支持 VLESS-Reality、Hysteria2、AnyTLS、Sniffer 与规则集，被 Clash Verge Rev 等广泛内置。',
    relatedHref: '/clients/clash-meta/',
  },
  {
    id: 'sing-box',
    term: 'sing-box',
    en: 'Universal Proxy Platform',
    category: '客户端',
    definition: 'Go 语言编写的新一代全平台统一代理内核，采用模块化 JSON 配置与二进制规则集（SRS），兼具低内存占用与新协议快速跟进能力。',
    relatedHref: '/clients/sing-box/',
  },
  {
    id: 'tun-mode',
    term: 'TUN 虚拟网卡模式',
    en: 'TUN Virtual Network Interface',
    category: '客户端',
    definition: '在操作系统网络层创建虚拟网卡接管全部三层 IP 流量，可代理不遵循 HTTP/SOCKS 系统代理设置的终端、游戏与桌面应用。',
    relatedHref: '/clients/clash-verge/',
  },
  {
    id: 'multiplier',
    term: '节点倍率',
    en: 'Traffic Multiplier',
    category: '套餐与订阅',
    definition: '机场针对不同成本节点设置的流量扣减系数。例如 2x 倍率节点消耗 1GB 实际流量会从套餐中扣除 2GB，0.2x 低倍率节点则仅扣 0.2GB。',
    relatedHref: '/research/pricing-traffic/',
  },
  {
    id: 'vless-reality',
    term: 'VLESS-Reality',
    en: 'VLESS + XTLS-Vision + REALITY',
    category: '协议',
    definition: 'Xray 生态推出的免自有域名伪装协议，在 TLS 握手阶段借用境外大型站点真实指纹，有效抵御主动探测与传统 TLS 指纹封锁。',
    relatedHref: '/protocols/vless/',
  },
  {
    id: 'hysteria2',
    term: 'Hysteria2',
    en: 'QUIC-based Congestion Control Proxy',
    category: '协议',
    definition: '基于 UDP/QUIC 的高性能代理协议，内置针对高丢包跨国链路的激进拥塞控制算法，但需留意部分运营商对大流量 UDP 的限速策略。',
    relatedHref: '/protocols/vless/',
  },
  {
    id: 'anytls',
    term: 'AnyTLS',
    en: 'Anti TLS-in-TLS Proxy Protocol',
    category: '协议',
    definition: '面向缓解 TLS-in-TLS 嵌套特征的新一代轻量代理协议，通过动态填充与更贴近原生 HTTPS 的握手行为降低深度包检测识别风险。',
    relatedHref: '/protocols/vless/',
  },
  {
    id: 'subscription',
    term: '订阅链接',
    en: 'Subscription URL',
    category: '套餐与订阅',
    definition: '机场提供给客户端自动拉取节点列表与分流规则的 HTTPS 接口，常见格式包括 Clash YAML、Base64 节点列表与 sing-box JSON。',
    relatedHref: '/research/subscription-compatibility/',
  },
];
