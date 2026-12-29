import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Globe,
  BookOpen,
  Compass,
  Anchor,
  Scale,
  Clock,
  Sparkles,
  User,
  Flag,
  Search,
  Sun,
  Moon,
  WifiOff,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import type {
  AppView,
  ChokepointItem,
  CountryProfile,
  HistoryEvent,
  InternationalOrg,
  LearningStoreState,
  MapLayerId,
  QuizMistake,
} from './types';
import { COUNTRIES, COUNTRY_BY_ISO2 } from './data/countries';
import {
  DEFAULT_LEARNING_STATE,
  loadLearningState,
  saveLearningState,
  clearLearningState,
} from './lib/db';
import type { SearchResultItem } from './lib/search';
import { WorldMap, type MapFocusTarget } from './components/WorldMap';
import { CountryDetailPanel } from './components/CountryDetailPanel';
import { SearchModal } from './components/SearchModal';
import { FlagBadge } from './components/FlagBadge';
import { CountriesView } from './views/CountriesView';
import { GeographyView } from './views/GeographyView';
import { ChokepointsView } from './views/ChokepointsView';
import { GeopoliticsView } from './views/GeopoliticsView';
import { CompareView } from './views/CompareView';
import { TimelineView } from './views/TimelineView';
import { ExploreView } from './views/ExploreView';
import { ProfileView } from './views/ProfileView';

const NAV_ITEMS: { id: AppView; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'map', label: '世界地图', shortLabel: '地图', icon: Globe },
  { id: 'countries', label: '国家百科', shortLabel: '国家', icon: Flag },
  { id: 'geography', label: '地理课程', shortLabel: '地理', icon: BookOpen },
  { id: 'chokepoints', label: '关键通道', shortLabel: '通道', icon: Anchor },
  { id: 'geopolitics', label: '地缘与组织', shortLabel: '地缘', icon: Compass },
  { id: 'compare', label: '国家对比', shortLabel: '对比', icon: Scale },
  { id: 'timeline', label: '历史时间轴', shortLabel: '历史', icon: Clock },
  { id: 'explore', label: '互动探索', shortLabel: '探索', icon: Sparkles },
  { id: 'profile', label: '个人中心', shortLabel: '我的', icon: User },
];

const VALID_VIEWS = new Set<AppView>(NAV_ITEMS.map((n) => n.id));

function parseHashView(): AppView {
  const raw = window.location.hash.replace(/^#\/?/, '').split('/')[0] as AppView;
  return VALID_VIEWS.has(raw) ? raw : 'map';
}

export default function App() {
  const [view, setView] = useState<AppView>(() => parseHashView());
  const [store, setStore] = useState<LearningStoreState>(DEFAULT_LEARNING_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  // Map & Selection states
  const [mapLayer, setMapLayer] = useState<MapLayerId>('political');
  const [mapCountryIso2, setMapCountryIso2] = useState<string | null>('cn');
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mapFocus, setMapFocus] = useState<MapFocusTarget | null>(null);
  const [highlightChokepoint, setHighlightChokepoint] = useState<ChokepointItem | null>(null);

  // Module selection states
  const [countriesViewIso2, setCountriesViewIso2] = useState<string | null>(null);
  const [geoTopicId, setGeoTopicId] = useState<string | null>(null);
  const [chokepointId, setChokepointId] = useState<string | null>(null);
  const [geopoliticsTarget, setGeopoliticsTarget] = useState<string | null>(null);
  const [timelineEventId, setTimelineEventId] = useState<string | null>(null);
  const [compareIso2s, setCompareIso2s] = useState<string[]>(['cn', 'us', 'de']);

  // UI Overlays
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  // Load IndexedDB state on mount
  useEffect(() => {
    loadLearningState().then((loaded) => {
      setStore(loaded);
      setHydrated(true);
    });
  }, []);

  // Persist IndexedDB state on changes
  useEffect(() => {
    if (!hydrated) return;
    saveLearningState(store);
  }, [store, hydrated]);

  // Online / offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Hash routing sync (prevents GitHub Pages subpath refresh 404s)
  useEffect(() => {
    const onHashChange = () => setView(parseHashView());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateView = useCallback((next: AppView) => {
    setView(next);
    setMobileMoreOpen(false);
    const targetHash = `#/${next}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, []);

  // Keyboard shortcut Cmd/Ctrl + K for local search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Theme application + dynamic <meta name="theme-color">
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const resolvedDark = store.theme === 'dark' || (store.theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', resolvedDark);
      const color = resolvedDark ? '#0B0D11' : '#F4F6F8';
      document.querySelectorAll('meta[name="theme-color"]').forEach((el) => {
        el.setAttribute('content', color);
      });
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [store.theme]);

  const recordRecent = useCallback(
    (type: LearningStoreState['recentViews'][number]['type'], id: string, title: string) => {
      setStore((prev) => ({
        ...prev,
        recentViews: [
          { type, id, title, timestamp: Date.now() },
          ...prev.recentViews.filter((r) => !(r.type === type && r.id === id)),
        ].slice(0, 30),
      }));
    },
    []
  );

  // Store Mutators
  const toggleBookmarkCountry = useCallback((iso2: string) => {
    setStore((prev) => {
      const exists = prev.bookmarkedCountries.includes(iso2);
      return {
        ...prev,
        bookmarkedCountries: exists
          ? prev.bookmarkedCountries.filter((x) => x !== iso2)
          : [iso2, ...prev.bookmarkedCountries],
      };
    });
  }, []);

  const toggleStudiedCountry = useCallback((iso2: string) => {
    setStore((prev) => {
      const exists = prev.studiedCountries.includes(iso2);
      return {
        ...prev,
        studiedCountries: exists
          ? prev.studiedCountries.filter((x) => x !== iso2)
          : [iso2, ...prev.studiedCountries],
      };
    });
  }, []);

  const toggleStudiedTopic = useCallback((topicId: string) => {
    setStore((prev) => {
      const exists = prev.studiedTopics.includes(topicId);
      return {
        ...prev,
        studiedTopics: exists
          ? prev.studiedTopics.filter((x) => x !== topicId)
          : [topicId, ...prev.studiedTopics],
      };
    });
  }, []);

  const toggleBookmarkItem = useCallback((type: string, id: string, title: string) => {
    setStore((prev) => {
      const exists = prev.bookmarkedItems.some((b) => b.type === type && b.id === id);
      return {
        ...prev,
        bookmarkedItems: exists
          ? prev.bookmarkedItems.filter((b) => !(b.type === type && b.id === id))
          : [{ type, id, title, addedAt: Date.now() }, ...prev.bookmarkedItems],
      };
    });
  }, []);

  const saveNote = useCallback(
    (
      targetType: LearningStoreState['notes'][number]['targetType'],
      targetId: string,
      targetTitle: string,
      content: string
    ) => {
      const trimmed = content.trim();
      setStore((prev) => {
        const rest = prev.notes.filter((n) => !(n.targetType === targetType && n.targetId === targetId));
        if (!trimmed) return { ...prev, notes: rest };
        return {
          ...prev,
          notes: [
            {
              id: `${targetType}-${targetId}`,
              targetType,
              targetId,
              targetTitle,
              content: trimmed,
              updatedAt: Date.now(),
            },
            ...rest,
          ],
        };
      });
    },
    []
  );

  const handleSelectCountryOnMap = useCallback(
    (iso2: string) => {
      const c = COUNTRY_BY_ISO2[iso2];
      if (!c) return;
      setMapCountryIso2(iso2);
      setMobileSheetOpen(true);
      recordRecent('country', iso2, c.nameZh);
    },
    [recordRecent]
  );

  const locateCountryOnMap = useCallback(
    (country: CountryProfile) => {
      setMapCountryIso2(country.iso2);
      setHighlightChokepoint(null);
      setMapFocus({ coords: country.centerCoords, zoom: country.areaKm2 > 2000000 ? 2.4 : 4.2, label: country.nameZh });
      navigateView('map');
      setMobileSheetOpen(true);
    },
    [navigateView]
  );

  const handleCompareCountry = useCallback(
    (iso2: string) => {
      setCompareIso2s((prev) => {
        if (prev.includes(iso2)) return prev;
        if (prev.length >= 4) return [...prev.slice(0, 3), iso2];
        return [...prev, iso2];
      });
      navigateView('compare');
    },
    [navigateView]
  );

  const handleSearchResult = useCallback(
    (item: SearchResultItem, locateOnly = false) => {
      if (locateOnly && item.coords) {
        if (item.iso2) setMapCountryIso2(item.iso2);
        setMapFocus({ coords: item.coords, zoom: 3.8, label: item.title });
        navigateView('map');
        return;
      }

      if (item.targetView === 'countries') {
        setCountriesViewIso2(item.targetId);
        recordRecent('country', item.targetId, item.title);
        navigateView('countries');
      } else if (item.targetView === 'geography') {
        setGeoTopicId(item.targetId);
        recordRecent('geo', item.targetId, item.title);
        navigateView('geography');
      } else if (item.targetView === 'chokepoints') {
        setChokepointId(item.targetId);
        recordRecent('chokepoint', item.targetId, item.title);
        navigateView('chokepoints');
      } else if (item.targetView === 'geopolitics') {
        setGeopoliticsTarget(item.targetId);
        recordRecent('geopolitics', item.targetId, item.title);
        navigateView('geopolitics');
      } else if (item.targetView === 'timeline') {
        setTimelineEventId(item.targetId);
        recordRecent('history', item.targetId, item.title);
        navigateView('timeline');
      }
    },
    [navigateView, recordRecent]
  );

  const handleRecordQuiz = useCallback(
    (mode: string, isCorrect: boolean, mistake?: Omit<QuizMistake, 'id' | 'timestamp'>) => {
      setStore((prev) => {
        const curMode = prev.quizStats.byMode[mode] ?? { total: 0, correct: 0 };
        return {
          ...prev,
          quizStats: {
            total: prev.quizStats.total + 1,
            correct: prev.quizStats.correct + (isCorrect ? 1 : 0),
            byMode: {
              ...prev.quizStats.byMode,
              [mode]: {
                total: curMode.total + 1,
                correct: curMode.correct + (isCorrect ? 1 : 0),
              },
            },
          },
          mistakes: mistake
            ? [{ ...mistake, id: `${Date.now()}-${Math.random()}`, timestamp: Date.now() }, ...prev.mistakes].slice(0, 40)
            : prev.mistakes,
        };
      });
    },
    []
  );

  const activeMapCountry = useMemo(
    () => (mapCountryIso2 ? COUNTRY_BY_ISO2[mapCountryIso2] : COUNTRIES[0]),
    [mapCountryIso2]
  );

  const activeMapNote = activeMapCountry
    ? store.notes.find((n) => n.targetType === 'country' && n.targetId === activeMapCountry.iso2)?.content ?? ''
    : '';

  const cycleThemeQuick = () => {
    const isDarkNow = document.documentElement.classList.contains('dark');
    setStore((prev) => ({ ...prev, theme: isDarkNow ? 'light' : 'dark' }));
  };

  const isSecondaryView =
    view === 'chokepoints' || view === 'geopolitics' || view === 'compare' || view === 'timeline';

  return (
    <div className="h-[100dvh] w-full flex overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-[224px] lg:w-[240px] shrink-0 h-full bg-[var(--bg-surface)] hairline-r z-20">
        {/* Brand */}
        <div className="px-4 pt-5 pb-4 hairline-b">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F2F4C] flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5 text-[#9BD2F2]" />
            </div>
            <div className="min-w-0">
              <div className="font-editorial text-base font-bold leading-tight truncate">世界图志</div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">World Atlas & Geopolitics</div>
            </div>
          </div>

          {/* Global Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="pressable mt-3.5 w-full h-9 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)] flex items-center justify-between hover-surface"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>全站本地搜索…</span>
            </span>
            <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-hairline)]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 scroll-contain p-2.5 space-y-1" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateView(item.id)}
                className={`pressable w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center gap-2.5 transition-colors ${
                  active
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-secondary)] hover-surface hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Status & Theme Toggle */}
        <div className="p-3 hairline-t flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] min-w-0">
            {!isOnline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                <span className="truncate">离线可用</span>
              </>
            ) : (
              <span className="truncate tabular-nums">已学 {store.studiedCountries.length} / {COUNTRIES.length} 国</span>
            )}
          </div>
          <button
            type="button"
            onClick={cycleThemeQuick}
            className="pressable w-9 h-9 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0"
            title="切换深色 / 浅色模式"
            aria-label="切换深色或浅色模式"
          >
            <Sun className="w-4 h-4 hidden dark:block" />
            <Moon className="w-4 h-4 block dark:hidden" />
          </button>
        </div>
      </aside>

      {/* Main Content Stage */}
      <main className="flex-1 h-full min-w-0 relative overflow-hidden flex">
        {/* VIEW: HOME WORLD MAP (Desktop: Map + Right Country Panel; Mobile: Fullscreen Map + Top Search + Bottom Sheet) */}
        {view === 'map' && (
          <div className="flex w-full h-full relative">
            {/* Mobile Floating Top Search Bar (Liquid Glass Chrome) */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-20 px-3 pt-[max(10px,env(safe-area-inset-top))] pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="pressable flex-1 h-11 px-3.5 rounded-2xl chrome-glass flex items-center gap-2.5 text-left"
                >
                  <Search className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span className="text-sm text-[var(--text-secondary)] truncate">
                    搜索国家、海峡、山脉或地理专题…
                  </span>
                </button>
                <button
                  type="button"
                  onClick={cycleThemeQuick}
                  className="pressable w-11 h-11 rounded-2xl chrome-glass flex items-center justify-center text-[var(--text-primary)] shrink-0"
                  aria-label="切换主题"
                >
                  <Sun className="w-4 h-4 hidden dark:block" />
                  <Moon className="w-4 h-4 block dark:hidden" />
                </button>
              </div>
            </div>

            {/* Central Interactive Vector Map */}
            <div className="flex-1 h-full min-w-0 relative">
              <WorldMap
                selectedCountryIso2={mapCountryIso2}
                onSelectCountry={handleSelectCountryOnMap}
                layer={mapLayer}
                onChangeLayer={setMapLayer}
                focusTarget={mapFocus}
                highlightChokepoint={highlightChokepoint}
                onSelectChokepoint={(cp) => {
                  setChokepointId(cp.id);
                  navigateView('chokepoints');
                }}
              />
            </div>

            {/* Desktop Right Country Archive Panel */}
            <aside className="hidden lg:flex flex-col w-[380px] xl:w-[410px] shrink-0 h-full hairline-l bg-[var(--bg-surface)] z-10">
              {activeMapCountry && (
                <CountryDetailPanel
                  country={activeMapCountry}
                  isBookmarked={store.bookmarkedCountries.includes(activeMapCountry.iso2)}
                  isStudied={store.studiedCountries.includes(activeMapCountry.iso2)}
                  noteContent={activeMapNote}
                  onToggleBookmark={() => toggleBookmarkCountry(activeMapCountry.iso2)}
                  onToggleStudied={() => toggleStudiedCountry(activeMapCountry.iso2)}
                  onSaveNote={(content) => saveNote('country', activeMapCountry.iso2, activeMapCountry.nameZh, content)}
                  onCompareWith={handleCompareCountry}
                  onSelectRelatedCountry={(iso) => {
                    const target = COUNTRY_BY_ISO2[iso];
                    if (target) {
                      setMapCountryIso2(iso);
                      setMapFocus({ coords: target.centerCoords, zoom: 3.4, label: target.nameZh });
                    }
                  }}
                />
              )}
            </aside>

            {/* Mobile & Tablet Bottom Sheet when Country Clicked */}
            {mobileSheetOpen && activeMapCountry && (
              <div
                className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end bg-black/35"
                onClick={() => setMobileSheetOpen(false)}
              >
                <div
                  className="w-full h-[76dvh] rounded-t-[24px] bg-[var(--bg-surface)] overflow-hidden flex flex-col shadow-2xl safe-pb"
                  style={{ transition: 'transform 280ms var(--ease-drawer)' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Sheet Drag Handle */}
                  <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                    <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
                  </div>
                  <div className="flex-1 min-h-0">
                    <CountryDetailPanel
                      compactHeader
                      country={activeMapCountry}
                      isBookmarked={store.bookmarkedCountries.includes(activeMapCountry.iso2)}
                      isStudied={store.studiedCountries.includes(activeMapCountry.iso2)}
                      noteContent={activeMapNote}
                      onToggleBookmark={() => toggleBookmarkCountry(activeMapCountry.iso2)}
                      onToggleStudied={() => toggleStudiedCountry(activeMapCountry.iso2)}
                      onSaveNote={(content) => saveNote('country', activeMapCountry.iso2, activeMapCountry.nameZh, content)}
                      onCompareWith={(iso) => {
                        setMobileSheetOpen(false);
                        handleCompareCountry(iso);
                      }}
                      onSelectRelatedCountry={(iso) => {
                        const target = COUNTRY_BY_ISO2[iso];
                        if (target) {
                          setMapCountryIso2(iso);
                          setMapFocus({ coords: target.centerCoords, zoom: 3.4, label: target.nameZh });
                        }
                      }}
                      onClose={() => setMobileSheetOpen(false)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Mobile Quick-Open Country Pill when Sheet Closed */}
            {!mobileSheetOpen && activeMapCountry && (
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="lg:hidden pressable fixed bottom-[88px] right-3 z-20 h-10 pl-2.5 pr-3 rounded-full chrome-glass flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <FlagBadge iso2={activeMapCountry.iso2} size="xs" />
                <span>{activeMapCountry.nameZh}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--accent)]" />
              </button>
            )}
          </div>
        )}

        {view === 'countries' && (
          <CountriesView
            selectedIso2={countriesViewIso2}
            onSelectIso2={(iso) => {
              setCountriesViewIso2(iso);
              if (iso && COUNTRY_BY_ISO2[iso]) recordRecent('country', iso, COUNTRY_BY_ISO2[iso].nameZh);
            }}
            store={store}
            onToggleBookmark={toggleBookmarkCountry}
            onToggleStudied={toggleStudiedCountry}
            onSaveNote={(iso, name, content) => saveNote('country', iso, name, content)}
            onLocateOnMap={locateCountryOnMap}
            onCompareCountry={handleCompareCountry}
          />
        )}

        {view === 'geography' && (
          <GeographyView
            selectedTopicId={geoTopicId}
            onSelectTopicId={setGeoTopicId}
            store={store}
            onToggleStudied={toggleStudiedTopic}
            onToggleBookmark={(id, title) => toggleBookmarkItem('geo', id, title)}
            onSaveNote={(id, title, content) => saveNote('geo', id, title, content)}
            onLocateOnMap={(coords, z, label, layer) => {
              setHighlightChokepoint(null);
              setMapFocus({ coords, zoom: z, label, layer });
              navigateView('map');
            }}
          />
        )}

        {view === 'chokepoints' && (
          <ChokepointsView
            selectedId={chokepointId}
            onSelectId={setChokepointId}
            store={store}
            onToggleBookmark={(id, title) => toggleBookmarkItem('chokepoint', id, title)}
            onLocateChokepoint={(cp) => {
              setHighlightChokepoint(cp);
              setMapLayer('trade');
              setMapFocus({ coords: cp.coords, zoom: 3.4, label: cp.nameZh, layer: 'trade' });
              navigateView('map');
            }}
            onSelectCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
          />
        )}

        {view === 'geopolitics' && (
          <GeopoliticsView
            selectedTarget={geopoliticsTarget}
            onSelectTarget={setGeopoliticsTarget}
            store={store}
            onToggleStudiedTopic={toggleStudiedTopic}
            onToggleBookmark={(type, id, title) => toggleBookmarkItem(type, id, title)}
            onSelectCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
            onShowOrgOnMap={(org: InternationalOrg) => {
              setMapLayer('organizations');
              setMapFocus({ coords: org.hqCoords, zoom: 2.0, label: org.nameZh, layer: 'organizations' });
              navigateView('map');
            }}
            onLocateCoords={(coords, label) => {
              setMapFocus({ coords, zoom: 2.8, label });
              navigateView('map');
            }}
          />
        )}

        {view === 'compare' && (
          <CompareView
            selectedIso2s={compareIso2s}
            onChangeSelectedIso2s={setCompareIso2s}
            presets={store.comparisonPresets}
            onSavePreset={(name, iso2s) =>
              setStore((prev) => ({
                ...prev,
                comparisonPresets: [
                  { id: `preset-${Date.now()}`, name, countryIso2s: iso2s, createdAt: Date.now() },
                  ...prev.comparisonPresets,
                ],
              }))
            }
            onDeletePreset={(id) =>
              setStore((prev) => ({
                ...prev,
                comparisonPresets: prev.comparisonPresets.filter((p) => p.id !== id),
              }))
            }
            onSelectCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
          />
        )}

        {view === 'timeline' && (
          <TimelineView
            initialEventId={timelineEventId}
            store={store}
            onToggleBookmark={(id, title) => toggleBookmarkItem('history', id, title)}
            onLocateEvent={(ev: HistoryEvent) => {
              setMapFocus({ coords: ev.coords, zoom: 3.2, label: `${ev.yearLabel} ${ev.title}` });
              navigateView('map');
            }}
            onSelectCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
          />
        )}

        {view === 'explore' && (
          <ExploreView
            store={store}
            onRecordResult={handleRecordQuiz}
            onOpenCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
            onLocateCountry={locateCountryOnMap}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            store={store}
            isOnline={isOnline}
            onChangeTheme={(theme) => setStore((prev) => ({ ...prev, theme }))}
            onImportState={(next) => setStore(next)}
            onClearAll={async () => {
              await clearLearningState();
              setStore(DEFAULT_LEARNING_STATE);
            }}
            onDeleteNote={(noteId) =>
              setStore((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== noteId) }))
            }
            onOpenCountry={(iso) => {
              setCountriesViewIso2(iso);
              navigateView('countries');
            }}
            onOpenTopic={(type, id) => {
              if (type === 'geo') {
                setGeoTopicId(id);
                navigateView('geography');
              } else if (type === 'chokepoint') {
                setChokepointId(id);
                navigateView('chokepoints');
              } else if (type === 'geopolitics') {
                setGeopoliticsTarget(`topic:${id}`);
                navigateView('geopolitics');
              } else if (type === 'org') {
                setGeopoliticsTarget(`org:${id}`);
                navigateView('geopolitics');
              } else if (type === 'history') {
                setTimelineEventId(id);
                navigateView('timeline');
              }
            }}
          />
        )}
      </main>

      {/* Mobile Floating Liquid Glass Bottom Navigation Dock */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 px-3 pb-[max(10px,env(safe-area-inset-bottom))] pointer-events-none"
        aria-label="移动端底部导航"
      >
        <div className="pointer-events-auto mx-auto max-w-md h-16 px-1.5 rounded-[22px] chrome-glass grid grid-cols-5 items-center">
          {(
            [
              { id: 'map' as AppView, label: '地图', icon: Globe },
              { id: 'countries' as AppView, label: '国家', icon: Flag },
              { id: 'geography' as AppView, label: '课程', icon: BookOpen },
              { id: 'explore' as AppView, label: '探索', icon: Sparkles },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateView(item.id)}
                className={`pressable h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 ${
                  active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] leading-none">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMoreOpen((v) => !v)}
            className={`pressable h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 ${
              isSecondaryView || view === 'profile' || mobileMoreOpen
                ? 'text-[var(--accent)] font-semibold'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[11px] leading-none">更多</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More Modules" Sheet */}
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/40 flex flex-col justify-end"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            className="rounded-t-[24px] bg-[var(--bg-surface)] p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-editorial text-lg font-bold">全部知识专题与工具</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="pressable w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center"
                aria-label="关闭菜单"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'chokepoints' as AppView, label: '关键地理通道', sub: '55条海峡运河航线', icon: Anchor },
                  { id: 'geopolitics' as AppView, label: '地缘与国际组织', sub: '54篇专题 · 32机构', icon: Compass },
                  { id: 'compare' as AppView, label: '国家对比工具', sub: '2–4国图表与雷达图', icon: Scale },
                  { id: 'timeline' as AppView, label: '世界历史时间轴', sub: '11时期 · 105大事件', icon: Clock },
                  { id: 'profile' as AppView, label: '个人学习中心', sub: '笔记、收藏与JSON备份', icon: User },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = view === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => navigateView(m.id)}
                    className={`pressable p-3.5 rounded-2xl text-left flex flex-col gap-1.5 ${
                      active ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-[var(--accent)]'}`} />
                    <div className="text-sm font-semibold">{m.label}</div>
                    <div className={`text-[11px] ${active ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>{m.sub}</div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMoreOpen(false);
                  setSearchOpen(true);
                }}
                className="pressable p-3.5 rounded-2xl text-left flex flex-col gap-1.5 bg-[var(--bg-subtle)] text-[var(--text-primary)]"
              >
                <Search className="w-5 h-5 text-[var(--accent)]" />
                <div className="text-sm font-semibold">全站本地搜索</div>
                <div className="text-[11px] text-[var(--text-muted)]">离线检索国家与专题</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Site Local Search Modal */}
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onSelectResult={handleSearchResult} />
    </div>
  );
}
