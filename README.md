# ox_inventory Redesign

A new UI for [ox_inventory](https://github.com/overextended/ox_inventory) by **AL-Studios**. Free.

Only the UI is changed. The Lua is the same as the original ox_inventory 2.48.1, so your items, shops, stashes, framework and every script that uses ox_inventory keep working.

<p>
  <img src=".github/images/01-stash.jpg" width="49%" alt="Player inventory and a stash">
  <img src=".github/images/02-shop.jpg" width="49%" alt="Shop">
</p>

## Features
- Your inventory on the left with the Use / Give / Close bar under it, the other inventory (ground, stash, trunk, shop) on the right, both turned slightly toward the player
- Search box in both panels to find items by name
- Keycap look: full slots are dark keys that turn light when hovered, empty slots are sunken with a faint plus, hotkeys 1–5 are small paper keys
- Rarity shows as a coloured edge (uncommon, rare, legendary)
- Weight bar turns orange at 80% and red when full
- Item notifications slide in, show how long they stay, and are coloured by type (added, removed, equipped)
- Fixes a stock bug where the wrong notification card animated out when several were on screen
- Light on performance: no blur, no animations running in the background, nothing runs every frame
- One colour in `web/build/assets/noir.css` changes the whole UI
- Geist font from Google Fonts, falls back to the included Inter when offline

<p>
  <img src=".github/images/03-notifications.jpg" width="49%" alt="Item notifications">
  <img src=".github/images/04-search.jpg" width="49%" alt="Searching the inventory">
</p>

## Installation
**Full resource (recommended)**
1. Download the latest release (or the repo) and stop your server.
2. Replace your `ox_inventory` folder with this one. The folder **must be named `ox_inventory`**, so rename it if it's called `ox_inventory-redesign-main` or similar.
3. Keep your own `data/` files (items, shops, stashes and so on) if you have changed them.
4. Start the server.

**UI only (keep your own ox_inventory 2.48.x)**
1. Copy the `web/build` folder over the `web/build` folder in your ox_inventory.
2. Add `'web/build/assets/fonts/*.woff2',` to the `files { }` list in `fxmanifest.lua`.
3. Optional: add `"ui_search"` and `"ui_no_results"` to your locale file (see `locales/en.json`). Without them the search box uses English.
4. `restart ox_inventory`

The UI is built on the compiled 2.48.1 web build. Other versions may change the compiled code, so use the full resource if you are on a different version.

## Settings
Everything is at the top of `web/build/assets/noir.css`:

| Setting | What it does |
|---|---|
| `--accent-rgb` | Accent colour, format `R G B` with no commas (default `246 201 69`, yellow) |
| `--tilt` | How much the panels turn toward the player. `0deg` makes them flat and is a little lighter |
| `--slot-w` | Slot size. The whole UI scales with it |
| `--rows` | How many rows are visible before the grid scrolls |

Then `restart ox_inventory`.

## Requirements
- [ox_lib](https://github.com/overextended/ox_lib)
- [oxmysql](https://github.com/overextended/oxmysql)
- A supported framework (ox_core, esx, qbox, nd_core), same as the original

## Credits and licenses
- ox_inventory © Overextended, GNU GPL v3 (see [`LICENSE`](LICENSE)). This redesign is a modified version and is released under the same license.
- Geist font by Vercel, SIL Open Font License 1.1 (loaded from Google Fonts)
- Inter font by Rasmus Andersson, SIL Open Font License 1.1 (see [`web/build/assets/fonts/LICENSE.txt`](web/build/assets/fonts/LICENSE.txt))
- UI design and code in `web/build/assets/noir*` and the UI hooks in `web/build/assets/index.js`: AL-Studios

More free scripts: [al-studios.store](https://al-studios.store) · [Discord](https://discord.gg/udrjhGT4H3)
