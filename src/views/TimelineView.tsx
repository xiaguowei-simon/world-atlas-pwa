import React, { useMemo, useState } from 'react';
import { Clock, MapPin, Bookmark, BookmarkCheck, ChevronDown, ChevronUp } from 'lucide-react';
import type { Continent, HistoryEvent, LearningStoreState } from '../types';
import { HISTORY_EVENTS } from '../data/historyEvents';
import { COUNTRY_BY_ISO2 } from '../data/countries';
import { FlagBadge } from '../components/FlagBadge';

const ERAS: ('全部' | HistoryEvent['era'])[] = [
  '全部',
  '古代文明',
  '古典时代',
  '中世纪',
  '大航海时代',
  '工业革命',
  '近代殖民体系',
  '第一次世界大战',
  '第二次世界大战',
  '冷战',
  '全球化时代',
  '当代国际格局',
];

const CONTINENTS: ('全部' | Continent | '全球')[] = [
  '全部',
  '亚洲',
  '欧洲',
  '非洲',
  '北美洲',
  '南美洲',
  '大洋洲',
  '全球',
];

interface TimelineViewProps {
  initialEventId: string | null;
  store: LearningStoreState;
  onToggleBookmark: (id: string, title: string) => void;
  onLocateEvent: (ev: HistoryEvent) => void;
  onSelectCountry: (iso2: string) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  initialEventId,
  store,
  onToggleBookmark,
  onLocateEvent,
  onSelectCountry,
}) => {
  const [era, setEra] = useState<'全部' | HistoryEvent['era']>('全部');
  const [continent, setContinent] = useState<'全部' | Continent | '全球'>('全部');
  const [expandedId, setExpandedId] = useState<string | null>(initialEventId ?? HISTORY_EVENTS[0]?.id ?? null);

  React.useEffect(() => {
    if (initialEventId) setExpandedId(initialEventId);
  }, [initialEventId]);

  const filtered = useMemo(() => {
    return HISTORY_EVENTS.filter((e) => {
      if (era !== '全部' && e.era !== era) return false;
      if (continent !== '全部' && e.continent !== continent) return false;
      return true;
    });
  }, [era, continent]);

  return (
    <div className="h-full w-full scroll-contain bg-[var(--bg-canvas)] safe-pt pb-28 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-5">
        <header className="pb-4 hairline-b space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
              世界地理与历史时间轴
            </h1>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              已筛选 {filtered.length} / {HISTORY_EVENTS.length} 事件
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            从美索不达米亚到当代全球供应链，按年代与大洲追踪地理通道、资源与文明如何塑造现代国际格局。
          </p>

          {/* Era Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {ERAS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setEra(item)}
                className={`pressable shrink-0 h-8 px-3 rounded-full text-xs font-medium ${
                  era === item
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Continent Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {CONTINENTS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setContinent(c)}
                className={`pressable shrink-0 h-7 px-2.5 rounded-lg text-xs font-medium ${
                  continent === c
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </header>

        {/* Timeline Spine */}
        <div className="relative pl-6 md:pl-8 space-y-3 before:content-[''] before:absolute before:left-2.5 md:before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-[var(--border-strong)]">
          {filtered.map((ev) => {
            const expanded = expandedId === ev.id;
            const bookmarked = store.bookmarkedItems.some((b) => b.type === 'history' && b.id === ev.id);
            return (
              <article key={ev.id} className="relative surface-panel rounded-2xl overflow-hidden">
                <span
                  className={`absolute -left-[22px] md:-left-[26px] top-5 w-3 h-3 rounded-full border-2 border-[var(--bg-canvas)] ${
                    expanded ? 'bg-[var(--accent)]' : 'bg-[var(--border-strong)]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : ev.id)}
                  className="pressable w-full px-4 md:px-5 py-4 text-left flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">{ev.yearLabel}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                        {ev.era}
                      </span>
                      <span className="text-[var(--text-muted)]">{ev.location}</span>
                    </div>
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">{ev.title}</h2>
                  </div>
                  <span className="text-[var(--text-muted)] mt-1 shrink-0">
                    {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </span>
                </button>

                {expanded && (
                  <div className="px-4 md:px-5 pb-5 pt-1 hairline-t space-y-4 text-sm leading-relaxed">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3">
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">历史与地理背景</div>
                        <p className="text-[var(--text-secondary)]">{ev.background}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">关键经过</div>
                        <p className="text-[var(--text-secondary)]">{ev.process}</p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">深远格局影响</div>
                        <p className="text-[var(--text-primary)] font-medium">{ev.impact}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 hairline-t">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {ev.relatedCountries.map((iso) => {
                          const c = COUNTRY_BY_ISO2[iso];
                          if (!c) return null;
                          return (
                            <button
                              key={iso}
                              type="button"
                              onClick={() => onSelectCountry(iso)}
                              className="pressable inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-medium"
                            >
                              <FlagBadge iso2={iso} size="xs" />
                              <span>{c.nameZh}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(ev.id, `${ev.yearLabel} ${ev.title}`)}
                          className="pressable h-8 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1"
                        >
                          {bookmarked ? (
                            <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                          ) : (
                            <Bookmark className="w-3.5 h-3.5" />
                          )}
                          <span>{bookmarked ? '已收藏' : '收藏'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLocateEvent(ev)}
                          className="pressable h-8 px-3 rounded-xl bg-[var(--accent)] text-white text-xs font-medium flex items-center gap-1"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>地图定位</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="surface-panel rounded-2xl p-10 text-center text-sm text-[var(--text-muted)] flex flex-col items-center gap-2">
              <Clock className="w-6 h-6 text-[var(--text-muted)]" />
              <span>该年代与大洲组合暂无事件，请放宽筛选条件。</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
