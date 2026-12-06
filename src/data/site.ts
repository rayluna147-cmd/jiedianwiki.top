export const SITE = {
  domain: 'jiedianwiki.top',
  url: 'https://jiedianwiki.top',
  nameZh: '节点志',
  nameEn: 'NODE CODEX',
  slogan: '把复杂的网络知识，变成容易理解的指南。',
  subtitle: '机场、线路、协议与客户端知识百科。',
  description:
    '节点志（NODE CODEX）是中文机场服务、代理客户端、线路协议与网络技术百科平台。系统整理中转/BGP/IEPL线路、原生/家宽/住宅IP、Shadowsocks/VMess/Trojan/VLESS/Hysteria2/AnyTLS协议与全平台客户端教程。',
  editorialTeam: '节点志技术编辑部',
  email: 'editorial@jiedianwiki.top',
  foundedYear: 2026,
  indexNowKey: 'jiedianwiki2026codexkey9f8a7b6c',
} as const;

export interface NavItem {
  label: string;
  href: string;
  code: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { code: '00', label: '首页', href: '/' },
  { code: '01', label: '机场推荐', href: '/recommend/' },
  { code: '02', label: '机场百科', href: '/airport-basics/' },
  { code: '03', label: '线路与IP', href: '/routes/' },
  { code: '04', label: '客户端', href: '/clients/' },
  { code: '05', label: '协议百科', href: '/protocols/' },
  { code: '06', label: '系统教程', href: '/airport-guide/' },
  { code: '07', label: '故障排查', href: '/troubleshooting/' },
  { code: '08', label: '研究评测', href: '/research/' },
];

export interface WikiTreeGroup {
  code: string;
  en: string;
  title: string;
  accent: 'cobalt' | 'signal' | 'lime' | 'ink';
  summary: string;
  href: string;
  items: { label: string; href: string; tag?: string }[];
}

export const WIKI_TREE: WikiTreeGroup[] = [
  {
    code: '01',
    en: 'AIRPORT GUIDE',
    title: '机场推荐与指南',
    accent: 'cobalt',
    summary: '选型方法论、套餐决策、性价比分析与品牌对比框架。',
    href: '/recommend/',
    items: [
      { label: '2026 机场推荐完整指南', href: '/recommend/' },
      { label: '梯子推荐完整指南', href: '/ladder/' },
      { label: '机场排行榜与评估维度', href: '/ranking/' },
      { label: '机场是什么：完整知识百科', href: '/airport-basics/' },
      { label: '新手机场配置总指南', href: '/airport-guide/' },
      { label: '机场品牌档案库', href: '/brands/' },
    ],
  },
  {
    code: '02',
    en: 'ROUTE & IP',
    title: '线路与 IP 知识',
    accent: 'signal',
    summary: '中转、BGP、直连、IEPL/IPLC 专线原理与原生/家宽/住宅 IP 鉴别。',
    href: '/routes/',
    items: [
      { label: '线路技术全景索引', href: '/routes/' },
      { label: '中转、BGP、直连完整区别', href: '/routes/relay/' },
      { label: 'BGP 多线路由与入口原理', href: '/routes/bgp/' },
      { label: '直连线路与 CN2 GIA 百科', href: '/routes/direct/' },
      { label: 'IEPL 国际以太网专线', href: '/routes/iepl/' },
      { label: 'IPLC 国际私有租用线路', href: '/routes/iplc/' },
      { label: '原生IP、家宽IP、住宅IP百科', href: '/ip/native/' },
      { label: '家宽 IP 识别与特征分析', href: '/ip/home-broadband/' },
      { label: '住宅 IP 与风控边界', href: '/ip/residential/' },
    ],
  },
  {
    code: '03',
    en: 'CLIENT WIKI',
    title: '客户端百科',
    accent: 'lime',
    summary: 'Windows / macOS / Linux / Android / iOS 全平台客户端、内核与兼容性矩阵。',
    href: '/clients/',
    items: [
      { label: '全平台客户端索引与兼容矩阵', href: '/clients/' },
      { label: 'Windows 机场客户端指南', href: '/clients/windows/' },
      { label: 'macOS 机场客户端指南', href: '/clients/macos/' },
      { label: 'Linux 机场客户端指南', href: '/clients/linux/' },
      { label: 'Android 机场客户端指南', href: '/clients/android/' },
      { label: 'iOS / iPhone 客户端指南', href: '/clients/ios/' },
      { label: 'Clash 生态完整指南', href: '/clients/clash/' },
      { label: 'Clash Verge Rev 百科', href: '/clients/clash-verge/' },
      { label: 'Clash Meta 与 Mihomo 百科', href: '/clients/clash-meta/' },
      { label: 'Shadowrocket 小火箭指南', href: '/clients/shadowrocket/' },
      { label: 'Quantumult X 完整指南', href: '/clients/quantumult-x/' },
      { label: 'Stash 完整指南', href: '/clients/stash/' },
      { label: 'v2rayN 完整指南', href: '/clients/v2rayn/' },
      { label: 'v2rayNG 完整指南', href: '/clients/v2rayng/' },
      { label: 'sing-box 完整指南', href: '/clients/sing-box/' },
    ],
  },
  {
    code: '04',
    en: 'PROTOCOL WIKI',
    title: '代理协议百科',
    accent: 'ink',
    summary: '从 Shadowsocks、SSR、VMess 到 Trojan、VLESS-Reality、Hysteria2 与 AnyTLS。',
    href: '/protocols/',
    items: [
      { label: '代理协议全景百科', href: '/protocols/' },
      { label: 'Shadowsocks (SS / SS-2022)', href: '/protocols/ss/' },
      { label: 'ShadowsocksR (SSR · 历史归档)', href: '/protocols/ssr/', tag: '停更' },
      { label: 'V2Ray / VMess 协议百科', href: '/protocols/v2ray/' },
      { label: 'Trojan 协议百科', href: '/protocols/trojan/' },
      { label: 'VLESS / Reality / Hy2 / AnyTLS', href: '/protocols/vless/' },
    ],
  },
  {
    code: '05',
    en: 'SYSTEM GUIDE',
    title: '操作系统教程',
    accent: 'cobalt',
    summary: '按操作系统整理的订阅导入、TUN 虚拟网卡、DNS 分流与系统代理实操手册。',
    href: '/airport-guide/',
    items: [
      { label: '跨平台订阅导入总指南', href: '/airport-guide/' },
      { label: '机场年付还是月付划算', href: '/guides/annual-vs-monthly-airport/' },
      { label: 'Windows 系统配置', href: '/clients/windows/' },
      { label: 'macOS 系统配置', href: '/clients/macos/' },
      { label: 'Linux 终端与内核配置', href: '/clients/linux/' },
      { label: 'Android 移动端配置', href: '/clients/android/' },
      { label: 'iPhone / iPad 配置', href: '/clients/ios/' },
    ],
  },
  {
    code: '06',
    en: 'BRAND ARCHIVE',
    title: '机场品牌档案',
    accent: 'signal',
    summary: '可扩展的品牌档案库、套餐数据库、历史价格追踪与证据分级披露。',
    href: '/brands/',
    items: [
      { label: '品牌档案总览（6 家排名 + 无限扩展）', href: '/brands/' },
      { label: '独立评测方法与证据规范', href: '/research/' },
    ],
  },
  {
    code: '07',
    en: 'TROUBLESHOOTING',
    title: '故障排查手册',
    accent: 'lime',
    summary: '订阅拉取失败、节点超时、DNS 污染、TUN 冲突与客户端报错排障清单。',
    href: '/troubleshooting/',
    items: [
      { label: '机场故障排查完整指南', href: '/troubleshooting/' },
      { label: '机场晚高峰卡顿 7 步排查', href: '/troubleshooting/evening-peak-slow-fix/' },
      { label: '订阅与客户端兼容性研究', href: '/research/subscription-compatibility/' },
    ],
  },
  {
    code: '08',
    en: 'RESEARCH',
    title: '研究与评测',
    accent: 'ink',
    summary: '每 GB 真实成本、线路架构研究、订阅生态兼容性与风险替代方案专题。',
    href: '/research/',
    items: [
      { label: '研究与深度报告索引', href: '/research/' },
      { label: '机场套餐价格与流量研究', href: '/research/pricing-traffic/' },
      { label: '订阅格式与客户端兼容性研究', href: '/research/subscription-compatibility/' },
      { label: '机场线路技术知识大全', href: '/research/route-architecture/' },
      { label: '机场风险与替代方案研究', href: '/research/risk-alternatives/' },
      { label: '术语表与实体词典', href: '/glossary/' },
    ],
  },
];

export const HOT_SEARCH_TERMS = [
  'Clash Verge Rev',
  'Mihomo 内核',
  'IEPL vs BGP 中转',
  '原生IP 与 住宅IP',
  'Shadowrocket 小火箭',
  'VLESS Reality',
  'Hysteria2',
  'AnyTLS',
  'sing-box',
  '机场倍率怎么算',
  '订阅更新失败',
];
