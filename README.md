# Journey — Weight & Macro Tracker

A calm, mobile-first, local-only weight and nutrition tracker. No account, no backend — everything lives in your browser's IndexedDB via Dexie.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Dexie.js + `dexie-react-hooks` for reactive local persistence
- Recharts for the weight "trail" chart and calorie history
- `vite-plugin-pwa` for installability (add to home screen on mobile)

## Getting started

```bash
npm install
npm run dev
```

Open the printed local URL on your phone (same network) or in a desktop browser resized to mobile width. To install as an app, open it in Chrome/Safari on mobile and use "Add to Home Screen."

```bash
npm run build      # production build to /dist
npm run preview    # serve the production build locally
```

## Project structure

```
src/
  db/db.ts          Dexie schema: weights, foods, profile tables
  types.ts           Shared TypeScript types
  lib/util.ts         Date helpers, unit conversion, moving average, streak calc
  components/
    BottomNav.tsx      Mobile tab bar (Today / Log / History / Settings)
    TrailChart.tsx      Signature weight chart, styled as a trail elevation profile
    ProgressRing.tsx    Circular macro/calorie progress indicator
    StatCard.tsx         Small metric tile
  pages/
    Dashboard.tsx       Today's summary: current weight, 7-day trail, macro rings, today's food log
    LogPage.tsx           Weight + food entry (toggle), designed for <3 taps
    History.tsx           7d/30d/90d/all trend views for weight and calories
    Settings.tsx           Profile, goals, targets, units, JSON/CSV export, clear data
```

## Data model (Dexie)

- **weights**: `{ id, date, weightKg, note?, createdAt }` — always stored in kg; converted for display based on the unit preference in settings.
- **foods**: `{ id, date, meal, name, calories, protein, carbs, fat, createdAt }`
- **profile**: single row — `{ unit, startingWeightKg?, goalWeightKg?, heightCm?, calorieTarget, proteinTarget, carbsTarget, fatTarget }`

## Design notes

The visual language is built around the app's name: the weight chart ("TrailChart") is drawn as a trail elevation profile rather than a generic line chart — a filled moss-green area with a darker 7-day moving-average line, and a dashed amber goal line, so weight is framed as terrain you're moving through rather than a score to be judged. Numbers (weight, calories, macros) are set in a monospace face (IBM Plex Mono) to read as data; headings use a display serif (Fraunces) for warmth. There are no red "over target" states — the over-target ring simply switches to the accent amber, not an alarm color.

## Notes for future work

- Food entry is manual-only in this version (no barcode scanning or food database lookup), by design.
- All data is local to the device/browser. Exporting JSON or CSV from Settings is the only way to back it up or move it elsewhere.
- Clearing data in Settings is irreversible — it wipes the `weights` and `foods` tables directly.

#Postgres will be added later
