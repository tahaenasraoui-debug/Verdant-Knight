# The Verdant Knight: Songs of Aethelgard

[![CI](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Offline-first naturalist RPG (`v3.1.0`, Songs of Aethelgard) running in the browser and native Android WebView with on-device WebGPU zero-shot vision verification (Transformers.js + MobileCLIP-S0). Built for the Hacktoberfest Open-Source AI Challenge (Week 1: "Touch Grass").

![The Verdant Knight Walkthrough](docs/assets/demo.gif)

## Demo

* **Live Web App:** [Play The Verdant Knight](https://tahaenasraoui-debug.github.io/Verdant-Knight/)

## Screenshots

| Desktop (`1440x900`) | Mobile (`390x844`) |
| :---: | :---: |
| ![The Verdant Knight Desktop](docs/assets/desktop.png) | ![The Verdant Knight Mobile](docs/assets/mobile.png) |

| Interactive Parchment World Atlas | Wildwood Biome Arena & Skirmish |
| :---: | :---: |
| ![Parchment World Atlas](docs/assets/map.png) | ![Wildwood Boss Battle](docs/assets/battle.png) |

| Forge Your Knight | Sanctuary Hearth Allies & Charm Shop |
| :---: | :---: |
| ![Forge Your Knight](docs/assets/forge.png) | ![Campfire NPCs & Charms](docs/assets/npcs.png) |

## Overview

Photograph bark, foliage, stones, flowers, or fungi through the live in-app **Field Lens Viewfinder**; the on-device vision model classifies the specimen locally, unlocks plates in a 45-entry **Silhouette Herbarium**, earns **Amber Shards** and fills your **Botanical Satchel**, brews **Campfire Alchemy** elixirs, outfits your knight with 12 socketable **Charms** (unlocking 4 hidden **Charm Synergies**) and a reforged blade, plants saplings in a real-time seasonal **Focus Grove** that grows your outer **Living Forest**, and drives multi-node **Regions of Aethelgard** delves and the 5-boss **Pantheon of the Old Grove** gauntlet inside an evolving **Sanctuary Glade**.

## Gameplay Loop & Systems

* **Live Field Lens Viewfinder vs. Camp Forage (`ui-lens.js`):**
  * **Field Lens Harvest:** Opens a live in-app camera reticle via `getUserMedia` (with instant photo-picker fallback) using **MobileCLIP-S0** (`vision-prompts.js`) zero-shot comparison against 15 natural foraging categories and 15 non-nature distractors. Verified bark, foliage, stone, bloom, or fungus captures award `+25%` Field Lens XP, `+15%` AI Match bonus, WIS + Seasonal affinity (`+3%`) Rare/Legendary odds, Botanical Satchel charges, **Amber Shards**, and **Trail Variety Streak** stacks, while random indoor items, people, walls, or blank frames are rejected cleanly with zero rewards. An 8x8 perceptual average-hash detects duplicate frames taken the same day and awards reduced `35%` Field Study XP.
  * **Camp Forage:** Works offline anywhere at `60%` XP, capped at `3` charges per day (`2` Field Lens captures replenish `+1` Forage charge).
* **Real-Time Seasonal Focus Grove & Android Bridge:**
  * Pick one of 5 elemental species (`Elder Oak`, `Whisper Pine`, `Rune Cedar`, `Sakura Blossom`, `Lantern Morel`) and a `5m` to `60m` focus timer with procedural rain/campfire/owl soundscapes. Watch your sapling sprout across 4 growth stages inside the **Sanctuary Glade**, watch permanent trees, bioluminescent toadstools, moss lanterns, snow/petals/autumn leaves, and fireflies populate the full-viewport **Living Forest** across real calendar seasons (`Spring`, `Summer`, `Autumn`, `Winter` or Sanctuary Settings override), and keep Android screens awake + alert on backgrounding via **Deep Focus**.
* **Interactive Parchment Map, 5 Biome Arenas & 4-Node Delves (`ui-map.js`, `rpg-lore.js`, `expedition-logic.js`):**
  * Chart an interactive SVG parchment **Map of Aethelgard** across five interconnected regions (`Briar Crossing`, `Granite Gate`, `Moonlit Glade`, `Spore Hollow`, and `Canopy Crown`), each structured as a 4-node delve: a **Road Event** with elemental Stat Checks, a **Vanguard Skirmish** featuring dedicated `64x64` skirmish mobs (`Bramble Stalker`, `Granite Sentinel`, `Silver Moth-Shade`, `Mycelial Creeper`, `Hollow Root-Warden`) inside custom `480x168` **Biome Battle Arenas**, a 3-choice **Wayfarer Sanctuary Bench**, and a **Region Guardian** boss with dramatic **Phase 2 (`<= 50%` HP)** transformations, plus a daily rotating **Wildwood Hunt**.
* **Pantheon of the Old Grove, Soul Vessel & Charm Synergies:**
  * Generate **Soul** (`0-6` Vessel pips) on Strikes to channel **Focus Soul** or **Weald-Blast**, outfit your knight with 12 charms across **Charm Notches** (`4` to `10`) to trigger 4 **Charm Synergies** (`Toxic Bloom`, `Shadow Siphon`, `Iron Bramble`, `King's Reckoning`), and test master builds inside the 5-boss **Pantheon of the Old Grove** gauntlet with optional Seals (`Binding of Fasts`, `Binding of Charms`, `Binding of Guardians`).
* **Clickable Hearth NPCs, Blade Reforging, 15 Lore Tablets & Epilogue Oaths:**
  * Click **Alden the Grey** (Charm Shop & road guide), **Veyra the Moss-Smith** (5-rank **Blade Reforging Anvil** up to **`Pure Sylvan Dawnblade (+20 ATK)`**), or **Orin the Dream-Keeper** directly around the Sanctuary campfire or in the NPC panel to progress 3-chapter quests, uncover 15 **Lore Tablets**, and swear one of three permanent **Epilogue Oaths**.
* **Daily Retention Loop, 45-Plate Herbarium & Campfire Alchemy:**
  * Complete three deterministic **Daily Field Bounties** seeded per calendar day (`YYYY-MM-DD`) plus a **Walk Streak Calendar** with a forgiving 1-day **Campfire Rest Grace**, collect 45 distinct pixel botanical species (9 per element), brew 4 Campfire recipes (`Heartwood Tonic`, `Briarvenom Draught`, `Ironstone Brew`, `Sunpetal Dew`), and customize branching Tier I+ combat perks per element.
* **Evolving Sanctuary Glade, Procedural Soundtrack & Keepsakes (`audio-engine.js`):**
  * Your campsite evolves from a Mossy Campfire to an Elder Flowering Glade with animated companions (`Grove Fireflies`, `Hearth Red Fox`, `Lantern Barn Owl`, `Elder Forest Fawn`), scene-reactive Web Audio retro chiptune themes (`Title`, `Sanctuary`, `Focus`, `Delve`, `Battle`, Phase 2 rush), a **Sanctuary Settings & Offline AI Pre-Cache** modal, 1-tap **Walk Chronicle PNG** export, and **JSON Save Export/Import**.

Full system specifications and visual design rules live in [`DESIGN.md`](DESIGN.md) and [`docs/design/systems-index.md`](docs/design/systems-index.md).

## The Naturalist Stat Matrix

| Specimen Category | Primary Stat | Equipment Tiers (Lv 2 / 4 / 7) | Passive / Lore Role |
| :--- | :--- | :--- | :--- |
| **Bark & Timber** | **DEF (Defense)** | Bark Greaves, Ironwood Cuirass, Ancient Sylvan Plate | Armor & fortification (`+4 / +8 / +12`) |
| **Foliage & Needles** | **DEX (Agility)** | Leaf Wraps, Briar Hood, Wind-Runner Mantle | Cloaks & wraps (`+4 / +8 / +12`) |
| **Stones & Minerals** | **STR (Strength)** | Flint Dagger, Basalt Mace, Granite Greatsword | Weapons (`+4 / +8 / +12`) |
| **Flowers & Berries** | **WIS (Wisdom)** | Dandelion Charm, Amber Amulet, Bloom-Rune Circlet | Raises Rare/Legendary Lens luck |
| **Fungi, Moss & Lichen** | **END (Endurance)** | Lichen Sash, Mycelium Shield, Spore-Mother Aegis | Expands max Trail Variety Streak cap |

## Android Installation (Signed APK & PWA)

* **Download Standalone APK (`v3.1.0`, `com.verdantknight.game`):** [verdant-knight.apk](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases/download/v3.1.0/verdant-knight.apk) (or browse [GitHub Releases](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases))
* **Build Locally from Source:** Requires JDK + Android SDK platform 35 & build-tools (`android/build-apk.sh`):

```bash
bash android/build-apk.sh
# Outputs signed dist/verdant-knight.apk
```

Native APK features powered by `MainActivity.java` (`VerdantBridge`): interactive WebView camera (`RESOURCE_VIDEO_CAPTURE`) permission grant, Focus Grove `FLAG_KEEP_SCREEN_ON` toggle, `focus_grove` Android notifications, and Deep Focus app-backgrounding alerts.

You can also install **The Verdant Knight** as an offline-capable Progressive Web App (PWA):

1. Open the [Live Web App](https://tahaenasraoui-debug.github.io/Verdant-Knight/) in Chrome or Firefox on Android while connected so the app shell (`sw.js`), icons, and MobileCLIP-S0 vision weights (~23 MB WebGPU / ~45 MB WASM) can cache locally (or trigger **Pre-Cache AI** inside Settings).
2. Tap **Add to Home Screen** (or **Install App**) in your browser menu.
3. Grant camera permissions when harvesting specimens; the color-heuristic lens and Forage Mode continue to work offline even without cached model weights.

## Key Technical Features

* **Stardew x Terraria 16-Bit Pixel RPG Interface:** Nine-slice carved honey-oak and dark cedar wooden borders (`styles.css`), square inventory/skill slots, live 60fps virtual-pixel Sanctuary Glade with clickable Hearth NPCs (`ALDEN`, `VEYRA`, `ORIN`), 5 custom `480x168` Biome Battle Arenas (`art/px-arena-*.png`), full-viewport seasonal **Living Forest** canvas (`pixel-world.js`), full-body `64x64` Hero sprites (`art/px-hero-*.png`), `64x64` NPC/Hero portraits (`art/px-portrait-*.png`, `art/px-npc-*.png`), chroma-keyed `64x64` Boss & Skirmish Mob sprites (`art/px-boss-*.png`, `art/px-mob-*.png`), and self-hosted pixel typography (`Pixelify Sans`, `Silkscreen`, `Plus Jakarta Sans` in `fonts/`).
* **Modular 16-Bit Sprite, Atlas & Viewfinder Engines (`pixel-art.js`, `ui-map.js`, `ui-lens.js`):** Full-body `64x64` animated Hero canvas rendering with customizable Heraldry Pennant banners; crisp 16x16 pixel UI/charm/companion icons; 45 color and silhouette Herbarium plates; interactive SVG Parchment World Atlas + Pantheon of the Old Grove panels; live `getUserMedia` Field Lens Viewfinder with file fallback; and an offscreen `640x380` Walk Chronicle PNG postcard renderer.
* **Client-Side Zero-Shot Vision Engine (`vision-prompts.js`):** Verifies specimens using Apple's **MobileCLIP-S0** vision encoder (`Xenova/mobileclip_s0`) paired with precomputed compact normalized `Int16` text embeddings (`vision-prompts.js`) loaded dynamically via **Transformers.js v3** and **WebGPU** (with WASM fallback and a texture-gated offline fallback that ignores flat/blank/untextured frames). Zero photos or telemetry leave the device.
* **Procedural Web Audio Soundtrack & Focus Ambience (`audio-engine.js`):** Synthesizes scene-specific melodies (`title`, `sanctuary`, `focus`, `delve`, `battle`, Phase 2 rush), retro combat/discovery SFX, filtered Focus rain/hearth ambience, independent Music/SFX/Ambience toggles, and automatic background-tab suspension.
* **Offline-First Shell & Persistence:** Service Worker (`sw.js`, `verdant-knight-shell-v9`) caching scripts, fonts, icons, and pixel sprites with network-first HTML navigation, plus validated `localStorage` saves, legacy `v1`/`v2` auto-normalization to `v3` (`pantheonBest`, `audioPrefs`, `seasonOverride`, `deepFocus`), oldest-thumbnail pruning on `QuotaExceededError`, and JSON Save Export/Import.

## Quickstart & Local Setup

Because the application uses ES modules, a Service Worker, and WebGPU via browser workers, serve it over HTTP rather than opening `file://`.

```bash
git clone https://github.com/tahaenasraoui-debug/Verdant-Knight.git
cd Verdant-Knight
python3 -m http.server 8000
```

Open `http://localhost:8000` in your browser, then run local checks:

```bash
node --test
node --check sw.js
node --check game-logic.js
node --check rpg-lore.js
node --check expedition-logic.js
node --check pixel-art.js
node --check pixel-world.js
node --check audio-engine.js
node --check ui-map.js
node --check ui-lens.js
node --check vision-prompts.js
```

## Architecture & Stack

* **Static App Shell:** Zero-build `index.html`, `styles.css`, `game-logic.js`, `rpg-lore.js`, `expedition-logic.js`, `pixel-art.js`, `pixel-world.js`, `audio-engine.js`, `ui-map.js`, `ui-lens.js`, `vision-prompts.js`, `manifest.json`, `sw.js`, `icons/`, `fonts/`, and `art/`
* **Runtime & AI Pipeline:** [Transformers.js v3](https://github.com/huggingface/transformers.js) (`@huggingface/transformers`, loaded dynamically)
* **Model Backbone:** `Xenova/mobileclip_s0` (vision encoder + precomputed `vision-prompts.js` embeddings)
* **Graphics, Atlas & Audio:** Live 16-bit HTML5 Canvas engine (`pixel-world.js`, `pixel-art.js`), interactive SVG Map & Pantheon renderer (`ui-map.js`), live viewfinder (`ui-lens.js`), quantized pixel portraits, arenas & sprites (`art/`), and Web Audio API procedural soundtrack/SFX (`audio-engine.js`)
* **Testing:** Node built-in test runner (`node --test`, zero external dependencies)

## Contributing

Contributions, bug reports, and feature suggestions are welcome. For larger changes or new features, please open an issue first to discuss the approach before writing code.

1. Fork the repository and create a branch from `main` (e.g., `git checkout -b fix/short-description` or `feat/short-description`).
2. Keep pull requests focused on a single change and follow [`DESIGN.md`](DESIGN.md) plus the existing code style.
3. Run the local checks before opening a PR:

   ```bash
   node --test
   node --check sw.js
   node --check game-logic.js
   node --check rpg-lore.js
   node --check expedition-logic.js
   node --check pixel-art.js
   node --check pixel-world.js
   node --check audio-engine.js
   node --check ui-map.js
   node --check ui-lens.js
   node --check vision-prompts.js
   ```

4. Open a Pull Request describing what changed and why (include screenshots or a GIF for UI changes, and link any related issue).

Preserve the offline-first, zero-build static web architecture.

## License

This project is open-source and available under the [MIT License](LICENSE).
