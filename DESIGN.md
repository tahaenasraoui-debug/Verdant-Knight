# Visual Design Specification: The Verdant Knight (16-Bit Woodland Pixel RPG)

## 1. Visual Identity & Aesthetic Direction

**Sunlit Meadow & Carved Timber** — inspired directly by **Stardew Valley** dialogue boxes/hotbars and **Terraria** inventory grids and boss encounters.

Every interactive surface looks hand-carved from warm meadow oak or dark cedar planking stitched over a living 16-bit pixel woodland. No rounded SaaS pills, no frosted glassmorphism blur, no thin wireframe vector strokes, and no serif-cream template chrome.

## 2. Core Color Tokens

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--ink` | `#24140e` | Dark espresso pixel ink, primary body copy, 1px sprite & frame outlines |
| `--ink-muted` | `#6b3e1e` | Secondary notes, subtitles, lock hints |
| `--wood-dark` | `#3f2210` | Deep carved timber borders and cedar HUD backgrounds |
| `--wood-mid` | `#6b3e1e` | Honey-oak panel rims, slot bevels, divider rules |
| `--wood-light` | `#9e6234` | Sunlit oak rim highlights and stepped button shoulders |
| `--wood-hi` | `#e5a94c` | Warm brass rivets and active inventory slot framing |
| `--parchment` | `#f5dca8` | Primary sunlit dialogue card fill (`11.8:1` contrast vs. `--ink`) |
| `--parchment-inset` | `#e5c280` | Recessed parchment inset wells, quest rows, herbarium trays |
| `--meadow-dark` | `#1c4f24` | Forest floor shadow backdrop & deep button borders |
| `--meadow-mid` | `#2d7a36` | Active primary CTA green & healthy HP fill |
| `--meadow-hi` | `#4cab42` | Glossy 2px top pixel highlight on bars & active triggers |
| `--gold` | `#ffe27a` | Active slot corner brackets, XP sparks, crit popups |
| `--crimson` | `#c43b4b` | Boss HP bars, crimson Realm Seals, warning danger actions |

### Element Swatches
* **Bark & Timber (`DEF`):** `#8c4b1e`
* **Foliage & Needles (`DEX`):** `#2d7a36`
* **Stones & Minerals (`STR`):** `#4c6d82`
* **Flowers & Berries (`WIS`):** `#c43b68`
* **Fungi, Moss & Lichen (`END`):** `#5a8f29`

## 3. Pixel Typography & Rendering Rules

* **Display & Headings (`Pixelify Sans`, `fonts/pixelify.woff2`):** Game title, screen headers, class names, boss names, button labels.
* **HUD Telemetry (`Silkscreen`, `fonts/silkscreen.woff2` & `fonts/silkscreen-bold.woff2`):** HP/Guard/XP readouts, satchel charges, day/streak counters, badge counts.
* **Field Notes (`Plus Jakarta Sans`, `fonts/jakarta.woff2`):** Multi-sentence botanical field notes inside Codex specimen modals and relic passive tooltips for clear legibility.
* **Pixel Scaling:** Every sprite, portrait, boss, icon, and world canvas (`#titleCanvas`, `#worldCanvas`, `#createKnightCanvas`, `#gearKnightCanvas`, `#heroKnightCanvas`) renders strictly with `image-rendering: pixelated; image-rendering: crisp-edges;`.

## 4. Spatial & Component System

1. **9-Slice Carved Timber Borders (`border-image` SVG `shape-rendering="crispEdges"`):**
   * `.wood-panel`: Honey-oak 24×24 pixel 9-slice border with corner brass rivets and `#f5dca8` warm Stardew parchment interior.
   * `.timber-bar`: Deep dark cedar `#381d0f` plank frame for top HUD bar and fixed bottom hotbar dock.
   * `.parchment-inset`: Stepped recessed `#e5c280` slot wells inside panels.
2. **Terraria/Stardew Inventory Slots (`.px-slot`):**
   * Hard `0px` corners, 3px recessed pixel frame (`#3f2210` outer, `#6b3e1e` bevel, `#c8a263` tray), active selection signaled with bright `#ffe27a` inner pixel border and corner gleam.
3. **Stepped 3D Pixel Buttons (`.px-btn`):**
   * Zero `border-radius`, crisp `#24140e` outline, 2px top edge highlight, 4px darker bottom shadow lip, physical 2px downward depress on `:active`.
4. **Live Persistent World Viewport (`.world-frame`):**
   * Fixed `360x168` virtual pixel canvas displayed in crisp 16:7 landscape atop `#scr-game`, switching dynamically between the **Sanctuary Glade** (day/night lighting, campfire, growing Shrine/Oak, Knight, unlocked Fox/Owl/Fawn companions) and active **Boss Battle Arena** (`Wilds` encounters).

## 5. Strict Anti-Slop Checklist

* Zero `border-radius: 999px` rounded capsules or pill chips.
* Zero `backdrop-filter: blur()` or translucent dark SaaS glass cards.
* Zero generic thin-stroke inline SVG icon sets (100% replaced by 16×16 `PIXEL_ICONS` from `src/pixel-art.js`).
* Zero tracked-out ALL-CAPS eyebrow spam or artificial middle-dot chains (`A · B · C`).
* All motion honors `@media (prefers-reduced-motion: reduce)` and pauses canvas loops when the tab is hidden.
