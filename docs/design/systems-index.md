# Systems Index — The Verdant Knight

> Adapted from the Studio GDD System Specification standard for this zero-build, offline-first HTML5/ES-module RPG.

## Core Design Pillars

1. **Touch Grass First:** Real outdoor photography via the Camera Lens must always be more rewarding than offline desk tapping. Forage Mode exists solely as an accessible offline fallback, never as the optimal grind loop.
2. **Offline-First & Private by Design:** No accounts and no telemetry. On-device WebGPU/WASM inference (`MobileCLIP-S0`, downloaded once with consent), player-named finds when it is absent, and `localStorage` persistence work without cell reception.
3. **Tactile Naturalist Progression:** Every specimen logged visibly builds elemental attunement, outfits the pixel-art knight across 3 visual equipment tiers, fuels a Class Relic passive, and pays off in stat-checked Wildwood Trials.

## System Map

| System | Category | Layer | Spec Document | Implementation Owner |
|---|---|---|---|---|
| Harvest, Lens AI & Trail Streak | `Gameplay` | `Feature` | [harvest-and-classification.md](harvest-and-classification.md) | `src/game-logic.js`, `src/vision-engine.js`, `src/ui-lens.js`, `src/app.js` |
| Progression, Class Relics & Wildwood Trials | `Progression` | `Core` | [progression-and-trials.md](progression-and-trials.md) | `src/game-logic.js`, `src/expedition-logic.js`, `src/rpg-lore.js`, `src/app.js` |
| Field Codex & Chronicle Persistence | `Persistence` | `Foundation` | [codex-and-persistence.md](codex-and-persistence.md) | `src/game-logic.js`, `sw.js`, `src/app.js` |
| Visual Design System, Sprites & Live World | `UI` | `Presentation` | [../../DESIGN.md](../../DESIGN.md) | `src/styles.css`, `src/pixel-art.js`, `src/pixel-world.js`, `index.html` |

## Cross-System Contracts

* `harvest-and-classification` feeds elemental key (`bark | leaf | stone | bloom | fungus`), rarity, and computed XP into `progression-and-trials` and `codex-and-persistence`.
* `progression-and-trials` owns `statOf()`, `applyElementXP()`, `CLASSES` passives, `TRIALS`, and `QUESTS`, exposing stat-derived perks (`wisLuckShift()`, `maxStreakFor()`) back to `harvest-and-classification`.
* `codex-and-persistence` owns `SAVE_KEY`, schema validation (`validateSaveData()`), `QuotaExceededError` pruning (`saveState()`), and Service Worker shell caching (`sw.js`).
