# The Verdant Knight: Chronicles of the Realm

[![CI](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Offline-first naturalist RPG running in the browser with on-device WebGPU vision inference (Transformers.js + quantized MobileNetV4). Built for the Hacktoberfest Open-Source AI Challenge (Week 1: "Touch Grass").

![The Verdant Knight Walkthrough](docs/assets/demo.gif)

## Demo

* **Live Web App:** [Play The Verdant Knight](https://tahaenasraoui-debug.github.io/Verdant-Knight/)

## Screenshots

| Desktop (`1440x900`) | Mobile (`390x844`) |
| :---: | :---: |
| ![The Verdant Knight Desktop](docs/assets/desktop.png) | ![The Verdant Knight Mobile](docs/assets/mobile.png) |

| Forge Your Knight | Wildwood Boss Battle |
| :---: | :---: |
| ![Forge Your Knight](docs/assets/forge.png) | ![Wildwood Boss Battle](docs/assets/battle.png) |

| Sanctuary Hearth Allies & Charm Shop |
| :---: |
| ![Campfire NPCs & Charms](docs/assets/npcs.png) |

## Overview

Photograph bark, foliage, stones, flowers, or fungi on a walk; the on-device vision model classifies the specimen locally, unlocks plates in a 45-entry **Silhouette Herbarium**, earns **Amber Shards** and fills your **Botanical Satchel**, brews **Campfire Alchemy** elixirs, outfits your knight with 12 socketable **Charms** and a reforged blade, plants concentration saplings in a live **Focus Grove** that grows your outer **Living Forest**, and drives multi-node **Regions of Aethelgard** RPG delves inside an evolving **Sanctuary Glade**.

## Gameplay Loop & Systems

* **Field Lens vs. Camp Forage (Anti-Cheese Protected):**
  * **Field Lens Harvest:** Camera captures earn `+25%` Field Lens XP, `+15%` AI Match bonus when MobileNetV4 matches a nature class, WIS-scaled Rare/Legendary odds, Botanical Satchel charges, **Amber Shards**, and increment your **Trail Variety Streak**. An 8x8 perceptual average-hash detects duplicate frames taken the same day and awards reduced `35%` Field Study XP.
  * **Camp Forage:** Works offline anywhere at `60%` XP, capped at `3` charges per day (`2` Field Lens captures replenish `+1` Forage charge).
* **Focus Grove (Living Concentration Forest):**
  * Pick one of 5 elemental species (`Elder Oak`, `Whisper Pine`, `Rune Cedar`, `Sakura Blossom`, `Lantern Morel`) and a `5m` to `60m` focus timer. Watch your sapling sprout across 4 growth stages inside the **Sanctuary Glade**, harvest it when the timer finishes for bonus XP, Amber Shards, and Satchel charges, and watch permanent trees, bioluminescent toadstools, moss lanterns, and fireflies populate the full-viewport **Living Forest** backdrop around the app (or leave a dry snag if you abandon early).
* **Regions of Aethelgard & 4-Node RPG Delves (`rpg-lore.js`, `expedition-logic.js`):**
  * Journey across five interconnected regions (`Briar Crossing`, `Granite Gate`, `Moonlit Glade`, `Spore Hollow`, and `Canopy Crown`), each structured as a 4-node delve: a **Road Event** with elemental Stat Checks, a **Vanguard Skirmish** with carried HP and Soul, a 3-choice **Wayfarer Sanctuary Bench** (Full Heal, +3 Soul Meditation & Lore unlock, or Amber Cache), and a **Region Guardian** boss (`Briar Thornhound`, `Moss Granite Golem`, `Moonlit Moth Wraith`, `Sporecap Wyrm`, and `Elder Antler Guardian`), plus a daily rotating **Wildwood Hunt**.
* **Spirit Vessel, 12 Charms & Charm Notches Bench:**
  * Generate **Soul** (`0-6` Vessel pips) on Strikes during combat and channel it into **Focus Soul** (mid-battle healing & ailment cleanse) or **Weald-Blast** (guard-piercing Soul strike). Unlock all 12 charms (`Wayward Compass`, `Soul Catcher Charm`, `Stalwart Bark-Shell`, `Mothwing Cloak`, `Pale Monarch Seal`, `Spore Shroom Bell`, `Quick Focus Amber`, `Ranger's Grey Mark`, `Songseed Acorn`, `Thorns of the Bough`, `Dreamshield Petal`, `Sylvan Kingsoul`) and balance builds inside your **Charm Notches Bench** (`4` to `10` Notches as seals and Focus trees grow).
* **Sanctuary Hearth NPCs, Blade Reforging, 15 Lore Tablets & Epilogue Oaths:**
  * Talk through 3-chapter arcs with **Alden the Grey** (64x64 pixel portrait, Charm Shop & road guide), **Veyra the Moss-Smith** (5-rank **Blade Reforging Anvil** up to `Ancient Sylvan Edge (+10 ATK)` using Amber Shards and Satchel charges), and **Orin the Dream-Keeper** (Focus Grove & Herbarium dream milestones). Discover 15 numbered **Lore Tablets** in the Codex and swear one of three permanent **Epilogue Oaths** upon crowning Region V.
* **Daily Retention Loop, 45-Plate Herbarium & Campfire Alchemy:**
  * Complete three deterministic **Daily Field Bounties** seeded per calendar day (`YYYY-MM-DD`) plus a **Walk Streak Calendar** with a forgiving 1-day **Campfire Rest Grace**, collect 45 distinct pixel botanical species (9 per element), brew 4 Campfire recipes (`Heartwood Tonic`, `Briarvenom Draught`, `Ironstone Brew`, `Sunpetal Dew`), and customize branching Tier I+ combat perks per element.
* **Evolving Sanctuary Glade & Keepsakes:**
  * Your campsite visibly evolves from a Mossy Campfire to an Elder Flowering Glade, attracting animated companions (`Grove Fireflies`, `Hearth Red Fox`, `Lantern Barn Owl`, `Elder Forest Fawn`), with 1-tap **Walk Chronicle PNG** export and **JSON Save Export/Import**.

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

* **Download Standalone APK (`v2.1.0`, `com.verdantknight.game`):** [verdant-knight.apk](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases/download/v2.1.0/verdant-knight.apk) (or browse [GitHub Releases](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases))
* **Build Locally from Source:** Requires JDK + Android SDK platform 35 & build-tools (`android/build-apk.sh`):

```bash
bash android/build-apk.sh
# Outputs signed dist/verdant-knight.apk
```

You can also install **The Verdant Knight** as an offline-capable Progressive Web App (PWA):

1. Open the [Live Web App](https://tahaenasraoui-debug.github.io/Verdant-Knight/) in Chrome or Firefox on Android while connected so the app shell (`sw.js`), icons, and model weights (~15 MB) can cache locally.
2. Tap **Add to Home Screen** (or **Install App**) in your browser menu.
3. Grant camera permissions when harvesting specimens; the color-heuristic lens and Forage Mode continue to work offline even without cached model weights.

## Key Technical Features

* **Stardew x Terraria 16-Bit Pixel RPG Interface:** Nine-slice carved honey-oak and dark cedar wooden borders (`styles.css`), square inventory/skill slots, live 60fps virtual-pixel Sanctuary Glade, Battle Arena, and full-viewport Living Concentration Forest canvas (`pixel-world.js`), full-body `64x64` Hero sprites (`art/px-hero-*.png`), `64x64` Stardew-style dialogue & NPC portraits (`art/px-portrait-*.png`, `art/px-npc-*.png`), chroma-keyed boss sprites (`art/px-boss-*.png`), deep twilight woodland canopy & day/night glades (`art/px-forest-canopy.png`, `art/px-glade-*.png`), and self-hosted pixel typography (`Pixelify Sans`, `Silkscreen`, `Plus Jakarta Sans` in `fonts/`).
* **Modular 16-Bit Sprite & Atlas Engine (`pixel-art.js`):** Full-body `64x64` animated class Heroes with customizable Heraldry Pennant banners, finials, trail sigils, and orbiting Tier I-III relic sparks; crisp 16x16 pixel UI/charm/companion icons; 45 color and silhouette Herbarium botanical plates; and an offscreen `640x380` Walk Chronicle PNG postcard renderer.
* **Client-Side Open-Weight Vision Model:** Evaluates photos using quantized **MobileNetV4** (`onnx-community/mobilenetv4_conv_small.e2400_r224_in1k`) loaded dynamically on game entry via **Transformers.js v3** and **WebGPU** (with WASM fallback and an offline HSV color-heuristic fallback). Zero photos or telemetry leave the device.
* **Tactile Feedback & Retro Chiptune SFX:** Web Audio API synthesized combat/camp/discovery sound effects, haptic shutter pulses, and reduced-motion/background-tab support.
* **Offline-First Shell & Persistence:** Service Worker (`sw.js`, `verdant-knight-shell-v7`) caching scripts, fonts, icons, and pixel sprites with network-first HTML navigation, plus validated `localStorage` saves, legacy `v1`/`v2` auto-normalization (including `forest` & `rpg` state), oldest-thumbnail pruning on `QuotaExceededError`, and JSON Save Export/Import.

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
```

## Architecture & Stack

* **Static App Shell:** Zero-build `index.html`, `styles.css`, `game-logic.js`, `rpg-lore.js`, `expedition-logic.js`, `pixel-art.js`, `pixel-world.js`, `manifest.json`, `sw.js`, `icons/`, `fonts/`, and `art/`
* **Runtime & AI Pipeline:** [Transformers.js v3](https://github.com/huggingface/transformers.js) (`@huggingface/transformers`, loaded dynamically)
* **Model Backbone:** `onnx-community/mobilenetv4_conv_small.e2400_r224_in1k`
* **Graphics & Audio:** Live 16-bit HTML5 Canvas engine (`pixel-world.js`, `pixel-art.js`), quantized pixel portraits & boss sprites (`art/`), and Web Audio API procedural chiptune sound effects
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
   ```

4. Open a Pull Request describing what changed and why (include screenshots or a GIF for UI changes, and link any related issue).

Preserve the offline-first, zero-build static web architecture.

## License

This project is open-source and available under the [MIT License](LICENSE).
