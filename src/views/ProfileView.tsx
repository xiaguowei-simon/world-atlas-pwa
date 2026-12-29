import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Sun,
  Moon,
  Monitor,
  Bookmark,
  StickyNote,
  Clock,
  CheckCircle2,
  AlertTriangle,
  WifiOff,
  Wifi,
} from 'lucide-react';
import type { LearningStoreState } from '../types';
import { COUNTRIES, COUNTRY_BY_ISO2 } from '../data/countries';
import { GEOGRAPHY_TOPICS } from '../data/geographyTopics';
import { GEOPOLITICS_TOPICS } from '../data/geopolitics';
import { exportLearningJSON, parseLearningJSON } from '../lib/db';
import { FlagBadge } from '../components/FlagBadge';

interface ProfileViewProps {
  store: LearningStoreState;
  isOnline: boolean;
  onChangeTheme: (theme: LearningStoreState['theme']) => void;
  onImportState: (next: LearningStoreState) => void;
  onClearAll: () => void;
  onDeleteNote: (noteId: string) => void;
  onOpenCountry: (iso2: string) => void;
  onOpenTopic: (type: string, id: string) => void;
}

type ProfileTab = 'bookmarks' | 'notes' | 'studied' | 'recent' | 'mistakes';

export const ProfileView: React.FC<ProfileViewProps> = ({
  store,
  isOnline,
  onChangeTheme,
  onImportState,
  onClearAll,
  onDeleteNote,
  onOpenCountry,
  onOpenTopic,
}) => {
  const [tab, setTab] = useState<ProfileTab>('bookmarks');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const totalTopics = GEOGRAPHY_TOPICS.length + GEOPOLITICS_TOPICS.length;
  const countryProgress = Math.round((store.studiedCountries.length / Math.max(1, COUNTRIES.length)) * 100);
  const topicProgress = Math.round((store.studiedTopics.length / Math.max(1, totalTopics)) * 100);

  const handleExport = () => {
    const json = exportLearningJSON(store);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `world-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('已导出本地学习数据备份（JSON）。');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseLearningJSON(text);
      onImportState(parsed);
      setStatusMsg('成功导入学习数据备份！');
    } catch (err) {
      setStatusMsg(`导入失败：${err instanceof Error ? err.message : '文件格式有误'}`);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="h-full w-full scroll-contain bg-[var(--bg-canvas)] safe-pt pb-28 md:pb-12">
      <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 hairline-b">
          <div>
            <h1 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">个人学习中心</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              所有进度、收藏、对比方案与笔记均保存在本设备 IndexedDB，无需账号，支持离线使用与 JSON 备份。
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-medium self-start">
            {isOnline ? (
              <>
                <Wifi className="w-3.5 h-3.5 text-emerald-600" />
                <span>在线 · PWA 离线资源就绪</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>离线模式运行中</span>
              </>
            )}
          </div>
        </header>

        {/* Progress Overview */}
        <section className="surface-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">已学习国家</span>
              <span className="font-semibold tabular-nums">
                {store.studiedCountries.length} / {COUNTRIES.length} ({countryProgress}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div className="h-full bg-[var(--accent)]" style={{ width: `${countryProgress}%` }} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[var(--text-secondary)]">已学习地理与地缘专题</span>
              <span className="font-semibold tabular-nums">
                {store.studiedTopics.length} / {totalTopics} ({topicProgress}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div className="h-full bg-[#4E8A6A]" style={{ width: `${topicProgress}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-[var(--text-secondary)]">收藏与个人笔记</div>
            <div className="text-sm font-semibold tabular-nums text-[var(--text-primary)]">
              {store.bookmarkedCountries.length + store.bookmarkedItems.length} 项收藏 · {store.notes.length} 篇笔记
            </div>
            <div className="text-xs text-[var(--text-muted)] tabular-nums">
              互动探索累计 {store.quizStats.total} 题（答对 {store.quizStats.correct}）
            </div>
          </div>
        </section>

        {/* Appearance & Local Data Controls */}
        <section className="surface-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">界面主题模式</div>
            <div className="inline-flex p-1 rounded-xl bg-[var(--bg-subtle)]">
              {(
                [
                  { id: 'light', label: '浅色纸感', icon: Sun },
                  { id: 'dark', label: '深色曜石', icon: Moon },
                  { id: 'system', label: '跟随系统', icon: Monitor },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = store.theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeTheme(item.id)}
                    className={`pressable h-8 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                      active ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="pressable h-9 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>导出 JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="pressable h-9 px-3.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>导入 JSON</span>
            </button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="pressable h-9 px-3.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清理本地数据</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                    setStatusMsg('已清空全部本地学习记录与缓存设置。');
                  }}
                  className="pressable h-9 px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                >
                  确认清空
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="pressable h-9 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        </section>

        {statusMsg && (
          <div className="rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] px-4 py-2.5 text-xs font-medium">
            {statusMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'bookmarks', label: '我的收藏', icon: Bookmark },
              { id: 'notes', label: `我的笔记 (${store.notes.length})`, icon: StickyNote },
              { id: 'studied', label: `已学记录 (${store.studiedCountries.length + store.studiedTopics.length})`, icon: CheckCircle2 },
              { id: 'recent', label: '最近浏览', icon: Clock },
              { id: 'mistakes', label: `错题回顾 (${store.mistakes.length})`, icon: AlertTriangle },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pressable shrink-0 h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <section className="surface-panel rounded-2xl p-5 space-y-4 min-h-[220px]">
          {tab === 'bookmarks' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                  收藏的国家（{store.bookmarkedCountries.length}）
                </h2>
                {store.bookmarkedCountries.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">尚未收藏任何国家，点击地图或国家百科中的收藏按钮即可添加。</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {store.bookmarkedCountries.map((iso) => {
                      const c = COUNTRY_BY_ISO2[iso];
                      if (!c) return null;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => onOpenCountry(iso)}
                          className="pressable inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium"
                        >
                          <FlagBadge iso2={iso} size="xs" />
                          <span>{c.nameZh}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 hairline-t">
                <h2 className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                  收藏的专题与知识条目（{store.bookmarkedItems.length}）
                </h2>
                {store.bookmarkedItems.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">尚未收藏任何专题、海峡、组织或历史事件。</p>
                ) : (
                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {store.bookmarkedItems.map((b) => (
                      <li key={`${b.type}-${b.id}`} className="py-2.5 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenTopic(b.type, b.id)}
                          className="text-sm font-medium text-[var(--text-primary)] text-left hover:text-[var(--accent)]"
                        >
                          {b.title}
                        </button>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                          {b.type}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-3">
              {store.notes.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">还没有学习笔记。在任意国家档案或地理课程底部撰写并保存即可同步至此。</p>
              ) : (
                store.notes.map((n) => (
                  <div key={n.id} className="pb-3 hairline-b space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          n.targetType === 'country' ? onOpenCountry(n.targetId) : onOpenTopic(n.targetType, n.targetId)
                        }
                        className="text-sm font-semibold text-[var(--accent)]"
                      >
                        {n.targetTitle}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(n.id)}
                        className="text-xs text-[var(--text-muted)] hover:text-rose-600"
                      >
                        删除
                      </button>
                    </div>
                    <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">{n.content}</p>
                    <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      更新于 {new Date(n.updatedAt).toLocaleString('zh-CN')}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'studied' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xs font-semibold text-[var(--text-muted)] mb-2">已学习国家</h2>
                {store.studiedCountries.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">暂无已标记学习的国家。</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {store.studiedCountries.map((iso) => {
                      const c = COUNTRY_BY_ISO2[iso];
                      if (!c) return null;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => onOpenCountry(iso)}
                          className="pressable inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] text-xs font-medium"
                        >
                          <FlagBadge iso2={iso} size="xs" />
                          <span>{c.nameZh}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="pt-4 hairline-t">
                <h2 className="text-xs font-semibold text-[var(--text-muted)] mb-2">已学习专题 ID</h2>
                {store.studiedTopics.length === 0 ? (
                  <p className="text-sm text-[var(--text-muted)]">暂无已标记完成的地理或地缘专题。</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {store.studiedTopics.map((tid) => {
                      const geo = GEOGRAPHY_TOPICS.find((g) => g.id === tid);
                      const gp = GEOPOLITICS_TOPICS.find((g) => g.id === tid);
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => onOpenTopic(geo ? 'geo' : 'geopolitics', tid)}
                          className="pressable px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium"
                        >
                          {geo?.title ?? gp?.title ?? tid}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'recent' && (
            <div>
              {store.recentViews.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">暂无最近浏览足迹。</p>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)]">
                  {store.recentViews.slice(0, 20).map((r, i) => (
                    <li key={`${r.type}-${r.id}-${i}`} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                      <button
                        type="button"
                        onClick={() => (r.type === 'country' ? onOpenCountry(r.id) : onOpenTopic(r.type, r.id))}
                        className="font-medium text-[var(--text-primary)] hover:text-[var(--accent)] text-left"
                      >
                        {r.title}
                      </button>
                      <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                        {new Date(r.timestamp).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'mistakes' && (
            <div>
              {store.mistakes.length === 0 ? (
                <p className="text-sm text-[var(--text-muted)]">目前没有错题记录，去「互动探索」试试身手吧。</p>
              ) : (
                <ul className="divide-y divide-[var(--border-hairline)] text-xs">
                  {store.mistakes.map((m) => (
                    <li key={m.id} className="py-2.5 space-y-1">
                      <div className="font-medium text-[var(--text-primary)]">
                        [{m.mode}] {m.prompt}
                      </div>
                      <div className="text-[var(--text-secondary)]">
                        误选：{m.yourAnswer} · 正确答案：<strong className="text-[var(--accent)]">{m.correctAnswer}</strong>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
