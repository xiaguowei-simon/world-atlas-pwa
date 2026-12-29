import React from 'react';
import type { GeographyTopic } from '../types';

interface GeoDiagramProps {
  type: GeographyTopic['diagramType'];
  caption: string;
}

export const GeoDiagram: React.FC<GeoDiagramProps> = ({ type, caption }) => {
  const renderSvg = () => {
    switch (type) {
      case 'lat-lon':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <circle cx="180" cy="90" r="68" fill="var(--bg-ocean)" stroke="var(--accent)" strokeWidth="1.8" />
            <ellipse cx="180" cy="90" rx="28" ry="68" fill="none" stroke="var(--accent)" strokeWidth="1" strokeDasharray="3 3" />
            <ellipse cx="180" cy="90" rx="52" ry="68" fill="none" stroke="var(--accent)" strokeWidth="0.9" opacity="0.5" />
            <line x1="180" y1="22" x2="180" y2="158" stroke="#C86642" strokeWidth="1.6" />
            <line x1="112" y1="90" x2="248" y2="90" stroke="#0F2F4C" strokeWidth="1.8" />
            <line x1="120" y1="62" x2="240" y2="62" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 3" />
            <line x1="120" y1="118" x2="240" y2="118" stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 3" />
            <text x="256" y="94" fontSize="10" fill="var(--text-primary)">0° 赤道</text>
            <text x="246" y="65" fontSize="9.5" fill="var(--text-secondary)">23.5°N 北回归线</text>
            <text x="246" y="121" fontSize="9.5" fill="var(--text-secondary)">23.5°S 南回归线</text>
            <text x="150" y="15" fontSize="10" fill="#C86642">0° 本初子午线</text>
          </svg>
        );
      case 'earth-orbit':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <ellipse cx="180" cy="92" rx="128" ry="52" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="4 4" />
            <circle cx="180" cy="92" r="20" fill="#D9822B" opacity="0.9" />
            <text x="180" y="96" textAnchor="middle" fontSize="10" fill="#FFF" fontWeight="600">太阳</text>
            {[
              { x: 52, y: 92, label: '夏至 (6月21日)' },
              { x: 308, y: 92, label: '冬至 (12月22日)' },
              { x: 180, y: 40, label: '春分 (3月21日)' },
              { x: 180, y: 144, label: '秋分 (9月23日)' },
            ].map((p) => (
              <g key={p.label}>
                <circle cx={p.x} cy={p.y} r="9" fill="var(--accent)" />
                <line x1={p.x - 5} y1={p.y + 11} x2={p.x + 5} y2={p.y - 11} stroke="#C86642" strokeWidth="1.4" />
                <text x={p.x} y={p.y > 100 ? p.y + 24 : p.y - 16} textAnchor="middle" fontSize="9.5" fill="var(--text-primary)">
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        );
      case 'plate-tectonics':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <rect x="16" y="106" width="328" height="58" rx="6" fill="#C86642" opacity="0.18" />
            <path d="M16 96 L156 96 L204 148 L16 148 Z" fill="var(--accent)" opacity="0.55" />
            <path d="M156 96 L195 62 L238 48 L295 76 L344 82 L344 128 L195 128 Z" fill="#7D6A58" opacity="0.7" />
            <path d="M174 88 L206 118" stroke="#C86642" strokeWidth="2" strokeDasharray="3 2" />
            <text x="72" y="88" fontSize="10" fill="var(--text-primary)">大洋板块（密度大，俯冲）</text>
            <text x="218" y="42" fontSize="10" fill="var(--text-primary)">大陆褶皱山脉与火山弧</text>
            <text x="148" y="156" fontSize="9.5" fill="#C86642">地幔软流层 · 岩浆上涌</text>
          </svg>
        );
      case 'climate-belts':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            {[
              { y: 12, h: 24, c: '#8EA8BF', t: '北寒带（66.5°N – 90°N）极地冰原与苔原' },
              { y: 38, h: 28, c: '#4C89A8', t: '北温带（23.5°N – 66.5°N）四季分明' },
              { y: 68, h: 44, c: '#2F8A6B', t: '热带（23.5°S – 23.5°N）赤道高温雨林与草原' },
              { y: 114, h: 28, c: '#4C89A8', t: '南温带（23.5°S – 66.5°S）海洋面积广阔' },
              { y: 144, h: 24, c: '#8EA8BF', t: '南寒带（66.5°S – 90°S）南极冰盖' },
            ].map((b) => (
              <g key={b.t}>
                <rect x="20" y={b.y} width="320" height={b.h} rx="6" fill={b.c} opacity="0.26" stroke={b.c} strokeWidth="1" />
                <text x="32" y={b.y + b.h / 2 + 4} fontSize="10.5" fill="var(--text-primary)" fontWeight="500">
                  {b.t}
                </text>
              </g>
            ))}
          </svg>
        );
      case 'monsoon':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <rect x="20" y="20" width="150" height="140" rx="10" fill="var(--bg-subtle)" stroke="var(--border-hairline)" />
            <rect x="190" y="20" width="150" height="140" rx="10" fill="var(--bg-ocean)" stroke="var(--border-hairline)" />
            <text x="95" y="44" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">欧亚大陆</text>
            <text x="265" y="44" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">太平洋 / 印度洋</text>
            <path d="M260 80 C215 72, 165 72, 115 80" fill="none" stroke="#1D6FA5" strokeWidth="2.4" markerEnd="url(#arrow)" />
            <text x="180" y="68" textAnchor="middle" fontSize="9.5" fill="#1D6FA5" fontWeight="600">夏季风：海洋高压 → 大陆低压（湿润多雨）</text>
            <path d="M115 122 C165 130, 215 130, 260 122" fill="none" stroke="#C86642" strokeWidth="2.4" />
            <text x="180" y="146" textAnchor="middle" fontSize="9.5" fill="#C86642" fontWeight="600">冬季风：大陆冷高压 → 海洋（寒冷干燥）</text>
          </svg>
        );
      case 'ocean-currents':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <rect x="16" y="16" width="328" height="148" rx="10" fill="var(--bg-ocean)" />
            <path d="M70 110 C70 50, 290 50, 290 110" fill="none" stroke="#C86642" strokeWidth="3" />
            <path d="M290 110 C290 148, 70 148, 70 110" fill="none" stroke="#1D6FA5" strokeWidth="3" strokeDasharray="6 3" />
            <text x="180" y="42" textAnchor="middle" fontSize="10.5" fill="#C86642" fontWeight="600">暖流（如黑潮、墨西哥湾暖流）：增温增湿</text>
            <text x="180" y="156" textAnchor="middle" fontSize="10.5" fill="#1D6FA5" fontWeight="600">寒流（如秘鲁寒流、亲潮）：降温减湿 · 上升流促成大渔场</text>
            <circle cx="95" cy="70" r="5" fill="#C86642" />
            <circle cx="265" cy="130" r="5" fill="#1D6FA5" />
          </svg>
        );
      case 'water-cycle':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <path d="M20 132 L120 72 L195 124 L340 124 L340 164 L20 164 Z" fill="var(--bg-subtle)" />
            <rect x="200" y="124" width="140" height="40" fill="var(--accent)" opacity="0.28" />
            <path d="M270 120 Q270 72 240 50" fill="none" stroke="#1D6FA5" strokeWidth="2" strokeDasharray="4 3" />
            <path d="M225 46 L125 46" fill="none" stroke="var(--text-primary)" strokeWidth="2" />
            <path d="M115 56 L115 80" fill="none" stroke="#1D6FA5" strokeWidth="2" strokeDasharray="3 3" />
            <path d="M128 84 L205 124" fill="none" stroke="#1D6FA5" strokeWidth="2.4" />
            <text x="276" y="92" fontSize="10" fill="var(--text-primary)">海洋蒸发</text>
            <text x="175" y="38" textAnchor="middle" fontSize="10" fill="var(--text-primary)">水汽输送</text>
            <text x="64" y="64" fontSize="10" fill="#1D6FA5">陆地降水</text>
            <text x="155" y="148" fontSize="10" fill="var(--text-secondary)">地表径流与地下径流回归海洋</text>
          </svg>
        );
      case 'terrain-profile':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <path d="M16 146 L16 58 L88 58 L128 96 L186 96 L218 118 L272 132 L344 132 L344 146 Z" fill="var(--accent)" opacity="0.25" stroke="var(--accent)" strokeWidth="2" />
            <line x1="16" y1="146" x2="344" y2="146" stroke="var(--border-strong)" strokeWidth="1.2" />
            <text x="52" y="48" textAnchor="middle" fontSize="10" fill="var(--text-primary)">高原 / 高山</text>
            <text x="156" y="88" textAnchor="middle" fontSize="10" fill="var(--text-primary)">盆地 / 台地</text>
            <text x="234" y="110" textAnchor="middle" fontSize="10" fill="var(--text-primary)">丘陵</text>
            <text x="306" y="124" textAnchor="middle" fontSize="10" fill="var(--text-primary)">平原与海洋</text>
          </svg>
        );
      case 'projection':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <circle cx="88" cy="90" r="46" fill="var(--bg-ocean)" stroke="var(--accent)" strokeWidth="1.6" />
            <path d="M148 90 L182 90" stroke="var(--text-secondary)" strokeWidth="1.8" />
            <rect x="196" y="42" width="144" height="96" rx="6" fill="var(--bg-ocean)" stroke="var(--accent)" strokeWidth="1.6" />
            <rect x="214" y="54" width="38" height="22" rx="3" fill="#C86642" opacity="0.45" />
            <rect x="278" y="88" width="38" height="32" rx="3" fill="#1D6FA5" opacity="0.45" />
            <text x="88" y="154" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">三维球面地球</text>
            <text x="268" y="154" textAnchor="middle" fontSize="10" fill="var(--text-secondary)">二维投影：高纬面积易被放大</text>
            <text x="233" y="68" textAnchor="middle" fontSize="8.5" fill="var(--text-primary)">高纬变形</text>
            <text x="297" y="107" textAnchor="middle" fontSize="8.5" fill="var(--text-primary)">赤道真实</text>
          </svg>
        );
      case 'urbanization':
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            <line x1="36" y1="146" x2="334" y2="146" stroke="var(--border-strong)" strokeWidth="1.2" />
            <line x1="36" y1="24" x2="36" y2="146" stroke="var(--border-strong)" strokeWidth="1.2" />
            <path d="M36 138 C110 135, 145 55, 235 42 C278 36, 310 35, 330 35" fill="none" stroke="var(--accent)" strokeWidth="2.8" />
            <text x="72" y="128" fontSize="9.5" fill="var(--text-secondary)">初期 (&lt;30%)</text>
            <text x="165" y="78" fontSize="9.5" fill="var(--accent)" fontWeight="600">加速期 (30%–70%)</text>
            <text x="268" y="28" fontSize="9.5" fill="var(--text-primary)">成熟期 (&gt;70%)</text>
            <text x="185" y="166" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">诺瑟姆城市化 S 型曲线示意</text>
          </svg>
        );
      case 'supply-chain':
      case 'trade-network':
      default:
        return (
          <svg viewBox="0 0 360 180" className="w-full h-44">
            {[
              { x: 56, y: 90, t: '资源开采', s: '澳/巴/非/中东' },
              { x: 180, y: 90, t: '制造与组装', s: '东亚/东南亚/墨欧' },
              { x: 304, y: 90, t: '消费与金融', s: '北美/欧洲/亚太' },
            ].map((node) => (
              <g key={node.t}>
                <rect x={node.x - 46} y={node.y - 30} width="92" height="60" rx="12" fill="var(--bg-surface)" stroke="var(--accent)" strokeWidth="1.4" />
                <text x={node.x} y={node.y - 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--text-primary)">{node.t}</text>
                <text x={node.x} y={node.y + 14} textAnchor="middle" fontSize="9" fill="var(--text-secondary)">{node.s}</text>
              </g>
            ))}
            <line x1="102" y1="90" x2="134" y2="90" stroke="var(--accent)" strokeWidth="2" />
            <line x1="226" y1="90" x2="258" y2="90" stroke="var(--accent)" strokeWidth="2" />
            <text x="180" y="152" textAnchor="middle" fontSize="9.5" fill="var(--text-muted)">全球海运航线与关键海峡串联资源—制造—消费三端</text>
          </svg>
        );
    }
  };

  return (
    <figure className="rounded-2xl bg-[var(--bg-subtle)] p-4">
      {renderSvg()}
      <figcaption className="mt-2 text-xs text-[var(--text-secondary)] text-center leading-relaxed">
        {caption}
      </figcaption>
    </figure>
  );
};
