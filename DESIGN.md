# DESIGN.md — Ivor Chen Personal Site (`redesign/ui-design-craft`)

## 1. Aesthetic Direction
- **Archetype**: Gallery Monochrome Chrome × Blueprint Architectural Shell (with Precision Dark Devtool auto-mode)
- **Mood**: crisp, architectural, tactile
- **Visual Reference Notes**:
  - Neutral gallery chrome (`#FFFFFF` / `#F4F5F8` light; `#08090A` / `#0F1011` / `#151618` dark) lets bespoke artwork plates, colorful portrait cameo, and interactive controls carry visual richness.
  - `designeer.xyz`-inspired centered architectural workspace (`1180px`) framed by `1px dashed` vertical dividers and subtle diagonal-hatched outer margin gutters.
  - `bencho.dev`-inspired monochrome gallery mats, concentric generous radii, sliding segmented filter thumb, high-contrast obsidian correspondence band, and optional synthesized Web Audio UI cues.
  - `stickitupx.com`-inspired tactile skeuomorphic keycaps (`⌘K`, `T`, `S`, `C`), die-cut framed portrait stamp with gentle 3D tilt, and oversized cropped wordmark footer anchor.
  - `piixpal.dvkk.dev`-inspired blur-to-sharp `.rv -> .rv.in` scroll reveals and reduced-motion safety.

## 2. Color System
### Gallery (Light — default when OS is Light)
- **Canvas**: `#FFFFFF`
- **Recessed Surface / Mat**: `#F4F5F8`
- **Elevated Surface**: `#FFFFFF`
- **Borders**: `rgba(17, 17, 17, 0.08)` (hairline), `rgba(17, 17, 17, 0.16)` (hover/strong), `rgba(17, 17, 17, 0.11)` (dashed structural rails)
- **Ink Ladder**: `#111111` (primary) / `#4B5563` (secondary) / `#71717A` (muted)
- **Primary CTA**: `#0A0A0A` fill with `#FFFFFF` text (`9999px` pill)
- **Primary Accent**: `#2563EB` (Electric Cobalt — active indicators, focus rings, telemetry highlights)
- **Semantic Status**: `#10B981` (Emerald — live status dot & `Public` badge)

### Obsidian (Dark — automatic when OS is Dark)
- **Canvas (`Void`)**: `#08090A`
- **Recessed Surface (`Carbon`)**: `#0F1011`
- **Elevated Surface (`Obsidian`)**: `#151618`
- **Borders (`Graphite` / `Smoke`)**: `#23252A` / `#383B3F`
- **Ink Ladder**: `#F7F8F8` (primary) / `#A0A6B1` (secondary) / `#686E78` (muted)
- **Primary CTA**: `#F7F8F8` fill with `#08090A` text (`9999px` pill)
- **Primary Accent**: `#60A5FA` (Luminous Cobalt)
- **Semantic Status**: `#34D399` (Emerald)

## 3. Typography
- **Display & Heading Font**: `Plus Jakarta Sans` — weights `500`, `600`, tracking `-0.032em`, line-height `1.04–1.12` (crisp modern design-engineer grotesque, never condensed)
- **Editorial Italic Accent**: `Newsreader` (optical-size variable serif, `italic 400`) reserved selectively for emphasized display phrases, pull quotes, motto, and the `IC` monogram
- **UI / Body Font**: `Inter` — weights `400`, `500`, `600` (strict weight cap `< 700`, OpenType `'cv01' on, 'ss03' on`)
- **Monospace Font**: `JetBrains Mono` — metadata, dates, keycaps, badges, and `font-variant-numeric: tabular-nums` everywhere
- **Scale**: `11 / 12 / 14 / 15.5 / 18 / 24 / 36 / 48 / 64px`

## 4. Spacing, Layout & Shape
- **Base Unit**: `4px`
- **Container Max-Width**: `1180px` bounded by dashed architectural rails
- **Grid Rhythm**: Asymmetric 12-col hero spread; 2×3 + full-width featured repository gallery (`20px` gutters); 4-col technical taxonomy matrix
- **Concentric Radii**: Outer stage/plates `24px`, Cards `16px`, Inner controls/rows `10–12px`, Buttons/chips/nav `9999px` pills
- **Elevation**: Flat hairlines + surface value contrast on static cards; soft physical shadows reserved for floating nav, command palette (`⌘K`), project inspector modal, keycaps, and 3D-tilted cards

## 5. Interaction & Motion
- **Key Interaction Verbs**: `Hover` (subtle spotlight & tilt), `Press` (tactile compression `scale(0.98)` & keycap bevel drop), `Slide` (gliding segmented filter thumb), `Select` (`⌘K` command palette & private repo inspector modal)
- **Theme Switching**: Live `prefers-color-scheme` auto-switching (`Auto · Light` / `Auto · Dark`) + circular View Transitions reveal on manual cycle
- **Audio Feedback**: Opt-in synthesized Web Audio ticks (zero external audio files)
- **Reduced Motion**: Full `@media (prefers-reduced-motion: reduce)` disablement of transforms, blur reveals, parallax, and 3D tilt

## 6. Guardrails (Do / Don't)
- **DO**: Keep chrome monochrome so artwork plates, portrait, and active states supply earned color.
- **DO**: Keep portrait colorful inside `#profile` and smoothly gray it out only when scrolled below `#profile`.
- **DO**: Apply `font-variant-numeric: tabular-nums` to all metrics, dates, counts, and live clock readouts.
- **DON'T**: Use heavy blurry drop shadows on flat cards or exceed `font-weight: 600` in UI typography.
- **DON'T**: Introduce competing accent hues outside Cobalt (focus/active) and Emerald (live/public status).
