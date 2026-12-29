import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Compass,
  MapPin,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Scale,
} from 'lucide-react';
import type { GeopoliticsTopic, InternationalOrg, LearningStoreState } from '../types';
import { GEOPOLITICS_TOPICS } from '../data/geopolitics';
import { INTERNATIONAL_ORGS } from '../data/organizations';
import { COUNTRY_BY_ISO2 } from '../data/countries';
import { FlagBadge } from '../components/FlagBadge';

interface GeopoliticsViewProps {
  selectedTarget: string | null; // "topic:<id>" or "org:<id>"
  onSelectTarget: (target: string | null) => void;
  store: LearningStoreState;
  onToggleStudiedTopic: (id: string) => void;
  onToggleBookmark: (type: 'geopolitics' | 'org', id: string, title: string) => void;
  onSelectCountry: (iso2: string) => void;
  onShowOrgOnMap: (org: InternationalOrg) => void;
  onLocateCoords: (coords: [number, number], label: string) => void;
}

export const GeopoliticsView: React.FC<GeopoliticsViewProps> = ({
  selectedTarget,
  onSelectTarget,
  store,
  onToggleStudiedTopic,
  onToggleBookmark,
  onSelectCountry,
  onShowOrgOnMap,
  onLocateCoords,
}) => {
  const initialMode: 'topics' | 'orgs' = selectedTarget?.startsWith('org:') ? 'orgs' : 'topics';
  const [mode, setMode] = useState<'topics' | 'orgs'>(initialMode);
  const [moduleFilter, setModuleFilter] = useState<number>(0); // 0 = all
  const [orgCatFilter, setOrgCatFilter] = useState<string>('全部');

  React.useEffect(() => {
    if (selectedTarget?.startsWith('org:')) setMode('orgs');
    else if (selectedTarget?.startsWith('topic:')) setMode('topics');
  }, [selectedTarget]);

  const moduleTitles = useMemo(() => {
    const map = new Map<number, string>();
    for (const t of GEOPOLITICS_TOPICS) {
      if (!map.has(t.moduleIndex)) map.set(t.moduleIndex, t.moduleTitle);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, []);

  const filteredTopics = useMemo(
    () => (moduleFilter === 0 ? GEOPOLITICS_TOPICS : GEOPOLITICS_TOPICS.filter((t) => t.moduleIndex === moduleFilter)),
    [moduleFilter]
  );

  const orgCategories = ['全部', '全球多边机制', '经贸与金融', '区域一体化', '安全与防务', '能源与大宗商品', '跨区域合作'];
  const filteredOrgs = useMemo(
    () => (orgCatFilter === '全部' ? INTERNATIONAL_ORGS : INTERNATIONAL_ORGS.filter((o) => o.category === orgCatFilter)),
    [orgCatFilter]
  );

  const activeTopic: GeopoliticsTopic =
    (selectedTarget?.startsWith('topic:')
      ? GEOPOLITICS_TOPICS.find((t) => t.id === selectedTarget.slice(6))
      : undefined) ??
    filteredTopics[0] ??
    GEOPOLITICS_TOPICS[0];

  const activeOrg: InternationalOrg =
    (selectedTarget?.startsWith('org:')
      ? INTERNATIONAL_ORGS.find((o) => o.id === selectedTarget.slice(4))
      : undefined) ??
    filteredOrgs[0] ??
    INTERNATIONAL_ORGS[0];

  const hasDetailOpenOnMobile = Boolean(selectedTarget);

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-canvas)]">
      {/* Left List */}
      <div
        className={`${
          hasDetailOpenOnMobile ? 'hidden md:flex' : 'flex'
        } flex-col w-full md:w-[370px] lg:w-[400px] shrink-0 h-full bg-[var(--bg-surface)] md:hairline-r`}
      >
        <div className="px-4 pt-4 pb-3 hairline-b space-y-3 shrink-0 safe-pt">
          <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">地缘政治与国际组织</h1>

          {/* Segmented Switch */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--bg-subtle)]">
            <button
              type="button"
              onClick={() => setMode('topics')}
              className={`pressable h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                mode === 'topics'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>地缘专题 ({GEOPOLITICS_TOPICS.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('orgs')}
              className={`pressable h-9 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 ${
                mode === 'orgs'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>国际组织 ({INTERNATIONAL_ORGS.length})</span>
            </button>
          </div>

          {mode === 'topics' ? (
            <select
              aria-label="筛选地缘政治模块"
              value={moduleFilter}
              onChange={(e) => setModuleFilter(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)] focus:outline-none"
            >
              <option value={0}>全部 12 大地缘政治模块</option>
              {moduleTitles.map(([idx, title]) => (
                <option key={idx} value={idx}>
                  {idx}. {title}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {orgCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setOrgCatFilter(c)}
                  className={`pressable shrink-0 h-8 px-3 rounded-full text-xs font-medium ${
                    orgCatFilter === c
                      ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 scroll-contain pb-24 md:pb-6">
          {mode === 'topics' ? (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {filteredTopics.map((t) => {
                const isSelected = activeTopic.id === t.id && mode === 'topics';
                const done = store.studiedTopics.includes(t.id);
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTarget(`topic:${t.id}`)}
                      className={`pressable w-full px-4 py-3.5 text-left flex items-start justify-between gap-2 ${
                        isSelected ? 'bg-[var(--accent-soft)]' : 'hover-surface'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] text-[var(--accent)] font-medium">
                          专题 {t.moduleIndex} · {t.moduleTitle}
                        </div>
                        <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{t.title}</div>
                        <div className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{t.summary}</div>
                      </div>
                      {done && <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="divide-y divide-[var(--border-hairline)]">
              {filteredOrgs.map((o) => {
                const isSelected = activeOrg.id === o.id && mode === 'orgs';
                return (
                  <li key={o.id}>
                    <button
                      type="button"
                      onClick={() => onSelectTarget(`org:${o.id}`)}
                      className={`pressable w-full px-4 py-3.5 text-left ${
                        isSelected ? 'bg-[var(--accent-soft)]' : 'hover-surface'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--text-primary)]">{o.nameZh}</span>
                        <span className="text-xs font-mono font-semibold text-[var(--accent)]">{o.abbr}</span>
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {o.category} · 成立于 {o.foundedYear} 年 · {o.headquarters}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Right Reading Pane */}
      <div className={`${hasDetailOpenOnMobile ? 'flex' : 'hidden md:flex'} flex-col flex-1 h-full min-w-0 bg-[var(--bg-surface)]`}>
        {hasDetailOpenOnMobile && (
          <div className="md:hidden px-3 py-2 hairline-b shrink-0 safe-pt">
            <button
              type="button"
              onClick={() => onSelectTarget(null)}
              className="pressable h-10 px-3 rounded-xl bg-[var(--bg-subtle)] text-sm font-medium flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回列表</span>
            </button>
          </div>
        )}

        {mode === 'topics' ? (
          <article className="flex-1 scroll-contain px-5 md:px-10 py-6 pb-28 md:pb-12 max-w-3xl mx-auto w-full space-y-6">
            <header className="pb-5 hairline-b space-y-3">
              <div className="text-xs text-[var(--accent)] font-medium">
                地缘政治模块 {activeTopic.moduleIndex} · {activeTopic.moduleTitle}
              </div>
              <h2 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
                {activeTopic.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{activeTopic.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onToggleStudiedTopic(activeTopic.id)}
                  className={`pressable h-9 px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                    store.studiedTopics.includes(activeTopic.id)
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {store.studiedTopics.includes(activeTopic.id) ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                  <span>{store.studiedTopics.includes(activeTopic.id) ? '已学习' : '标记已学'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark('geopolitics', activeTopic.id, activeTopic.title)}
                  className="pressable h-9 px-3.5 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center gap-1.5"
                >
                  {store.bookmarkedItems.some((b) => b.type === 'geopolitics' && b.id === activeTopic.id) ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>收藏</span>
                </button>
                {activeTopic.mapCoords && (
                  <button
                    type="button"
                    onClick={() => onLocateCoords(activeTopic.mapCoords!, activeTopic.title)}
                    className="pressable h-9 px-3.5 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>地图定位</span>
                  </button>
                )}
              </div>
            </header>

            <section className="space-y-2 pb-4 hairline-b">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">一、客观事实与地理背景</h3>
              <p className="text-[15px] leading-7 text-[var(--text-primary)]">{activeTopic.factsSection}</p>
            </section>

            <section className="space-y-2 pb-4 hairline-b">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">二、结构机制分析</h3>
              <p className="text-[15px] leading-7 text-[var(--text-secondary)]">{activeTopic.analysisSection}</p>
            </section>

            <section className="space-y-3 pb-4 hairline-b">
              <div className="flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[var(--accent)]" />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">三、多元视角与学术分歧</h3>
              </div>
              <div className="space-y-3">
                {activeTopic.perspectives.map((p, idx) => (
                  <div key={idx} className="rounded-xl bg-[var(--bg-subtle)] p-4">
                    <div className="text-xs font-semibold text-[var(--accent)] mb-1">{p.label}</div>
                    <p className="text-sm leading-6 text-[var(--text-primary)]">{p.view}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="pl-4 border-l-2 border-[var(--accent)] space-y-1">
              <h3 className="text-xs font-semibold text-[var(--text-muted)]">典型案例观察</h3>
              <p className="text-sm leading-7 text-[var(--text-primary)]">{activeTopic.caseStudy}</p>
            </section>

            <div className="flex flex-wrap gap-2 pt-2">
              {activeTopic.relatedCountries.map((iso) => {
                const c = COUNTRY_BY_ISO2[iso];
                if (!c) return null;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => onSelectCountry(iso)}
                    className="pressable inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium"
                  >
                    <FlagBadge iso2={iso} size="xs" />
                    <span>{c.nameZh}</span>
                  </button>
                );
              })}
            </div>
          </article>
        ) : (
          <article className="flex-1 scroll-contain px-5 md:px-10 py-6 pb-28 md:pb-12 max-w-3xl mx-auto w-full space-y-6">
            <header className="pb-5 hairline-b space-y-3">
              <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
                <Building2 className="w-3.5 h-3.5" />
                <span>{activeOrg.category}</span>
                <span>·</span>
                <span className="tabular-nums">成立于 {activeOrg.foundedYear} 年</span>
              </div>
              <h2 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
                {activeOrg.nameZh}（{activeOrg.abbr}）
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {activeOrg.nameEn} · 总部：{activeOrg.headquarters}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onShowOrgOnMap(activeOrg)}
                  className="pressable h-9 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium flex items-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>在世界地图查看成员分布</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark('org', activeOrg.id, activeOrg.nameZh)}
                  className="pressable h-9 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1.5"
                >
                  {store.bookmarkedItems.some((b) => b.type === 'org' && b.id === activeOrg.id) ? (
                    <BookmarkCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>收藏机构</span>
                </button>
              </div>
            </header>

            <div className="rounded-xl bg-[var(--bg-subtle)] p-4 text-sm space-y-1">
              <div className="font-semibold text-[var(--text-primary)]">成员规模：{activeOrg.memberCountNote}</div>
              <div className="text-xs text-[var(--text-muted)]">成员信息统计资料日期：截至 {activeOrg.dataAsOf}</div>
            </div>

            <section className="space-y-1.5 pb-4 hairline-b">
              <h3 className="text-sm font-semibold">成立背景</h3>
              <p className="text-[15px] leading-7 text-[var(--text-secondary)]">{activeOrg.background}</p>
            </section>

            <section className="space-y-2 pb-4 hairline-b">
              <h3 className="text-sm font-semibold">主要职能</h3>
              <ul className="space-y-1.5 list-disc pl-5 text-[15px] leading-7 text-[var(--text-secondary)]">
                {activeOrg.functions.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-1.5 pb-4 hairline-b">
              <h3 className="text-sm font-semibold">全球与区域影响力</h3>
              <p className="text-[15px] leading-7 text-[var(--text-secondary)]">{activeOrg.influence}</p>
            </section>

            <section className="space-y-1.5 pb-4 hairline-b">
              <h3 className="text-sm font-semibold">结构局限与国际争议</h3>
              <p className="text-[15px] leading-7 text-[var(--text-secondary)]">{activeOrg.controversies}</p>
            </section>

            <section className="space-y-2.5">
              <h3 className="text-sm font-semibold">主要代表成员国（点击查看档案）</h3>
              <div className="flex flex-wrap gap-1.5">
                {activeOrg.memberIso2.map((iso) => {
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
            </section>
          </article>
        )}
      </div>
    </div>
  );
};
