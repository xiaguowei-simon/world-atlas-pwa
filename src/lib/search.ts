import type {
  CountryProfile,
  GeographyTopic,
  ChokepointItem,
  GeopoliticsTopic,
  InternationalOrg,
  HistoryEvent,
} from '../types';

export type SearchCategory =
  | '国家'
  | '城市与地理实体'
  | '海峡与运河'
  | '国际组织'
  | '历史事件'
  | '地理知识'
  | '地缘政治';

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  title: string;
  subtitle: string;
  iso2?: string;
  coords?: [number, number];
  targetView: 'map' | 'countries' | 'geography' | 'chokepoints' | 'geopolitics' | 'timeline';
  targetId: string;
  score: number;
}

export interface SearchCorpus {
  countries: CountryProfile[];
  geoTopics: GeographyTopic[];
  chokepoints: ChokepointItem[];
  geopolitics: GeopoliticsTopic[];
  orgs: InternationalOrg[];
  history: HistoryEvent[];
}

export function runLocalSearch(query: string, corpus: SearchCorpus): Record<SearchCategory, SearchResultItem[]> {
  const q = query.trim().toLowerCase();
  const grouped: Record<SearchCategory, SearchResultItem[]> = {
    国家: [],
    城市与地理实体: [],
    海峡与运河: [],
    国际组织: [],
    历史事件: [],
    地理知识: [],
    地缘政治: [],
  };

  if (!q) return grouped;

  const scoreMatch = (text: string, weight: number): number => {
    const t = text.toLowerCase();
    if (t === q) return weight * 3;
    if (t.startsWith(q)) return weight * 2;
    if (t.includes(q)) return weight;
    return 0;
  };

  // 1. Countries + Cities / Mountains / Rivers
  for (const c of corpus.countries) {
    let best = Math.max(
      scoreMatch(c.nameZh, 10),
      scoreMatch(c.nameEn, 9),
      scoreMatch(c.iso2, 8),
      scoreMatch(c.iso3, 8),
      scoreMatch(c.capitalZh, 6),
      ...c.aliases.map((a) => scoreMatch(a, 9))
    );
    if (best > 0) {
      grouped['国家'].push({
        id: `country-${c.iso2}`,
        category: '国家',
        title: c.nameZh,
        subtitle: `${c.nameEn} · ${c.continent} · 首都 ${c.capitalZh}`,
        iso2: c.iso2,
        coords: c.centerCoords,
        targetView: 'countries',
        targetId: c.iso2,
        score: best + (c.isPriority ? 2 : 0),
      });
    }

    // Match cities, mountains, rivers inside each country
    const geoEntities: { label: string; kind: string }[] = [
      ...c.majorCities.map((m) => ({ label: m, kind: '城市' })),
      ...c.mountains.map((m) => ({ label: m, kind: '山脉/高地' })),
      ...c.rivers.map((m) => ({ label: m, kind: '河流/水系' })),
    ];
    for (const ent of geoEntities) {
      const s = scoreMatch(ent.label, 7);
      if (s > 0 && grouped['城市与地理实体'].length < 24) {
        grouped['城市与地理实体'].push({
          id: `ent-${c.iso2}-${ent.label}`,
          category: '城市与地理实体',
          title: ent.label,
          subtitle: `${ent.kind} · 位于${c.nameZh}（${c.continent}）`,
          iso2: c.iso2,
          coords: c.centerCoords,
          targetView: 'countries',
          targetId: c.iso2,
          score: s,
        });
      }
    }
  }

  // 2. Chokepoints & Straits/Canals
  for (const ch of corpus.chokepoints) {
    const s = Math.max(
      scoreMatch(ch.nameZh, 10),
      scoreMatch(ch.nameEn, 8),
      scoreMatch(ch.connects, 5),
      scoreMatch(ch.location, 4)
    );
    if (s > 0) {
      grouped['海峡与运河'].push({
        id: `ch-${ch.id}`,
        category: '海峡与运河',
        title: ch.nameZh,
        subtitle: `${ch.category} · ${ch.connects}`,
        coords: ch.coords,
        targetView: 'chokepoints',
        targetId: ch.id,
        score: s + (ch.isCore14 ? 2 : 0),
      });
    }
  }

  // 3. International Organizations
  for (const org of corpus.orgs) {
    const s = Math.max(
      scoreMatch(org.nameZh, 10),
      scoreMatch(org.abbr, 10),
      scoreMatch(org.nameEn, 8),
      scoreMatch(org.headquarters, 5)
    );
    if (s > 0) {
      grouped['国际组织'].push({
        id: `org-${org.id}`,
        category: '国际组织',
        title: `${org.nameZh} (${org.abbr})`,
        subtitle: `${org.category} · 总部 ${org.headquarters}`,
        coords: org.hqCoords,
        targetView: 'geopolitics',
        targetId: `org:${org.id}`,
        score: s,
      });
    }
  }

  // 4. History Events
  for (const ev of corpus.history) {
    const s = Math.max(
      scoreMatch(ev.title, 10),
      scoreMatch(ev.yearLabel, 7),
      scoreMatch(ev.location, 6),
      scoreMatch(ev.era, 5)
    );
    if (s > 0) {
      grouped['历史事件'].push({
        id: `hist-${ev.id}`,
        category: '历史事件',
        title: ev.title,
        subtitle: `${ev.yearLabel} · ${ev.era} · ${ev.location}`,
        coords: ev.coords,
        targetView: 'timeline',
        targetId: ev.id,
        score: s,
      });
    }
  }

  // 5. Geography Topics
  for (const g of corpus.geoTopics) {
    const s = Math.max(
      scoreMatch(g.title, 10),
      scoreMatch(g.subtitle, 6),
      scoreMatch(g.chapterTitle, 5),
      ...g.keyTerms.map((k) => scoreMatch(k, 7))
    );
    if (s > 0) {
      grouped['地理知识'].push({
        id: `geo-${g.id}`,
        category: '地理知识',
        title: g.title,
        subtitle: `第${g.chapter}章 ${g.chapterTitle} · ${g.subtitle}`,
        coords: g.mapFocus.coords,
        targetView: 'geography',
        targetId: g.id,
        score: s,
      });
    }
  }

  // 6. Geopolitics Topics
  for (const gp of corpus.geopolitics) {
    const s = Math.max(
      scoreMatch(gp.title, 10),
      scoreMatch(gp.moduleTitle, 6),
      scoreMatch(gp.summary, 4)
    );
    if (s > 0) {
      grouped['地缘政治'].push({
        id: `gp-${gp.id}`,
        category: '地缘政治',
        title: gp.title,
        subtitle: `专题 ${gp.moduleIndex} · ${gp.moduleTitle}`,
        coords: gp.mapCoords,
        targetView: 'geopolitics',
        targetId: `topic:${gp.id}`,
        score: s,
      });
    }
  }

  for (const cat of Object.keys(grouped) as SearchCategory[]) {
    grouped[cat].sort((a, b) => b.score - a.score);
    grouped[cat] = grouped[cat].slice(0, 10);
  }

  return grouped;
}
