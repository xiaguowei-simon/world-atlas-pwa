import type { CountryProfile } from '../types';
import { ASIA_OCEANIA_COUNTRIES } from './countriesGlobalAsiaOceania';
import { EUROPE_AMERICAS_COUNTRIES } from './countriesGlobalEuropeAmericas';
import { AFRICA_COUNTRIES } from './countriesGlobalAfrica';

export const GLOBAL_COUNTRIES_OTHER: CountryProfile[] = [
  ...ASIA_OCEANIA_COUNTRIES,
  ...EUROPE_AMERICAS_COUNTRIES,
  ...AFRICA_COUNTRIES,
];
