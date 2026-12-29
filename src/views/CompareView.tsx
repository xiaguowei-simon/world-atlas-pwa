import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry } from 'geojson';
import worldTopo from 'world-atlas/countries-110m.json';
import { Plus, X, Save, Trash2, Info } from 'lucide-react';
import type { CountryProfile, ComparisonPreset } from '../types';
import {
  COUNTRIES,
  COUNTRY_BY_ISO2,
  formatArea,
  formatPopulation,
  formatGdp,
  formatGdpPerCapita,
} from '../data/countries';
import { FlagBadge } from '../components/FlagBadge';

const COMPARE_COLORS = ['#0F2F4C', '#2B729E', '#4E8A6A', '#B86A42'];

const MINI_W = 640;
const MINI_H = 300;
const miniProj = geoNaturalEarth1().scale(112).translate([MINI_W / 2, MINI_H / 2 + 12]);
const miniPath = geoPath(miniProj);
const miniGeo: FeatureCollection<Geometry> = (() => {
  const topo = worldTopo as unknown as Topology<{ countries: GeometryCollection }>;
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>;
  return {
    type: 'FeatureCollection',
    features: fc.features.filter((f) => String(f.id ?? '') !== '010'),
  };
})();

function haversineKm([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

interface CompareViewProps {
  selectedIso2s: string[];
  onChangeSelectedIso2s: (list: string[]) => void;
  presets: ComparisonPreset[];
  onSavePreset: (name: string, iso2s: string[]) => void;
  onDeletePreset: (id: string) => void;
  onSelectCountry: (iso2: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  selectedIso2s,
  onChangeSelectedIso2s,
  presets,
  onSavePreset,
  onDeletePreset,
  onSelectCountry,
}) => {
  const [pickerQuery, setPickerQuery] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  const selectedCountries: CountryProfile[] = useMemo(
    () => selectedIso2s.map((id) => COUNTRY_BY_ISO2[id]).filter((c): c is CountryProfile => Boolean(c)),
    [selectedIso2s]
  );

  const pickerCandidates = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        !selectedIso2s.includes(c.iso2) &&
        (!q ||
          c.nameZh.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.aliases.some((a) => a.toLowerCase().includes(q)))
    ).slice(0, 30);
  }, [pickerQuery, selectedIso2s]);

  const addCountry = (iso2: string) => {
    if (selectedIso2s.length >= 4 || selectedIso2s.includes(iso2)) return;
    onChangeSelectedIso2s([...selectedIso2s, iso2]);
    setPickerQuery('');
    setShowPicker(false);
  };

  const removeCountry = (iso2: string) => {
    if (selectedIso2s.length <= 2) return;
    onChangeSelectedIso2s(selectedIso2s.filter((x) => x !== iso2));
  };

  const handleSavePreset = () => {
    const trimmed = presetName.trim() || selectedCountries.map((c) => c.nameZh).join(' · ');
    onSavePreset(trimmed, selectedIso2s);
    setPresetName('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  // Quantitative metrics for bar charts
  const barMetrics: {
    label: string;
    unit: string;
    getVal: (c: CountryProfile) => number | null;
    format: (v: number | null) => string;
  }[] = [
    {
      label: '名义 GDP（2023）',
      unit: '十亿美元',
      getVal: (c) => c.gdpBillionUsd,
      format: (v) => formatGdp(v),
    },
    {
      label: '人均 GDP（2023）',
      unit: '美元',
      getVal: (c) => c.gdpPerCapitaUsd,
      format: (v) => formatGdpPerCapita(v),
    },
    {
      label: '总人口（2023）',
      unit: '百万',
      getVal: (c) => c.populationM,
      format: (v) => formatPopulation(v),
    },
    {
      label: '国土面积',
      unit: 'km²',
      getVal: (c) => c.areaKm2,
      format: (v) => (v !== null ? formatArea(v) : '暂无数据'),
    },
    {
      label: '人口密度',
      unit: '人/km²',
      getVal: (c) => (c.populationM !== null && c.areaKm2 > 0 ? Math.round((c.populationM * 1_000_000) / c.areaKm2) : null),
      format: (v) => (v !== null ? `${v.toLocaleString('zh-CN')} 人/km²` : '暂无数据'),
    },
    {
      label: '城市化率（2023）',
      unit: '%',
      getVal: (c) => c.urbanizationPct,
      format: (v) => (v !== null ? `${v}%` : '暂无数据'),
    },
  ];

  // Radar chart 5 normalized dimensions (log-scaled for huge ranges so radar is actually readable!)
  const radarAxes = [
    { label: 'GDP 规模', norm: (c: CountryProfile) => (c.gdpBillionUsd ? Math.min(1, Math.log10(c.gdpBillionUsd + 1) / 4.5) : 0.05) },
    { label: '人均财富', norm: (c: CountryProfile) => (c.gdpPerCapitaUsd ? Math.min(1, c.gdpPerCapitaUsd / 85000) : 0.05) },
    { label: '人口规模', norm: (c: CountryProfile) => (c.populationM ? Math.min(1, Math.log10(c.populationM + 1) / 3.2) : 0.05) },
    { label: '领土广度', norm: (c: CountryProfile) => Math.min(1, Math.log10(c.areaKm2 + 1) / 7.25) },
    { label: '城市化率', norm: (c: CountryProfile) => (c.urbanizationPct !== null ? Math.min(1, c.urbanizationPct / 100) : 0.1) },
  ];

  const selectedNumericMap = useMemo(() => {
    const m = new Map<string, string>();
    selectedCountries.forEach((c, idx) => {
      if (c.numericId) m.set(c.numericId, COMPARE_COLORS[idx % COMPARE_COLORS.length]);
    });
    return m;
  }, [selectedCountries]);

  const capitalPairs = useMemo(() => {
    const pairs: { a: CountryProfile; b: CountryProfile; km: number }[] = [];
    for (let i = 0; i < selectedCountries.length; i++) {
      for (let j = i + 1; j < selectedCountries.length; j++) {
        pairs.push({
          a: selectedCountries[i],
          b: selectedCountries[j],
          km: haversineKm(selectedCountries[i].capitalCoords, selectedCountries[j].capitalCoords),
        });
      }
    }
    return pairs;
  }, [selectedCountries]);

  return (
    <div className="h-full w-full scroll-contain bg-[var(--bg-canvas)] safe-pt pb-28 md:pb-12">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 hairline-b">
          <div>
            <h1 className="font-editorial text-2xl md:text-3xl font-bold text-[var(--text-primary)]">国家多维对比工具</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              同时选择 2–4 个国家，从国土、人口、经济结构、资源、产业与地缘位置展开同口径横向对比。
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="输入方案名称…"
              className="h-9 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs w-40"
            />
            <button
              type="button"
              onClick={handleSavePreset}
              className="pressable h-9 px-3.5 rounded-xl bg-[var(--accent)] text-white text-xs font-medium flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedToast ? '已保存方案' : '保存对比方案'}</span>
            </button>
          </div>
        </header>

        {/* Saved Presets Strip */}
        {presets.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <span className="text-xs text-[var(--text-muted)] shrink-0">已保存方案：</span>
            {presets.map((p) => (
              <div
                key={p.id}
                className="shrink-0 inline-flex items-center rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] pl-3 pr-1.5 py-1 gap-1.5"
              >
                <button
                  type="button"
                  onClick={() => onChangeSelectedIso2s(p.countryIso2s)}
                  className="text-xs font-medium text-[var(--text-primary)]"
                >
                  {p.name}
                </button>
                <button
                  type="button"
                  onClick={() => onDeletePreset(p.id)}
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[var(--text-muted)] hover-surface"
                  aria-label={`删除对比方案 ${p.name}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Selected Country Chips + Add Button */}
        <section className="flex flex-wrap items-center gap-2.5">
          {selectedCountries.map((c, idx) => (
            <div
              key={c.iso2}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
              />
              <FlagBadge iso2={c.iso2} size="sm" />
              <button
                type="button"
                onClick={() => onSelectCountry(c.iso2)}
                className="text-sm font-semibold text-[var(--text-primary)]"
              >
                {c.nameZh}
              </button>
              {selectedCountries.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeCountry(c.iso2)}
                  className="pressable w-6 h-6 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
                  aria-label={`移除 ${c.nameZh}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}

          {selectedCountries.length < 4 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowPicker((v) => !v)}
                className="pressable h-10 px-4 rounded-2xl border border-dashed border-[var(--border-strong)] text-xs font-medium text-[var(--accent)] flex items-center gap-1.5 bg-[var(--bg-surface)]"
              >
                <Plus className="w-4 h-4" />
                <span>添加对比国家（{selectedCountries.length}/4）</span>
              </button>

              {showPicker && (
                <div className="absolute left-0 top-12 z-30 w-72 rounded-2xl chrome-glass p-2.5 space-y-2">
                  <input
                    type="search"
                    autoFocus
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    placeholder="搜索要加入对比的国家…"
                    className="w-full h-9 px-3 rounded-xl bg-[var(--bg-subtle)] text-xs text-[var(--text-primary)] focus:outline-none"
                  />
                  <div className="max-h-56 scroll-contain divide-y divide-[var(--border-hairline)]">
                    {pickerCandidates.map((cand) => (
                      <button
                        key={cand.iso2}
                        type="button"
                        onClick={() => addCountry(cand.iso2)}
                        className="pressable w-full px-2.5 py-2 text-left flex items-center gap-2 hover-surface rounded-lg"
                      >
                        <FlagBadge iso2={cand.iso2} size="xs" />
                        <span className="text-xs font-medium text-[var(--text-primary)]">{cand.nameZh}</span>
                        <span className="text-[11px] text-[var(--text-muted)] ml-auto">{cand.continent}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Visual Charts Row: Bar Charts + Radar Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Bar Charts */}
          <section className="lg:col-span-7 surface-panel rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">核心量化指标柱状对比</h2>
              <span className="text-[11px] text-[var(--text-muted)]">统一 2023 年世界银行/IMF 口径</span>
            </div>
            <div className="space-y-4">
              {barMetrics.map((m) => {
                const values = selectedCountries.map((c) => m.getVal(c));
                const maxVal = Math.max(...values.map((v) => v ?? 0), 1);
                return (
                  <div key={m.label} className="space-y-1.5">
                    <div className="text-xs font-medium text-[var(--text-secondary)]">{m.label}</div>
                    <div className="space-y-1.5">
                      {selectedCountries.map((c, idx) => {
                        const val = values[idx];
                        const pct = val !== null ? Math.max(3, (val / maxVal) * 100) : 0;
                        return (
                          <div key={c.iso2} className="flex items-center gap-2.5 text-xs">
                            <span className="w-16 truncate text-[var(--text-secondary)] shrink-0">{c.nameZh}</span>
                            <div className="flex-1 h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                              {val !== null && (
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length],
                                  }}
                                />
                              )}
                            </div>
                            <span className="w-28 text-right font-medium tabular-nums text-[var(--text-primary)] shrink-0">
                              {m.format(val)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Radar Chart + Mini Map */}
          <div className="lg:col-span-5 space-y-5">
            {/* Radar Chart */}
            <section className="surface-panel rounded-2xl p-5">
              <h2 className="text-base font-semibold text-[var(--text-primary)] mb-1">综合形态雷达图</h2>
              <p className="text-[11px] text-[var(--text-muted)] mb-3">
                面积、人口与 GDP 采用对数归一化（0–1），直观对比大国与精锐小国形态差异。
              </p>
              <svg viewBox="0 0 280 240" className="w-full h-56">
                {[0.25, 0.5, 0.75, 1].map((r) => {
                  const pts = radarAxes
                    .map((_, i) => {
                      const angle = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                      return `${(140 + Math.cos(angle) * 82 * r).toFixed(1)},${(122 + Math.sin(angle) * 82 * r).toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={r}
                      points={pts}
                      fill="none"
                      stroke="var(--border-hairline)"
                      strokeWidth="1"
                    />
                  );
                })}
                {radarAxes.map((ax, i) => {
                  const angle = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                  const x2 = 140 + Math.cos(angle) * 82;
                  const y2 = 122 + Math.sin(angle) * 82;
                  const lx = 140 + Math.cos(angle) * 102;
                  const ly = 122 + Math.sin(angle) * 98;
                  return (
                    <g key={ax.label}>
                      <line x1="140" y1="122" x2={x2} y2={y2} stroke="var(--border-hairline)" strokeWidth="1" />
                      <text
                        x={lx}
                        y={ly}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="10"
                        fill="var(--text-secondary)"
                      >
                        {ax.label}
                      </text>
                    </g>
                  );
                })}
                {selectedCountries.map((c, idx) => {
                  const col = COMPARE_COLORS[idx % COMPARE_COLORS.length];
                  const pts = radarAxes
                    .map((ax, i) => {
                      const angle = (Math.PI * 2 * i) / radarAxes.length - Math.PI / 2;
                      const r = ax.norm(c) * 82;
                      return `${(140 + Math.cos(angle) * r).toFixed(1)},${(122 + Math.sin(angle) * r).toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={c.iso2}
                      points={pts}
                      fill={col}
                      fillOpacity={0.18}
                      stroke={col}
                      strokeWidth="2"
                    />
                  );
                })}
              </svg>
            </section>

            {/* Geographic Location Mini Map */}
            <section className="surface-panel rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">全球空间位置与首都球面距离</h2>
              <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--bg-ocean)' }}>
                <svg viewBox={`0 0 ${MINI_W} ${MINI_H}`} className="w-full h-44 block">
                  {miniGeo.features.map((feat, idx) => {
                    const numId = feat.id !== undefined ? String(feat.id).padStart(3, '0') : '';
                    const fill = selectedNumericMap.get(numId) ?? 'var(--map-nodata)';
                    return (
                      <path
                        key={numId || idx}
                        d={miniPath(feat) ?? ''}
                        fill={fill}
                        stroke="var(--map-land-stroke)"
                        strokeWidth={0.45}
                      />
                    );
                  })}
                  {selectedCountries.map((c, idx) => {
                    const pt = miniProj(c.capitalCoords);
                    if (!pt) return null;
                    return (
                      <circle
                        key={`pin-${c.iso2}`}
                        cx={pt[0]}
                        cy={pt[1]}
                        r={4.5}
                        fill={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                        stroke="#FFFFFF"
                        strokeWidth={1.2}
                      />
                    );
                  })}
                </svg>
              </div>
              <div className="space-y-1 text-xs text-[var(--text-secondary)] tabular-nums">
                {capitalPairs.slice(0, 6).map(({ a, b, km }) => (
                  <div key={`${a.iso2}-${b.iso2}`} className="flex justify-between">
                    <span>
                      {a.capitalZh} ↔ {b.capitalZh}
                    </span>
                    <span className="font-medium text-[var(--text-primary)]">约 {km.toLocaleString('zh-CN')} km</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Full 13-Dimension Table */}
        <section className="surface-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 hairline-b flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">全维度结构对比表（13项指标）</h2>
            <span className="text-xs text-[var(--text-muted)]">可横向滑动查看完整列</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm min-w-[680px]">
              <thead>
                <tr className="hairline-b bg-[var(--bg-subtle)]">
                  <th className="py-3 px-4 text-xs font-semibold text-[var(--text-secondary)] w-32">对比维度</th>
                  {selectedCountries.map((c, idx) => (
                    <th key={c.iso2} className="py-3 px-4 font-semibold text-[var(--text-primary)]">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                        />
                        <FlagBadge iso2={c.iso2} size="xs" />
                        <span>{c.nameZh}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] align-top text-xs leading-relaxed">
                <CompareRow label="国土面积" countries={selectedCountries} render={(c) => formatArea(c.areaKm2)} />
                <CompareRow label="总人口 (2023)" countries={selectedCountries} render={(c) => formatPopulation(c.populationM)} />
                <CompareRow
                  label="人口密度"
                  countries={selectedCountries}
                  render={(c) =>
                    c.populationM !== null ? `${Math.round((c.populationM * 1e6) / c.areaKm2).toLocaleString('zh-CN')} 人/km²` : '暂无数据'
                  }
                />
                <CompareRow label="名义 GDP (2023)" countries={selectedCountries} render={(c) => formatGdp(c.gdpBillionUsd)} />
                <CompareRow label="人均 GDP (2023)" countries={selectedCountries} render={(c) => formatGdpPerCapita(c.gdpPerCapitaUsd)} />
                <CompareRow
                  label="经济结构 (农/工/服)"
                  countries={selectedCountries}
                  render={(c) =>
                    c.economicStructure
                      ? `农 ${c.economicStructure[0]}% / 工 ${c.economicStructure[1]}% / 服 ${c.economicStructure[2]}%`
                      : '暂无细分口径'
                  }
                />
                <CompareRow label="自然资源" countries={selectedCountries} render={(c) => c.naturalResources.join('、')} />
                <CompareRow label="主要产业" countries={selectedCountries} render={(c) => c.mainIndustries.join('、')} />
                <CompareRow label="主要贸易伙伴" countries={selectedCountries} render={(c) => c.tradePartners.join('、')} />
                <CompareRow label="地理位置" countries={selectedCountries} render={(c) => c.locationDesc} />
                <CompareRow
                  label="城市化率"
                  countries={selectedCountries}
                  render={(c) => (c.urbanizationPct !== null ? `${c.urbanizationPct}%` : '暂无数据')}
                />
                <CompareRow label="教育与人力" countries={selectedCountries} render={(c) => c.educationNote} />
                <CompareRow label="基础设施" countries={selectedCountries} render={(c) => c.infrastructureNote} />
              </tbody>
            </table>
          </div>
        </section>

        <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
          <Info className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
          <span>
            统计口径说明：人口、名义 GDP、人均 GDP 与城市化率统一采用 2023 年世界银行 / IMF 公开现价美元口径；部分受战乱或汇率管制影响的国家统计存在波动，缺失项明确标注“暂无数据”。
          </span>
        </div>
      </div>
    </div>
  );
};

const CompareRow: React.FC<{
  label: string;
  countries: CountryProfile[];
  render: (c: CountryProfile) => string;
}> = ({ label, countries, render }) => (
  <tr>
    <td className="py-3 px-4 font-semibold text-[var(--text-secondary)] bg-[var(--bg-subtle)]/40">{label}</td>
    {countries.map((c) => (
      <td key={c.iso2} className="py-3 px-4 text-[var(--text-primary)] tabular-nums">
        {render(c)}
      </td>
    ))}
  </tr>
);
