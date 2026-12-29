---
name: verify
description: Start a local production preview server and verify live rendering, map interactions, mobile viewport, and offline PWA behavior.
---

# Local Verification Procedure

1. Run `bash scripts/check.sh` to verify TypeScript, subpath production build, PWA artifacts, and dataset smoke checks.
2. Start the preview server locally: `npx vite preview --port 4173 --host 127.0.0.1`.
3. Verify in a real browser at both Desktop (`1280×800`) and Mobile (`390×844`):
   - Home map renders vector countries offline, layer switching updates colors/legends, clicking a country opens its archive (right panel on desktop, bottom sheet on mobile).
   - Search modal finds Chinese/English queries and handles an empty/no-result query gracefully.
   - Bookmarks, personal notes, and theme toggle persist across page reload.
   - No horizontal scroll overflow (`scrollWidth <= clientWidth`) and zero console errors.
