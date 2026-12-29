# Project Guide

## Verification Command

Run the single deterministic check script before finishing any change:

```bash
bash scripts/check.sh
```

## Implicit Constraints

- GitHub Pages subpath deployment uses `VITE_BASE_PATH` (default `./`, production CI builds with `VITE_BASE_PATH=/world-atlas-pwa/`) combined with hash routing (`#/map`, `#/countries`, etc.) and `public/404.html` fallback.
- The interactive world map uses `world-atlas/countries-110m.json` + `d3-geo` + `topojson-client` and must stay 100% offline-capable without relying on external tile servers or paid APIs.
- All user data (bookmarks, notes, studied progress, saved comparison presets, quiz mistakes) is stored locally in browser IndexedDB (`src/lib/db.ts`) with a `localStorage` fallback.
- Statistical figures (population, nominal GDP, GDP per capita) must cite statistical year and source; missing values remain `null` and render as `暂无数据`.
