# Changelog

## 3.2.0

### Fixed
* All 45 Herbarium plates can now be found by photograph. With recognition on, v3.1 could only give 29.
* One damaged field no longer discards a whole save. It is repaired, and the original is kept for download.
* A fight, delve or Pantheon run survives a page reload.
* Updates can no longer mix files from two releases, or delete the downloaded recognition model.
* Recognition works offline after its download, including the runtime it needs.
* Weaken lasts as long as it says, a dodge avoids Poison and Weaken, and a foe's shown move is what it does.
* "Give Up" in the Focus Grove no longer misses taps while the timer runs.
* Save export in the Android app writes a file instead of only saying so.
* Keyboard focus stays out of the game behind a dialog and returns afterwards. Arrow keys move between tabs.

### Changed
* The recognition model is downloaded only after you agree.
* Without the model you name your own find. The old colour guess was right 8 times in 24.
* Rare and legendary plates need a rare or legendary roll, and new plates are favoured.
* Road-event spoils are paid when the Vanguard falls, and six rematches a day give rewards.
* Importing a save over an existing knight asks first.
* On phones, streak and shards are visible and the battle controls sit higher.
* Scripts and styles moved to `src/`, and the browser tests play the real game in CI.
