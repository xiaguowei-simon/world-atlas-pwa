import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, ArrowUpRight } from 'lucide-react';
import { runLocalSearch, type SearchCategory, type SearchResultItem } from '../lib/search';
import { COUNTRIES } from '../data/countries';
import { GEOGRAPHY_TOPICS } from '../data/geographyTopics';
import { CHOKEPOINTS } from '../data/chokepoints';
import { GEOPOLITICS_TOPICS } from '../data/geopolitics';
import { INTERNATIONAL_ORGS } from '../data/organizations';
import { HISTORY_EVENTS } from '../data/historyEvents';
import { FlagBadge } from './FlagBadge';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectResult: (item: SearchResultItem, locateOnly?: boolean) => void;
}

const SUGGESTED_QUERIES = ['马六甲', '日本', '欧盟', '季风', '苏伊士', '石油', '一带一路', '新加坡'];

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, onSelectResult }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const corpus = useMemo(
    () => ({
      countries: COUNTRIES,
      geoTopics: GEOGRAPHY_TOPICS,
      chokepoints: CHOKEPOINTS,
      geopolitics: GEOPOLITICS_TOPICS,
      orgs: INTERNATIONAL_ORGS,
      history: HISTORY_EVENTS,
    }),
    []
  );

  const grouped = useMemo(() => runLocalSearch(query, corpus), [query, corpus]);
  const categoriesWithHits = (Object.keys(grouped) as SearchCategory[]).filter((c) => grouped[c].length > 0);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 pt-[max(1rem,env(safe-area-inset-top))] bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="全站本地搜索"
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-2xl overflow-hidden flex flex-col max-h-[82dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 hairline-b flex items-center gap-2.5">
          <Search className="w-5 h-5 text-[var(--accent)] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索国家、城市、山脉、河流、海峡、国际组织、历史事件…"
            className="flex-1 bg-transparent text-base sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="pressable w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
            aria-label="关闭搜索"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 scroll-contain p-4 space-y-5">
          {!query.trim() ? (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[var(--text-muted)]">快捷探索关键词（全本地离线检索）</div>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_QUERIES.map((sq) => (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => setQuery(sq)}
                    className="pressable px-3 py-1.5 rounded-full bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] hover-surface"
                  >
                    {sq}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[var(--text-muted)] pt-2 leading-relaxed">
                支持中文、英文与常见别名（如“大不列颠”“狮城”“美利坚”“苏伊士”“OPEC”“喜马拉雅”等），所有搜索均在本地离线即时完成。
              </p>
            </div>
          ) : categoriesWithHits.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--text-muted)]">
              未找到与「{query}」匹配的条目，请尝试更短的关键词或英文名。
            </div>
          ) : (
            categoriesWithHits.map((cat) => (
              <div key={cat} className="space-y-1.5">
                <div className="text-xs font-semibold text-[var(--accent)] px-1">
                  {cat}（{grouped[cat].length}）
                </div>
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {grouped[cat].map((item) => (
                    <li key={item.id} className="py-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectResult(item, false);
                          onClose();
                        }}
                        className="pressable flex-1 min-w-0 flex items-center gap-2.5 text-left py-1 px-1.5 rounded-xl hover-surface"
                      >
                        {item.iso2 && <FlagBadge iso2={item.iso2} size="sm" />}
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--text-primary)] truncate">{item.title}</div>
                          <div className="text-xs text-[var(--text-secondary)] truncate">{item.subtitle}</div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1 shrink-0">
                        {item.coords && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectResult(item, true);
                              onClose();
                            }}
                            className="pressable h-8 px-2.5 rounded-lg bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1"
                            title="在世界地图定位"
                          >
                            <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                            <span className="hidden sm:inline">定位</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onSelectResult(item, false);
                            onClose();
                          }}
                          className="pressable w-8 h-8 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
                          aria-label={`打开 ${item.title}`}
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
