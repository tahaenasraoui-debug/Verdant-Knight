# DESIGN.md — Illuminated Naturalist Field Journal

Design system and visual contract for **The Verdant Knight: Chronicles of the Realm**.

## 1. Visual Theme & Atmosphere

* **World:** Illuminated naturalist field journal carried into dim woodland twilight—deep forest-canopy surfaces framed by restrained antique brass hairlines, crisp editorial serif titles, legible outdoor sans-serif prose, and tabular monospace telemetry.
* **Mode & Scene:** Dark-canopy default (`#0a140f`) tuned to preserve pixel-art sprite saturation, botanical photography thumbnails, and field contrast without glaring white cards.
* **Visual Hierarchy Rule:** Full gilded brass borders (`#e5bf52`) belong strictly to the centerpiece **Trail Shutter Medallion**, active/selected states, and earned milestones. Supporting cards use 1px structural hairlines (`--border` / `--border-brass`) and surface elevation shifts instead of uniform 3px gold boxes.

## 2. Color Palette & Verified Contrast Contract

All foreground text and elemental colors clear WCAG AA (`>= 4.5:1`; all primary surface pairs achieve `>= 5.8:1`) against every dark canopy surface (`--bg`, `--bg-elev`, `--surface`, `--surface-hi`).

### Canopy Surfaces & Neutrals

| Token | Hex / Value | Role | Contrast vs `--surface` |
|---|---|---|---|
| `--bg` | `#0a140f` | Root viewport canvas | — |
| `--bg-elev` | `#0e1b14` | Recessed wells, input wells, progress tracks | — |
| `--surface` | `#122119` | Primary journal panels and cards | — |
| `--surface-hi` | `#192d22` | Elevated hover/active states, medallions, modals | — |
| `--ink` | `#ede8dc` | Primary parchment text | `13.66:1` |
| `--ink-dim` | `#a7b7aa` | Secondary labels, descriptions, captions | `7.95:1` |
| `--gold` | `#e5bf52` | Primary action brass, level-up & legendary highlights | `9.47:1` |
| `--gold-soft` | `#cfa72e` | Secondary brass accents, medallion bevel | `7.33:1` |
| `--on-gold` | `#09130d` | Dark ink over `--gold`, `--green`, or `--green-hi` fills | `10.72:1` (gold) / `7.54:1` (green) |
| `--green` | `#4fb865` | Primary confirmation CTA, completion state | `6.66:1` |
| `--green-hi` | `#7ee08d` | Positive delta highlights, AI ready indicators | `10.29:1` |
| `--border` | `rgba(167, 183, 170, 0.20)` | Standard 1px card and divider hairline | Decorative |
| `--border-brass` | `rgba(229, 191, 82, 0.34)` | Highlighted frame & medallion trim | Decorative |

### Elemental Accents

| Element | Token | Hex | Stat | Contrast vs `--bg` | Contrast vs `--surface-hi` |
|---|---|---|---|---|---|
| Bark & Timber | `--el-bark` | `#dfa160` | `DEF` | `8.40:1` | `6.53:1` |
| Foliage & Needles | `--el-leaf` | `#67cc6b` | `DEX` | `9.31:1` | `7.24:1` |
| Stones & Minerals | `--el-stone` | `#b3bec8` | `STR` | `9.93:1` | `7.72:1` |
| Flowers & Berries | `--el-bloom` | `#ee84ba` | `WIS` | `7.72:1` | `6.00:1` |
| Fungi, Moss & Lichen | `--el-fungus` | `#a2cf83` | `END` | `10.53:1` | `8.19:1` |

*Forbidden pairings:* Never place `--ink` (`#ede8dc`) directly on `--gold` (`#e5bf52`) or `--green` (`#4fb865`) fills; always pair bright fills with `--on-gold` (`#09130d`).

## 3. Typography System (Zero-Build Offline Safe)

| Role | Stack Token | Usage | Rules |
|---|---|---|---|
| Display / Headings | `--font-display`: `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif` | Game title, panel headings, knight name, trial names | Tight tracking (`-0.015em` to `0.02em`), balanced line wrap, no gradient text |
| UI & Prose | `--font-sans`: `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif` | Descriptions, quest copy, button labels, navigation | Base `14px`–`15px`, line-height `1.5`, max line measure `65ch` |
| Telemetry & Numerics | `--font-mono`: `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` | XP (`140/200`), levels (`Lv 4`), stat numbers, AI confidence %, streak multipliers | `font-variant-numeric: tabular-nums`; never used for long prose paragraphs |

## 4. Spacing, Layout & Components

* **Spacing scale:** `4px` base unit (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`). Internal card padding (`16px`–`20px`) matches or stays within outer grid gaps (`16px`).
* **Desktop (`>= 900px`):** `max-width: 1040px` shell. Trail Mode uses a 2-column Field Journal grid (`1.08fr` Shutter Medallion & Streak column + `0.92fr` Elemental Attunement & Ready Trial column) so the primary screen fits comfortably within `1440x900` above the floating bottom navigation bar (`padding-bottom: calc(104px + var(--sab))`).
* **Mobile (`390x844`):** Single-column layout, compact two-line Knight header (`Name + Realm Lv` badge on row 1; `Class · Title` on row 2), full-width dockable bottom tab bar (`5` items, `min-height: 56px`), minimum `44x44px` tap targets everywhere.
* **Touch & Focus Floor:** Every interactive element implements `:focus-visible` (`2px solid var(--gold)` + `2px` offset), `aria-pressed` / `aria-selected` where stateful, and custom browser chrome (`::selection`, `caret-color`, custom scrollbar).

## 5. Craft Guardrails & Anti-Slop Rules

1. **No uniform heavy gold boxes:** Reserve thick gold rings for the Lens Medallion and active selections; default panels use subtle 1px borders and soft layered elevation shadows (`0 10px 28px rgba(0, 0, 0, 0.35)`).
2. **No nested cards inside cards:** Use clean row dividers or subtle recessed wells (`--bg-elev`) rather than stacking bordered card shells.
3. **No eyebrow kickers or section numbering:** Headings carry their own context directly.
4. **No emojis as UI icons:** All icons use crisp inline 24x24 stroke-consistent SVG vectors (`svgIcon()`).
5. **No em dashes (`—`) in UI copy:** Use colons, periods, or middle dots (`·`) for inline separators.
6. **Reduced-motion respect:** Disable particle bursts, medallion scan sweeps, and transitions under `@media (prefers-reduced-motion: reduce)`.
7. **Pixel sprite integrity:** All canvas sprites (`#titleEmblem`, `#createAvatar`, `#headAvatar`, `#heroAvatar`) retain `image-rendering: pixelated; image-rendering: crisp-edges;`.
