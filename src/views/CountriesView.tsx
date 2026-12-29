import React, { useMemo, useState } from 'react';
import { Search, ArrowLeft, CheckCircle2, Bookmark, Sparkles } from 'lucide-react';
import type { Continent, CountryProfile, LearningStoreState } from '../types';
import { COUNTRIES, COUNTRY_BY_ISO2, formatPopulation, formatGdp, formatArea } from '../data/countries';
import { FlagBadge } from '../components/FlagBadge';
import { CountryDetailPanel } from '../components/CountryDetailPanel';

const CONTINENTS: ('全部' | Continent)[] = ['全部', '亚洲', '欧洲', '非洲', '北美洲', '南美洲', '大洋洲'];

interface CountriesViewProps {
  selectedIso2: string | null;
  onSelectIso2: (iso2: string | null) => void;
  store: LearningStoreState;
  onToggleBookmark: (iso2: string) => void;
  onToggleStudied: (iso2: string) => void;
  onSaveNote: (iso2: string, nameZh: string, content: string) => void;
  onLocateOnMap: (country: CountryProfile) => void;
  onCompareCountry: (iso2: string) => void;
}

export const CountriesView: React.FC<CountriesViewProps> = ({
  selectedIso2,
  onSelectIso2,
  store,
  onToggleBookmark,
  onToggleStudied,
  onSaveNote,
  onLocateOnMap,
  onCompareCountry,
}) => {
  const [continent, setContinent] = useState<'全部' | Continent>('全部');
  const [onlyPriority, setOnlyPriority] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'gdp' | 'pop' | 'area'>('default');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = COUNTRIES.filter((c) => {
      if (continent !== '全部' && c.continent !== continent) return false;
      if (onlyPriority && !c.isPriority) return false;
      if (!q) return true;
      return (
        c.nameZh.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.capitalZh.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
    if (sortBy === 'gdp') {
      return [...list].sort((a, b) => (b.gdpBillionUsd ?? -1) - (a.gdpBillionUsd ?? -1));
    }
    if (sortBy === 'pop') {
      return [...list].sort((a, b) => (b.populationM ?? -1) - (a.populationM ?? -1));
    }
    if (sortBy === 'area') {
      return [...list].sort((a, b) => b.areaKm2 - a.areaKm2);
    }
    return list;
  }, [continent, onlyPriority, sortBy, query]);

  const activeCountry = selectedIso2 ? COUNTRY_BY_ISO2[selectedIso2] : filtered[0] ?? COUNTRIES[0];
  const noteForActive = activeCountry
    ? store.notes.find((n) => n.targetType === 'country' && n.targetId === activeCountry.iso2)?.content ?? ''
    : '';

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-canvas)]">
      {/* Left List Column (hidden on mobile when a country is actively open) */}
      <div
        className={`${
          selectedIso2 ? 'hidden md:flex' : 'flex'
        } flex-col w-full md:w-[370px] lg:w-[410px] shrink-0 h-full bg-[var(--bg-surface)] md:hairline-r`}
      >
        <div className="px-4 pt-4 pb-3 hairline-b space-y-3 shrink-0 safe-pt">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">世界国家百科</h1>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">共 {COUNTRIES.length} 国</span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索中英文国名、首都或别名…"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>

          {/* Continent Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CONTINENTS.map((ct) => {
              const active = continent === ct;
              return (
                <button
                  key={ct}
                  type="button"
                  onClick={() => setContinent(ct)}
                  className={`pressable shrink-0 h-8 px-3 rounded-full text-xs font-medium ${
                    active
                      ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {ct}
                </button>
              );
            })}
          </div>

          {/* Filter & Sort Row */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setOnlyPriority((v) => !v)}
              className={`pressable h-8 px-2.5 rounded-lg flex items-center gap-1.5 font-medium ${
                onlyPriority
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>仅看30国深度档案</span>
            </button>

            <select
              aria-label="排序方式"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-8 px-2.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-primary)] text-xs border-none focus:outline-none"
            >
              <option value="default">推荐排序</option>
              <option value="gdp">按 GDP 规模</option>
              <option value="pop">按总人口</option>
              <option value="area">按国土面积</option>
            </select>
          </div>
        </div>

        {/* Country List */}
        <div className="flex-1 scroll-contain pb-24 md:pb-6">
          {filtered.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[var(--text-muted)]">
              没有找到符合条件的主权国家，请尝试切换大洲或关键词。
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {filtered.map((c) => {
                const isSelected = activeCountry?.iso2 === c.iso2;
                const studied = store.studiedCountries.includes(c.iso2);
                const bookmarked = store.bookmarkedCountries.includes(c.iso2);
                return (
                  <li key={c.iso2}>
                    <button
                      type="button"
                      onClick={() => onSelectIso2(c.iso2)}
                      className={`pressable w-full px-4 py-3 text-left flex items-center gap-3 transition-colors ${
                        isSelected ? 'bg-[var(--accent-soft)]' : 'hover-surface'
                      }`}
                    >
                      <FlagBadge iso2={c.iso2} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-sm text-[var(--text-primary)] truncate">
                            {c.nameZh}
                          </span>
                          <span className="text-xs text-[var(--text-muted)] truncate">{c.nameEn}</span>
                          {c.isPriority && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                              深度
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 text-xs text-[var(--text-secondary)] flex items-center gap-2 tabular-nums">
                          <span>{c.continent}</span>
                          <span>·</span>
                          <span>
                            {sortBy === 'area'
                              ? formatArea(c.areaKm2)
                              : sortBy === 'gdp'
                                ? formatGdp(c.gdpBillionUsd)
                                : `人口 ${formatPopulation(c.populationM)}`}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {studied && <CheckCircle2 className="w-4 h-4 text-[var(--accent)]" />}
                        {bookmarked && <Bookmark className="w-4 h-4 text-[var(--accent)] fill-current" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Right Detail Pane */}
      <div className={`${selectedIso2 ? 'flex' : 'hidden md:flex'} flex-col flex-1 h-full min-w-0 bg-[var(--bg-surface)]`}>
        {selectedIso2 && (
          <div className="md:hidden px-3 py-2 hairline-b flex items-center gap-2 shrink-0 safe-pt bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => onSelectIso2(null)}
              className="pressable h-10 px-3 rounded-xl bg-[var(--bg-subtle)] text-sm font-medium flex items-center gap-1.5 text-[var(--text-primary)]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回国家列表</span>
            </button>
          </div>
        )}

        {activeCountry && (
          <div className="flex-1 min-h-0 pb-20 md:pb-0">
            <CountryDetailPanel
              country={activeCountry}
              isBookmarked={store.bookmarkedCountries.includes(activeCountry.iso2)}
              isStudied={store.studiedCountries.includes(activeCountry.iso2)}
              noteContent={noteForActive}
              onToggleBookmark={() => onToggleBookmark(activeCountry.iso2)}
              onToggleStudied={() => onToggleStudied(activeCountry.iso2)}
              onSaveNote={(content) => onSaveNote(activeCountry.iso2, activeCountry.nameZh, content)}
              onLocateOnMap={() => onLocateOnMap(activeCountry)}
              onCompareWith={onCompareCountry}
              onSelectRelatedCountry={(iso) => onSelectIso2(iso)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
