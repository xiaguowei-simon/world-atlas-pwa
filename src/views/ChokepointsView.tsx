import React, { useMemo, useState } from 'react';
import { Anchor, ArrowLeft, MapPin, Bookmark, BookmarkCheck, Info } from 'lucide-react';
import type { ChokepointItem, LearningStoreState } from '../types';
import { CHOKEPOINTS } from '../data/chokepoints';
import { COUNTRY_BY_ISO2 } from '../data/countries';
import { FlagBadge } from '../components/FlagBadge';

const CATEGORIES = ['全部', '核心14通道', '海峡', '运河', '战略航线', '陆海走廊', '关键港口群'] as const;

interface ChokepointsViewProps {
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  store: LearningStoreState;
  onToggleBookmark: (id: string, title: string) => void;
  onLocateChokepoint: (cp: ChokepointItem) => void;
  onSelectCountry: (iso2: string) => void;
}

export const ChokepointsView: React.FC<ChokepointsViewProps> = ({
  selectedId,
  onSelectId,
  store,
  onToggleBookmark,
  onLocateChokepoint,
  onSelectCountry,
}) => {
  const [filterCat, setFilterCat] = useState<(typeof CATEGORIES)[number]>('全部');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHOKEPOINTS.filter((c) => {
      if (filterCat === '核心14通道' && !c.isCore14) return false;
      if (filterCat !== '全部' && filterCat !== '核心14通道' && c.category !== filterCat) return false;
      if (!q) return true;
      return (
        c.nameZh.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.connects.toLowerCase().includes(q)
      );
    });
  }, [filterCat, query]);

  const active =
    (selectedId ? CHOKEPOINTS.find((c) => c.id === selectedId) : undefined) ?? filtered[0] ?? CHOKEPOINTS[0];

  const isBookmarked = store.bookmarkedItems.some((b) => b.type === 'chokepoint' && b.id === active.id);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-canvas)]">
      {/* Left List */}
      <div
        className={`${
          selectedId ? 'hidden md:flex' : 'flex'
        } flex-col w-full md:w-[370px] lg:w-[400px] shrink-0 h-full bg-[var(--bg-surface)] md:hairline-r`}
      >
        <div className="px-4 pt-4 pb-3 hairline-b space-y-3 shrink-0 safe-pt">
          <div className="flex items-baseline justify-between">
            <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">世界关键地理通道</h1>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">{CHOKEPOINTS.length} 条目</span>
          </div>
          <input
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索海峡、运河、航线或连接海域…"
            className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`pressable shrink-0 h-8 px-3 rounded-full text-xs font-medium ${
                  filterCat === cat
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 scroll-contain pb-24 md:pb-6">
          <ul className="divide-y divide-[var(--border-hairline)]">
            {filtered.map((item) => {
              const isSelected = active.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelectId(item.id)}
                    className={`pressable w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-[var(--accent-soft)]' : 'hover-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-[var(--text-primary)]">{item.nameZh}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[11px] text-[var(--text-secondary)] shrink-0">
                        {item.category}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-1">{item.connects}</div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Right Detail */}
      <div className={`${selectedId ? 'flex' : 'hidden md:flex'} flex-col flex-1 h-full min-w-0 bg-[var(--bg-surface)]`}>
        {selectedId && (
          <div className="md:hidden px-3 py-2 hairline-b shrink-0 safe-pt">
            <button
              type="button"
              onClick={() => onSelectId(null)}
              className="pressable h-10 px-3 rounded-xl bg-[var(--bg-subtle)] text-sm font-medium flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回通道列表</span>
            </button>
          </div>
        )}

        <article className="flex-1 scroll-contain px-5 md:px-10 py-6 pb-28 md:pb-12 max-w-3xl mx-auto w-full space-y-6">
          <header className="pb-5 hairline-b space-y-3">
            <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
              <Anchor className="w-3.5 h-3.5" />
              <span>
                {active.category} · {active.region}
              </span>
              {active.isCore14 && (
                <span className="px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">全球14大核心通道</span>
              )}
            </div>
            <h2 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
              {active.nameZh}
            </h2>
            <p className="text-xs text-[var(--text-muted)] tabular-nums">
              {active.nameEn} · 地理坐标 {active.coords[1].toFixed(2)}°N, {active.coords[0].toFixed(2)}°E
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onLocateChokepoint(active)}
                className="pressable h-9 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>在世界地图高亮航线示意</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(active.id, active.nameZh)}
                className={`pressable h-9 px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                  isBookmarked
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{isBookmarked ? '已收藏' : '收藏通道'}</span>
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 hairline-b text-sm">
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">地理位置</div>
              <p className="text-[var(--text-primary)] leading-relaxed">{active.location}</p>
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">连接海域 / 枢纽</div>
              <p className="text-[var(--text-primary)] leading-relaxed">{active.connects}</p>
            </div>
          </div>

          <SectionBlock title="历史背景" body={active.history} />
          <SectionBlock title="商业与贸易价值" body={active.tradeValue} />
          <SectionBlock title="对能源运输的影响" body={active.energyImpact} />
          <SectionBlock title="对全球供应链的影响" body={active.supplyChainImpact} />
          <SectionBlock title="替代运输路线" body={active.alternatives} />

          {/* Related Countries */}
          <section className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">沿线与利益相关国家</h3>
            <div className="flex flex-wrap gap-2">
              {active.relatedCountries.map((iso) => {
                const c = COUNTRY_BY_ISO2[iso];
                if (!c) return null;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => onSelectCountry(iso)}
                    className="pressable inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)]"
                  >
                    <FlagBadge iso2={iso} size="xs" />
                    <span>{c.nameZh}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
            <span>
              说明：本平台展示的海洋与陆路航线为地理教学知识示意，旨在帮助理解全球贸易通道与地缘咽喉，非实时船舶 AIS 追踪数据。
            </span>
          </div>
        </article>
      </div>
    </div>
  );
};

const SectionBlock: React.FC<{ title: string; body: string }> = ({ title, body }) => (
  <section className="space-y-1.5 pb-4 hairline-b">
    <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
    <p className="text-[15px] leading-7 text-[var(--text-secondary)]">{body}</p>
  </section>
);
