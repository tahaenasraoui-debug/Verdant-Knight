# System Spec: Harvest, Lens AI & Trail Streak

> **Status:** Approved for Implementation
> **Category:** `Gameplay` · **Layer:** `Feature`
> **Implements Pillars:** Touch Grass First · Offline-First & Private by Design

## Summary

The Harvest & Classification system turns a single shutter tap (or offline forage tap) into a classified natural specimen with elemental XP and rarity. It couples on-device MobileCLIP-S0 zero-shot recognition with player-named finds when the model is absent, rewards real photography with Lens/AI bonuses, and incentivizes exploring diverse elements outdoors via the Trail Variety Streak.

> **Quick reference** — Layer: `Feature` · Priority: `MVP` · Key deps: `progression-and-trials`, `codex-and-persistence`

## Overview

Players interact primarily in **Trail Mode** via two actions: the prominent **Photograph a Find** button and a secondary **Camp Forage** action. When an image is supplied, the client keeps a centered `144x144` thumbnail for the Codex and compares the image with 15 nature and 15 non-nature prompts using MobileCLIP-S0 (`WebGPU`, falling back to `WASM`). The best nature prompt gives one of five elements (`bark`, `leaf`, `stone`, `bloom`, `fungus`). If the player has not downloaded the model, the lens asks them to name the find.

## Player Fantasy

Stepping along a wooded path with one hand on your phone, snapping a lichen-crusted oak trunk or roadside wildflower, feeling a subtle double haptic pulse, and watching raw nature transmute into knightly relics and elemental mastery without a single byte leaving your pocket.

## Detailed Design

### Core Rules

1. **Harvest Modes:**
   * **Lens Harvest (`byCamera = true`):** Grants full rarity odds (enhanced by `WIS` and Wild Mystic relic), `+25%` Field Lens XP bonus, `+15%` AI Match bonus when the model recognises the find, and updates the **Trail Variety Streak**.
   * **Offline Forage (`byCamera = false`):** Selects a uniform random element, applies the conservative `FORAGE_RARITY` table (`78 / 17 / 4.5 / 0.5`), yields `60%` base XP, and does **not** advance the Trail Variety Streak (preserving existing streak count untouched so offline foraging neither exploits nor punishes a walk).
2. **Classification (`src/vision-engine.js`):**
   * Step 1: `analyzePhotoTexture` turns away frames that are too dark, washed out or blank.
   * Step 2: With the model ready, `evaluateZeroShotEmbedding` accepts a nature group, or rejects the photo and says what it saw. A low-confidence rejection can be overridden by naming the find, without the AI bonus.
   * Step 3: Without the model, or if inference throws, the player names the find (`method: 'named'`).
   * The label narrows the species (`LABEL_SPECIES`), the rarity roll picks the tier, and undiscovered plates weigh three times more. Rare and legendary plates need a rare or legendary roll.
3. **Trail Variety Streak:**
   * Logging a new element (`elKey !== state.streak.lastEl`) increments `state.streak.count` up to `maxStreakFor(state)` and resets `graceUsed = false`.
   * Logging the **same** element consecutively: if player is a `wind` (`Wind Strider`) and `!state.streak.graceUsed`, holds current `count` once (`graceUsed = true`); otherwise resets `count` to `1` (`graceUsed = false`).

### States and Transitions

| Current State | Trigger | Next State | Outcome |
|---|---|---|---|
| `Idle` | Tap `Photograph a Find` + pick photo | `Scanning (Lens)` | Shutter disabled; scanning sweep + AI status copy shown until `classifySpecimenImage` resolves |
| `Idle` | Tap `Camp Forage` | `Scanning (Forage)` | Shutter disabled during brief tactile forage beat, then awards forage find |
| `Scanning` | Classification complete | `FindModal` | `completeFind()` saves once, plays rarity chime, locks modal until `Add to Codex` |
| `Scanning` | Unreadable file / error | `Idle` | Toast explains failure; buttons re-enabled in `finally` |

### Interactions with Other Systems

* Reads `statOf(state, 'bloom')` (`WIS`), `statOf(state, 'fungus')` (`END`), and `state.cls` from `progression-and-trials`.
* Writes `finds[]`, `stats`, and `streak` into state persisted by `codex-and-persistence`.

## Formulas

### 1. Rarity Shift (`wisLuckShift`)

`wisLuckShift = Math.min(6, Math.max(0, (WIS - 10) * 0.12)) + (cls === 'wild' ? 1.5 : 0)`

| Variable | Type | Range | Source | Description |
|---|---|---|---|---|
| `WIS` | int | `10–200+` | calculated (`statOf(s, 'bloom')`) | Player Wisdom stat from Bloom level, allocations, gear, and class |
| `cls` | string | `'oak' \| 'wind' \| 'earth' \| 'wild' \| 'marrow'` | data file / save | Archetype key; `'wild'` grants Seed Talisman `+1.5%` |
| `0.12` | float | `0.12` | constant (`HARVEST_TUNING.wisLuckPerPoint`) | Luck % shift per WIS point above base 10 |
| `6` | float | `6` | constant (`HARVEST_TUNING.wisLuckCap`) | Hard cap on stat-derived luck shift (%) |

* **Output Range & Boundary Checks:** At `WIS = 0` or `WIS = 10` (`min` / base): `Math.max(0, ...)` clamps stat bonus to `0` (`1.5%` for Wild Mystic). At `WIS = 60+` (`max`): capped at `6%` (`7.5%` for Wild Mystic). Common weight floor (`45`) ensures Rare + Legendary stay bounded (`~10%`–`14%` total) and never invert Common drops.
* **Example:** Wild Mystic with `WIS = 35`: `min(6, (35 - 10) * 0.12) + 1.5 = 3.0 + 1.5 = 4.5%` shifted out of Common into Uncommon (`+2.25%`), Rare (`+1.575%`), Legendary (`+0.675%`).

### 2. Max Trail Streak (`maxStreakFor`)

`maxStreak = 5 + Math.min(2, Math.floor(Math.max(0, END - 10) / 15)) + (cls === 'marrow' ? 1 : 0)`

| Variable | Type | Range | Source | Description |
|---|---|---|---|---|
| `END` | int | `10–200+` | calculated (`statOf(s, 'fungus')`) | Player Endurance stat |
| `cls` | string | class key | save | `'marrow'` grants Spore Belt `+1` cap |
| `5` | int | `5` | constant (`HARVEST_TUNING.baseMaxStreak`) | Baseline max distinct-element chain |

* **Output Range & Boundary Checks:** At `END = 0` or `10`: returns `5` (`6` for Marrow Ward). At `END = 40+`: returns `7` (`8` for Marrow Ward). Never divides by zero (`15` constant).
* **Example:** Marrow Ward at `END = 25`: `5 + floor(15 / 15) + 1 = 7` max streak (`+60%` max streak XP).

### 3. Computed Harvest XP (`computeHarvestXP`)

`finalXp = Math.max(1, Math.round(baseXp * modeMult * aiMult * streakMult * classMult))`

| Variable | Type | Range | Source | Description |
|---|---|---|---|---|
| `baseXp` | int | `30–225` | calculated (`(30 + [0..15]) * rarity.mult`) | Specimen base roll |
| `modeMult` | float | `1.25` (Lens) / `0.60` (Forage) | data file (`HARVEST_TUNING`) | Field Lens vs. Offline Forage multiplier |
| `aiMult` | float | `1.15` (AI matched) / `1.0` | data file (`HARVEST_TUNING`) | Bonus when the model recognises the find |
| `streakMult` | float | `1.0–1.7` | calculated (`1 + max(0, streak - 1) * 0.1` for Lens, `1.0` for Forage) | Variety streak XP multiplier |
| `classMult` | float | `1.10` / `1.0` | data file (`HARVEST_TUNING`) | `+10%` when specimen matches player's class element |

* **Output Range & Boundary Checks:** At `baseXp = 0`: clamped to `1` minimum XP. At Common Lens + AI Match + Streak 3 + Class Element (`baseXp = 35`): `round(35 * 1.25 * 1.15 * 1.2 * 1.1) = 66 XP` vs. Common Forage (`35 * 0.6 = 21 XP`).

## Edge Cases

* **If an uploaded file fails `Image.onerror` or `FileReader.onerror`**: abort scan, display error toast (`"The Realm could not read that image."`), and re-enable buttons in `finally`.
* **If `aiClassifier` throws mid-inference (WebGPU device lost)**: catch the error and ask the player to name the find, so the harvest never fails.
* **If two harvests trigger rapidly**: `#harvestBtn` and `#btnForage` remain `disabled` until `await cb()` finishes; `#fileInput.value` clears immediately on `change` so re-picking the same file works.

## Tuning Knobs

| Knob | Safe Range | Too High Breaks | Too Low Breaks |
|---|---|---|---|
| `HARVEST_TUNING.forageMult` | `0.45–0.70` | Recreates couch-forage exploit | Makes offline fallback feel punishing |
| `HARVEST_TUNING.lensBonusMult` | `1.15–1.50` | Hyper-accelerates Tier III unlocks | Undercuts camera incentive |
| `HARVEST_TUNING.streakStepBonus` | `0.05–0.15` | Dominates rarity multipliers | Makes variety irrelevant |

## Visual/Audio & Game Feel

* **UI & Feel:** Centerpiece brass shutter medallion pulses subtly only while actively scanning (disabled under `prefers-reduced-motion`). Find modal displays explicit XP bonus breakdown chips (`Lens +25%`, `AI +15%`, `Streak 3x`, `Relic +10%`) so players understand *why* outdoor photo variety pays more.
* **Audio:** Scan chime (`392 -> 440 -> 494 -> 587 Hz`) plays after `AudioContext.resume()`, followed by standard find or rare arpeggio.

## Acceptance Criteria

* **GIVEN** a Common specimen with `baseXp = 35`, **WHEN** harvested via Lens with an AI match at streak `1`, **THEN** `computeHarvestXP` yields `50 XP` (`round(35 * 1.25 * 1.15)`) while Forage yields `21 XP`.
* **GIVEN** a `wind` (`Wind Strider`) knight on streak `3` (`leaf`), **WHEN** logging another `leaf` via Lens, **THEN** `streak.count` holds at `3` with `heldByGrace: true`; a second consecutive `leaf` resets `streak.count` to `1`.
* **GIVEN** `WIS = 1000`, **WHEN** `wisLuckShift` is evaluated, **THEN** the stat-derived shift caps at `6.0` (`7.5` for `wild`) and Common weight never drops below `45`.
