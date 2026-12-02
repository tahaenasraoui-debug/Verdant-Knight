# DESIGN.md — Illuminated Botanical Grimoire & Sunlit Woodland Realm

Replacement visual system and craft contract for **The Verdant Knight: Chronicles of the Realm**.

## 1. Visual World & Art Direction

* **World:** An **Illuminated Botanical Grimoire** bound in deep pine-leather (`#121d16`) opening onto warm daylight-readable vellum & parchment spreads (`#f5eedc`), framed with antique brass rules and jewel-toned naturalist inks, set against a hand-painted sunlit ancient woodland sanctuary (`art/world-bg.webp`).
* **Character & Key Art:**
  * **Title Backdrop & Crest:** `art/world-bg.webp` (16:9 golden-hour forest clearing) paired with `art/crest.webp` (gilded oak-shield heraldic medallion).
  * **Painted Class Archetype Portraits:** `art/class-oak.webp`, `art/class-wind.webp`, `art/class-earth.webp`, `art/class-wild.webp`, and `art/class-marrow.webp` displayed in arched gallery frames across Character Creation, Hero Portrait mode, and the Knight Header medallion.
  * **Dynamic Illustrated SVG Paper-Doll (`avatar-art.js`):** Replaces pixel rectangles with cel-shaded vector storybook knight artwork (`renderKnightSVG` / `renderKnightPortraitSVG`) featuring warm ink outlines, dynamic skin & hair shading, 4 hairstyles, 4 trail markings, all 5 Tier-0 starting relics, and all 15 Tier I–III visual armor/cloak/weapon/circlet/shield pieces.

## 2. Color Palette & Verified Contrast Contract

### Binding & Daylight Folio Surfaces

| Token | Hex / Value | Role | Verified Contrast |
|---|---|---|---|
| `--leather` | `#121d16` | Outer pine-leather binding & navigation dock | `15.37:1` vs `--on-dark` |
| `--leather-hi` | `#18281e` | Elevated header banner & active dock slot | `13.70:1` vs `--on-dark` |
| `--parchment` | `#f5eedc` | Open grimoire folio spread & modal pages | `15.19:1` vs `--ink` |
| `--vellum` | `#ebe1ca` | Inset folio cards, herbarium plates, trial banners | `13.52:1` vs `--ink` |
| `--recessed` | `#e1d4b7` | Progress tracks, form inputs, recessed specimen wells | `11.97:1` vs `--ink` |
| `--ink` | `#1e1812` | Primary iron-gall editorial ink | `15.19:1` on parchment |
| `--ink-dim` | `#4d4a3f` | Secondary captions, metadata, timestamps | `7.67:1` on parchment |
| `--brass-ink` | `#78500d` | Antique brass accents & labels on light parchment | `6.15:1` on parchment |
| `--brass-border` | `rgba(120, 80, 13, 0.30)` | Fine folio border rules & divider lines | Decorative |
| `--gold` | `#e5be53` | Antique gilt on dark leather & title screen chrome | `9.75:1` on leather |
| `--forest` | `#1a3324` | Astrolabe lens interior & primary dark ink accents | `11.76:1` on parchment |
| `--forest-btn` | `#1d4d2f` | Primary confirmation CTA background | `8.65:1` vs `--on-dark` |
| `--on-dark` | `#f7f1e3` | Warm ivory text on forest/leather fills | `15.37:1` on leather |

### Jewel-Toned Botanical Elemental Inks

| Element | Token | Hex | Stat | Contrast vs `--parchment` | Contrast vs `--vellum` |
|---|---|---|---|---|---|
| Bark & Timber | `--el-bark` | `#7b4214` | `DEF` | `6.90:1` | `6.14:1` |
| Foliage & Needles | `--el-leaf` | `#1d6634` | `DEX` | `6.04:1` | `5.38:1` |
| Stones & Minerals | `--el-stone` | `#3b4d5c` | `STR` | `7.55:1` | `6.73:1` |
| Flowers & Berries | `--el-bloom` | `#962354` | `WIS` | `6.81:1` | `6.06:1` |
| Fungi, Moss & Lichen | `--el-fungus` | `#3d611e` | `END` | `6.20:1` | `5.52:1` |

*Forbidden pairings:* Never place `--gold` (`#e5be53`) text directly on `--parchment` (`#f5eedc`) — always use `--brass-ink` (`#78500d`) on light surfaces and reserve `--gold` for `--leather` / `--forest` dark surfaces.

## 3. Self-Hosted Offline Typography (`fonts/*.woff2`)

All fonts ship locally in `fonts/` as variable WOFF2 files (zero external CDN calls):

| Role | Family | Token | Usage |
|---|---|---|---|
| Display / Headings | **Cinzel** (`500..700`) | `--font-display` | Game title, folio headings, knight name, trial names |
| Editorial Prose | **Lora** (`400..700`, normal & italic) | `--font-serif` | Flavor subtitles, naturalist descriptions, specimen lore |
| UI & Controls | **Plus Jakarta Sans** (`400..700`) | `--font-sans` | Buttons, filters, form labels, nav tabs |
| Telemetry & Stats | **JetBrains Mono** (`400..700`) | `--font-mono` | XP counters, levels, stat values, AI confidence (`tabular-nums`) |

## 4. Signature Surfaces & Layout Rules

* **Title Screen:** Full-bleed painted woodland sanctuary (`art/world-bg.webp`) with atmospheric gradient vignette, floating circular heraldic crest (`art/crest.webp`), engraved `Cinzel` display typography, and translucent pine-leather action bar.
* **Open Grimoire Folio Spread (`>= 900px`):** Trail Mode, Character Creation, Hero, and Gear present as balanced 2-page parchment spreads (`max-width: 1080px`) with subtle center spine shadow, arched gallery frames for painted/SVG character art, and generous clearance above the floating leather-and-brass dock (`padding-bottom: calc(124px + var(--sab))`).
* **Astrolabe Lens Shutter:** `#harvestBtn` renders as a deep forest-emerald optical lens (`#1a3324`) framed by double burnished-brass compass rings and warm ivory/gold camera icon — eliminating the legacy flat yellow disk.
* **Craft Floor:** No uniform thick yellow boxes, no nested boxed cards, no em dashes (`—`) in UI copy, no emojis as icons, full keyboard `:focus-visible` outlines, and full `@media (prefers-reduced-motion: reduce)` compliance.
