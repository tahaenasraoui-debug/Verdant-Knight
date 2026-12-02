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

## Overview

Photograph bark, foliage, stones, flowers, or fungi on a walk; the on-device vision model classifies the specimen locally, maps it to one of five elemental stats, builds your Trail Variety Streak, equips tiered naturalist relics on your illustrated knight, and logs each find in a filterable herbarium Field Codex.

## Gameplay Loop & Systems

* **Field Lens vs. Offline Forage:**
  * **Field Lens Harvest:** Camera captures earn `+25%` Field Lens XP, `+15%` AI Match bonus when MobileNetV4 matches a nature class, WIS-scaled Rare/Legendary odds, and increment a **Trail Variety Streak** when switching elements between harvests.
  * **Offline Forage:** Works anywhere without a camera or cached model weights at `60%` XP and conservative rarity odds.
* **Class Archetypes & Starting Relics:**
  * Each class grants `+15` to its primary stat plus a permanent starting relic passive (`+10%` class-element XP alongside Trial bonuses, Streak Grace, WIS luck shift, or higher streak caps).
* **Wildwood Trials & Quests:**
  * Five escalating **Wildwood Trials** (`Briar Crossing`, `Granite Gate`, `Moonlit Glade`, `Spore Hollow`, and `Crown of the Old Grove`) test your combined stats and equipment tiers to award bonus stat points and permanent **Realm Seals**, paired with 10 progression quests.

Full system specifications and visual design rules live in [`DESIGN.md`](DESIGN.md) and [`docs/design/systems-index.md`](docs/design/systems-index.md).

## The Naturalist Stat Matrix

| Specimen Category | Primary Stat | Equipment Tiers (Lv 2 / 4 / 7) | Passive / Lore Role |
| :--- | :--- | :--- | :--- |
| **Bark & Timber** | **DEF (Defense)** | Bark Greaves, Ironwood Cuirass, Ancient Sylvan Plate | Armor & fortification (`+4 / +8 / +12`) |
| **Foliage & Needles** | **DEX (Agility)** | Leaf Wraps, Briar Hood, Wind-Runner Mantle | Cloaks & wraps (`+4 / +8 / +12`) |
| **Stones & Minerals** | **STR (Strength)** | Flint Dagger, Basalt Mace, Granite Greatsword | Weapons (`+4 / +8 / +12`) |
| **Flowers & Berries** | **WIS (Wisdom)** | Dandelion Charm, Amber Amulet, Bloom-Rune Circlet | Raises Rare/Legendary Lens luck |
| **Fungi, Moss & Lichen** | **END (Endurance)** | Lichen Sash, Mycelium Shield, Spore-Mother Aegis | Expands max Trail Variety Streak cap |

## Android Installation (PWA / WIP Native)

> **Status:** Native Android `.apk` packaging is **planned / work in progress** and is not yet published in [Releases](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases).

You can install **The Verdant Knight** on Android as an offline-capable Progressive Web App (PWA):

1. Open the [Live Web App](https://tahaenasraoui-debug.github.io/Verdant-Knight/) in Chrome or Firefox on Android while connected so the app shell (`sw.js`), icons, and model weights (~15 MB) can cache locally.
2. Tap **Add to Home Screen** (or **Install App**) in your browser menu.
3. Grant camera permissions when harvesting specimens; the color-heuristic lens and Forage Mode continue to work offline even without cached model weights.

## Key Technical Features

* **Illuminated Botanical Grimoire UI:** Sunlit woodland canopy backdrop framing warm parchment-and-vellum folios, an astrolabe Field Lens shutter, pressed herbarium Codex plates, wax-sealed Wildwood Trials, and self-hosted variable typography (`Cinzel`, `Lora`, `Plus Jakarta Sans`, `JetBrains Mono` in `fonts/`).
* **Hand-Painted Archetypes & Illustrated Storybook Knight:** Painted class portraits (`art/class-*.webp`) paired with an interactive layered SVG paper-doll (`avatar-art.js`) featuring skin tones, hairstyles, hair colors, war markings, and live Tier I–III armor, cloaks, weapons, circlets, and fungal shields.
* **Client-Side Open-Weight Vision Model:** Evaluates photos using quantized **MobileNetV4** (`onnx-community/mobilenetv4_conv_small.e2400_r224_in1k`) loaded dynamically on game entry via **Transformers.js v3** and **WebGPU** (with WASM fallback and an offline HSV color-heuristic fallback). Zero photos or telemetry leave the device.
* **Tactile Trail Controls:** Astrolabe shutter control with `navigator.vibrate([100, 50, 100])` haptic pulses, live AI engine status indicator, and on-demand particle bursts that respect `prefers-reduced-motion`.
* **Filterable Herbarium Codex:** Filter specimens by element or `Rare+` tier and open any specimen plate to inspect harvest provenance and AI confidence metadata.
* **Offline-First Shell & Persistence:** Service Worker (`sw.js`, `verdant-knight-shell-v3`) caching scripts, fonts, icons, and artwork with network-first HTML navigation, plus `localStorage` persistence featuring strict schema validation, legacy `v1` save normalization, and automatic oldest-thumbnail pruning on `QuotaExceededError`.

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
node --check avatar-art.js
```

## Architecture & Stack

* **Static App Shell:** Zero-build `index.html`, `styles.css`, `game-logic.js`, `avatar-art.js`, `manifest.json`, `sw.js`, `icons/`, `fonts/`, and `art/`
* **Runtime & AI Pipeline:** [Transformers.js v3](https://github.com/huggingface/transformers.js) (`@huggingface/transformers`, loaded dynamically)
* **Model Backbone:** `onnx-community/mobilenetv4_conv_small.e2400_r224_in1k`
* **Graphics & Audio:** Layered SVG storybook knight renderer (`avatar-art.js`), hand-painted WebP key art & class portraits (`art/`), and Web Audio API procedural sound effects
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
   node --check avatar-art.js
   ```

4. Open a Pull Request describing what changed and why (include screenshots or a GIF for UI changes, and link any related issue).

Preserve the offline-first, zero-build static web architecture.

## License

This project is open-source and available under the [MIT License](LICENSE).
