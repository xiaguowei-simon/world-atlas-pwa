import type { MapLayerId } from '../types';

export interface MapLayerMeta {
  id: MapLayerId;
  name: string;
  shortName: string;
  description: string;
  dataNote: string;
  legend: { label: string; color: string }[];
}

export const MAP_LAYERS: MapLayerMeta[] = [
  {
    id: 'political',
    name: '世界政治地图',
    shortName: '政治版图',
    description: '按大洲分区与主权边界呈现现代国际体系，点击任意国家查看完整百科档案。',
    dataNote: '底图边界源自 Natural Earth 110m 公共领域矢量数据（中立制图，不代表对争议领土的政治立场）。',
    legend: [
      { label: '亚洲', color: '#4E82A8' },
      { label: '欧洲', color: '#5A958E' },
      { label: '非洲', color: '#8A8F6B' },
      { label: '北美洲', color: '#5C76A8' },
      { label: '南美洲', color: '#4B8E78' },
      { label: '大洋洲', color: '#6B8BA4' },
    ],
  },
  {
    id: 'topography',
    name: '世界地形知识地图',
    shortName: '地形地貌',
    description: '区分高山高原、大平原、沿海盆地、干旱荒漠与岛弧地形，叠加世界主要山脉与河流地标。',
    dataNote: '国家主导地貌分类结合主要山系/高原/盆地知识标注（示意性教学图层）。',
    legend: [
      { label: '高山与高地', color: '#7D6A58' },
      { label: '高原台地', color: '#A38B6D' },
      { label: '广阔平原', color: '#6E9A75' },
      { label: '干旱荒漠/盆地', color: '#C8B088' },
      { label: '沿海与河口', color: '#5C8EA8' },
      { label: '群岛与岛弧', color: '#4B7D96' },
    ],
  },
  {
    id: 'climate',
    name: '世界气候带地图',
    shortName: '气候带',
    description: '基于柯本气候分类主导带展示全球热、温、寒、干旱、大陆性与地中海气候格局。',
    dataNote: '反映各国人口/国土主导气候带；幅员辽阔国家（如中美俄）境内跨越多种气候带。',
    legend: [
      { label: '热带雨林/季风/草原', color: '#2F8A6B' },
      { label: '干旱沙漠与草原', color: '#C9A46A' },
      { label: '地中海式气候', color: '#6D92B0' },
      { label: '温带海洋/湿润', color: '#4C89A8' },
      { label: '温带大陆性/亚寒带', color: '#5A6D99' },
      { label: '寒带/高山高寒', color: '#8EA8BF' },
    ],
  },
  {
    id: 'population',
    name: '世界人口分布地图',
    shortName: '人口分布',
    description: '按总人口规模分级填色，直观展现东亚、南亚、撒哈拉以南非洲与欧美人口格局。',
    dataNote: '统计年份：2023年；来源：联合国经社部《世界人口展望》及世界银行公开数据。灰色表示暂无数据。',
    legend: [
      { label: '≥ 3亿', color: '#0C2D4D' },
      { label: '1亿 – 3亿', color: '#184E77' },
      { label: '5000万 – 1亿', color: '#2B729E' },
      { label: '1500万 – 5000万', color: '#5A9BC2' },
      { label: '< 1500万', color: '#A7CBE0' },
      { label: '暂无数据', color: '#CBD5E1' },
    ],
  },
  {
    id: 'economy',
    name: '世界经济规模地图',
    shortName: '经济规模',
    description: '按名义 GDP（十亿美元）分级，展现北美、欧洲、东亚三大核心经济极与新兴经济体分布。',
    dataNote: '统计年份：2023年名义 GDP（现价美元）；来源：世界银行 / IMF WEO。灰色表示暂无公开口径数据。',
    legend: [
      { label: '≥ 10万亿美元', color: '#0B2B47' },
      { label: '2万亿 – 10万亿', color: '#1A527D' },
      { label: '5000亿 – 2万亿', color: '#317AA8' },
      { label: '1000亿 – 5000亿', color: '#6DA6CA' },
      { label: '< 1000亿美元', color: '#B4D1E3' },
      { label: '暂无数据', color: '#CBD5E1' },
    ],
  },
  {
    id: 'resources',
    name: '世界自然资源地图',
    shortName: '自然资源',
    description: '展示各国主导资源禀赋（能源矿产、金属矿产、粮仓农业、综合制造、服务枢纽）及关键矿产带标注。',
    dataNote: '基于 USGS 矿产年鉴及 FAO 农业统计归类，仅作教学知识示意。',
    legend: [
      { label: '油气能源主导', color: '#2E5B7D' },
      { label: '关键金属与矿产', color: '#8A6B4F' },
      { label: '农业与粮仓禀赋', color: '#4E8A6A' },
      { label: '多元综合资源/制造', color: '#4D7C9E' },
      { label: '金融贸易与服务枢纽', color: '#6E7F99' },
    ],
  },
  {
    id: 'energy',
    name: '世界能源分布地图',
    shortName: '能源分布',
    description: '呈现全球石油天然气核心产区、煤炭基地、水电可再生能源强国、核能复合型与能源净进口国。',
    dataNote: '参考 IEA 与 Energy Institute 2023年统计口径归类。',
    legend: [
      { label: '油气核心输出区', color: '#1B4965' },
      { label: '煤炭与火电主导', color: '#596573' },
      { label: '水电与风光领先', color: '#2E856E' },
      { label: '核电与多元复合', color: '#4C76A8' },
      { label: '高依存能源进口', color: '#9BB3C7' },
    ],
  },
  {
    id: 'trade',
    name: '全球贸易航线地图',
    shortName: '贸易航线',
    description: '叠加全球主要海运干线、欧亚陆桥与关键海峡运河节点，理解“海运承载全球80%以上商品贸易”。',
    dataNote: '航线为地理教学知识示意弧线，非实时 AIS 船舶追踪数据。参考 UNCTAD 全球海运报告。',
    legend: [
      { label: '东西主干集装箱航线', color: '#1D6FA5' },
      { label: '波斯湾油气能源航线', color: '#B85D3B' },
      { label: '极地/绕行替代航线', color: '#5A8D82' },
      { label: '关键海峡与运河咽喉', color: '#0F2F4C' },
    ],
  },
  {
    id: 'organizations',
    name: '国际组织分布地图',
    shortName: '国际组织',
    description: '切换查看欧盟、东盟、北约、金砖、上合、非盟、G20、OPEC 等主要国际组织成员版图。',
    dataNote: '成员资格统计截至 2024年12月—2025年1月，动态扩员或暂停资格均已在档案中注明日期。',
    legend: [
      { label: '所选国际组织成员国', color: '#1D6FA5' },
      { label: '组织总部所在地', color: '#0F2F4C' },
      { label: '非该组织成员', color: '#CBD5E1' },
    ],
  },
  {
    id: 'culture',
    name: '世界文化与语言分布地图',
    shortName: '文化语言',
    description: '按国家主导语系划分全球语言文化板块，揭示历史上人口迁徙、宗教传播与殖民交流的地理印记。',
    dataNote: '按官方或主导使用语系归类；多语国家（如瑞士、新加坡、印度）实际存在多语系并存。',
    legend: [
      { label: '汉藏语系', color: '#2B6287' },
      { label: '印欧语系', color: '#4B82A6' },
      { label: '亚非语系（闪含）', color: '#A3825D' },
      { label: '尼日尔-刚果语系', color: '#6E8F6A' },
      { label: '南岛语系', color: '#3F8A8C' },
      { label: '突厥/乌拉尔及其他', color: '#6B6E94' },
    ],
  },
];

export interface MapOverlayMarker {
  id: string;
  label: string;
  sublabel: string;
  coords: [number, number];
  layer: 'topography' | 'resources' | 'energy';
}

export const MAP_OVERLAY_MARKERS: MapOverlayMarker[] = [
  // Topography landmarks
  { id: 'topo-himalaya', label: '喜马拉雅山脉', sublabel: '珠峰 8848.86m · 欧亚/印度板块碰撞', coords: [86.9, 28.0], layer: 'topography' },
  { id: 'topo-andes', label: '安第斯山脉', sublabel: '陆地最长山脉 ~7000km', coords: [-70.5, -22.0], layer: 'topography' },
  { id: 'topo-rockies', label: '落基山脉', sublabel: '北美大陆分水岭', coords: [-110.5, 44.0], layer: 'topography' },
  { id: 'topo-alps', label: '阿尔卑斯山脉', sublabel: '欧洲水塔 · 莱茵/多瑙发源区', coords: [9.5, 46.5], layer: 'topography' },
  { id: 'topo-sahara', label: '撒哈拉沙漠', sublabel: '世界最大热沙漠 ~920万km²', coords: [11.0, 23.5], layer: 'topography' },
  { id: 'topo-amazon', label: '亚马孙平原', sublabel: '世界最大冲积平原与热带雨林', coords: [-62.0, -3.5], layer: 'topography' },
  { id: 'topo-tibet', label: '青藏高原', sublabel: '世界屋脊 · 亚洲水塔', coords: [89.0, 32.5], layer: 'topography' },
  { id: 'topo-rift', label: '东非大裂谷', sublabel: '大陆张裂带 · 维多利亚湖区', coords: [36.0, -2.5], layer: 'topography' },
  { id: 'topo-siberia', label: '西西伯利亚平原', sublabel: '欧亚北部沼泽与冻土平原', coords: [75.0, 61.0], layer: 'topography' },
  // Resource hubs
  { id: 'res-pilbara', label: '皮尔巴拉铁矿', sublabel: '全球核心铁矿石供应极', coords: [118.5, -22.5], layer: 'resources' },
  { id: 'res-lithium-tri', label: '南美锂三角', sublabel: '智利/阿根廷/玻利维亚盐湖锂', coords: [-67.5, -23.0], layer: 'resources' },
  { id: 'res-copperbelt', label: '中非铜钴带', sublabel: '刚果(金)/赞比亚新能源关键矿产', coords: [26.8, -11.5], layer: 'resources' },
  { id: 'res-bayan', label: '白云鄂博稀土', sublabel: '全球核心稀土采选与冶炼集群', coords: [109.9, 41.8], layer: 'resources' },
  { id: 'res-blacksoil', label: '黑海黑土粮仓', sublabel: '乌克兰/俄南部全球小麦出口带', coords: [33.5, 48.5], layer: 'resources' },
  { id: 'res-midwest', label: '北美玉米大豆带', sublabel: '密西西比河流域规模化农业', coords: [-93.5, 41.5], layer: 'resources' },
  { id: 'res-carajas', label: '卡拉雅斯矿区', sublabel: '巴西高品位铁矿与锰矿', coords: [-50.2, -6.1], layer: 'resources' },
  // Energy hubs
  { id: 'eng-ghawar', label: '波斯湾油气核', sublabel: '全球低成本原油与LNG主产区', coords: [49.5, 25.5], layer: 'energy' },
  { id: 'eng-permian', label: '二叠纪页岩盆地', sublabel: '美国跃居世界第一产油国核心', coords: [-102.5, 31.8], layer: 'energy' },
  { id: 'eng-northsea', label: '北海油气与风电', sublabel: '欧洲海上油气转型海上风电中心', coords: [2.5, 57.5], layer: 'energy' },
  { id: 'eng-yamal', label: '亚马尔天然气田', sublabel: '俄罗斯北极LNG与欧亚管道气源', coords: [70.0, 70.5], layer: 'energy' },
  { id: 'eng-yangtze', label: '长江三峡—西南水电', sublabel: '全球最大梯级水电与特高压外送', coords: [106.0, 29.0], layer: 'energy' },
  { id: 'eng-itaipu', label: '伊泰普水电带', sublabel: '巴拉那河巴西—巴拉圭巨型水电', coords: [-54.6, -25.4], layer: 'energy' },
];

export interface SchematicTradeRoute {
  id: string;
  name: string;
  kind: 'container' | 'energy' | 'alternative';
  coords: [number, number][];
}

export const SCHEMATIC_TRADE_ROUTES: SchematicTradeRoute[] = [
  {
    id: 'route-asia-europe',
    name: '东亚—马六甲—苏伊士—欧洲集装箱主干线（教学示意）',
    kind: 'container',
    coords: [[121.5, 31.2], [114.2, 22.3], [103.8, 1.3], [80.0, 5.5], [43.3, 12.6], [32.3, 30.5], [14.5, 36.0], [-5.5, 36.0], [-4.5, 48.5], [4.5, 51.9]],
  },
  {
    id: 'route-transpacific',
    name: '东亚—跨太平洋—北美西岸航线（教学示意）',
    kind: 'container',
    coords: [[121.5, 31.2], [139.7, 35.5], [168.0, 42.0], [-160.0, 41.0], [-122.4, 37.8], [-118.2, 33.7]],
  },
  {
    id: 'route-panama-east',
    name: '东亚/美西—巴拿马运河—美东航线（教学示意）',
    kind: 'container',
    coords: [[-118.2, 33.7], [-95.0, 15.0], [-79.9, 9.1], [-74.0, 24.0], [-74.0, 40.7]],
  },
  {
    id: 'route-transatlantic',
    name: '欧洲—跨大西洋—北美东岸航线（教学示意）',
    kind: 'container',
    coords: [[4.5, 51.9], [-5.0, 49.5], [-38.0, 46.0], [-74.0, 40.7]],
  },
  {
    id: 'route-gulf-asia-oil',
    name: '波斯湾—霍尔木兹—马六甲—东亚能源航线（教学示意）',
    kind: 'energy',
    coords: [[50.0, 26.5], [56.3, 26.5], [64.0, 18.0], [76.0, 8.0], [100.5, 3.0], [103.8, 1.3], [114.2, 22.3], [135.5, 34.5]],
  },
  {
    id: 'route-cape-alt',
    name: '印度洋—好望角—欧洲绕行替代航线（教学示意）',
    kind: 'alternative',
    coords: [[43.3, 12.6], [42.0, -14.0], [18.4, -34.4], [-17.5, 14.7], [-9.5, 38.7], [4.5, 51.9]],
  },
  {
    id: 'route-arctic-nsr',
    name: '东北航道（北极北方海路季节性示意）',
    kind: 'alternative',
    coords: [[139.7, 35.5], [165.0, 56.0], [-169.0, 65.8], [140.0, 74.0], [72.0, 74.5], [33.0, 69.0], [4.5, 51.9]],
  },
  {
    id: 'route-south-america-asia',
    name: '南美大西洋岸—好望角—亚洲粮矿航线（教学示意）',
    kind: 'energy',
    coords: [[-46.3, -24.0], [-10.0, -33.0], [18.4, -34.4], [65.0, -15.0], [103.8, 1.3], [121.5, 31.2]],
  },
];

export const CONTINENT_VIEWS: {
  id: string;
  label: string;
  coords: [number, number];
  zoom: number;
}[] = [
  { id: 'global', label: '全球', coords: [15, 18], zoom: 1 },
  { id: '亚洲', label: '亚洲', coords: [92, 32], zoom: 2.3 },
  { id: '欧洲', label: '欧洲', coords: [15, 52], zoom: 3.6 },
  { id: '非洲', label: '非洲', coords: [20, 4], zoom: 2.3 },
  { id: '北美洲', label: '北美', coords: [-96, 40], zoom: 2.2 },
  { id: '南美洲', label: '南美', coords: [-60, -18], zoom: 2.5 },
  { id: '大洋洲', label: '大洋洲', coords: [138, -24], zoom: 2.8 },
];
