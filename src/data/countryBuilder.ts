import type { Continent, CountryProfile } from '../types';

export interface CountrySeed {
  iso2: string;
  iso3: string;
  numericId: string;
  nameZh: string;
  nameEn: string;
  aliases?: string[];
  continent: Continent;
  subregion: string;
  capitalZh: string;
  capitalEn: string;
  capitalCoords: [number, number];
  centerCoords: [number, number];
  languages: string[];
  currency: string;
  areaKm2: number;
  populationM: number | null;
  gdpBillionUsd: number | null;
  urbanizationPct: number | null;
  timezone: string;
  neighbors: string[];
  majorCities: string[];
  terrainZone: CountryProfile['terrainZone'];
  climateZone: CountryProfile['climateZone'];
  resourceProfile: CountryProfile['resourceProfile'];
  energyProfile: CountryProfile['energyProfile'];
  languageFamily: CountryProfile['languageFamily'];
  orgIds: string[];
  locationDesc: string;
  topography: string;
  mountains: string[];
  rivers: string[];
  climate: string;
  resources: string[];
  coastline: string;
  history: string;
  culture: string;
  landmarks: string[];
  economicModel: string;
  industries: string[];
  exports: string[];
  imports: string[];
  partners: string[];
  strategicPosition: string;
  oneLine: string;
  facts: [string, string, string, string, string];
  confusion?: string;
}

const ORG_LABELS: Record<string, string> = {
  un: '联合国',
  wto: 'WTO',
  imf: 'IMF',
  wb: '世界银行',
  eu: '欧盟',
  asean: '东盟',
  au: '非洲联盟',
  'arab-league': '阿拉伯国家联盟',
  nato: '北约',
  brics: '金砖合作机制',
  sco: '上合组织',
  g20: 'G20',
  g7: 'G7',
  apec: 'APEC',
  opec: 'OPEC',
  oecd: 'OECD',
  rcep: 'RCEP',
  cptpp: 'CPTPP',
  mercosur: '南方共同市场',
  gcc: '海合会 GCC',
  ecowas: '西非国家经济共同体',
  commonwealth: '英联邦',
  osce: '欧安组织',
  eaeu: '欧亚经济联盟',
  oas: '美洲国家组织',
  pif: '太平洋岛国论坛',
  aiib: '亚投行',
  oic: '伊斯兰合作组织',
  sadc: '南部非洲发展共同体',
};

export function buildCountry(s: CountrySeed): CountryProfile {
  const gdpPerCapitaUsd =
    s.gdpBillionUsd !== null && s.populationM !== null && s.populationM > 0
      ? Math.round((s.gdpBillionUsd * 1000) / s.populationM)
      : null;

  const orgLabels = s.orgIds.map((id) => ORG_LABELS[id] ?? id.toUpperCase());

  return {
    iso2: s.iso2,
    iso3: s.iso3,
    numericId: s.numericId,
    nameZh: s.nameZh,
    nameEn: s.nameEn,
    aliases: s.aliases ?? [s.nameEn],
    continent: s.continent,
    subregion: s.subregion,
    isPriority: false,
    locationDesc: s.locationDesc,
    capitalZh: s.capitalZh,
    capitalEn: s.capitalEn,
    capitalCoords: s.capitalCoords,
    centerCoords: s.centerCoords,
    officialLanguages: s.languages,
    currency: s.currency,
    areaKm2: s.areaKm2,
    populationM: s.populationM,
    populationYear: 2023,
    gdpBillionUsd: s.gdpBillionUsd,
    gdpYear: 2023,
    gdpPerCapitaUsd,
    urbanizationPct: s.urbanizationPct,
    economicStructure: null,
    timezone: s.timezone,
    neighbors: s.neighbors,
    majorCities: s.majorCities,
    terrainZone: s.terrainZone,
    climateZone: s.climateZone,
    resourceProfile: s.resourceProfile,
    energyProfile: s.energyProfile,
    languageFamily: s.languageFamily,
    orgIds: s.orgIds,
    topography: s.topography,
    mountains: s.mountains,
    rivers: s.rivers,
    climate: s.climate,
    naturalResources: s.resources,
    coastlineAndSeaAccess: s.coastline,
    historyBrief: s.history,
    keyEras: ['古代与前近代文明形成', '近代主权演进与独立进程', '现代国家治理与区域融入'],
    cultureFeatures: s.culture,
    civilizationInfluences: `位于${s.subregion}文化交汇带，受${s.languages.join('、')}语言传统与周边区域文明深远影响。`,
    landmarks: s.landmarks,
    keyHistoricalEvents: [s.facts[0], s.facts[1]],
    economicModel: s.economicModel,
    mainIndustries: s.industries,
    notableCompanies: [`${s.nameZh}本土核心能源/金融/基建与特色出口企业集群`],
    mainExports: s.exports,
    mainImports: s.imports,
    tradePartners: s.partners,
    economicStrengths: `依托${s.industries.slice(0, 2).join('与')}及${s.resources[0] ?? '区位'}优势，深度嵌入${s.subregion}区域经贸网络。`,
    economicChallenges: '需持续推进产业多元化、基础设施现代化，并提升抵御国际大宗商品价格与外部气候/金融波动的韧性。',
    educationNote: `以${s.languages[0]}为主要教学语言，持续推进基础教育普及与职业技能体系建设。`,
    infrastructureNote: `交通与物流以首都${s.capitalZh}及${s.majorCities[0] ?? s.capitalZh}为核心节点向外辐射，${s.coastline}`,
    internationalOrgs: orgLabels.length > 0 ? orgLabels : ['联合国'],
    regionalRelations:
      s.neighbors.length > 0
        ? `与${s.subregion}周边邻国在边境贸易、过境交通与区域安全领域联系密切，依托多边机制协调共同利益。`
        : `作为无陆上邻国的岛屿/海洋国家，对外联系高度依赖海空航线与区域海洋合作机制。`,
    strategicPosition: s.strategicPosition,
    geopoliticalFactors: `${s.strategicPosition} ${s.coastline}`,
    diplomaticBackground: `通过参与${orgLabels.slice(0, 4).join('、') || '联合国'}等多边组织，在维护主权独立的同时拓展区域经贸与外交合作。`,
    oneLineSummary: s.oneLine,
    fiveMustKnow: s.facts,
    commonConfusions:
      s.confusion ??
      `${s.nameZh}位于${s.continent}${s.subregion}，首都是${s.capitalZh}，学习时可结合其相邻海域或陆地边界定位记忆。`,
    relatedCountries: s.neighbors.slice(0, 4),
    relatedTopics: [],
    dataSourceNote: '人口与名义 GDP 参考联合国经社部及世界银行/IMF 2023年公开数据；缺失口径统一标注“暂无数据”。',
  };
}
