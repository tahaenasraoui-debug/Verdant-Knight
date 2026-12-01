# System Spec: Progression, Class Relics & Wildwood Trials

> **Status:** Approved for Implementation
> **Category:** `Progression` · **Layer:** `Core`
> **Implements Pillars:** Tactile Naturalist Progression · Touch Grass First

## Summary

Governs elemental leveling, stat calculation, Tier I–III equipment unlocks, starting Class Relic passives, Quests of the Realm, and **Wildwood Trials**—five milestone stat checks that give `DEF`, `DEX`, `STR`, `WIS`, `END` and equipped gear concrete gameplay purpose without turning a lightweight trail companion into a heavy combat screen.

> **Quick reference** — Layer: `Core` · Priority: `MVP` · Key deps: `harvest-and-classification`, `codex-and-persistence`

## Overview

XP earned from specimens accrues per element (`bark`, `leaf`, `stone`, `bloom`, `fungus`). Crossing `lv * 100` XP levels that element up, awards `+2` free stat points, and unlocks Tier I (`Lv 2`, `+4`), Tier II (`Lv 4`, `+8`), or Tier III (`Lv 7`, `+12`) pixel-art gear. Five **Wildwood Trials** evaluate combined stat thresholds (plus Class Relic combat bonuses) to award **Realm Seals** and bonus stat points.

## Detailed Design

### Core Rules

1. **Class Starting Relics (`CLASSES`):** Every archetype begins with `+15` to its primary stat plus a permanent active passive tied to its named relic:
   * `oak` (**Bark Shield**): `+10%` Bark XP and `+3` Trial Power on trials testing `DEF` (`bark`).
   * `wind` (**Leaf Cloak**): `+10%` Foliage XP and `1×` Streak Grace per chain when photographing a repeated element.
   * `earth` (**Stone Gauntlet**): `+10%` Stone XP and `+3` Trial Power on trials testing `STR` (`stone`).
   * `wild` (**Seed Talisman**): `+10%` Bloom XP and `+1.5%` Rare/Legendary Lens luck shift.
   * `marrow` (**Spore Belt**): `+10%` Fungus XP and `+1` Max Trail Variety Streak cap.
2. **Multi-Tier Leveling:** `applyElementXP` collects all newly unlocked tiers in `newlyUnlockedTiers[]` (preserving `newlyUnlockedTier` as the highest unlocked tier for callers) and auto-equips the highest unlocked tier only if `equipped[elKey] < maxT`.
3. **Wildwood Trials (`TRIALS`):**
   * Players inspect Trials in the Quests & Trials tab, seeing exact current power vs. target threshold (`current / required`).
   * When requirements are met (`power >= threshold` and any `minElementLevel`), **Attempt Trial** resolves immediately, records `trial.id` in `state.trialsCompleted`, awards `trial.rewardPoints` stat points, unlocks its **Realm Seal** on the Hero tab, and fires celebration feedback.

### Wildwood Trials Matrix

| Trial ID | Name | Checked Elements | Power Threshold | Min Element Lv | Reward | Realm Seal |
|---|---|---|---|---|---|---|
| `t_briar` | Briar Crossing | `DEX (leaf) + DEF (bark)` | `42` | — | `+2 stat points` | `Briar-Walker` |
| `t_granite` | Granite Gate | `STR (stone) + END (fungus)` | `54` | — | `+2 stat points` | `Stone-Breaker` |
| `t_glade` | Moonlit Glade | `WIS (bloom) + DEX (leaf)` | `66` | — | `+3 stat points` | `Petal-Seer` |
| `t_hollow` | Spore Hollow | `END (fungus) + DEF (bark)` | `78` | — | `+3 stat points` | `Hollow-Warden` |
| `t_crown` | Crown of the Old Grove | All 5 Elements | `210` | `3` in all 5 | `+5 stat points` | `Grove-Crowned` |

## Formulas

### 1. Element Stat (`statOf`)

`stat = 10 + (level - 1) * 3 + alloc + classBonus + tierBonus`

| Variable | Type | Range | Source | Description |
|---|---|---|---|---|
| `level` | int | `1–99` | save (`elements[el].level`) | Element level |
| `alloc` | int | `0–999` | save (`alloc[el]`) | Manually allocated stat points |
| `classBonus` | int | `0` or `15` | constant (`CLASSES[cls].el === el`) | Starting archetype bonus |
| `tierBonus` | int | `0, 4, 8, 12` | data file (`TIER_BONUS`) | Equipped gear tier bonus (`0` if unequipped) |

* **Boundary Checks:** At `level = 1`, `alloc = 0`, `equipped = 0`, non-class element: `10`. Minimum class element at Lv 1: `25`.

### 2. Trial Power (`evaluateTrial`)

`trialPower = sum(statOf(s, el) for el in trial.elements) + relicBonus`

| Variable | Type | Range | Source | Description |
|---|---|---|---|---|
| `trial.elements` | string[] | 2 or 5 element keys | data file (`TRIALS`) | Elements tested by the trial |
| `relicBonus` | int | `0` or `3` | constant | `+3` if `oak` & `'bark' in trial.elements`, or `earth` & `'stone' in trial.elements` |

* **Example:** Fresh `oak` (`DEF 25, DEX 10`) starts `Briar Crossing` at `25 + 10 + 3 = 38 / 42`, needing just 4 combined stat points/level gains (`+2` Lv 2 Bark + `+4` Tier I Bark Shield + `+3` level stat = `47 / 42`) to clear on the first walk!

## Edge Cases

* **If `applyElementXP` receives `amt <= 0` or `NaN`**: return `{ leveled: false, levelsGained: 0, newLevel: st.level, newlyUnlockedTier: null, newlyUnlockedTiers: [] }` without mutating state.
* **If `applyElementXP` jumps from Lv 1 to Lv 5 in a single Legendary find**: unlock both Tier 1 and Tier 2 in `seenUnlocks` and `newlyUnlockedTiers = [1, 2]`, and auto-equip Tier 2.
* **If a player attempts an already-completed Trial**: reject idempotently (`{ ok: false, reason: 'already-completed' }`) so stat points cannot be farmed twice.

## Acceptance Criteria

* **GIVEN** a newly created `oak` knight, **WHEN** `evaluateTrial(s, TRIALS[0])` (`t_briar`) runs, **THEN** `power === 38`, `required === 42`, `eligible === false`.
* **GIVEN** that `oak` knight levels `bark` to Lv 2 (gaining `+3` stat growth, `+4` Tier I gear, and `+2` points), **WHEN** `attemptTrial(s, 't_briar')` runs, **THEN** `ok === true`, `'t_briar'` is recorded in `s.trialsCompleted`, and `s.points` increases by `+2`.
* **GIVEN** `applyElementXP(s, 'leaf', -50)` or `NaN`, **WHEN** called, **THEN** XP and level remain unchanged.
