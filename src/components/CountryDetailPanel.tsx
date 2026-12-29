import React, { useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  MapPin,
  Scale,
  X,
  StickyNote,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import type { CountryProfile } from '../types';
import {
  COUNTRY_BY_ISO2,
  formatArea,
  formatPopulation,
  formatGdp,
  formatGdpPerCapita,
} from '../data/countries';
import { FlagBadge } from './FlagBadge';

interface CountryDetailPanelProps {
  country: CountryProfile;
  isBookmarked: boolean;
  isStudied: boolean;
  noteContent: string;
  onToggleBookmark: () => void;
  onToggleStudied: () => void;
  onSaveNote: (content: string) => void;
  onLocateOnMap?: () => void;
  onCompareWith?: (iso2: string) => void;
  onSelectRelatedCountry: (iso2: string) => void;
  onClose?: () => void;
  compactHeader?: boolean;
}

type SectionTab = 'basic' | 'nature' | 'history' | 'economy' | 'relations' | 'study';

const TABS: { id: SectionTab; label: string }[] = [
  { id: 'basic', label: '基础信息' },
  { id: 'nature', label: '自然地理' },
  { id: 'history', label: '历史文化' },
  { id: 'economy', label: '经济产业' },
  { id: 'relations', label: '国际关系' },
  { id: 'study', label: '学习辅助' },
];

export const CountryDetailPanel: React.FC<CountryDetailPanelProps> = ({
  country,
  isBookmarked,
  isStudied,
  noteContent,
  onToggleBookmark,
  onToggleStudied,
  onSaveNote,
  onLocateOnMap,
  onCompareWith,
  onSelectRelatedCountry,
  onClose,
  compactHeader = false,
}) => {
  const [activeTab, setActiveTab] = useState<SectionTab>('basic');
  const [draftNote, setDraftNote] = useState(noteContent);
  const [savedToast, setSavedToast] = useState(false);

  React.useEffect(() => {
    setDraftNote(noteContent);
  }, [country.iso2, noteContent]);

  const handleSave = () => {
    onSaveNote(draftNote);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* Header */}
      <div className={`${compactHeader ? 'px-4 pt-3 pb-3' : 'px-5 pt-5 pb-4'} hairline-b shrink-0`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <FlagBadge iso2={country.iso2} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-editorial text-xl font-bold leading-tight truncate">{country.nameZh}</h2>
                {country.isPriority && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[var(--accent-soft)] text-[var(--accent)]">
                    深度档案
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                {country.nameEn} · {country.continent} / {country.subregion}
              </p>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="pressable w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] shrink-0"
              aria-label="关闭国家面板"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* One-line hook */}
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {country.oneLineSummary}
        </p>

        {/* Action Strip */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleStudied}
            className={`pressable h-9 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 border ${
              isStudied
                ? 'bg-[var(--accent)] text-white border-transparent'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border-transparent'
            }`}
          >
            {isStudied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
            <span>{isStudied ? '已学习' : '标记已学'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`pressable h-9 px-3 rounded-xl text-xs font-medium flex items-center gap-1.5 ${
              isBookmarked
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'bg-[var(--bg-subtle)] text-[var(--text-primary)]'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            <span>{isBookmarked ? '已收藏' : '收藏'}</span>
          </button>
          {onLocateOnMap && (
            <button
              type="button"
              onClick={onLocateOnMap}
              className="pressable h-9 px-3 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>地图定位</span>
            </button>
          )}
          {onCompareWith && (
            <button
              type="button"
              onClick={() => onCompareWith(country.iso2)}
              className="pressable h-9 px-3 rounded-xl text-xs font-medium bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center gap-1.5"
            >
              <Scale className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>对比国家</span>
            </button>
          )}
        </div>

        {/* Section Segmented Tabs */}
        <div className="mt-3.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`pressable shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--brand-ink)] text-[var(--bg-surface)]'
                    : 'text-[var(--text-secondary)] hover-surface'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 scroll-contain px-5 py-4 space-y-5 text-sm leading-relaxed">
        {activeTab === 'basic' && (
          <>
            {/* Key Metrics Strip (clean hairline grid, no nested cards) */}
            <div className="grid grid-cols-2 gap-3 pb-4 hairline-b">
              <div>
                <div className="text-xs text-[var(--text-muted)]">国土面积</div>
                <div className="text-base font-semibold tabular-nums mt-0.5">{formatArea(country.areaKm2)}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">总人口（{country.populationYear}）</div>
                <div className="text-base font-semibold tabular-nums mt-0.5">{formatPopulation(country.populationM)}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">名义 GDP（{country.gdpYear}）</div>
                <div className="text-base font-semibold tabular-nums mt-0.5">{formatGdp(country.gdpBillionUsd)}</div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">人均 GDP（{country.gdpYear}）</div>
                <div className="text-base font-semibold tabular-nums mt-0.5">{formatGdpPerCapita(country.gdpPerCapitaUsd)}</div>
              </div>
            </div>

            <div className="space-y-3">
              <InfoRow label="地理位置" value={country.locationDesc} />
              <InfoRow label="首都" value={`${country.capitalZh}（${country.capitalEn}）`} />
              <InfoRow label="官方语言" value={country.officialLanguages.join('、')} />
              <InfoRow label="货币" value={country.currency} />
              <InfoRow label="时区" value={country.timezone} />
              <InfoRow label="城市化率" value={country.urbanizationPct !== null ? `${country.urbanizationPct}%` : '暂无数据'} />
              <InfoRow label="主要城市" value={country.majorCities.join('、')} />
              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1.5">陆上邻国</div>
                {country.neighbors.length === 0 ? (
                  <div className="text-[var(--text-secondary)]">无陆上邻国（岛国或群岛国家）</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {country.neighbors.map((nb) => {
                      const target = COUNTRY_BY_ISO2[nb];
                      if (!target) return null;
                      return (
                        <button
                          key={nb}
                          type="button"
                          onClick={() => onSelectRelatedCountry(nb)}
                          className="pressable inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] hover-surface"
                        >
                          <FlagBadge iso2={nb} size="xs" />
                          <span>{target.nameZh}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] pt-3 hairline-t">{country.dataSourceNote}</p>
          </>
        )}

        {activeTab === 'nature' && (
          <div className="space-y-4">
            <BlockSection title="地形地貌" content={country.topography} />
            <InfoRow label="主要山脉" value={country.mountains.join('、')} />
            <InfoRow label="主要河流与水系" value={country.rivers.join('、')} />
            <BlockSection title="气候类型" content={country.climate} />
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">主要自然资源</div>
              <div className="flex flex-wrap gap-1.5">
                {country.naturalResources.map((r) => (
                  <span key={r} className="px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)]">
                    {r}
                  </span>
                ))}
              </div>
            </div>
            <BlockSection title="海岸线与海洋通道" content={country.coastlineAndSeaAccess} />
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4">
            <BlockSection title="历史发展简述" content={country.historyBrief} />
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">重要历史时期</div>
              <ol className="space-y-1.5 pl-4 list-decimal text-[var(--text-secondary)]">
                {country.keyEras.map((era) => (
                  <li key={era}>{era}</li>
                ))}
              </ol>
            </div>
            <BlockSection title="文化特色" content={country.cultureFeatures} />
            <BlockSection title="主要文明影响" content={country.civilizationInfluences} />
            <InfoRow label="代表性建筑与地标" value={country.landmarks.join('、')} />
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">重要历史节点</div>
              <ul className="space-y-1.5 pl-4 list-disc text-[var(--text-secondary)]">
                {country.keyHistoricalEvents.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'economy' && (
          <div className="space-y-4">
            <BlockSection title="经济发展模式" content={country.economicModel} />
            {country.economicStructure && (
              <div className="pb-3 hairline-b">
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">三次产业结构（估算占比）</div>
                <div className="h-2.5 rounded-full overflow-hidden flex bg-[var(--bg-subtle)]">
                  <div style={{ width: `${country.economicStructure[0]}%`, backgroundColor: '#4E8A6A' }} />
                  <div style={{ width: `${country.economicStructure[1]}%`, backgroundColor: '#1D6FA5' }} />
                  <div style={{ width: `${country.economicStructure[2]}%`, backgroundColor: '#0F2F4C' }} />
                </div>
                <div className="mt-1.5 flex justify-between text-xs text-[var(--text-secondary)] tabular-nums">
                  <span>农业 {country.economicStructure[0]}%</span>
                  <span>工业 {country.economicStructure[1]}%</span>
                  <span>服务业 {country.economicStructure[2]}%</span>
                </div>
              </div>
            )}
            <InfoRow label="主要产业" value={country.mainIndustries.join('、')} />
            <InfoRow label="代表性企业" value={country.notableCompanies.join('、')} />
            <InfoRow label="主要出口商品" value={country.mainExports.join('、')} />
            <InfoRow label="主要进口商品" value={country.mainImports.join('、')} />
            <InfoRow label="主要贸易伙伴" value={country.tradePartners.join('、')} />
            <BlockSection title="经济优势" content={country.economicStrengths} />
            <BlockSection title="经济挑战" content={country.economicChallenges} />
            <BlockSection title="教育与人力" content={country.educationNote} />
            <BlockSection title="基础设施" content={country.infrastructureNote} />
          </div>
        )}

        {activeTab === 'relations' && (
          <div className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">参与的主要国际组织</div>
              <div className="flex flex-wrap gap-1.5">
                {country.internationalOrgs.map((o) => (
                  <span key={o} className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium">
                    {o}
                  </span>
                ))}
              </div>
            </div>
            <BlockSection title="周边关系" content={country.regionalRelations} />
            <BlockSection title="区域战略地位" content={country.strategicPosition} />
            <BlockSection title="地缘政治影响因素" content={country.geopoliticalFactors} />
            <BlockSection title="重要国际关系背景" content={country.diplomaticBackground} />
          </div>
        )}

        {activeTab === 'study' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">5 个必须知道的知识点</div>
              <ol className="space-y-2.5">
                {country.fiveMustKnow.map((pt, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {i + 1}
                    </span>
                    <span className="text-[var(--text-primary)]">{pt}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] mb-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>容易混淆的知识</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{country.commonConfusions}</p>
            </div>

            {country.relatedCountries.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">相关国家延伸阅读</div>
                <div className="grid grid-cols-2 gap-2">
                  {country.relatedCountries.map((rc) => {
                    const target = COUNTRY_BY_ISO2[rc];
                    if (!target) return null;
                    return (
                      <button
                        key={rc}
                        type="button"
                        onClick={() => onSelectRelatedCountry(rc)}
                        className="pressable flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FlagBadge iso2={rc} size="sm" />
                          <span className="text-xs font-medium truncate">{target.nameZh}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Personal Notes */}
            <div className="pt-3 hairline-t">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor={`note-${country.iso2}`} className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <StickyNote className="w-3.5 h-3.5 text-[var(--accent)]" />
                  <span>我的本地学习笔记</span>
                </label>
                {savedToast && <span className="text-xs text-[var(--accent)]">已保存至本地</span>}
              </div>
              <textarea
                id={`note-${country.iso2}`}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                rows={4}
                placeholder={`记录你对${country.nameZh}的地理联想、历史脉络或地缘思考…`}
                className="w-full rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] border border-transparent focus:border-[var(--accent)] focus:outline-none resize-y"
              />
              <button
                type="button"
                onClick={handleSave}
                className="pressable mt-2 h-9 px-4 rounded-xl bg-[var(--accent)] text-white text-xs font-medium hover-accent"
              >
                保存笔记
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InfoRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="pb-2.5 hairline-b">
    <div className="text-xs text-[var(--text-muted)]">{label}</div>
    <div className="text-sm text-[var(--text-primary)] mt-0.5 leading-relaxed">{value}</div>
  </div>
);

const BlockSection: React.FC<{ title: string; content: string }> = ({ title, content }) => (
  <div className="pb-3 hairline-b">
    <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-1">{title}</h3>
    <p className="text-sm text-[var(--text-primary)] leading-relaxed">{content}</p>
  </div>
);
