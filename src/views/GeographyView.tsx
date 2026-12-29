import React, { useMemo, useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  Circle,
  Bookmark,
  BookmarkCheck,
  ArrowLeft,
  BookOpen,
  ChevronRight,
  StickyNote,
} from 'lucide-react';
import type { GeographyTopic, LearningStoreState, MapLayerId } from '../types';
import { GEOGRAPHY_TOPICS } from '../data/geographyTopics';
import { GeoDiagram } from '../components/GeoDiagrams';

const CHAPTERS = [
  { id: 1, title: '认识地球' },
  { id: 2, title: '世界地形' },
  { id: 3, title: '世界水系' },
  { id: 4, title: '世界气候' },
  { id: 5, title: '人口与人文' },
  { id: 6, title: '经济地理' },
];

interface GeographyViewProps {
  selectedTopicId: string | null;
  onSelectTopicId: (id: string | null) => void;
  store: LearningStoreState;
  onToggleStudied: (topicId: string) => void;
  onToggleBookmark: (topicId: string, title: string) => void;
  onSaveNote: (topicId: string, title: string, content: string) => void;
  onLocateOnMap: (coords: [number, number], zoom: number, label: string, layer?: MapLayerId) => void;
}

export const GeographyView: React.FC<GeographyViewProps> = ({
  selectedTopicId,
  onSelectTopicId,
  store,
  onToggleStudied,
  onToggleBookmark,
  onSaveNote,
  onLocateOnMap,
}) => {
  const [chapter, setChapter] = useState<number>(() => {
    if (selectedTopicId) {
      const found = GEOGRAPHY_TOPICS.find((t) => t.id === selectedTopicId);
      if (found) return found.chapter;
    }
    return 1;
  });

  const chapterTopics = useMemo(
    () => GEOGRAPHY_TOPICS.filter((t) => t.chapter === chapter),
    [chapter]
  );

  const activeTopic: GeographyTopic =
    (selectedTopicId ? GEOGRAPHY_TOPICS.find((t) => t.id === selectedTopicId) : undefined) ??
    chapterTopics[0] ??
    GEOGRAPHY_TOPICS[0];

  const isStudied = store.studiedTopics.includes(activeTopic.id);
  const isBookmarked = store.bookmarkedItems.some((b) => b.type === 'geo' && b.id === activeTopic.id);
  const existingNote =
    store.notes.find((n) => n.targetType === 'geo' && n.targetId === activeTopic.id)?.content ?? '';

  const [draftNote, setDraftNote] = useState(existingNote);
  const [savedFlag, setSavedFlag] = useState(false);

  React.useEffect(() => {
    setDraftNote(existingNote);
  }, [activeTopic.id, existingNote]);

  const studiedCountInChapter = chapterTopics.filter((t) => store.studiedTopics.includes(t.id)).length;

  return (
    <div className="flex h-full w-full overflow-hidden bg-[var(--bg-canvas)]">
      {/* Left Curriculum Navigation */}
      <div
        className={`${
          selectedTopicId ? 'hidden md:flex' : 'flex'
        } flex-col w-full md:w-[370px] lg:w-[400px] shrink-0 h-full bg-[var(--bg-surface)] md:hairline-r`}
      >
        <div className="px-4 pt-4 pb-3 hairline-b shrink-0 safe-pt space-y-3">
          <div className="flex items-baseline justify-between">
            <h1 className="font-editorial text-2xl font-bold text-[var(--text-primary)]">全球地理课程</h1>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">{GEOGRAPHY_TOPICS.length} 节专题</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {CHAPTERS.map((ch) => {
              const active = chapter === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChapter(ch.id)}
                  className={`pressable px-2.5 py-2 rounded-xl text-left transition-colors ${
                    active
                      ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="text-[10px] opacity-75 tabular-nums">第 {ch.id} 章</div>
                  <div className="text-xs font-semibold truncate">{ch.title}</div>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] tabular-nums">
            <span>
              本章进度：{studiedCountInChapter} / {chapterTopics.length}
            </span>
            <div className="w-28 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-all"
                style={{ width: `${(studiedCountInChapter / Math.max(1, chapterTopics.length)) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 scroll-contain pb-24 md:pb-6">
          <ul className="divide-y divide-[var(--border-hairline)]">
            {chapterTopics.map((topic, idx) => {
              const active = activeTopic.id === topic.id;
              const done = store.studiedTopics.includes(topic.id);
              return (
                <li key={topic.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTopicId(topic.id)}
                    className={`pressable w-full px-4 py-3.5 text-left flex items-start gap-3 ${
                      active ? 'bg-[var(--accent-soft)]' : 'hover-surface'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-secondary)] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{topic.title}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{topic.subtitle}</div>
                    </div>
                    {done && <CheckCircle2 className="w-4 h-4 text-[var(--accent)] shrink-0 mt-1" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Right Lesson Reader */}
      <div className={`${selectedTopicId ? 'flex' : 'hidden md:flex'} flex-col flex-1 h-full min-w-0 bg-[var(--bg-surface)]`}>
        {selectedTopicId && (
          <div className="md:hidden px-3 py-2 hairline-b flex items-center gap-2 shrink-0 safe-pt">
            <button
              type="button"
              onClick={() => onSelectTopicId(null)}
              className="pressable h-10 px-3 rounded-xl bg-[var(--bg-subtle)] text-sm font-medium flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>返回章节目录</span>
            </button>
          </div>
        )}

        <article className="flex-1 scroll-contain px-5 md:px-10 py-6 pb-28 md:pb-12 max-w-3xl mx-auto w-full space-y-6">
          <header className="pb-5 hairline-b space-y-3">
            <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                第 {activeTopic.chapter} 章 · {activeTopic.chapterTitle}
              </span>
            </div>
            <h2 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)] leading-tight">
              {activeTopic.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">{activeTopic.subtitle}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onToggleStudied(activeTopic.id)}
                className={`pressable h-9 px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                  isStudied
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {isStudied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                <span>{isStudied ? '已完成学习' : '标记已学'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(activeTopic.id, activeTopic.title)}
                className={`pressable h-9 px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
                  isBookmarked
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                <span>{isBookmarked ? '已收藏' : '收藏专题'}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onLocateOnMap(
                    activeTopic.mapFocus.coords,
                    activeTopic.mapFocus.zoom,
                    activeTopic.mapFocus.label,
                    activeTopic.mapFocus.layer
                  )
                }
                className="pressable h-9 px-3.5 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>地图定位：{activeTopic.mapFocus.label}</span>
              </button>
            </div>
          </header>

          {/* Visual Schematic Diagram */}
          <GeoDiagram type={activeTopic.diagramType} caption={activeTopic.diagramCaption} />

          {/* Plain Explanation */}
          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">原理通俗解读</h3>
            <p className="text-[15px] leading-7 text-[var(--text-primary)]">{activeTopic.plainExplanation}</p>
          </section>

          {/* Real World Case */}
          <section className="rounded-2xl bg-[var(--bg-subtle)] p-4 md:p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[var(--accent)]">现实世界案例</h3>
            <p className="text-sm leading-7 text-[var(--text-primary)]">{activeTopic.realWorldCase}</p>
          </section>

          {/* Key Summary */}
          <section className="pl-4 border-l-2 border-[var(--accent)] space-y-1">
            <h3 className="text-xs font-semibold text-[var(--text-muted)]">一句话总结</h3>
            <p className="text-[15px] font-medium text-[var(--text-primary)] leading-relaxed">
              {activeTopic.summary}
            </p>
          </section>

          {/* Key Terms */}
          <div className="flex flex-wrap gap-2">
            {activeTopic.keyTerms.map((term) => (
              <span
                key={term}
                className="px-3 py-1 rounded-full bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)]"
              >
                {term}
              </span>
            ))}
          </div>

          {/* Related Topics */}
          {activeTopic.relatedIds.length > 0 && (
            <section className="pt-4 hairline-t space-y-2.5">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">延伸关联知识点</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeTopic.relatedIds.map((rid) => {
                  const target = GEOGRAPHY_TOPICS.find((t) => t.id === rid);
                  if (!target) return null;
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => {
                        setChapter(target.chapter);
                        onSelectTopicId(target.id);
                      }}
                      className="pressable px-3.5 py-2.5 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-between text-left"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">{target.title}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">第{target.chapter}章 · {target.chapterTitle}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Notes */}
          <section className="pt-4 hairline-t space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor={`geo-note-${activeTopic.id}`} className="flex items-center gap-1.5 text-xs font-semibold">
                <StickyNote className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>学习笔记</span>
              </label>
              {savedFlag && <span className="text-xs text-[var(--accent)]">已保存</span>}
            </div>
            <textarea
              id={`geo-note-${activeTopic.id}`}
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="记录你的理解或联想到国家案例…"
              className="w-full rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => {
                onSaveNote(activeTopic.id, activeTopic.title, draftNote);
                setSavedFlag(true);
                setTimeout(() => setSavedFlag(false), 1600);
              }}
              className="pressable h-9 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium"
            >
              保存笔记
            </button>
          </section>
        </article>
      </div>
    </div>
  );
};
