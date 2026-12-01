# System Spec: Field Codex & Chronicle Persistence

> **Status:** Approved for Implementation
> **Category:** `Persistence` · **Layer:** `Foundation`
> **Implements Pillars:** Offline-First & Private by Design

## Summary

Manages local `v1` chronicle serialization in `localStorage`, strict schema validation against tampering or corrupted saves, automatic oldest-thumbnail pruning under `QuotaExceededError`, Service Worker shell caching (`sw.js`), and the searchable/filterable Field Codex journal.

> **Quick reference** — Layer: `Foundation` · Priority: `MVP` · Key deps: `harvest-and-classification`, `progression-and-trials`

## Overview

All progression, avatar customization, discoveries, streaks, completed trials, and optional `48x48` JPEG thumbnails persist under `verdantKnightSave_v1`. No remote backend exists. `saveState()` performs one serialization per player action and handles storage-quota exhaustion without dropping XP, levels, gear, or specimen metadata.

## Detailed Design

### Core Rules

1. **Backward-Compatible `v1` Validation (`validateSaveData`):**
   * Validates primitive types, hex color formats (`#RRGGBB`), avatar index bounds, non-negative XP/points/stats, and `data:image/` thumbnail prefixes (blocking `javascript:` URI payloads).
   * Enforces progression integrity: `equipped[k] <= unlockedTier(elements[k].level)` so modified or corrupted saves cannot equip locked gear tiers.
   * Normalizes legacy `v1` saves missing `streak` or `trialsCompleted` by initializing safe defaults (`{ count: 0, lastEl: null, best: 0, graceUsed: false }` and `[]`); when present, validates every field strictly.
2. **Quota Pruning (`saveState`):**
   * On `QuotaExceededError`, strips `find.thumb = null` from oldest-to-newest thumbnails until `setItem` succeeds, emitting `{ type: 'pruned', pruned }`.
   * If storage still fails after stripping every thumbnail, restores all in-memory thumbnails and emits `{ type: 'quota-full' }` without throwing uncaught exceptions.
3. **Field Codex Filtering & Inspection:**
   * Players filter Codex entries by element (`All`, `Bark`, `Leaf`, `Stone`, `Bloom`, `Fungus`) or `Rare+` tier without mutating `state.finds`.
   * Clicking any specimen card opens a full detail modal showing artwork/photo, rarity, XP gain, date, and classification metadata (`method`, `aiLabel`, `aiScore`).
4. **Offline App Shell (`sw.js` + `manifest.json`):**
   * Pre-caches `./`, `./index.html`, `./styles.css`, `./game-logic.js`, `./manifest.json`, and `./icons/*` under `verdant-knight-shell-v2`.
   * Uses network-first with cache fallback for HTML navigations so fresh deployments take effect immediately online while remaining offline-resilient, and stale-while-revalidate for static assets.

## Edge Cases

* **If `localStorage` contains malformed JSON or invalid fields**: `loadSave` catches errors and returns `null`, keeping the Title Continue button safely disabled rather than crashing on boot.
* **If a legacy `v1` save has no `streak` or `trialsCompleted` keys**: `validateSaveData` accepts and populates default values cleanly so existing players never lose progress on upgrade.
* **If a save tampers `equipped.bark = 3` while `elements.bark.level = 1`**: `validateSaveData` rejects the save (`null`).

## Acceptance Criteria

* **GIVEN** a legacy `v1` save exported prior to the Trail Streak / Trials update, **WHEN** passed to `validateSaveData()`, **THEN** it validates cleanly and initializes `streak` and `trialsCompleted`.
* **GIVEN** a save payload with `equipped.stone = 2` and `elements.stone.level = 1`, **WHEN** passed to `validateSaveData()`, **THEN** it returns `null`.
* **GIVEN** a `QuotaExceededError` on `storage.setItem`, **WHEN** `saveState()` runs with 2 thumbnails, **THEN** the oldest thumbnail is pruned first, the newest survives, and `{ type: 'pruned', pruned: 1 }` is emitted.
