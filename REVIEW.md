# Code Review Guidelines

## Blocking Criteria
1. Any broken offline map rendering, online tile server dependency, or uncaught exception when clicking countries or switching the 10 map layers.
2. Any fabricated statistics replacing `null` ("暂无数据") or placeholder text (`TODO`, `待补充`).
3. Broken GitHub Pages subpath assets (hardcoded `/assets/...` or missing `manifest.webmanifest` / `sw.js`).
4. Mobile viewport regressions: horizontal overflow at 390×844, disabled pinch zoom, missing safe-area insets, or inputs under 16px on coarse pointers.

## Review Discipline
- Cite exact `file:line` evidence for every finding.
- Skip formatting or TypeScript issues already verified by `bash scripts/check.sh`.
- Limit non-blocking style nits to at most 5 items per review.
