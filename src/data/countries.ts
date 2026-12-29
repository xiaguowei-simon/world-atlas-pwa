import type { CountryProfile } from '../types';
import { PRIORITY_COUNTRIES_1 } from './countriesPriority1';
import { PRIORITY_COUNTRIES_2 } from './countriesPriority2';
import { PRIORITY_COUNTRIES_3 } from './countriesPriority3';
import { GLOBAL_COUNTRIES_OTHER } from './countriesGlobal';

export const PRIORITY_COUNTRIES: CountryProfile[] = [
  ...PRIORITY_COUNTRIES_1,
  ...PRIORITY_COUNTRIES_2,
  ...PRIORITY_COUNTRIES_3,
];

const prioritySet = new Set(PRIORITY_COUNTRIES.map((c) => c.iso2));

export const COUNTRIES: CountryProfile[] = [
  ...PRIORITY_COUNTRIES,
  ...GLOBAL_COUNTRIES_OTHER.filter((c) => !prioritySet.has(c.iso2)),
];

export const COUNTRY_BY_ISO2: Record<string, CountryProfile> = Object.fromEntries(
  COUNTRIES.map((c) => [c.iso2, c])
);

export const COUNTRY_BY_NUMERIC_ID: Record<string, CountryProfile> = Object.fromEntries(
  COUNTRIES.filter((c) => c.numericId).map((c) => [c.numericId, c])
);

export function formatArea(km2: number): string {
  if (km2 >= 10000) return `${(km2 / 10000).toFixed(1)} 万 km²`;
  return `${km2.toLocaleString('zh-CN')} km²`;
}

export function formatPopulation(popM: number | null): string {
  if (popM === null) return '暂无数据';
  if (popM >= 100) return `${(popM / 100).toFixed(2)} 亿`;
  if (popM >= 1) return `${Math.round(popM * 100).toLocaleString('zh-CN')} 万`;
  return `${(popM * 100).toFixed(1)} 万`;
}

export function formatGdp(gdpB: number | null): string {
  if (gdpB === null) return '暂无数据';
  if (gdpB >= 1000) return `${(gdpB / 1000).toFixed(2)} 万亿美元`;
  if (gdpB >= 10) return `${Math.round(gdpB * 10).toLocaleString('zh-CN')} 亿美元`;
  return `${(gdpB * 10).toFixed(1)} 亿美元`;
}

export function formatGdpPerCapita(usd: number | null): string {
  if (usd === null) return '暂无数据';
  return `$${Math.round(usd).toLocaleString('en-US')}`;
}
