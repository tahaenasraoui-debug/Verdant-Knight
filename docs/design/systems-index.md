# Systems Index — The Verdant Knight

> Adapted from the Studio GDD System Specification standard for this zero-build, offline-first HTML5/ES-module RPG.

## Core Design Pillars

1. **Touch Grass First:** Real outdoor photography via the Camera Lens must always be more rewarding than offline desk tapping. Forage Mode exists solely as an accessible offline fallback, never as the optimal grind loop.
2. **Offline-First & Private by Design:** Zero remote APIs, zero accounts, zero telemetry. On-device WebGPU/WASM inference (`MobileNetV4`), fallback pixel classification, and `localStorage` persistence work cleanly without cell reception.
3. **Tactile Naturalist Progression:** Every specimen logged visibly builds elemental attunement, outfits the pixel-art knight across 3 visual equipment tiers, fuels a Class Relic passive, and pays off in stat-checked Wildwood Trials.

## System Map

| System | Category | Layer | Spec Document | Implementation Owner |
|---|---|---|---|---|
| Harvest, Lens AI & Trail Streak | `Gameplay` | `Feature` | [harvest-and-classification.md](harvest-and-classification.md) | `game-logic.js`, `index.html` |
| Progression, Class Relics & Wildwood Trials | `Progression` | `Core` | [progression-and-trials.md](progression-and-trials.md) | `game-logic.js`, `expedition-logic.js`, `index.html` |
| Field Codex & Chronicle Persistence | `Persistence` | `Foundation` | [codex-and-persistence.md](codex-and-persistence.md) | `game-logic.js`, `sw.js`, `index.html` |
| Visual Design System, Sprites & Live World | `UI` | `Presentation` | [../../DESIGN.md](../../DESIGN.md) | `styles.css`, `pixel-art.js`, `pixel-world.js`, `index.html` |

## Cross-System Contracts

* `harvest-and-classification` feeds elemental key (`bark | leaf | stone | bloom | fungus`), rarity, and computed XP into `progression-and-trials` and `codex-and-persistence`.
* `progression-and-trials` owns `statOf()`, `applyElementXP()`, `CLASSES` passives, `TRIALS`, and `QUESTS`, exposing stat-derived perks (`wisLuckShift()`, `maxStreakFor()`) back to `harvest-and-classification`.
* `codex-and-persistence` owns `SAVE_KEY`, schema validation (`validateSaveData()`), `QuotaExceededError` pruning (`saveState()`), and Service Worker shell caching (`sw.js`).
