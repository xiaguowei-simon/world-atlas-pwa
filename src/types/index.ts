export type Continent = '亚洲' | '欧洲' | '非洲' | '北美洲' | '南美洲' | '大洋洲';

export type MapLayerId =
  | 'political'
  | 'topography'
  | 'climate'
  | 'population'
  | 'economy'
  | 'resources'
  | 'energy'
  | 'trade'
  | 'organizations'
  | 'culture';

export interface CountryProfile {
  /** ISO 3166-1 alpha-2 lowercase, e.g., "cn", "us" */
  iso2: string;
  /** ISO 3166-1 alpha-3 uppercase, e.g., "CHN" */
  iso3: string;
  /** ISO 3166-1 numeric string padded to 3 digits matching world-atlas TopoJSON id, e.g. "156" */
  numericId: string;
  nameZh: string;
  nameEn: string;
  aliases: string[];
  continent: Continent;
  subregion: string;
  isPriority: boolean;

  // 【基础信息】
  locationDesc: string;
  capitalZh: string;
  capitalEn: string;
  capitalCoords: [number, number]; // [lon, lat]
  centerCoords: [number, number]; // [lon, lat]
  officialLanguages: string[];
  currency: string;
  areaKm2: number;
  /** Population in millions (2023 UN/World Bank estimate, null if unavailable) */
  populationM: number | null;
  populationYear: number;
  /** Nominal GDP in billion USD (2023 World Bank/IMF, null if unavailable) */
  gdpBillionUsd: number | null;
  gdpYear: number;
  /** GDP per capita USD (2023, null if unavailable) */
  gdpPerCapitaUsd: number | null;
  /** Urbanization rate % (2023 World Bank) */
  urbanizationPct: number | null;
  /** Economic structure percentages [agriculture, industry, services] */
  economicStructure: [number, number, number] | null;
  timezone: string;
  neighbors: string[]; // iso2 codes
  majorCities: string[];

  // Map layer categorical tags
  terrainZone: 'alpine' | 'plateau' | 'plain' | 'coastal' | 'desert' | 'island';
  climateZone: 'tropical' | 'arid' | 'temperate' | 'continental' | 'polar' | 'mediterranean';
  resourceProfile: 'energy' | 'minerals' | 'agriculture' | 'diversified' | 'services';
  energyProfile: 'oil-gas' | 'coal' | 'hydro-renewable' | 'nuclear-mixed' | 'importer';
  languageFamily: 'sino-tibetan' | 'indo-european' | 'afro-asiatic' | 'niger-congo' | 'austronesian' | 'turkic-uralic' | 'other';
  orgIds: string[];

  // 【自然地理】
  topography: string;
  mountains: string[];
  rivers: string[];
  climate: string;
  naturalResources: string[];
  coastlineAndSeaAccess: string;

  // 【历史文化】
  historyBrief: string;
  keyEras: string[];
  cultureFeatures: string;
  civilizationInfluences: string;
  landmarks: string[];
  keyHistoricalEvents: string[];

  // 【经济与产业】
  economicModel: string;
  mainIndustries: string[];
  notableCompanies: string[];
  mainExports: string[];
  mainImports: string[];
  tradePartners: string[];
  economicStrengths: string;
  economicChallenges: string;
  educationNote: string;
  infrastructureNote: string;

  // 【国际关系】
  internationalOrgs: string[];
  regionalRelations: string;
  strategicPosition: string;
  geopoliticalFactors: string;
  diplomaticBackground: string;

  // 【学习辅助】
  oneLineSummary: string;
  fiveMustKnow: string[];
  commonConfusions: string;
  relatedCountries: string[]; // iso2 codes
  relatedTopics: string[]; // topic ids
  dataSourceNote: string;
}

export interface GeographyTopic {
  id: string;
  chapter: number;
  chapterTitle: string;
  title: string;
  subtitle: string;
  plainExplanation: string;
  realWorldCase: string;
  mapFocus: {
    label: string;
    coords: [number, number];
    zoom: number;
    layer?: MapLayerId;
  };
  diagramType:
    | 'lat-lon'
    | 'earth-orbit'
    | 'plate-tectonics'
    | 'climate-belts'
    | 'monsoon'
    | 'ocean-currents'
    | 'water-cycle'
    | 'urbanization'
    | 'supply-chain'
    | 'projection'
    | 'terrain-profile'
    | 'trade-network';
  diagramCaption: string;
  relatedIds: string[];
  summary: string;
  keyTerms: string[];
}

export interface ChokepointItem {
  id: string;
  nameZh: string;
  nameEn: string;
  category: '海峡' | '运河' | '战略航线' | '陆海走廊' | '关键港口群';
  region: Continent | '跨洲' | '北极';
  coords: [number, number];
  /** Schematic educational route polyline [[lon, lat], ...] */
  routeCoords: [number, number][];
  location: string;
  connects: string;
  history: string;
  tradeValue: string;
  energyImpact: string;
  supplyChainImpact: string;
  alternatives: string;
  relatedCountries: string[]; // iso2
  isCore14?: boolean;
}

export interface GeopoliticsTopic {
  id: string;
  moduleIndex: number;
  moduleTitle: string;
  title: string;
  summary: string;
  factsSection: string;
  analysisSection: string;
  perspectives: { label: string; view: string }[];
  caseStudy: string;
  relatedCountries: string[];
  mapCoords?: [number, number];
}

export interface InternationalOrg {
  id: string;
  abbr: string;
  nameZh: string;
  nameEn: string;
  category: '全球多边机制' | '经贸与金融' | '区域一体化' | '安全与防务' | '能源与大宗商品' | '跨区域合作';
  foundedYear: number;
  headquarters: string;
  hqCoords: [number, number];
  memberCountNote: string;
  dataAsOf: string;
  memberIso2: string[];
  background: string;
  functions: string[];
  influence: string;
  controversies: string;
}

export interface HistoryEvent {
  id: string;
  yearLabel: string;
  sortYear: number;
  era:
    | '古代文明'
    | '古典时代'
    | '中世纪'
    | '大航海时代'
    | '工业革命'
    | '近代殖民体系'
    | '第一次世界大战'
    | '第二次世界大战'
    | '冷战'
    | '全球化时代'
    | '当代国际格局';
  continent: Continent | '全球';
  title: string;
  location: string;
  coords: [number, number];
  background: string;
  process: string;
  impact: string;
  relatedCountries: string[]; // iso2
}

export interface UserNote {
  id: string;
  targetType: 'country' | 'geo' | 'geopolitics' | 'chokepoint' | 'org' | 'history';
  targetId: string;
  targetTitle: string;
  content: string;
  updatedAt: number;
}

export interface ComparisonPreset {
  id: string;
  name: string;
  countryIso2s: string[];
  createdAt: number;
}

export interface QuizMistake {
  id: string;
  mode: string;
  prompt: string;
  correctAnswer: string;
  yourAnswer: string;
  timestamp: number;
}

export interface RecentItem {
  type: 'country' | 'geo' | 'chokepoint' | 'geopolitics' | 'org' | 'history';
  id: string;
  title: string;
  timestamp: number;
}

export interface LearningStoreState {
  studiedCountries: string[];
  studiedTopics: string[];
  bookmarkedCountries: string[];
  bookmarkedItems: { type: string; id: string; title: string; addedAt: number }[];
  notes: UserNote[];
  recentViews: RecentItem[];
  comparisonPresets: ComparisonPreset[];
  quizStats: { total: number; correct: number; byMode: Record<string, { total: number; correct: number }> };
  mistakes: QuizMistake[];
  theme: 'light' | 'dark' | 'system';
}

export type AppView =
  | 'map'
  | 'countries'
  | 'geography'
  | 'chokepoints'
  | 'geopolitics'
  | 'compare'
  | 'timeline'
  | 'explore'
  | 'profile';
