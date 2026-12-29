# DESIGN.md — 世界地理与地缘政治学习平台 (World Atlas & Geopolitics)

## 1. Aesthetic Direction: Cartographic Editorial + Alpine Liquid Chrome
Inspired by *National Geographic* archival atlases, Swiss cartographic reference plates, and modern international affairs research platforms, combined with native mobile-first Liquid Glass floating controls.

### Core Principles
- **Map-First Spatial Authority**: The interactive offline vector world map is the visual centerpiece of the application, occupying the primary canvas on desktop and full-bleed viewport on mobile.
- **Restrained Ocean & Glacier Palette**:
  - **Light Mode (Archival Atlas Paper)**:
    - Canvas / Ocean Surface: `#E8EFF5` (map ocean) & `#F4F6F8` (editorial reading canvas)
    - Elevated Surface: `#FFFFFF`
    - Subtle Recessed Surface: `#EDF1F5`
    - Primary Brand Ink (Deep Ocean): `#0F2F4C`
    - Interactive Accent (Glacier Blue): `#1D6FA5` (hover `#165A87`, subtle tint `rgba(29, 111, 165, 0.10)`)
    - Primary Text: `#111822`
    - Secondary Text: `#4F5D6B`
    - Muted Text: `#758494`
    - Hairline Border: `rgba(15, 47, 76, 0.09)`
  - **Dark Mode (Quiet Obsidian Cartography — zero cheap neon/gold)**:
    - Base Surface: `#0B0D11` (neutral graphite-obsidian, map ocean `#0E131B`)
    - Elevated Surface: `#14181F`
    - Secondary Panel: `#1B2029`
    - Primary Accent (Glacier Mist): `#5BA4D9` (subtle tint `rgba(91, 164, 217, 0.14)`)
    - Primary Text: `#EEF2F6`
    - Secondary Text: `#9BA7B4`
    - Muted Text: `#6F7C8A`
    - Hairline Border: `rgba(255, 255, 255, 0.08)` with top rim highlight `inset 0 0.5px 0 rgba(255, 255, 255, 0.08)`

### Anti-Slop Red Lines
- Zero neon glow blobs, zero gold gradients, zero rainbow-colored KPI cards.
- Zero nested cards: content sections use spacing, weight hierarchy, and `0.5px` / `1px` hairlines.
- Frosted glass (`backdrop-filter: blur(20px) saturate(160%)`) is strictly reserved for **floating chrome** (mobile search pill, mobile floating bottom dock, map HUD pills, bottom sheet header), never applied to reading content cards.
- Uniform `lucide-react` stroke icons across all navigation and actions; crisp SVG country flags via `flag-icons` (no broken Windows text-code emoji flags).
- Tabular figures (`font-variant-numeric: tabular-nums`) on all coordinates, years, GDP, area, population, and metrics.

## 2. Typography
- **Editorial Headings**: `"Noto Serif SC", "Songti SC", "STSong", Georgia, serif`, weight 600–700, tight tracking (`-0.02em`), `text-wrap: balance`.
- **UI & Chinese Body**: `-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", sans-serif`, body `15px–16px`, line-height `1.65`.
- **Data / Coordinates**: `ui-monospace, "SF Mono", Menlo, Consolas, monospace` with `tabular-nums`.

## 3. Platform & Motion Craft
- `viewport-fit=cover`, `interactive-widget=resizes-content`, `100dvh` app shell, full `env(safe-area-inset-*)` padding for Dynamic Island / Notch and Home Indicator.
- Every interactive control has `touch-action: manipulation`, `user-select: none`, minimum `44×44px` touch target, and immediate `:active { transform: scale(0.97) }` feedback using `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`.
- Hover styles are strictly gated inside `@media (hover: hover) and (pointer: fine)`.
- Mobile inputs maintain `font-size: 16px` to prevent iOS focus zoom.
- Dynamic `<meta name="theme-color">` synchronized with light/dark theme toggles.
