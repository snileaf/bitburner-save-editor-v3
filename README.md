# Bitburner Save Editor v3

Try it online: [snileaf.github.io/bitburner-save-editor-v3](https://snileaf.github.io/bitburner-save-editor-v3/)

An expanded save editor built for [Bitburner](https://github.com/bitburner-official/bitburner-src) v3.x, forked from [Marcinator2/bitburner-save-editor-v2](https://github.com/Marcinator2/bitburner-save-editor-v2) and originally based on the archived project by [Redmega](https://github.com/Redmega/bitburner-save-editor).

## Usage

Open the editor, upload or drag-and-drop your exported Bitburner save file (`.json`, `.json.gz`, or `.gz` backups are all supported), edit any values you want, and click the download icon in the header to export your modified save in the same format as the original.

In-game script editing is intentionally omitted since Bitburner already provides a built-in script editor and Remote API. All scripts, text files, and unrecognized save keys are preserved untouched when exporting.

## Features

### Supported Tabs

| Tab | What You Can Edit |
|---|---|
| **Player** | Money, all 7 skills (auto-recalculates XP with BitNode multipliers and syncs v3 `persistentIntelligenceData`), Karma, Entropy, People Killed, HP/Max HP, City, Playtimes, Stock Market API unlocks, Home `.exe` program toggles, and Augmentations |
| **Bonus Time** | Central hub for `storedCycles` across Gang, Gang Territory, Corporation, Bladeburner, Stanek's Gift, Stock Market, IPvGO, Darknet, and every Sleeve, with duration formatting, hour inputs, quick presets (`+1h`, `+6h`, `+24h`, `+7d`, `Zero`), bulk apply, and Export Bonus cooldown reset |
| **BitNode & SFs** | Active BitNode (`BN1` to `BN15`), Owned Source Files (`SF-1` to `SF-15`, including uncapped `BN12` levels), all `bitNodeOptions` challenge flags, `intelligenceOverride`, and `sourceFileOverrides` |
| **Sleeves** | Add/remove sleeves (up to 8), `sleevesFromCovenant`, Memory, Sync, Shock, City, HP, Bonus Time, all 7 skills, installed sleeve augmentations, and bulk max/recovery actions |
| **Achievements** | All 109 Bitburner v3 achievements with names, descriptions, category filters, search, custom ID input, **Unlock Achievable (108)** (skips `UNACHIEVABLE`), **Unlock All (109)**, and all 11 Source-File -1 Exploits |
| **Hacknet** | Hash Manager (stored hashes, capacity, all 11 hash upgrades), Hacknet Servers (`BN9`/`SF9` level, RAM, cores, cache, auto capacity sync, and bulk editing), and standard Hacknet Nodes |
| **Servers** | Category filters (Network, Owned, Hacknet, Darknet), Root, Backdoor, RAM (power-of-2 dropdown from `0` to `1,048,576 GB`), CPU cores, Money/Max Money, Security, Required Hacking Level, open ports (`SSH`, `FTP`, `SMTP`, `HTTP`, `SQL`), and bulk actions for owned and network servers |
| **Factions** | All factions (including unvisited), Reputation, Favor, Joined/Invited toggles, Discovery state, Faction Rumors (`JSONSet`), search/sort, and bulk rep/favor controls |
| **Companies** | All Bitburner companies (even when `CompaniesSave` is empty), Reputation, Favor, active job assignments (`PlayerSave.jobs`), search, and bulk setters |
| **Stock Market** | Market `storedCycles` and `ticksUntilCycle`, Bullish/Bearish outlook toggle, Price, Volatility, Outlook Magnitude, Long/Short shares and average prices, and bulk market controls |
| **Gang** | Respect, Wanted Level, Bonus & Territory Cycles, Warfare toggles, inline member stats/names, bulk Ascension Points and full gear/augmentations, plus editable All Gangs territory and power (with 1-click 100% territory) |
| **Corporation** | Name, Funds, `storedCycles`, Shares, Dividend Rate, Share Sale Cooldown, Public/Private status, Upgrades (with bulk setter), Unlocks (with Unlock All), and Division stats (Research, Awareness, Popularity, Production Mult, AdVerts) |
| **Bladeburner** | Rank, Skill Points, Stamina, BlackOps completed, `storedCycles`, City, Skill levels (with bulk setter), City Chaos/Comms/Population, and Contract/Operation counts and levels |
| **Stanek's Gift** | Stored cycles, bonus charging toggle, and per-fragment charge editing (`numCharge`, `avgCharge`) with bulk charge boost |
| **IPvGO** | Stored cycles, `moveOrCheatViaApi` toggle, cheat counter reset, and per-opponent stats (wins, losses, streaks, nodes, node power, and v3 faction rep) |
| **Darknet** | Bitburner v3 `DarknetSave` bonus cycles and Heartbleed flag, plus full `DarknetServer` node editor (passwords, hints, models, depth, cracked state, stasis links, RAM, blocked RAM) and bulk actions |
| **Infiltrations** | Floor counter and last change timestamp editor |
| **Aliases / Global Aliases** | View, edit, delete, and add terminal aliases |
| **Settings** | Searchable and categorized game settings, toggles, UI styles, Monaco editor options, and visual theme color pickers |
| **Export Bonus & Version** | Export bonus timestamp editor and save format version display |

### Augmentations

The Player tab includes a full augmentation manager:
- Enable or disable individual augmentations via checkboxes (plus custom augmentation entry)
- **Enable all** and **Disable all** buttons
- **NeuroFlux Governor** stackable level input
- Search and **Show all** toggle (defaults to installed and queued augmentations)
- **Install Queued Now** and **Clear Queue** actions for purchased-but-uninstalled augmentations

### File Formats & Safe Round-Tripping

- **Bitburner v2 / v3** (plain JSON): default modern format
- **Bitburner v1** (base64-encoded JSON): legacy format
- **Gzip backups** (`.gz` / `.json.gz`): auto-detected on upload and recompressed on download
- **BitNode-aware export naming**: downloaded filenames reflect your current edited `bitNodeN`
- **v3 data safety**: preserves `JSONMap`/`JSONSet` wrappers, `DarknetSave`, `InfiltrationsSave`, scripts, text files, and any future save keys intact

### `EditSaveFile` Exploit Toggle

The `EditSaveFile` Source-File -1 exploit is applied automatically when loading a save that does not have it yet. If you prefer to export without it, uncheck **EditSaveFile Exploit** directly in the top header (or toggle any exploit in the **Achievements** tab).

## Tech Stack

- [Vite](https://vitejs.dev/) + [React 19](https://react.dev/) + [TypeScript 5](https://www.typescriptlang.org/)
- [MobX](https://mobx.js.org/) for reactive state management
- [Tailwind CSS](https://tailwindcss.com/) for styling

## Development

```bash
npm install
npm run dev
```

Or use the included helper script:

```bash
./start.sh
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Credits

- [Bitburner](https://github.com/bitburner-official/bitburner-src)
- [Marcinator2/bitburner-save-editor-v2](https://github.com/Marcinator2/bitburner-save-editor-v2)
- [Redmega/bitburner-save-editor](https://github.com/Redmega/bitburner-save-editor)