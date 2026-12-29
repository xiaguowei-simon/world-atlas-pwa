import React, { useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldTopo from 'world-atlas/countries-110m.json';
import {
  Map as MapIcon,
  Flag,
  Landmark,
  GitBranch,
  Anchor,
  Shapes,
  Layers,
  Shuffle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { CountryProfile, LearningStoreState, QuizMistake } from '../types';
import { COUNTRIES, COUNTRY_BY_ISO2, formatArea, formatPopulation, formatGdp } from '../data/countries';
import { CHOKEPOINTS } from '../data/chokepoints';
import { GEOGRAPHY_TOPICS } from '../data/geographyTopics';
import { FlagBadge } from '../components/FlagBadge';
import { WorldMap } from '../components/WorldMap';

type ExploreMode =
  | 'find-map'
  | 'capital'
  | 'flag'
  | 'neighbor'
  | 'chokepoint'
  | 'silhouette'
  | 'flashcards'
  | 'random';

const MODES: { id: ExploreMode; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'find-map', label: '地图寻国', desc: '在世界地图上点出目标国家', icon: MapIcon },
  { id: 'capital', label: '首都匹配', desc: '建立国家与首都的空间对应', icon: Landmark },
  { id: 'flag', label: '国旗识别', desc: '辨识世界各国标志性国旗', icon: Flag },
  { id: 'neighbor', label: '邻国识别', desc: '掌握陆地接壤与周边地缘', icon: GitBranch },
  { id: 'chokepoint', label: '海峡运河', desc: '定位全球关键航运与能源咽喉', icon: Anchor },
  { id: 'silhouette', label: '轮廓识别', desc: '通过真实疆域轮廓认出国家', icon: Shapes },
  { id: 'flashcards', label: '地理卡片', desc: '轻松翻看高频地理概念速记卡', icon: Layers },
  { id: 'random', label: '随机探索', desc: '随机邂逅一个世界主权国家', icon: Shuffle },
];

const silhouetteFeatures: Map<string, Feature<Geometry>> = (() => {
  const topo = worldTopo as unknown as Topology<{ countries: GeometryCollection }>;
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>;
  const m = new Map<string, Feature<Geometry>>();
  for (const f of fc.features) {
    if (f.id !== undefined) {
      m.set(String(f.id).padStart(3, '0'), f);
    }
  }
  return m;
})();

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickOptions<T>(pool: T[], correct: T, count = 4, keyFn: (x: T) => string): T[] {
  const others = pool.filter((x) => keyFn(x) !== keyFn(correct));
  const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, count - 1);
  return [...shuffled, correct].sort(() => Math.random() - 0.5);
}

interface ExploreViewProps {
  store: LearningStoreState;
  onRecordResult: (mode: string, isCorrect: boolean, mistake?: Omit<QuizMistake, 'id' | 'timestamp'>) => void;
  onOpenCountry: (iso2: string) => void;
  onLocateCountry: (country: CountryProfile) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  store,
  onRecordResult,
  onOpenCountry,
  onLocateCountry,
}) => {
  const [mode, setMode] = useState<ExploreMode>('random');
  const [roundSeed, setRoundSeed] = useState(0);
  const [answered, setAnswered] = useState<{ chosen: string; correct: boolean } | null>(null);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardIdx, setCardIdx] = useState(0);

  // Pools
  const mapPool = useMemo(() => COUNTRIES.filter((c) => silhouetteFeatures.has(c.numericId) && c.areaKm2 > 60000), []);
  const neighborPool = useMemo(() => COUNTRIES.filter((c) => c.neighbors.length >= 2 && c.isPriority), []);

  // Round generators memoized on mode + roundSeed
  const mapTarget = useMemo(() => pickRandom(mapPool), [roundSeed, mapPool]);
  const capitalRound = useMemo(() => {
    const pool = COUNTRIES.filter((c) => c.isPriority || (c.populationM ?? 0) > 15);
    const target = pickRandom(pool);
    const options = pickOptions(pool, target, 4, (x) => x.iso2);
    return { target, options };
  }, [roundSeed]);

  const flagRound = useMemo(() => {
    const pool = COUNTRIES.filter((c) => c.isPriority || (c.populationM ?? 0) > 10);
    const target = pickRandom(pool);
    const options = pickOptions(pool, target, 4, (x) => x.iso2);
    return { target, options };
  }, [roundSeed]);

  const neighborRound = useMemo(() => {
    const target = pickRandom(neighborPool);
    const validNeighbors = target.neighbors.map((iso) => COUNTRY_BY_ISO2[iso]).filter((c): c is CountryProfile => Boolean(c));
    const correct = pickRandom(validNeighbors);
    const nonNeighbors = COUNTRIES.filter(
      (c) => c.iso2 !== target.iso2 && !target.neighbors.includes(c.iso2) && c.continent === target.continent
    );
    const fallbackPool = nonNeighbors.length >= 3 ? nonNeighbors : COUNTRIES.filter((c) => c.iso2 !== target.iso2 && !target.neighbors.includes(c.iso2));
    const distractors = [...fallbackPool].sort(() => Math.random() - 0.5).slice(0, 3);
    const options = [...distractors, correct].sort(() => Math.random() - 0.5);
    return { target, correct, options };
  }, [roundSeed, neighborPool]);

  const chokepointRound = useMemo(() => {
    const pool = CHOKEPOINTS.filter((c) => c.isCore14 || c.category === '海峡' || c.category === '运河');
    const target = pickRandom(pool);
    const options = pickOptions(pool, target, 4, (x) => x.id);
    return { target, options };
  }, [roundSeed]);

  const silhouetteRound = useMemo(() => {
    const pool = mapPool.filter((c) => c.isPriority || c.areaKm2 > 300000);
    const target = pickRandom(pool);
    const options = pickOptions(pool, target, 4, (x) => x.iso2);
    const feat = silhouetteFeatures.get(target.numericId);
    let pathD = '';
    if (feat) {
      const p = geoMercator().fitExtent(
        [
          [24, 24],
          [276, 176],
        ],
        feat
      );
      pathD = geoPath(p)(feat) ?? '';
    }
    return { target, options, pathD };
  }, [roundSeed, mapPool]);

  const randomCountry = useMemo(() => pickRandom(COUNTRIES), [roundSeed]);

  const nextRound = () => {
    setAnswered(null);
    setRoundSeed((s) => s + 1);
  };

  const switchMode = (m: ExploreMode) => {
    setMode(m);
    setAnswered(null);
    setCardFlipped(false);
    setRoundSeed((s) => s + 1);
  };

  const handleChoice = (
    modeName: string,
    chosenKey: string,
    correctKey: string,
    prompt: string,
    correctLabel: string,
    chosenLabel: string
  ) => {
    if (answered) return;
    const ok = chosenKey === correctKey;
    setAnswered({ chosen: chosenKey, correct: ok });
    onRecordResult(
      modeName,
      ok,
      ok ? undefined : { mode: modeName, prompt, correctAnswer: correctLabel, yourAnswer: chosenLabel }
    );
  };

  const accuracy =
    store.quizStats.total > 0 ? Math.round((store.quizStats.correct / store.quizStats.total) * 100) : 0;

  return (
    <div className="h-full w-full scroll-contain bg-[var(--bg-canvas)] safe-pt pb-28 md:pb-12">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-6 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 hairline-b">
          <div>
            <h1 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">互动地理探索</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              轻量探索、无压力记忆——用空间位置、轮廓、国旗与知识卡片建立直觉化的世界地图感。
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs tabular-nums">
            <div>
              <span className="text-[var(--text-muted)]">累计探索 </span>
              <strong className="text-[var(--text-primary)]">{store.quizStats.total} 题</strong>
            </div>
            <div>
              <span className="text-[var(--text-muted)]">正确率 </span>
              <strong className="text-[var(--accent)]">{accuracy}%</strong>
            </div>
          </div>
        </header>

        {/* 8 Mode Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => switchMode(m.id)}
                className={`pressable p-3 rounded-2xl text-left border transition-colors ${
                  active
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)] border-transparent'
                    : 'surface-panel text-[var(--text-primary)] hover-surface'
                }`}
              >
                <Icon className={`w-4 h-4 mb-1.5 ${active ? 'text-[var(--bg-surface)]' : 'text-[var(--accent)]'}`} />
                <div className="text-xs font-semibold">{m.label}</div>
                <div className={`text-[11px] mt-0.5 line-clamp-1 ${active ? 'opacity-80' : 'text-[var(--text-muted)]'}`}>
                  {m.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Interactive Stage */}
        <section className="surface-panel rounded-2xl p-5 md:p-6 space-y-5">
          {/* 1. Random Explorer */}
          {mode === 'random' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <FlagBadge iso2={randomCountry.iso2} size="xl" />
                  <div>
                    <div className="text-xs text-[var(--accent)] font-medium">
                      随机地理漫游 · {randomCountry.continent} / {randomCountry.subregion}
                    </div>
                    <h2 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">
                      {randomCountry.nameZh}
                    </h2>
                    <div className="text-xs text-[var(--text-muted)]">{randomCountry.nameEn}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={nextRound}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>换一个国家探索</span>
                </button>
              </div>

              <p className="text-[15px] leading-relaxed text-[var(--text-primary)]">{randomCountry.oneLineSummary}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 hairline-t hairline-b text-xs tabular-nums">
                <div>
                  <div className="text-[var(--text-muted)]">首都</div>
                  <div className="font-semibold text-sm mt-0.5">{randomCountry.capitalZh}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">国土面积</div>
                  <div className="font-semibold text-sm mt-0.5">{formatArea(randomCountry.areaKm2)}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">人口 ({randomCountry.populationYear})</div>
                  <div className="font-semibold text-sm mt-0.5">{formatPopulation(randomCountry.populationM)}</div>
                </div>
                <div>
                  <div className="text-[var(--text-muted)]">名义 GDP</div>
                  <div className="font-semibold text-sm mt-0.5">{formatGdp(randomCountry.gdpBillionUsd)}</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--text-muted)]">快速认识它的 3 个事实</div>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)] list-disc pl-5">
                  {randomCountry.fiveMustKnow.slice(0, 3).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenCountry(randomCountry.iso2)}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--brand-ink)] text-[var(--bg-surface)] text-xs font-medium flex items-center gap-1.5"
                >
                  <span>打开完整国家百科</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onLocateCountry(randomCountry)}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] text-xs font-medium"
                >
                  在世界地图中定位它
                </button>
              </div>
            </div>
          )}

          {/* 2. Find on Map */}
          {mode === 'find-map' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-[var(--text-muted)]">请在下方地图点击找出：</div>
                  <div className="flex items-center gap-2.5 mt-1">
                    <FlagBadge iso2={mapTarget.iso2} size="md" />
                    <h2 className="font-editorial text-2xl font-bold">{mapTarget.nameZh}</h2>
                    <span className="text-xs text-[var(--text-secondary)]">（提示：{mapTarget.continent} · 首都 {mapTarget.capitalZh}）</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={nextRound}
                  className="pressable h-9 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium"
                >
                  下一题
                </button>
              </div>

              {answered && (
                <FeedbackBanner
                  correct={answered.correct}
                  message={
                    answered.correct
                      ? `准确命中 ${mapTarget.nameZh}！${mapTarget.oneLineSummary}`
                      : `你点击的是 ${COUNTRY_BY_ISO2[answered.chosen]?.nameZh ?? answered.chosen}，正确答案是 ${mapTarget.nameZh}（${mapTarget.subregion}）。`
                  }
                />
              )}

              <div className="h-[360px] md:h-[420px] rounded-2xl overflow-hidden border border-[var(--border-hairline)]">
                <WorldMap
                  compact
                  selectedCountryIso2={answered ? mapTarget.iso2 : null}
                  onSelectCountry={(iso2) => {
                    const clicked = COUNTRY_BY_ISO2[iso2];
                    handleChoice(
                      '地图寻国',
                      iso2,
                      mapTarget.iso2,
                      `在世界地图中找到 ${mapTarget.nameZh}`,
                      mapTarget.nameZh,
                      clicked?.nameZh ?? iso2
                    );
                  }}
                  layer="political"
                  onChangeLayer={() => {}}
                  focusTarget={answered ? { coords: mapTarget.centerCoords, zoom: 2.6, label: mapTarget.nameZh } : null}
                  quizMode={{
                    hideLabels: true,
                    feedbackIso2: answered ? { iso2: answered.chosen, correct: answered.correct } : null,
                  }}
                />
              </div>
            </div>
          )}

          {/* 3. Capital Match */}
          {mode === 'capital' && (
            <QuizChoiceStage
              badge="首都匹配"
              prompt={
                <div className="flex items-center gap-3">
                  <FlagBadge iso2={capitalRound.target.iso2} size="lg" />
                  <span>{capitalRound.target.nameZh}（{capitalRound.target.continent}）的首都是哪座城市？</span>
                </div>
              }
              options={capitalRound.options.map((o) => ({
                key: o.iso2,
                label: o.capitalZh,
                sub: o.capitalEn,
              }))}
              correctKey={capitalRound.target.iso2}
              answered={answered}
              explanation={`${capitalRound.target.nameZh}的首都是${capitalRound.target.capitalZh}。${capitalRound.target.locationDesc}`}
              onPick={(k, lbl) =>
                handleChoice(
                  '首都匹配',
                  k,
                  capitalRound.target.iso2,
                  `${capitalRound.target.nameZh}的首都是？`,
                  capitalRound.target.capitalZh,
                  lbl
                )
              }
              onNext={nextRound}
            />
          )}

          {/* 4. Flag Recognition */}
          {mode === 'flag' && (
            <QuizChoiceStage
              badge="国旗识别"
              prompt={
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <FlagBadge iso2={flagRound.target.iso2} size="xl" />
                  <span>这面国旗属于哪个国家？</span>
                </div>
              }
              options={flagRound.options.map((o) => ({
                key: o.iso2,
                label: o.nameZh,
                sub: `${o.nameEn} · ${o.continent}`,
              }))}
              correctKey={flagRound.target.iso2}
              answered={answered}
              explanation={`这是${flagRound.target.nameZh}的国旗（首都：${flagRound.target.capitalZh}）。${flagRound.target.oneLineSummary}`}
              onPick={(k, lbl) =>
                handleChoice(
                  '国旗识别',
                  k,
                  flagRound.target.iso2,
                  `识别 ${flagRound.target.nameZh} 国旗`,
                  flagRound.target.nameZh,
                  lbl
                )
              }
              onNext={nextRound}
            />
          )}

          {/* 5. Neighbor Recognition */}
          {mode === 'neighbor' && (
            <QuizChoiceStage
              badge="邻国识别"
              prompt={
                <div className="flex items-center gap-3">
                  <FlagBadge iso2={neighborRound.target.iso2} size="lg" />
                  <span>以下哪一个国家与「{neighborRound.target.nameZh}」拥有直接陆地边界？</span>
                </div>
              }
              options={neighborRound.options.map((o) => ({
                key: o.iso2,
                label: o.nameZh,
                sub: o.subregion,
              }))}
              correctKey={neighborRound.correct.iso2}
              answered={answered}
              explanation={`${neighborRound.target.nameZh}的陆上邻国包括：${neighborRound.target.neighbors
                .map((n) => COUNTRY_BY_ISO2[n]?.nameZh)
                .filter(Boolean)
                .join('、')}。`}
              onPick={(k, lbl) =>
                handleChoice(
                  '邻国识别',
                  k,
                  neighborRound.correct.iso2,
                  `找出与${neighborRound.target.nameZh}接壤的邻国`,
                  neighborRound.correct.nameZh,
                  lbl
                )
              }
              onNext={nextRound}
            />
          )}

          {/* 6. Chokepoints Location */}
          {mode === 'chokepoint' && (
            <QuizChoiceStage
              badge="海峡与运河定位"
              prompt={<span>哪一条关键地理通道连接「{chokepointRound.target.connects}」？</span>}
              options={chokepointRound.options.map((o) => ({
                key: o.id,
                label: o.nameZh,
                sub: `${o.category} · ${o.region}`,
              }))}
              correctKey={chokepointRound.target.id}
              answered={answered}
              explanation={`${chokepointRound.target.nameZh}位于${chokepointRound.target.location}。${chokepointRound.target.tradeValue}`}
              onPick={(k, lbl) =>
                handleChoice(
                  '海峡与运河定位',
                  k,
                  chokepointRound.target.id,
                  `连接「${chokepointRound.target.connects}」的通道是？`,
                  chokepointRound.target.nameZh,
                  lbl
                )
              }
              onNext={nextRound}
            />
          )}

          {/* 7. Country Silhouette */}
          {mode === 'silhouette' && (
            <QuizChoiceStage
              badge="国家轮廓识别（Natural Earth 真实矢量疆域）"
              prompt={
                <div className="space-y-3">
                  <div>下面这个国土轮廓对应哪一个主权国家？</div>
                  <div className="rounded-2xl bg-[var(--bg-ocean)] max-w-sm p-3">
                    <svg viewBox="0 0 300 200" className="w-full h-44">
                      <path
                        d={silhouetteRound.pathD}
                        fill="var(--brand-ink)"
                        stroke="var(--bg-surface)"
                        strokeWidth={1.2}
                      />
                    </svg>
                  </div>
                </div>
              }
              options={silhouetteRound.options.map((o) => ({
                key: o.iso2,
                label: o.nameZh,
                sub: `${o.continent} · ${formatArea(o.areaKm2)}`,
              }))}
              correctKey={silhouetteRound.target.iso2}
              answered={answered}
              explanation={`该轮廓属于${silhouetteRound.target.nameZh}（面积 ${formatArea(silhouetteRound.target.areaKm2)}）。${silhouetteRound.target.locationDesc}`}
              onPick={(k, lbl) =>
                handleChoice(
                  '轮廓识别',
                  k,
                  silhouetteRound.target.iso2,
                  `识别 ${silhouetteRound.target.nameZh} 疆域轮廓`,
                  silhouetteRound.target.nameZh,
                  lbl
                )
              }
              onNext={nextRound}
            />
          )}

          {/* 8. Geography Flashcards */}
          {mode === 'flashcards' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                <span>
                  世界地理知识卡片 · 第 {cardIdx + 1} / {GEOGRAPHY_TOPICS.length} 张
                </span>
                <span>点击卡片翻转查看解析</span>
              </div>

              <button
                type="button"
                onClick={() => setCardFlipped((v) => !v)}
                className="pressable w-full min-h-[240px] rounded-2xl bg-[var(--bg-subtle)] p-6 md:p-8 text-left flex flex-col justify-between transition-colors"
              >
                {!cardFlipped ? (
                  <>
                    <span className="text-xs font-medium text-[var(--accent)]">
                      第 {GEOGRAPHY_TOPICS[cardIdx].chapter} 章 · {GEOGRAPHY_TOPICS[cardIdx].chapterTitle}
                    </span>
                    <div className="my-6">
                      <h2 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
                        {GEOGRAPHY_TOPICS[cardIdx].title}
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)] mt-2">
                        {GEOGRAPHY_TOPICS[cardIdx].subtitle}
                      </p>
                    </div>
                    <span className="text-xs text-[var(--text-muted)]">点击翻面查看通俗原理与案例 →</span>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[var(--accent)]">
                      {GEOGRAPHY_TOPICS[cardIdx].title} · 核心速记
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                      {GEOGRAPHY_TOPICS[cardIdx].plainExplanation}
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)] pt-2 hairline-t">
                      案例：{GEOGRAPHY_TOPICS[cardIdx].realWorldCase}
                    </p>
                    <p className="text-xs font-semibold text-[var(--brand-ink)]">
                      结论：{GEOGRAPHY_TOPICS[cardIdx].summary}
                    </p>
                  </div>
                )}
              </button>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((i) => (i - 1 + GEOGRAPHY_TOPICS.length) % GEOGRAPHY_TOPICS.length);
                  }}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium"
                >
                  上一张
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx(Math.floor(Math.random() * GEOGRAPHY_TOPICS.length));
                  }}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>随机抽一张</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardFlipped(false);
                    setCardIdx((i) => (i + 1) % GEOGRAPHY_TOPICS.length);
                  }}
                  className="pressable h-10 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium"
                >
                  下一张
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Recent Mistakes Review */}
        {store.mistakes.length > 0 && (
          <section className="surface-panel rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              最近错题回顾（{store.mistakes.length}）
            </h2>
            <ul className="divide-y divide-[var(--border-hairline)] text-xs">
              {store.mistakes.slice(0, 6).map((m) => (
                <li key={m.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)] mr-2">
                      {m.mode}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">{m.prompt}</span>
                  </div>
                  <div className="text-[var(--text-secondary)] shrink-0">
                    你的选择：<span className="line-through opacity-70">{m.yourAnswer}</span> · 正确：
                    <strong className="text-[var(--accent)]">{m.correctAnswer}</strong>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

const FeedbackBanner: React.FC<{ correct: boolean; message: string }> = ({ correct, message }) => (
  <div
    className={`rounded-xl p-3.5 flex items-start gap-2.5 text-sm ${
      correct
        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
    }`}
  >
    {correct ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
    <span className="leading-relaxed">{message}</span>
  </div>
);

const QuizChoiceStage: React.FC<{
  badge: string;
  prompt: React.ReactNode;
  options: { key: string; label: string; sub: string }[];
  correctKey: string;
  answered: { chosen: string; correct: boolean } | null;
  explanation: string;
  onPick: (key: string, label: string) => void;
  onNext: () => void;
}> = ({ badge, prompt, options, correctKey, answered, explanation, onPick, onNext }) => (
  <div className="space-y-5">
    <div className="text-xs font-medium text-[var(--accent)]">{badge}</div>
    <div className="text-lg font-semibold text-[var(--text-primary)] leading-snug">{prompt}</div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((opt) => {
        const isCorrectOpt = opt.key === correctKey;
        const isChosen = answered?.chosen === opt.key;
        let cls = 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-transparent';
        if (answered) {
          if (isCorrectOpt) cls = 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border-emerald-500/50';
          else if (isChosen) cls = 'bg-rose-500/15 text-rose-800 dark:text-rose-200 border-rose-500/50';
        }
        return (
          <button
            key={opt.key}
            type="button"
            disabled={Boolean(answered)}
            onClick={() => onPick(opt.key, opt.label)}
            className={`pressable p-3.5 rounded-xl border text-left transition-colors ${cls}`}
          >
            <div className="text-sm font-semibold">{opt.label}</div>
            <div className="text-xs opacity-75 mt-0.5">{opt.sub}</div>
          </button>
        );
      })}
    </div>

    {answered && (
      <div className="space-y-3">
        <FeedbackBanner correct={answered.correct} message={explanation} />
        <button
          type="button"
          onClick={onNext}
          className="pressable h-10 px-5 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <span>继续探索下一题</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    )}
  </div>
);
