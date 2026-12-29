import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldTopo from 'world-atlas/countries-110m.json';
import {
  Plus,
  Minus,
  RotateCcw,
  Maximize2,
  Minimize2,
  Tag,
  MapPin,
  Layers,
  Info,
  X,
} from 'lucide-react';
import type { CountryProfile, MapLayerId, ChokepointItem } from '../types';
import {
  COUNTRIES,
  COUNTRY_BY_NUMERIC_ID,
  COUNTRY_BY_ISO2,
  formatPopulation,
  formatGdp,
} from '../data/countries';
import {
  MAP_LAYERS,
  MAP_OVERLAY_MARKERS,
  SCHEMATIC_TRADE_ROUTES,
  CONTINENT_VIEWS,
} from '../data/mapLayers';
import { INTERNATIONAL_ORGS } from '../data/organizations';
import { CHOKEPOINTS } from '../data/chokepoints';

const MAP_WIDTH = 960;
const MAP_HEIGHT = 500;

interface WorldFeatureProps {
  name?: string;
}

const worldGeo: FeatureCollection<Geometry, WorldFeatureProps> = (() => {
  const topo = worldTopo as unknown as Topology<{ countries: GeometryCollection<WorldFeatureProps> }>;
  const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry, WorldFeatureProps>;
  // Filter out Antarctica (010) for cleaner political/data reading while keeping full world perspective
  return {
    type: 'FeatureCollection',
    features: fc.features.filter((f) => String(f.id ?? '') !== '010'),
  };
})();

const projection = geoNaturalEarth1()
  .scale(175)
  .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 12]);

const pathGenerator = geoPath(projection);
const graticulePath = pathGenerator(geoGraticule10()) ?? '';

// Countries too small for 110m polygons get crisp clickable pins
const MICROSTATE_ISO2S = ['sg', 'bh', 'mt', 'mv', 'mu', 'sc', 'bb', 'lc', 'gd', 'ag', 'kn', 'vc', 'dm', 'ws', 'to', 'ki', 'tv', 'nr', 'pw', 'fm', 'mh', 'mc', 'sm', 'va', 'li', 'ad', 'km', 'st', 'cv'];

export interface MapFocusTarget {
  coords: [number, number];
  zoom?: number;
  label?: string;
  countryIso2?: string;
  chokepointId?: string;
  layer?: MapLayerId;
}

interface WorldMapProps {
  selectedCountryIso2: string | null;
  onSelectCountry: (iso2: string) => void;
  layer: MapLayerId;
  onChangeLayer: (layer: MapLayerId) => void;
  focusTarget?: MapFocusTarget | null;
  highlightChokepoint?: ChokepointItem | null;
  onSelectChokepoint?: (cp: ChokepointItem) => void;
  quizMode?: {
    hideLabels?: boolean;
    feedbackIso2?: { iso2: string; correct: boolean } | null;
    hintCoords?: [number, number] | null;
  };
  compact?: boolean;
}

function getCountryFill(
  country: CountryProfile | undefined,
  layer: MapLayerId,
  activeOrgMembers: Set<string>,
  isDark: boolean
): string {
  const noData = isDark ? '#1F2632' : '#D5DEE6';
  if (!country) return noData;

  switch (layer) {
    case 'political': {
      const palette: Record<CountryProfile['continent'], string> = isDark
        ? {
            亚洲: '#2A4E6E',
            欧洲: '#2F5C59',
            非洲: '#4D543D',
            北美洲: '#32486E',
            南美洲: '#2B5B4D',
            大洋洲: '#3B566B',
          }
        : {
            亚洲: '#6A9BC0',
            欧洲: '#72ACA5',
            非洲: '#A3A884',
            北美洲: '#7691BE',
            南美洲: '#65A691',
            大洋洲: '#84A5BD',
          };
      return palette[country.continent];
    }
    case 'topography': {
      const m: Record<CountryProfile['terrainZone'], string> = isDark
        ? {
            alpine: '#665749',
            plateau: '#7E6B53',
            plain: '#486B4E',
            desert: '#8E7D5E',
            coastal: '#3B647A',
            island: '#2E586E',
          }
        : {
            alpine: '#8E7A68',
            plateau: '#B39B7D',
            plain: '#7CA883',
            desert: '#D1BA92',
            coastal: '#6A9BB5',
            island: '#568AA3',
          };
      return m[country.terrainZone];
    }
    case 'climate': {
      const m: Record<CountryProfile['climateZone'], string> = isDark
        ? {
            tropical: '#236851',
            arid: '#8F7549',
            mediterranean: '#4B6C87',
            temperate: '#346680',
            continental: '#435378',
            polar: '#63788C',
          }
        : {
            tropical: '#3B9677',
            arid: '#CFB078',
            mediterranean: '#799DBB',
            temperate: '#5A96B5',
            continental: '#6B7EA8',
            polar: '#9EB6CA',
          };
      return m[country.climateZone];
    }
    case 'population': {
      const p = country.populationM;
      if (p === null) return noData;
      if (p >= 300) return '#0C2D4D';
      if (p >= 100) return '#184E77';
      if (p >= 50) return '#2B729E';
      if (p >= 15) return '#5A9BC2';
      return isDark ? '#32516B' : '#A7CBE0';
    }
    case 'economy': {
      const g = country.gdpBillionUsd;
      if (g === null) return noData;
      if (g >= 10000) return '#0B2B47';
      if (g >= 2000) return '#1A527D';
      if (g >= 500) return '#317AA8';
      if (g >= 100) return '#6DA6CA';
      return isDark ? '#2D475C' : '#B4D1E3';
    }
    case 'resources': {
      const m: Record<CountryProfile['resourceProfile'], string> = isDark
        ? {
            energy: '#254C6B',
            minerals: '#6E553E',
            agriculture: '#3A6B52',
            diversified: '#3B6380',
            services: '#526178',
          }
        : {
            energy: '#386A8F',
            minerals: '#9A7B5F',
            agriculture: '#5C9878',
            diversified: '#5B8CAE',
            services: '#7D8FA8',
          };
      return m[country.resourceProfile];
    }
    case 'energy': {
      const m: Record<CountryProfile['energyProfile'], string> = isDark
        ? {
            'oil-gas': '#1A435E',
            coal: '#49535E',
            'hydro-renewable': '#246B58',
            'nuclear-mixed': '#3A5E8A',
            importer: '#53677A',
          }
        : {
            'oil-gas': '#265878',
            coal: '#6D7A88',
            'hydro-renewable': '#3B947C',
            'nuclear-mixed': '#5B84B5',
            importer: '#A8BFD1',
          };
      return m[country.energyProfile];
    }
    case 'trade': {
      return isDark ? '#1E2733' : '#DCE5ED';
    }
    case 'organizations': {
      return activeOrgMembers.has(country.iso2)
        ? isDark
          ? '#3B82B8'
          : '#1D6FA5'
        : isDark
          ? '#1E242E'
          : '#DDE4EC';
    }
    case 'culture': {
      const m: Record<CountryProfile['languageFamily'], string> = isDark
        ? {
            'sino-tibetan': '#235070',
            'indo-european': '#386482',
            'afro-asiatic': '#786045',
            'niger-congo': '#4D6B4A',
            austronesian: '#2E6B6E',
            'turkic-uralic': '#515475',
            other: '#4A5B6B',
          }
        : {
            'sino-tibetan': '#366E94',
            'indo-european': '#5B91B5',
            'afro-asiatic': '#B0906C',
            'niger-congo': '#7A9B76',
            austronesian: '#4D999B',
            'turkic-uralic': '#797CA3',
            other: '#7E91A3',
          };
      return m[country.languageFamily];
    }
  }
}

export const WorldMap: React.FC<WorldMapProps> = ({
  selectedCountryIso2,
  onSelectCountry,
  layer,
  onChangeLayer,
  focusTarget,
  highlightChokepoint,
  onSelectChokepoint,
  quizMode,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState(true);
  const [showCapitals, setShowCapitals] = useState(false);
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [showLegend, setShowLegend] = useState(() =>
    !compact && (typeof window === 'undefined' || window.innerWidth >= 768)
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string>('eu');
  const [hovered, setHovered] = useState<{
    name: string;
    sub: string;
    x: number;
    y: number;
  } | null>(null);
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  // Sync dark mode observer
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Pointer & pinch-zoom gesture state
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const clampPan = useCallback((nx: number, ny: number, z: number) => {
    const maxX = (MAP_WIDTH * (z - 1)) / 2 + 120;
    const maxY = (MAP_HEIGHT * (z - 1)) / 2 + 80;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const flyToCoords = useCallback(
    (coords: [number, number], targetZoom = 3) => {
      const projected = projection(coords);
      if (!projected) return;
      const clampedZ = Math.max(1, Math.min(8, targetZoom));
      const dx = (MAP_WIDTH / 2 - projected[0]) * clampedZ;
      const dy = (MAP_HEIGHT / 2 - projected[1]) * clampedZ;
      setZoom(clampedZ);
      setPan(clampPan(dx, dy, clampedZ));
    },
    [clampPan]
  );

  useEffect(() => {
    if (!focusTarget) return;
    if (focusTarget.layer && focusTarget.layer !== layer) {
      onChangeLayer(focusTarget.layer);
    }
    flyToCoords(focusTarget.coords, focusTarget.zoom ?? 3.2);
  }, [focusTarget, flyToCoords, layer, onChangeLayer]);

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleZoomBy = (factor: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(8, Number((prev * factor).toFixed(2))));
      setPan((p) => clampPan((p.x / prev) * next, (p.y / prev) * next, next));
      return next;
    });
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    handleZoomBy(factor);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragOriginRef.current = {
        x: e.clientX,
        y: e.clientY,
        panX: pan.x,
        panY: pan.y,
        moved: false,
      };
      pinchStartRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = { dist, zoom };
      dragOriginRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / Math.max(1, pinchStartRef.current.dist);
      const nextZoom = Math.max(1, Math.min(8, pinchStartRef.current.zoom * ratio));
      setZoom(nextZoom);
      setPan((p) => clampPan(p.x, p.y, nextZoom));
      return;
    }

    if (pointersRef.current.size === 1 && dragOriginRef.current && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const scaleX = MAP_WIDTH / Math.max(1, rect.width);
      const scaleY = MAP_HEIGHT / Math.max(1, rect.height);
      const dx = (e.clientX - dragOriginRef.current.x) * scaleX;
      const dy = (e.clientY - dragOriginRef.current.y) * scaleY;
      if (Math.hypot(dx, dy) > 4) {
        dragOriginRef.current.moved = true;
      }
      setPan(clampPan(dragOriginRef.current.panX + dx, dragOriginRef.current.panY + dy, zoom));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      setTimeout(() => {
        dragOriginRef.current = null;
      }, 20);
    }
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => setIsFullscreen((v) => !v));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => setIsFullscreen(false));
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const currentLayerMeta = useMemo(
    () => MAP_LAYERS.find((l) => l.id === layer) ?? MAP_LAYERS[0],
    [layer]
  );

  const selectedOrg = useMemo(
    () => INTERNATIONAL_ORGS.find((o) => o.id === selectedOrgId) ?? INTERNATIONAL_ORGS[0],
    [selectedOrgId]
  );

  const activeOrgMembers = useMemo(() => new Set(selectedOrg.memberIso2), [selectedOrg]);

  const projectedPaths = useMemo(() => {
    return worldGeo.features.map((feat: Feature<Geometry, WorldFeatureProps>, idx) => {
      const rawId = feat.id !== undefined ? String(feat.id).padStart(3, '0') : '';
      const country = COUNTRY_BY_NUMERIC_ID[rawId];
      const d = pathGenerator(feat) ?? '';
      return {
        key: rawId || `geo-${idx}`,
        rawId,
        fallbackName: feat.properties?.name ?? '',
        country,
        d,
      };
    });
  }, []);

  const microstatePins = useMemo(() => {
    return MICROSTATE_ISO2S.map((iso2) => COUNTRY_BY_ISO2[iso2])
      .filter((c): c is CountryProfile => Boolean(c))
      .map((c) => {
        const pt = projection(c.centerCoords);
        return pt ? { country: c, x: pt[0], y: pt[1] } : null;
      })
      .filter((x): x is { country: CountryProfile; x: number; y: number } => Boolean(x));
  }, []);

  const visibleLabels = useMemo(() => {
    if (!showLabels || quizMode?.hideLabels) return [];
    return COUNTRIES.filter((c) => (zoom < 1.8 ? c.isPriority || c.areaKm2 > 900000 : zoom < 3.2 ? c.areaKm2 > 160000 || c.isPriority : true))
      .map((c) => {
        const pt = projection(c.centerCoords);
        return pt ? { iso2: c.iso2, name: c.nameZh, x: pt[0], y: pt[1], priority: c.isPriority } : null;
      })
      .filter((x): x is { iso2: string; name: string; x: number; y: number; priority: boolean } => Boolean(x));
  }, [showLabels, zoom, quizMode?.hideLabels]);

  const visibleCapitals = useMemo(() => {
    if (!showCapitals || quizMode?.hideLabels) return [];
    return COUNTRIES.filter((c) => (zoom < 2.2 ? c.isPriority : true))
      .map((c) => {
        const pt = projection(c.capitalCoords);
        return pt ? { iso2: c.iso2, capital: c.capitalZh, x: pt[0], y: pt[1] } : null;
      })
      .filter((x): x is { iso2: string; capital: string; x: number; y: number } => Boolean(x));
  }, [showCapitals, zoom, quizMode?.hideLabels]);

  const overlayMarkers = useMemo(() => {
    if (layer !== 'topography' && layer !== 'resources' && layer !== 'energy') return [];
    return MAP_OVERLAY_MARKERS.filter((m) => m.layer === layer)
      .map((m) => {
        const pt = projection(m.coords);
        return pt ? { ...m, x: pt[0], y: pt[1] } : null;
      })
      .filter((x): x is (typeof MAP_OVERLAY_MARKERS)[number] & { x: number; y: number } => Boolean(x));
  }, [layer]);

  const routeSvgPaths = useMemo(() => {
    if (layer !== 'trade') return [];
    return SCHEMATIC_TRADE_ROUTES.map((r) => {
      const pts = r.coords
        .map((c) => projection(c))
        .filter((p): p is [number, number] => Boolean(p));
      if (pts.length < 2) return null;
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      return { ...r, d };
    }).filter((x): x is (typeof SCHEMATIC_TRADE_ROUTES)[number] & { d: string } => Boolean(x));
  }, [layer]);

  const coreChokepointPins = useMemo(() => {
    if (layer !== 'trade' && !highlightChokepoint) return [];
    const list = layer === 'trade' ? CHOKEPOINTS.filter((c) => c.isCore14) : highlightChokepoint ? [highlightChokepoint] : [];
    return list
      .map((cp) => {
        const pt = projection(cp.coords);
        const routePts = cp.routeCoords
          .map((c) => projection(c))
          .filter((p): p is [number, number] => Boolean(p));
        const routeD =
          routePts.length >= 2
            ? routePts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
            : '';
        return pt ? { cp, x: pt[0], y: pt[1], routeD } : null;
      })
      .filter((x): x is { cp: ChokepointItem; x: number; y: number; routeD: string } => Boolean(x));
  }, [layer, highlightChokepoint]);

  const transformString = `translate(${MAP_WIDTH / 2 + pan.x}, ${MAP_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`;

  const focusPin = useMemo(() => {
    if (!focusTarget) return null;
    const pt = projection(focusTarget.coords);
    return pt ? { x: pt[0], y: pt[1], label: focusTarget.label } : null;
  }, [focusTarget]);

  const orgHqPin = useMemo(() => {
    if (layer !== 'organizations') return null;
    const pt = projection(selectedOrg.hqCoords);
    return pt ? { x: pt[0], y: pt[1], label: `${selectedOrg.abbr} 总部 · ${selectedOrg.headquarters}` } : null;
  }, [layer, selectedOrg]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
      style={{ backgroundColor: 'var(--bg-ocean)' }}
    >
      {/* Interactive SVG Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-full block"
        style={{ touchAction: 'none', cursor: pointersRef.current.size > 0 ? 'grabbing' : 'grab' }}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label="可交互世界矢量地图"
      >
        <g transform={transformString}>
          {/* Sphere ocean & graticule */}
          <path d={graticulePath} fill="none" stroke="var(--bg-ocean-grid)" strokeWidth={0.6 / zoom} />

          {/* Countries */}
          {projectedPaths.map(({ key, country, fallbackName, d }) => {
            const isSelected = Boolean(country && selectedCountryIso2 === country.iso2);
            const isQuizFeedback = Boolean(country && quizMode?.feedbackIso2?.iso2 === country.iso2);
            let fill = getCountryFill(country, layer, activeOrgMembers, isDark);
            if (isQuizFeedback && quizMode?.feedbackIso2) {
              fill = quizMode.feedbackIso2.correct ? '#1F8A65' : '#C84B31';
            } else if (isSelected) {
              fill = isDark ? '#5BA4D9' : '#0F2F4C';
            }

            return (
              <path
                key={key}
                d={d}
                className="map-country"
                fill={fill}
                stroke={isSelected ? (isDark ? '#E2F1FC' : '#FFFFFF') : 'var(--map-land-stroke)'}
                strokeWidth={(isSelected ? 1.4 : 0.45) / zoom}
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragOriginRef.current?.moved) return;
                  if (country) {
                    onSelectCountry(country.iso2);
                  }
                }}
                onMouseMove={(e) => {
                  if (quizMode?.hideLabels) return;
                  const rect = containerRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  const sub = country
                    ? layer === 'population'
                      ? `人口（${country.populationYear}）：${formatPopulation(country.populationM)}`
                      : layer === 'economy'
                        ? `GDP（${country.gdpYear}）：${formatGdp(country.gdpBillionUsd)}`
                        : `${country.continent} · 首都 ${country.capitalZh}`
                    : 'Natural Earth 地理区域（暂无独立国家档案）';
                  setHovered({
                    name: country ? `${country.nameZh} · ${country.nameEn}` : fallbackName || '未建档区域',
                    sub,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}

          {/* Clickable Microstate Pins (Singapore, Malta, Bahrain, Maldives, etc.) */}
          {microstatePins.map(({ country, x, y }) => {
            const isSelected = selectedCountryIso2 === country.iso2;
            const fill = isSelected
              ? isDark
                ? '#7CC0E8'
                : '#0F2F4C'
              : getCountryFill(country, layer, activeOrgMembers, isDark);
            return (
              <g
                key={`micro-${country.iso2}`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragOriginRef.current?.moved) return;
                  onSelectCountry(country.iso2);
                }}
                onMouseMove={(e) => {
                  if (quizMode?.hideLabels) return;
                  const rect = containerRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  setHovered({
                    name: `${country.nameZh} · ${country.nameEn}`,
                    sub: `${country.continent} · 面积 ${country.areaKm2} km²`,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onMouseLeave={() => setHovered(null)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={(isSelected ? 4.2 : 2.6) / Math.sqrt(zoom)}
                  fill={fill}
                  stroke={isDark ? '#0B0D11' : '#FFFFFF'}
                  strokeWidth={0.8 / Math.sqrt(zoom)}
                />
              </g>
            );
          })}

          {/* Schematic Trade Routes Layer */}
          {routeSvgPaths.map((r) => (
            <path
              key={r.id}
              d={r.d}
              fill="none"
              stroke={
                r.kind === 'container'
                  ? isDark
                    ? '#5BA4D9'
                    : '#1D6FA5'
                  : r.kind === 'energy'
                    ? '#C86642'
                    : '#4A9685'
              }
              strokeWidth={(r.kind === 'alternative' ? 1.3 : 1.8) / Math.sqrt(zoom)}
              strokeDasharray={r.kind === 'alternative' ? `${4 / Math.sqrt(zoom)} ${3 / Math.sqrt(zoom)}` : undefined}
              strokeLinecap="round"
              opacity={0.85}
              pointerEvents="none"
            />
          ))}

          {/* Chokepoints & Highlighted Strait/Canal Route */}
          {coreChokepointPins.map(({ cp, x, y, routeD }) => {
            const isHighlighted = highlightChokepoint?.id === cp.id;
            return (
              <g key={`cp-${cp.id}`}>
                {isHighlighted && routeD && (
                  <path
                    d={routeD}
                    fill="none"
                    stroke={isDark ? '#7CC0E8' : '#0F2F4C'}
                    strokeWidth={2.4 / Math.sqrt(zoom)}
                    strokeDasharray={`${5 / Math.sqrt(zoom)} ${3 / Math.sqrt(zoom)}`}
                    strokeLinecap="round"
                  />
                )}
                <g
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectChokepoint?.(cp);
                  }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={(isHighlighted ? 5.5 : 3.6) / Math.sqrt(zoom)}
                    fill={isHighlighted ? '#C86642' : '#0F2F4C'}
                    stroke="#FFFFFF"
                    strokeWidth={1.1 / Math.sqrt(zoom)}
                  />
                  {(zoom >= 1.5 || isHighlighted || layer === 'trade') && (
                    <text
                      x={x + 5 / Math.sqrt(zoom)}
                      y={y + 2.5 / Math.sqrt(zoom)}
                      fontSize={7.5 / Math.sqrt(zoom)}
                      fontWeight={600}
                      fill={isDark ? '#EEF2F6' : '#0F2F4C'}
                      style={{
                        paintOrder: 'stroke',
                        stroke: isDark ? '#0B0D11' : '#FFFFFF',
                        strokeWidth: `${2.2 / Math.sqrt(zoom)}px`,
                      }}
                    >
                      {cp.nameZh}
                    </text>
                  )}
                </g>
              </g>
            );
          })}

          {/* Topography / Resources / Energy Markers */}
          {overlayMarkers.map((m) => (
            <g key={m.id} pointerEvents="none">
              <circle
                cx={m.x}
                cy={m.y}
                r={3.2 / Math.sqrt(zoom)}
                fill={isDark ? '#EEF2F6' : '#0F2F4C'}
                stroke={isDark ? '#0B0D11' : '#FFFFFF'}
                strokeWidth={0.9 / Math.sqrt(zoom)}
              />
              <text
                x={m.x + 4.5 / Math.sqrt(zoom)}
                y={m.y + 2.5 / Math.sqrt(zoom)}
                fontSize={7.2 / Math.sqrt(zoom)}
                fontWeight={600}
                fill={isDark ? '#EEF2F6' : '#0F2F4C'}
                style={{
                  paintOrder: 'stroke',
                  stroke: isDark ? '#0B0D11' : '#FFFFFF',
                  strokeWidth: `${2.2 / Math.sqrt(zoom)}px`,
                }}
              >
                {m.label}
              </text>
            </g>
          ))}

          {/* Organization HQ Pin */}
          {orgHqPin && (
            <g pointerEvents="none">
              <circle
                cx={orgHqPin.x}
                cy={orgHqPin.y}
                r={4.5 / Math.sqrt(zoom)}
                fill="#0F2F4C"
                stroke="#FFFFFF"
                strokeWidth={1.2 / Math.sqrt(zoom)}
              />
              <text
                x={orgHqPin.x + 6 / Math.sqrt(zoom)}
                y={orgHqPin.y + 2.5 / Math.sqrt(zoom)}
                fontSize={8 / Math.sqrt(zoom)}
                fontWeight={700}
                fill={isDark ? '#EEF2F6' : '#0F2F4C'}
                style={{
                  paintOrder: 'stroke',
                  stroke: isDark ? '#0B0D11' : '#FFFFFF',
                  strokeWidth: `${2.4 / Math.sqrt(zoom)}px`,
                }}
              >
                {orgHqPin.label}
              </text>
            </g>
          )}

          {/* Capitals Layer */}
          {visibleCapitals.map((cap) => (
            <g key={`cap-${cap.iso2}`} pointerEvents="none">
              <circle
                cx={cap.x}
                cy={cap.y}
                r={2.1 / Math.sqrt(zoom)}
                fill={isDark ? '#E2F1FC' : '#0F2F4C'}
                stroke={isDark ? '#0B0D11' : '#FFFFFF'}
                strokeWidth={0.7 / Math.sqrt(zoom)}
              />
              <text
                x={cap.x + 3.5 / Math.sqrt(zoom)}
                y={cap.y + 2 / Math.sqrt(zoom)}
                fontSize={6.5 / Math.sqrt(zoom)}
                fill={isDark ? '#CBD5E1' : '#1E293B'}
                style={{
                  paintOrder: 'stroke',
                  stroke: isDark ? '#0B0D11' : '#FFFFFF',
                  strokeWidth: `${1.8 / Math.sqrt(zoom)}px`,
                }}
              >
                {cap.capital}
              </text>
            </g>
          ))}

          {/* Country Name Labels */}
          {visibleLabels.map((lbl) => (
            <text
              key={`lbl-${lbl.iso2}`}
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={(lbl.priority ? 7.6 : 6.4) / Math.sqrt(zoom)}
              fontWeight={lbl.priority ? 600 : 500}
              fill={isDark ? '#E8EEF5' : '#0F2438'}
              pointerEvents="none"
              style={{
                paintOrder: 'stroke',
                stroke: isDark ? 'rgba(11,13,17,0.85)' : 'rgba(255,255,255,0.85)',
                strokeWidth: `${2 / Math.sqrt(zoom)}px`,
              }}
            >
              {lbl.name}
            </text>
          ))}

          {/* Focus Target Pulse Ring */}
          {focusPin && (
            <g pointerEvents="none">
              <circle
                cx={focusPin.x}
                cy={focusPin.y}
                r={7 / Math.sqrt(zoom)}
                fill="none"
                stroke="#C86642"
                strokeWidth={1.6 / Math.sqrt(zoom)}
              />
              <circle cx={focusPin.x} cy={focusPin.y} r={2.8 / Math.sqrt(zoom)} fill="#C86642" />
              {focusPin.label && (
                <text
                  x={focusPin.x}
                  y={focusPin.y - 10 / Math.sqrt(zoom)}
                  textAnchor="middle"
                  fontSize={8 / Math.sqrt(zoom)}
                  fontWeight={700}
                  fill={isDark ? '#FFFFFF' : '#0F2F4C'}
                  style={{
                    paintOrder: 'stroke',
                    stroke: isDark ? '#0B0D11' : '#FFFFFF',
                    strokeWidth: `${2.4 / Math.sqrt(zoom)}px`,
                  }}
                >
                  {focusPin.label}
                </text>
              )}
            </g>
          )}
        </g>
      </svg>

      {/* Desktop Hover Tooltip */}
      {hovered && (
        <div
          className="hidden md:block pointer-events-none absolute z-20 px-3 py-2 rounded-xl chrome-glass text-xs max-w-[240px]"
          style={{
            left: Math.min(hovered.x + 14, (containerRef.current?.clientWidth ?? 600) - 250),
            top: Math.max(12, hovered.y - 44),
          }}
        >
          <div className="font-semibold text-[var(--text-primary)]">{hovered.name}</div>
          <div className="text-[var(--text-secondary)] mt-0.5 tabular-nums">{hovered.sub}</div>
        </div>
      )}

      {/* Top-Left Continent Quick-Jump & Organization Picker */}
      {!compact && (
        <div className="absolute top-[74px] md:top-3 left-3 right-16 z-10 flex flex-col gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto pb-0.5">
            {CONTINENT_VIEWS.map((cv) => (
              <button
                key={cv.id}
                type="button"
                onClick={() => (cv.id === 'global' ? resetView() : flyToCoords(cv.coords, cv.zoom))}
                className="pressable shrink-0 h-8 px-3 rounded-full chrome-glass text-xs font-medium text-[var(--text-primary)] hover-surface"
              >
                {cv.label}
              </button>
            ))}
          </div>

          {layer === 'organizations' && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto">
              {INTERNATIONAL_ORGS.slice(0, 15).map((org) => {
                const active = org.id === selectedOrgId;
                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => setSelectedOrgId(org.id)}
                    className={`pressable shrink-0 h-7 px-2.5 rounded-full text-xs font-medium border ${
                      active
                        ? 'bg-[var(--accent)] text-white border-transparent'
                        : 'chrome-glass text-[var(--text-primary)]'
                    }`}
                  >
                    {org.nameZh}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Top-Right Map Control Stack */}
      <div className={`absolute ${compact ? 'top-2.5 right-2.5' : 'top-[74px] md:top-3 right-3'} z-10 flex flex-col gap-1.5`}>
        {!compact && (
          <button
            type="button"
            onClick={() => setShowLayerMenu((v) => !v)}
            className={`pressable w-11 h-11 rounded-2xl flex items-center justify-center ${
              showLayerMenu ? 'bg-[var(--accent)] text-white' : 'chrome-glass text-[var(--text-primary)]'
            }`}
            title="切换 10 种地图图层"
            aria-label="切换地图图层"
          >
            <Layers className="w-5 h-5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => handleZoomBy(1.35)}
          className="pressable w-11 h-11 rounded-2xl chrome-glass flex items-center justify-center text-[var(--text-primary)]"
          title="放大地图"
          aria-label="放大地图"
        >
          <Plus className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomBy(0.74)}
          className="pressable w-11 h-11 rounded-2xl chrome-glass flex items-center justify-center text-[var(--text-primary)]"
          title="缩小地图"
          aria-label="缩小地图"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={resetView}
          className="pressable w-11 h-11 rounded-2xl chrome-glass flex items-center justify-center text-[var(--text-primary)]"
          title="复位地图"
          aria-label="复位地图"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        {!quizMode?.hideLabels && !compact && (
          <>
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`pressable w-11 h-11 rounded-2xl flex items-center justify-center ${
                showLabels ? 'bg-[var(--accent)] text-white' : 'chrome-glass text-[var(--text-primary)]'
              }`}
              title="国家名称开关"
              aria-label="国家名称开关"
            >
              <Tag className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowCapitals((v) => !v)}
              className={`pressable w-11 h-11 rounded-2xl flex items-center justify-center ${
                showCapitals ? 'bg-[var(--accent)] text-white' : 'chrome-glass text-[var(--text-primary)]'
              }`}
              title="首都标记开关"
              aria-label="首都标记开关"
            >
              <MapPin className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="pressable hidden md:flex w-11 h-11 rounded-2xl chrome-glass items-center justify-center text-[var(--text-primary)]"
              title={isFullscreen ? '退出全屏' : '全屏模式'}
              aria-label={isFullscreen ? '退出全屏' : '全屏模式'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </>
        )}
      </div>

      {/* Layer Picker Popover */}
      {showLayerMenu && !compact && (
        <div className="absolute top-[74px] md:top-3 right-16 z-20 w-72 max-w-[calc(100vw-88px)] max-h-[70dvh] rounded-2xl chrome-glass overflow-hidden flex flex-col">
          <div className="px-4 py-3 hairline-b flex items-center justify-between">
            <span className="text-sm font-semibold text-[var(--text-primary)]">切换专题图层（10种）</span>
            <button
              type="button"
              onClick={() => setShowLayerMenu(false)}
              className="pressable w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-secondary)]"
              aria-label="关闭图层菜单"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-2 scroll-contain space-y-1">
            {MAP_LAYERS.map((meta) => {
              const active = meta.id === layer;
              return (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => {
                    onChangeLayer(meta.id);
                    setShowLayerMenu(false);
                  }}
                  className={`pressable w-full text-left px-3 py-2.5 rounded-xl transition-colors ${
                    active
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--text-primary)] hover-surface'
                  }`}
                >
                  <div className="text-sm font-semibold">{meta.name}</div>
                  <div className={`text-xs mt-0.5 line-clamp-1 ${active ? 'text-white/85' : 'text-[var(--text-secondary)]'}`}>
                    {meta.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom-Left Legend & Neutral Cartography Footnote */}
      {!compact && (
        <div
          className={`absolute left-3 z-10 ${
            showLegend
              ? 'bottom-[136px] md:bottom-3 right-3 md:right-auto md:max-w-[320px]'
              : 'bottom-[88px] md:bottom-3 max-w-[calc(100vw-130px)]'
          }`}
        >
          {showLegend ? (
            <div className="rounded-2xl chrome-glass p-3 text-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-semibold text-[var(--text-primary)]">{currentLayerMeta.name}</span>
                <button
                  type="button"
                  onClick={() => setShowLegend(false)}
                  className="pressable text-[var(--text-secondary)] p-1 -mr-1"
                  aria-label="收起图例"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {layer === 'organizations' && (
                <div className="mb-2 text-[11px] text-[var(--text-secondary)]">
                  当前显示：<strong className="text-[var(--text-primary)]">{selectedOrg.nameZh}</strong>（{selectedOrg.memberCountNote}，统计截至 {selectedOrg.dataAsOf}）
                </div>
              )}
              <div className="flex flex-wrap gap-x-3 gap-y-1.5">
                {currentLayerMeta.legend.map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[var(--text-secondary)]">{item.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 pt-2 hairline-t text-[11px] leading-relaxed text-[var(--text-muted)]">
                {currentLayerMeta.dataNote}
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowLegend(true)}
              className="pressable h-9 px-3 rounded-full chrome-glass flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              <Info className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{currentLayerMeta.shortName} · 图例与来源</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
