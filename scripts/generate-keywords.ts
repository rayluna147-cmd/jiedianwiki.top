import fs from 'node:fs';
import path from 'node:path';

export interface KeywordRecord {
  keyword: string;
  keyword_group: string;
  search_intent: 'informational' | 'commercial' | 'navigational' | 'transactional';
  target_url: string;
  content_type: 'pillar' | 'encyclopedia' | 'client_guide' | 'route_wiki' | 'ip_wiki' | 'protocol_wiki' | 'research' | 'troubleshooting' | 'hub';
  related_keywords: string[];
  priority: 'P0' | 'P1' | 'P2';
  Bing_SERP: string;
  Google_SERP: string;
  competitors: string[];
  content_gap: string;
  last_checked: string;
  status: 'mapped_published' | 'mapped_planned';
}

interface ClusterSeed {
  group: string;
  target_url: string;
  content_type: KeywordRecord['content_type'];
  intent: KeywordRecord['search_intent'];
  priority: KeywordRecord['priority'];
  bingSample?: string;
  googleSample?: string;
  competitors: string[];
  contentGap: string;
  keywords: string[];
}

const CHECK_DATE = '2026-12-04';

const SEEDS: ClusterSeed[] = [
  // A. 机场与梯子
  {
    group: 'A. 机场与梯子',
    target_url: '/recommend/',
    content_type: 'pillar',
    intent: 'commercial',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 主流结果偏推广榜单，缺乏线路验证方法与每GB成本公式',
    bingSample: 'sampled_2026-12-04: 竞品多为单页推荐列表，缺少百科级架构与证据来源分级',
    competitors: ['wallmama.com', 'clashkit.com', 'tuijianvpn.com', 'gptvpnhelper.com'],
    contentGap: '缺少可复验的选型方法论、商业披露隔离与客户端兼容性对照',
    keywords: [
      '机场推荐', '机场推荐2026', '性价比机场', '便宜机场', '稳定机场', '高端机场',
      '大流量机场', '机场指南', '机场导航', '机场代理', '机场套餐', '机场价格',
      '机场流量', '机场倍率', '机场品牌', '好用的机场推荐', '付费机场推荐', '高速机场推荐',
      '晚高峰稳定机场', '不限设备机场', '按量计费机场', '年付机场注意事项', '月付机场推荐', '多设备机场推荐',
      '学生党机场推荐', '外贸机场推荐', '跨境办公机场', '流媒体解锁机场', 'ChatGPT机场推荐', 'Claude可用机场',
    ],
  },
  {
    group: 'A. 机场与梯子',
    target_url: '/ladder/',
    content_type: 'pillar',
    intent: 'commercial',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 多为泛化VPN/梯子混杂榜单，未区分自建、VPN与机场技术差异',
    bingSample: 'sampled_2026-12-04: 传统梯子推荐页普遍缺少协议与客户端边界解释',
    competitors: ['tuijianvpn.com', 'runtushare.net'],
    contentGap: '需要从原理层面厘清传统VPN、机场订阅与自建节点的差异及选择路径',
    keywords: [
      '梯子推荐', '梯子哪个好', '梯子排行榜', '2026梯子推荐', '稳定梯子推荐', '便宜梯子推荐',
      '电脑梯子推荐', '手机梯子推荐', '苹果梯子推荐', '安卓梯子推荐', '科学上网梯子', '好用梯子怎么选',
    ],
  },
  {
    group: 'A. 机场与梯子',
    target_url: '/ranking/',
    content_type: 'pillar',
    intent: 'commercial',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 排行榜多为主观打分，缺少测试环境与运营商披露',
    bingSample: 'pending_bing_sample',
    competitors: ['wallmama.com', 'gptvpnhelper.com'],
    contentGap: '建立透明评估维度：线路、延迟、晚高峰、倍率、退款政策与商业披露',
    keywords: [
      '机场排行榜', '机场排名', '机场测评', '机场评测', '机场对比', '2026机场排行榜',
      '机场品牌对比', '高端机场排行', '性价比机场排行', '机场综合评测',
    ],
  },
  {
    group: 'A. 机场与梯子',
    target_url: '/airport-basics/',
    content_type: 'encyclopedia',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['github.com', 'v2ex.com'],
    contentGap: '系统解释机场定义、订阅架构、流量计费、倍率与节点命名的中文百科条目稀缺',
    keywords: [
      '机场是什么', '机场代理知识', '机场订阅是什么', '机场节点是什么意思', '机场流量怎么算',
      '机场倍率是什么意思', '机场购买知识', '机场和VPN的区别', '机场跑路风险', '机场审计规则是什么',
    ],
  },

  // B. 线路
  {
    group: 'B. 线路',
    target_url: '/routes/relay/',
    content_type: 'route_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 竞品多用营销词汇描述中转/专线，缺少路由跳数与丢包原理解释',
    bingSample: 'sampled_2026-12-04: 缺少中转、BGP、直连、IEPL四者的结构化技术对比表',
    competitors: ['runtushare.net', 'clashkit.com'],
    contentGap: '提供端到端数据包路径拆解、运营商晚高峰 QOS 机制与选型决策树',
    keywords: [
      '中转机场', '中转机场推荐', '机场线路区别', '机场中转线路', '公网中转是什么',
      '中转和直连区别', '机场延迟', '机场晚高峰', '机场线路质量', '隧道中转机场',
      '国内中转节点', '跨网绕路怎么解决', '机场抖动和丢包', '三网优化机场',
    ],
  },
  {
    group: 'B. 线路',
    target_url: '/routes/bgp/',
    content_type: 'route_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: BGP多线入口常与IEPL混为一谈',
    bingSample: 'pending_bing_sample',
    competitors: ['wallmama.com', 'nodeseek.com'],
    contentGap: '明确区分 BGP 入口调度与跨境传输段（公网 vs 专线）两个层级',
    keywords: [
      'BGP机场', 'BGP机场推荐', 'BGP线路是什么', 'BGP多线入口', 'BGP中转机场',
      '单线入口和BGP区别', 'Anycast BGP机场', 'BGP机房中转',
    ],
  },
  {
    group: 'B. 线路',
    target_url: '/routes/direct/',
    content_type: 'route_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['nodeseek.com', 'v2ex.com'],
    contentGap: '厘清普通直连、CN2 GT、CN2 GIA、9929 与 CMI 的路由特征及适用预算',
    keywords: [
      '直连机场', '直连机场推荐', '机场直连线路', 'CN2 GIA机场', 'CN2 GIA是什么',
      'AS4809线路', '联通9929机场', '移动CMI直连', '直连机场晚高峰', '廉价直连机场缺点',
    ],
  },
  {
    group: 'B. 线路',
    target_url: '/routes/iepl/',
    content_type: 'route_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 搜索结果以品牌导购为主，缺乏二层以太网专线技术原理说明',
    bingSample: 'pending_bing_sample',
    competitors: ['gptvpnhelper.com', 'wallmama.com'],
    contentGap: '深度解析深港/沪日/沪美 IEPL 架构、过境优势与成本构成',
    keywords: [
      'IEPL机场', 'IEPL专线', '专线机场', '深港IEPL', '沪日IEPL', 'IEPL和IPLC区别',
      'IEPL延迟多少', 'IEPL机场为什么贵',
    ],
  },
  {
    group: 'B. 线路',
    target_url: '/routes/iplc/',
    content_type: 'route_wiki',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['gptvpnhelper.com', 'nodeseek.com'],
    contentGap: '解释 IPLC 历史演进、与 IEPL 的接口区别以及真实独享/共享带宽误区',
    keywords: [
      'IPLC机场', 'IPLC专线', 'IPLC是什么', 'IPLC专线机场推荐', '深港IPLC', 'IPLC和BGP中转区别',
    ],
  },

  // C. IP类型
  {
    group: 'C. IP类型',
    target_url: '/ip/native/',
    content_type: 'ip_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 多数站点把原生IP与住宅IP混写，缺少WHOIS/ASN/RIR实操鉴别步骤',
    bingSample: 'sampled_2026-12-04: 缺少机房原生IP vs 广播IP vs 家宽住宅IP三维分类矩阵',
    competitors: ['idcbest.com', 'kejifenxiang.com', 'fasidc.com', 'laozuo.org'],
    contentGap: '以 RIR/WHOIS/ASN/风控评分构建严谨的 IP 属性百科与检测工作流',
    keywords: [
      '原生IP机场', '原生IP', '原生IP机场推荐', '原生IP和广播IP区别', '原生IP和住宅IP区别',
      'IP归属地', 'IP类型识别', 'IP运营商', '数据中心IP', '机房IP是什么',
      'IP纯净度检测', 'ASN查询方法', 'IP风控欺诈分', '流媒体解锁原生IP', '广播IP缺点',
    ],
  },
  {
    group: 'C. IP类型',
    target_url: '/ip/home-broadband/',
    content_type: 'ip_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 围绕双ISP、香港HKT、台湾HiNet与TikTok养号需求高度集中',
    bingSample: 'pending_bing_sample',
    competitors: ['idcbest.com', 'nodeseek.com'],
    contentGap: '客观说明动态家宽与静态双ISP的成本、带宽限制与真假家宽识别',
    keywords: [
      '家宽IP机场', '家宽IP', '家宽IP机场推荐', '家宽IP和原生IP区别', '双ISP家宽IP',
      '香港HKT家宽', '台湾HiNet家宽', '日本家宽IP', '美国家宽IP', 'TikTok家宽IP',
    ],
  },
  {
    group: 'C. IP类型',
    target_url: '/ip/residential/',
    content_type: 'ip_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 竞品多引导购买代理IP，缺少机场共享出口与独享静态住宅IP的边界警示',
    bingSample: 'pending_bing_sample',
    competitors: ['kejifenxiang.com', 'idcbest.com'],
    contentGap: '区分静态住宅、动态住宅与机场链式代理落地住宅 IP 的真实应用场景',
    keywords: [
      '住宅IP机场', '住宅IP', '住宅IP机场推荐', '住宅代理IP', '静态住宅IP',
      '动态住宅IP', '住宅IP和机房IP区别', '跨境电商住宅IP', '机场链式代理住宅IP', '住宅IP怎么检测',
    ],
  },

  // D. 协议
  {
    group: 'D. 协议',
    target_url: '/protocols/ss/',
    content_type: 'protocol_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 资料老旧，较少覆盖 Shadowsocks 2022 AEAD 新规范与专线适配逻辑',
    bingSample: 'pending_bing_sample',
    competitors: ['gfwoff.org', 'medium.com'],
    contentGap: '讲清传统 SS-AEAD、SS-2022 的安全演进及为何 IEPL 专线仍广泛使用 SS',
    keywords: [
      'SS机场', 'Shadowsocks机场', 'Shadowsocks协议', 'SS协议原理', 'Shadowsocks 2022',
      'SS和SSR区别', 'SS加密方式推荐', 'AEAD加密协议', 'SIP008订阅',
    ],
  },
  {
    group: 'D. 协议',
    target_url: '/protocols/ssr/',
    content_type: 'protocol_wiki',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'sampled_2026-12-04: 部分旧教程仍推荐 SSR，未标注原作者停更与安全隐患',
    bingSample: 'pending_bing_sample',
    competitors: ['gfwoff.org'],
    contentGap: '明确将 SSR 标记为历史归档状态，提供向 SS-2022 / Trojan / VLESS 的迁移路径',
    keywords: [
      'SSR机场', 'SSR协议', 'ShadowsocksR是什么', 'SSR为什么淘汰了', 'SSR订阅转换',
    ],
  },
  {
    group: 'D. 协议',
    target_url: '/protocols/v2ray/',
    content_type: 'protocol_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 新手极易混淆 V2Ray 平台、VMess 协议与 Xray-core',
    bingSample: 'pending_bing_sample',
    competitors: ['medium.com', 'gfwoff.org'],
    contentGap: '清晰拆解 V2Ray 生态、VMess + WS + TLS 架构与历史定位',
    keywords: [
      'V2Ray机场', 'V2Ray客户端', 'V2Ray协议', 'VMess协议', 'VMess WS TLS',
      'V2Ray和Trojan区别', 'V2Ray和Clash区别', 'V2Ray节点配置', 'V2RayN和V2Ray区别',
    ],
  },
  {
    group: 'D. 协议',
    target_url: '/protocols/trojan/',
    content_type: 'protocol_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 较少讨论 TLS-in-TLS 指纹问题及 Trojan-Go 停更现状',
    bingSample: 'pending_bing_sample',
    competitors: ['faichou.com', 'gfwoff.org'],
    contentGap: '剖析 Trojan 标准 HTTPS 伪装、Fallback 机制与 TLS-in-TLS 局限',
    keywords: [
      'Trojan机场', 'Trojan协议', 'Trojan原理', 'Trojan和VLESS区别', 'Trojan机场推荐',
      'TLS-in-TLS是什么', 'Trojan配置教程',
    ],
  },
  {
    group: 'D. 协议',
    target_url: '/protocols/vless/',
    content_type: 'protocol_wiki',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: AnyTLS、Hysteria2 与 VLESS-Reality 热度上升快，综合横向对比稀缺',
    bingSample: 'sampled_2026-12-04: 缺少将 VLESS-Reality、Hysteria2、AnyTLS 纳入统一协议演进图谱的百科',
    competitors: ['runtushare.net', 'apepine.com', 'fscarmen.com'],
    contentGap: '系统覆盖 VLESS-Reality、Hysteria2 (QUIC) 与 AnyTLS 的底层机制与内核兼容要求',
    keywords: [
      'VLESS机场', 'VLESS协议', 'VLESS Reality', 'Hysteria2', 'Hysteria2机场',
      'AnyTLS', 'AnyTLS协议', 'AnyTLS机场', '代理协议区别', '2026最新代理协议',
      'QUIC代理协议', 'UDP限速怎么解决', 'TUIC协议',
    ],
  },

  // E. Windows
  {
    group: 'E. Windows',
    target_url: '/clients/windows/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 仍有大量教程指向已停更的 Clash for Windows',
    bingSample: 'sampled_2026-12-04: 缺少按场景区分 Clash Verge Rev、v2rayN、sing-box 的 Windows 全景指南',
    competitors: ['jichangaa.world', 'clashverge.net'],
    contentGap: '剔除停更软件误导，提供系统代理、TUN 模式、UWP 回环与安全下载校验指南',
    keywords: [
      'Windows机场', '机场Windows客户端', 'Windows机场客户端', 'Windows代理客户端',
      'Windows机场推荐', 'Windows机场配置', 'Windows订阅教程', 'Win11代理客户端推荐',
      'Windows电脑科学上网客户端', 'Windows TUN模式设置', 'Windows系统代理失效',
    ],
  },
  {
    group: 'E. Windows',
    target_url: '/clients/clash/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 用户常分不清 Clash 原核、CFW、Mihomo 与 Clash Verge Rev',
    bingSample: 'pending_bing_sample',
    competitors: ['clashkit.com', 'jichangaa.world'],
    contentGap: '从技术百科视角梳理 Clash 家族历史谱系、YAML 结构、策略组与分流规则',
    keywords: [
      'Clash机场', 'Clash客户端', 'Clash订阅', 'Clash for Windows机场', 'Clash配置教程',
      'Clash规则分流', 'Clash策略组怎么选', 'Clash YAML格式', 'Clash替代客户端', 'Clash删库后用什么',
    ],
  },
  {
    group: 'E. Windows',
    target_url: '/clients/clash-verge/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: Clash Verge Rev 为当前主流桌面端，缺少深度覆写脚本与排障百科',
    bingSample: 'pending_bing_sample',
    competitors: ['clashverge.net', 'jichangaa.world'],
    contentGap: '涵盖服务模式安装、Mihomo 内核切换、全局扩展脚本与假官网防骗提醒',
    keywords: [
      'Clash Verge机场', 'Clash Verge Rev机场', 'Clash Verge Rev教程', 'Clash Verge Rev下载',
      'Clash Verge Rev TUN模式', 'Clash Verge Rev覆写脚本', 'Clash Verge和CFW区别',
    ],
  },
  {
    group: 'E. Windows',
    target_url: '/clients/clash-meta/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 搜索者常混淆 Clash.Meta 与更名后的 Mihomo',
    bingSample: 'pending_bing_sample',
    competitors: ['appscross.com', 'airlane.cloud'],
    contentGap: '系统介绍 Mihomo 内核特性、GeoSite/Rule-Providers、DNS Fake-IP 与软路由配合',
    keywords: [
      'Clash Meta机场', 'Mihomo机场', 'Mihomo内核', 'Clash Meta更名Mihomo',
      'Mihomo配置教程', 'Mihomo Fake-IP原理', 'Mihomo规则集',
    ],
  },
  {
    group: 'E. Windows',
    target_url: '/clients/v2rayn/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 多偏向基础下载，缺少多内核切换（Xray/sing-box）与路由规则详解',
    bingSample: 'pending_bing_sample',
    competitors: ['jichangaa.world', 'youtube.com'],
    contentGap: '深度讲解 v2rayN 订阅分组、自定义路由规则、真连接测速与 Clash 对比',
    keywords: [
      'V2RayN机场', 'V2RayN客户端', 'V2RayN教程', 'v2rayN订阅配置', 'v2rayN TUN模式',
      'v2rayN内核切换', 'v2rayN路由规则', 'Clash和V2RayN区别',
    ],
  },

  // F. Mac
  {
    group: 'F. Mac',
    target_url: '/clients/macos/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['jichangaa.world', 'clashverge.net'],
    contentGap: '覆盖 Apple Silicon (M1-M4) 架构适配、Gatekeeper 签名授权、Surge/Stash/Clash Verge Rev 选型',
    keywords: [
      'Mac机场', 'Mac机场客户端', '机场Mac客户端', 'macOS机场', 'macOS代理客户端',
      'Mac Clash客户端', 'Mac sing-box', 'Mac V2Ray客户端', 'Mac机场推荐', 'Mac机场配置',
      'Mac节点配置', 'Mac订阅教程', 'MacBook科学上网软件', 'M系列芯片Clash客户端', 'macOS终端走代理',
    ],
  },

  // G. Linux
  {
    group: 'G. Linux',
    target_url: '/clients/linux/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['github.com', 'v2ex.com'],
    contentGap: '覆盖 systemd 服务托管、无桌面 CLI 部署、透明代理 TPROXY 与环境变量配置',
    keywords: [
      'Linux机场', 'Linux机场客户端', '机场Linux客户端', 'Linux代理客户端', 'Linux Clash',
      'Linux Mihomo', 'Linux sing-box', 'Linux V2Ray', 'Linux代理配置', 'Linux机场教程',
      'Linux节点配置', 'Ubuntu Clash Verge Rev', 'Linux终端代理环境变量', 'systemd运行Mihomo',
    ],
  },

  // H. Android
  {
    group: 'H. Android',
    target_url: '/clients/android/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['jichangaa.world', 'github.com'],
    contentGap: '覆盖 Clash Meta for Android (CMFA)、FlClash、v2rayNG、Hiddify、分应用代理与后台保活',
    keywords: [
      'Android机场', '安卓机场', '机场安卓客户端', 'Android机场客户端', '安卓机场推荐',
      'Android代理客户端', 'Android Clash', 'Android sing-box', '安卓节点配置', '安卓订阅教程',
      'Clash Meta for Android', 'FlClash安卓', 'Hiddify安卓教程', '安卓分应用代理', '鸿蒙机场客户端',
    ],
  },
  {
    group: 'H. Android',
    target_url: '/clients/v2rayng/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['github.com', 'jichangaa.world'],
    contentGap: '详述 v2rayNG 订阅更新、预定义规则集、分应用代理与耗电优化',
    keywords: [
      'v2rayNG机场', 'v2rayNG客户端', 'v2rayNG教程', 'v2rayNG订阅导入', 'v2rayNG分流设置',
      'v2rayNG和Clash安卓区别',
    ],
  },

  // I. iOS
  {
    group: 'I. iOS',
    target_url: '/clients/ios/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 搜索结果聚焦外区 Apple ID 购买与三款主流收费工具横向对比',
    bingSample: 'pending_bing_sample',
    competitors: ['clashios.com', 'jichangaa.world'],
    contentGap: '系统对比 Shadowrocket、Quantumult X、Stash 与 sing-box iOS 的付费门槛、规则生态与耗电',
    keywords: [
      'iOS机场', 'iPhone机场', '机场iPhone客户端', 'iPhone机场客户端', 'iOS代理客户端',
      'iPhone机场推荐', 'iPhone节点配置', 'iOS机场配置', '苹果手机代理软件对比', 'iPad机场客户端',
      'Shadowrocket和Stash区别', 'iOS美区代理软件',
    ],
  },
  {
    group: 'I. iOS',
    target_url: '/clients/shadowrocket/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: 小火箭为 iOS 绝对核心词，缺少规则模块、链式代理与故障排障详解',
    bingSample: 'pending_bing_sample',
    competitors: ['clashios.com', 'jichangaa.world'],
    contentGap: '提供路由配置、自动测速分组、链式代理落地与常见订阅报错排查',
    keywords: [
      'Shadowrocket机场', '小火箭机场', 'Shadowrocket客户端', '小火箭订阅', '小火箭教程',
      'Shadowrocket配置规则', '小火箭连通性测试', '小火箭链式代理',
    ],
  },
  {
    group: 'I. iOS',
    target_url: '/clients/quantumult-x/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['clashios.com'],
    contentGap: '客观说明圈 X 在重写/脚本上的优势以及资源解析器、新协议兼容的边界',
    keywords: [
      'Quantumult X机场', 'Quantumult X教程', '圈X订阅配置', 'Quantumult X资源解析器',
      'Quantumult X和小火箭区别',
    ],
  },
  {
    group: 'I. iOS',
    target_url: '/clients/stash/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['clashios.com'],
    contentGap: '讲解 Stash 覆写机制、规则集与直接兼容机场 Clash YAML 订阅的优势',
    keywords: [
      'Stash机场', 'Stash客户端', 'Stash教程', 'Stash覆写配置', 'iOS Clash客户端推荐',
    ],
  },
  {
    group: 'I. iOS',
    target_url: '/clients/sing-box/',
    content_type: 'client_guide',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'sampled_2026-12-04: sing-box 热度高但配置门槛高，缺少从 Clash 迁移到 sing-box 的中文手册',
    bingSample: 'pending_bing_sample',
    competitors: ['appscross.com', 'airlane.cloud'],
    contentGap: '详述 sing-box JSON 结构、SRS 二进制规则集、全平台客户端与 Mihomo 架构对比',
    keywords: [
      'sing-box', 'sing-box教程', 'sing-box客户端', 'sing-box配置', 'sing-box和Mihomo区别',
      'sing-box订阅转换', 'sing-box iOS', 'sing-box SRS规则集',
    ],
  },

  // J. 长尾知识问题、故障排查与研究
  {
    group: 'J. 长尾知识问题',
    target_url: '/airport-guide/',
    content_type: 'pillar',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['clashkit.com', 'jichangaa.world'],
    contentGap: '从零开始的新手全流程百科：选套餐 → 选客户端 → 导订阅 → 设分流 → 验安全',
    keywords: [
      '机场怎么选择', '机场套餐怎么比较', '机场订阅怎么使用', '机场节点怎么选择',
      '机场线路怎么看', '机场客户端怎么选', '新手机场指南', 'Windows和Mac客户端区别',
      '机场套餐选择', '第一次买机场注意什么',
    ],
  },
  {
    group: 'J. 长尾知识问题',
    target_url: '/troubleshooting/',
    content_type: 'troubleshooting',
    intent: 'informational',
    priority: 'P0',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['v2ex.com', 'github.com'],
    contentGap: '结构化排障树：连接异常、订阅失效、DNS 泄露/污染、系统代理冲突、时间不同步',
    keywords: [
      '机场速度慢怎么办', '机场订阅失效怎么办', '机场连接不上怎么办', '节点超时怎么解决',
      'Clash订阅更新失败', '客户端报错排查', '系统代理无法上网', 'DNS污染怎么解决',
      'DNS泄露检测与修复', '配置文件格式错误', '开启代理后国内网站变慢', '本地时间不同步导致节点不可用',
    ],
  },
  {
    group: 'J. 长尾知识问题',
    target_url: '/research/pricing-traffic/',
    content_type: 'research',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['wallmama.com'],
    contentGap: '建立每 GB 有效成本模型（考虑倍率、重置周期与设备数），避免只看标价',
    keywords: [
      '机场每GB成本', '机场套餐价格研究', '低倍率节点划算吗', '不限时流量包怎么选',
      '机场流量消耗估算', '4K视频消耗多少流量',
    ],
  },
  {
    group: 'J. 长尾知识问题',
    target_url: '/research/subscription-compatibility/',
    content_type: 'research',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['github.com'],
    contentGap: '深入剖析 Clash YAML / Base64 / SIP008 / sing-box JSON 订阅协议与 UA 识别机制',
    keywords: [
      '机场订阅兼容性', '订阅转换原理', '订阅链接泄露怎么办', 'User-Agent订阅识别',
      '在线订阅转换安全吗',
    ],
  },
  {
    group: 'J. 长尾知识问题',
    target_url: '/research/route-architecture/',
    content_type: 'research',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['nodeseek.com'],
    contentGap: '从 BGP 路由表、跨境光缆、入口负载均衡到落地出口解耦的完整架构研究',
    keywords: [
      '机场线路架构', '入口和落地分离原理', '跨境光缆故障影响', '延迟测试TCP和URL-Test区别',
    ],
  },
  {
    group: 'J. 长尾知识问题',
    target_url: '/research/risk-alternatives/',
    content_type: 'research',
    intent: 'informational',
    priority: 'P1',
    googleSample: 'pending_google_sample',
    bingSample: 'pending_bing_sample',
    competitors: ['v2ex.com'],
    contentGap: '理性评估隐私边界、跑路预警信号、日志审计与自建 VPS / 商业 VPN 等替代方案',
    keywords: [
      '机场风险研究', '机场隐私安全吗', '机场替代方案', '自建节点和机场对比',
      '机场跑路前兆有哪些', '备用机场策略',
    ],
  },
];

const seen = new Set<string>();
const ledger: KeywordRecord[] = [];

for (const seed of SEEDS) {
  for (let i = 0; i < seed.keywords.length; i++) {
    const kw = seed.keywords[i].trim();
    const key = kw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    const related = seed.keywords.filter((k) => k !== kw).slice(0, 4);
    ledger.push({
      keyword: kw,
      keyword_group: seed.group,
      search_intent: seed.intent,
      target_url: seed.target_url,
      content_type: seed.content_type,
      related_keywords: related,
      priority: i < 3 ? seed.priority : seed.priority === 'P0' ? 'P1' : 'P2',
      Bing_SERP: i === 0 && seed.bingSample ? seed.bingSample : 'pending_bing_sample',
      Google_SERP: i === 0 && seed.googleSample ? seed.googleSample : 'pending_google_sample',
      competitors: seed.competitors,
      content_gap: seed.contentGap,
      last_checked: CHECK_DATE,
      status: 'mapped_published',
    });
  }
}

const outPath = path.resolve(process.cwd(), 'src/data/keywords.json');
fs.writeFileSync(outPath, JSON.stringify(ledger, null, 2), 'utf-8');
console.log(`Generated ${ledger.length} unique keywords -> ${outPath}`);
