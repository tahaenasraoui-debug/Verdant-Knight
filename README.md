# The Verdant Knight: Songs of Aethelgard

[![CI](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/ci.yml)
[![Deploy to GitHub Pages](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml/badge.svg)](https://github.com/tahaenasraoui-debug/Verdant-Knight/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A pixel-art RPG you play by going for a walk. Photograph bark, leaves, stones, flowers and fungi; each find fills a 45-plate Herbarium and trains your knight for the five Guardians of Aethelgard.

It runs in the browser and as an Android app, works offline, and recognises photos on your own device. There is no account, no server and no tracking.

**[Play it in your browser](https://tahaenasraoui-debug.github.io/Verdant-Knight/)** or [download the Android APK](https://github.com/tahaenasraoui-debug/Verdant-Knight/releases/latest/download/verdant-knight.apk).

![A walk through the game](docs/assets/demo.gif)

| Phone | Desktop |
| :---: | :---: |
| ![The Trail on a phone](docs/assets/mobile.png) | ![The Trail on a desktop](docs/assets/desktop.png) |

| World Atlas | Battle |
| :---: | :---: |
| ![World Atlas](docs/assets/map.png) | ![Battle against a Guardian](docs/assets/battle.png) |

| Create your knight | Campfire allies |
| :---: | :---: |
| ![Knight creation](docs/assets/forge.png) | ![Campfire allies and charm shop](docs/assets/npcs.png) |

Built for the Hacktoberfest Open-Source AI Challenge, Week 1: "Touch Grass".

## How it plays

1. **Walk and photograph.** Each find earns XP, Amber Shards and a charge for one of five battle skills. Varying what you photograph builds a streak. Three Camp Forages a day cover bad weather, at 60% XP.
2. **Prepare.** Spend finds on elixirs, gear, 12 charms and a better blade.
3. **Fight.** Each region is a road event, a vanguard, a rest and a Guardian. Foes show their next move, so fights are about answering it. After that comes the Pantheon, all five Guardians in a row.

| Find | Stat | What it helps |
| :--- | :--- | :--- |
| Bark and timber | DEF | Armour and health |
| Leaves and needles | DEX | The Gale Slash skill and DEX checks on the road |
| Stones and minerals | STR | Weapon damage |
| Flowers and berries | WIS | Better odds of rare finds |
| Fungi, moss and lichen | END | Health and a longer streak |

There is also a Focus Grove, a 5 to 60 minute timer that grows a tree in your camp.

## Photo recognition

The lens compares each photo with 15 kinds of natural find and 15 everyday things such as desks, mugs and people, using [MobileCLIP-S0](https://huggingface.co/Xenova/mobileclip_s0) through [Transformers.js](https://github.com/huggingface/transformers.js). It runs on WebGPU, or WebAssembly where that is missing.

* **It asks first.** The model is one download of 25 to 50 MB, from Hugging Face and jsDelivr. After that it works offline.
* **It is optional.** Without it the lens asks what you found, and you name it, without the 15% recognition bonus.
* **Photos stay on the device.** Only a small thumbnail is kept, in your browser's storage.

Checked on 33 lead photos from Wikipedia articles, using the WebAssembly version:

| | With the model | v3.1's offline colour guess (removed) |
| :--- | :---: | :---: |
| Natural finds put in the right group | 21 of 24 | 8 of 24 |
| Other objects turned away | 9 of 9 | 3 of 9 |

This is a small set of clear photos, so expect more mistakes on a real trail. The model picks the group, such as "wild mushroom". The exact plate is a game roll within that group, so do not use it to identify plants or fungi, and never to decide what is safe to eat.

## Run it

There is nothing to build or install. Serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. The tests need only Node 22 or newer; the browser tests also need Chrome or Chromium, and are skipped locally if it is missing.

```bash
node --test
```

To build the Android app you need a JDK, Android platform 35 and build-tools. The APK is written to `dist/`.

```bash
bash android/build-apk.sh
```

## How it is built

Plain ES modules, Canvas and Web Audio, with no dependencies in the repository.

| Path | What it holds |
| :--- | :--- |
| `src/game-logic.js`, `src/expedition-logic.js`, `src/rpg-lore.js` | Rules, saves, combat and story. No page access, so they are tested directly. |
| `src/app.js`, `src/ui-map.js`, `src/ui-lens.js` | Screens and input |
| `src/vision-engine.js`, `src/vision-prompts.js` | The photo model and its precomputed text embeddings |
| `src/pixel-art.js`, `src/pixel-world.js`, `src/audio-engine.js` | Sprites, living scenes and music |
| `sw.js` | Offline support. Each release is cached whole, and an update waits until you accept it. |
| `tests/` | Rule tests, release checks, and `tests/e2e/`, which plays the game in Chrome |

[`DESIGN.md`](DESIGN.md) covers the visual rules, [`docs/design/`](docs/design/systems-index.md) the systems, and [`v3.2-decisions.md`](docs/design/v3.2-decisions.md) why this version changed what it did.

## Known limits

* Saves live in one browser on one device. Use **Export Save** to move or back them up.
* In the Android app, saving a file needs Android 10 or newer.
* On Android, the Focus Grove alert only arrives while the system keeps the app alive.
* The game trusts the player. Saves can be edited, and offline finds are named on your honour.

## Contributing

Issues and pull requests are welcome. Please open an issue before a large change, keep each pull request to one thing, run `node --test`, and include a screenshot for visual changes. For a release, raise the version in `src/game-logic.js`, `sw.js` and `android/AndroidManifest.xml`; the tests check that they match.

## License

[MIT](LICENSE)
