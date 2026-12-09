<div align="center">

<img src="docs/media/icon.png" alt="Beach Today icon" width="112" height="112" />

# Beach Today

**Find out if today is a good beach day, for a swim or a surf.**

Live waves, wind, water temperature and weather for 65 beaches around the world, turned into one clear score from 0 to 100.

<p>
  <img alt="React 19 and TypeScript" src="https://img.shields.io/badge/React_19-TypeScript-111111?style=flat-square" />
  <img alt="Vite 8" src="https://img.shields.io/badge/build-Vite_8-111111?style=flat-square" />
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-111111?style=flat-square" />
  <img alt="Forecasts from Open-Meteo" src="https://img.shields.io/badge/data-Open--Meteo-111111?style=flat-square" />
  <img alt="Dark and light" src="https://img.shields.io/badge/dark_%26_light-themes-111111?style=flat-square" />
  <img alt="Hosted on Vercel" src="https://img.shields.io/badge/hosted_on-Vercel-1d1d1f?style=flat-square" />
</p>

**[Website](https://ybz-beach-today.vercel.app)** · [Highlights](#highlights) · [Features](#features) · [See it in action](#see-it-in-action) · [How the score works](#how-the-score-works) · [Getting started](#getting-started) · [Architecture](#architecture) · [Deploying](#deploying) · [Roadmap](#roadmap)

<br />

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="docs/media/hero-light.png" />
  <img src="docs/media/hero-dark.png" alt="Beach Today's home page: a field of drifting wave lines at the top, the headline Find a good beach day, a search field with Near me, and the first featured beaches with their swim scores" width="100%" />
</picture>

</div>

<br />

Beach Today is a web app that tells you how good the sea is right now at a beach you care about. It reads the [Open-Meteo](https://open-meteo.com) weather and marine forecasts for that spot, scores every hour for swimming or for surfing, and shows you the score, why it is what it is, the best time to go today, and how the next seven days look. There is no account, no API key and no backend: everything runs in your browser, and your saved beaches stay on your device.

<br />

## Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>One score, explained</h3>
      Waves, water and air temperature, wind, weather and UV become a single score from 0 to 100, with a plain verdict ("Go now. It is a great time to swim."). Open <b>Why this score</b> to see every factor, what it measured and how it scored.
    </td>
    <td width="50%" valign="top">
      <h3>Swim or surf</h3>
      Flip the Swim / Surf switch in the top bar and every score changes with it. Swimming likes calm, warm water; surfing looks at wave size, swell height and period, wind and the swell's angle to the beach.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Best time to go</h3>
      An hour-by-hour chart for today and the next six days, with the best window of daylight hours highlighted. Tap any hour to see its waves, wind, water, air and weather.
    </td>
    <td valign="top">
      <h3>The week ahead</h3>
      A score for each of the next 7 days, the best day called out, and every day opens into its hourly forecast.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Find a beach fast</h3>
      Search by beach, city or country without worrying about accents ("nazare" finds Nazaré), or press <b>Near me</b> to list the beaches within 300 km of you.
    </td>
    <td valign="top">
      <h3>Nothing to sign up for</h3>
      Save beaches with the heart and they're listed under <b>Saved</b> on the home page, kept in your browser. No account, no tracking, no keys.
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <h3>Calm in dark and light</h3>
      Built on the YBZ Design System: black, white and greys, Apple-HIG spacing and the system typeface. Home opens with a quiet field of drifting wave lines (React Bits Waves) and the score counts up on each beach (React Bits CountUp). Choose Dark, Light or Auto in the footer.
    </td>
  </tr>
</table>

<br />

## Features

### Home

- **Wave hero** drawn with WebGL2 (React Bits Waves) that drifts slowly and moves away from your pointer. With *Reduce motion* on, or without WebGL2, it's a still drawing of the same lines.
- **Featured beaches**: Nazaré, Bondi, Malibu, Taghazout, Copacabana and Biarritz, each with its score right now, water temperature and wave height.
- **Saved beaches**: switch the list to **Saved** to see the beaches you've hearted, scored the same way.
- **Search** under the headline, with results as you type and full keyboard control (arrow keys, Enter, Escape).

### A beach

- **Score ring** with the current score, its level (Perfect, Excellent, Great, Good, Fair, Not ideal, Poor) and a one-line recommendation.
- **Best time today**: the best window of daylight hours still ahead, shown right under the score.
- **Why this score**: a short explanation, then every factor with its measured value, its own score out of 100 and a note.
- **Sea state**: a still sketch of waves and swell with their height, period and direction, plus wind speed, gusts and direction.
- **Conditions now**: waves, water, wind, air, UV and swell for the current local hour at the beach.
- **Best time to go**: a 24-bar chart per day for the next 7 days, the best window in solid bars, and details for any hour you pick.
- **Next 7 days**: one row per day with its score, wave height, water and air temperature and weather, the best day marked, and an hourly forecast inside each row.
- **Heart** to save the beach. If your browser blocks storage (private mode, for example), it says the beach is only saved for this visit.

### Finding beaches

- **65 beaches** in Morocco, Portugal, Spain, France, Italy, Greece, the United Kingdom, the United States, Mexico, Brazil, Australia, South Africa, Japan, Indonesia and more.
- **Search** ranks beach names over cities over countries, ignores case, accents and punctuation, and matches multi-word queries in any order.
- **Search anywhere** from the magnifier in the top bar, which opens a search dialog.
- **Near me** uses your device's location (only when you press it) to list the five closest beaches within 300 km, with a clear message if location is blocked or nothing is close.

### Comfort

- All times are the beach's local time, so "now" in Bondi is Sydney's now.
- Forecasts are cached for 10 minutes per beach and day, and if a refresh fails (offline, rate-limited) you keep the last forecast from today instead of an error.
- Clear error messages with **Try again** when Open-Meteo can't be reached.
- Keyboard-friendly, with labelled controls, and motion that respects *Reduce motion*.

<br />

## See it in action

<img src="docs/media/demo.gif" alt="A walkthrough: the home page, searching for Copacabana, its swim score, switching to Surf, opening Thursday's hourly forecast and switching to the light theme" width="100%" />

<sub>About 30 seconds: home, search, a beach, Surf mode, the week ahead and the theme switch. Also available as <a href="docs/media/demo.mp4">MP4</a>.</sub>

<br /><br />

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/beach-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/beach-light.png" />
        <img src="docs/media/beach-dark.png" alt="Copacabana's page: a swim score of 87 (Excellent) in a ring, Go now. It is a great time to swim, the best time today, Why this score, and the Sea state sketch with waves, swell and wind" width="100%" />
      </picture>
      <br /><b>A beach.</b> The score, the verdict and the sea right now.
    </td>
    <td width="50%" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/forecast-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/forecast-light.png" />
        <img src="docs/media/forecast-dark.png" alt="Best time to go: day tabs from Today to Tuesday, 24 hourly bars with the best window highlighted and one hour's details, then Next 7 days with today's hourly forecast open" width="100%" />
      </picture>
      <br /><b>Best time and the week.</b> Hour by hour, day by day.
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/media/search-dark.png" />
        <source media="(prefers-color-scheme: light)" srcset="docs/media/search-light.png" />
        <img src="docs/media/search-dark.png" alt="The Find a beach dialog over the home page, with portugal typed in and five Portuguese beaches listed: Nazaré, Carcavelos Beach, Supertubos, Sagres and Praia da Rocha" width="100%" />
      </picture>
      <br /><b>Search.</b> By beach, city or country, accents optional.
    </td>
  </tr>
</table>

### On a phone

<table>
  <tr>
    <td align="center"><img src="docs/media/mobile-dark.png" alt="Beach Today's home page on a phone, dark theme: the wave hero, the headline, search and the first featured beach" width="260" /><br /><sub>Home, dark</sub></td>
    <td align="center"><img src="docs/media/mobile-light.png" alt="Beach Today's home page on a phone, light theme" width="260" /><br /><sub>Home, light</sub></td>
    <td align="center"><img src="docs/media/mobile-beach-dark.png" alt="Copacabana on a phone, dark theme: the score ring with 87, the verdict and the best time today" width="260" /><br /><sub>A beach, dark</sub></td>
    <td align="center"><img src="docs/media/mobile-beach-light.png" alt="Copacabana on a phone, light theme" width="260" /><br /><sub>A beach, light</sub></td>
  </tr>
</table>

<sub>Screenshots and the demo use sample forecast data, not a live forecast.</sub>

<br />

## How the score works

Each hour of the forecast gets a weighted score from 0 to 100. A missing value (inland points have no marine data, for example) scores a neutral middle and is marked "unavailable" in the breakdown.

| Swim | Weight | | Surf | Weight |
| --- | --- | --- | --- | --- |
| Waves (calmer is better) | 35 | | Wave height | 25 |
| Water temperature | 20 | | Swell height | 20 |
| Wind | 15 | | Swell period | 20 |
| Weather | 10 | | Wind (lighter is cleaner) | 20 |
| Air temperature | 10 | | Swell direction vs. the beach | 10 |
| UV | 5 | | Weather | 5 |
| Tide (estimated from wave height) | 5 | | | |

- **Levels:** 90+ Perfect, 80+ Excellent, 70+ Great, 60+ Good, 50+ Fair, 40+ Not ideal, below that Poor.
- **A day's score** is the average of its daylight hours (Open-Meteo's `is_day`).
- **The best window** is the run of 2 to 6 consecutive daylight hours with the highest average, never crossing midnight; it's only shown when that average is at least 50.

Scores are a guide, not a safety check. Always look at the sea and follow local flags and lifeguards.

<br />

## Getting started

Or just use it on the website: **[ybz-beach-today.vercel.app](https://ybz-beach-today.vercel.app)**.

### Prerequisites

- **Node.js** `^20.19` or `>=22.12`, and npm.

That's all. No configuration, no `.env` file and no API key: Open-Meteo is free and keyless for non-commercial use.

### Set up

```bash
git clone https://github.com/YassineBenZriouil/Beach-Today.git
cd Beach-Today
npm install
```

### Run

```bash
npm run dev
```

Open <http://localhost:5173>. Vite updates the page as you edit.

### Build

```bash
npm run build      # type-check (tsc -b), then build to dist/
npm run preview    # serve the production build locally
```

### Check

```bash
npm run typecheck  # strict TypeScript
npm run lint       # ESLint, type-aware (typescript-eslint strict + stylistic, React Hooks)
npm test           # Vitest: best-time windows, the Open-Meteo client, search
```

<br />

## Architecture

```
 React SPA (Vite 8, React 19, strict TypeScript)
   │
   ├── App.tsx ── mode (swim/surf), view (home or a beach), search dialog, theme
   │     ├── pages/Home.tsx    hero, search, featured / saved beaches
   │     └── pages/Beach.tsx   lazy-loaded: score, breakdown, sea state, best time, 7 days
   │
   ├── services/openMeteo.ts ── weather + marine APIs in parallel
   │       10-minute cache per place and local day, shared in-flight requests,
   │       12 s timeout, stale-if-error, typed ForecastError
   ├── scoring/ ── pure functions: swimScore, surfScore, score (days), bestTime
   ├── services/search.ts, searchText.ts ── accent-insensitive ranked search
   ├── services/geo.ts ── geolocation with typed errors, nearest beaches
   └── services/favorites.ts ── saved beaches in localStorage (memory fallback)

 Open-Meteo
   ├── api.open-meteo.com/v1/forecast           hourly + daily weather, 7 days
   └── marine-api.open-meteo.com/v1/marine      hourly + daily waves, swell, sea temperature
```

- **No backend and no router.** The browser calls Open-Meteo directly; the app switches between Home and a beach in state.
- **Untrusted JSON is narrowed**, never cast: responses are parsed from `unknown`, and any non-finite value becomes "missing".
- **Weather is required, marine is optional.** A failed marine call just means no wave data for that beach.
- **Scoring is pure** and has no React in it, so it's easy to test.
- **The beach page is its own chunk**, so CountUp and its animation library only load when you open a beach; the Waves hero is also lazy and only loads when WebGL2 works and motion is allowed.

### Data

| Where | What |
| --- | --- |
| `src/data/beaches.ts` | The 65 beaches: id, name, city, country, coordinates, time zone and which way the coast faces (for surf scoring) |
| `localStorage.beach_today_favorites` | Your saved beaches, a JSON array of ids |
| `localStorage.theme` | `dark`, `light` or `system` (dark when nothing is set) |

### Project structure

```
index.html               HTML entry; applies the theme before first paint
vercel.json              build, SPA rewrite, security and cache headers
vite.config.ts           React plugin, PostCSS (Tailwind), @ alias, vendor chunks
tailwind.config.ts       YBZ role classes
public/favicon.svg       app icon
src/
  App.tsx                mode, view, search dialog, theme
  pages/                 Home, Beach
  components/            header, footer, search, score ring and breakdown, sea state,
                         conditions, best time, hourly and 7-day forecast, states
  components/reactbits/  Waves and CountUp (vendored, with NOTICE.txt) and their wrappers
  services/              Open-Meteo client, search, geolocation, favourites (+ tests)
  scoring/               swim, surf, day and best-window scoring (+ tests)
  data/                  the beach list
  hooks/                 favourites, reduced motion, score
  theme/                 theme hook, CSS colour reader for canvas
  types/                 beach, forecast and Open-Meteo response types
  style/                 YBZ tokens and Beach Today extensions
docs/media/              README images and demo
```

<br />

## Tech stack

- **[React 19](https://react.dev/)** with **[TypeScript 5.9](https://www.typescriptlang.org/)** (strict) on **[Vite 8](https://vite.dev/)**.
- **[Tailwind CSS 3.4](https://tailwindcss.com/)** with CSS-variable design tokens, so one class works in both themes.
- **[Motion](https://motion.dev/)** for the React Bits CountUp score.
- **[React Bits](https://reactbits.dev/)** Waves (raw WebGL2) and CountUp.
- **[lucide-react](https://lucide.dev/)** icons.
- **[Open-Meteo](https://open-meteo.com/)** weather and marine forecast APIs.
- **[Vitest 5](https://vitest.dev/)** and **[ESLint 10](https://eslint.org/)** with typescript-eslint.
- **[Vercel](https://vercel.com/)** for hosting.
- **YBZ Design System** for the look: Apple-HIG-derived, black and white.

<br />

## Deploying

### Vercel

1. Import the repository in Vercel. `vercel.json` already sets the Vite preset, `npm run build` and the `dist` output folder. Use Node 20.19 or later.
2. Deploy. There are no environment variables to add.

`vercel.json` rewrites every path except `/assets/` to `index.html`, caches `/assets/*` for a year, and sends security headers: a Content Security Policy that only allows connections to the two Open-Meteo hosts, `Permissions-Policy` with geolocation for this site only, HSTS and `X-Frame-Options: DENY`.

The CSP allows the small inline theme script in `index.html` by its SHA-256 hash. If you change that script, recompute the hash and update `vercel.json`, or the production build will block it:

```bash
python3 -c "import re,hashlib,base64;s=open('index.html').read();print(base64.b64encode(hashlib.sha256(re.search(r'<script>(.*?)</script>',s,re.S).group(1).encode()).digest()).decode())"
```

Any other static host works too, as long as unknown paths fall back to `index.html`.

<br />

## Roadmap

- **A link for each beach**, so you can share or bookmark one.
- **Real tide data** instead of the estimate from wave height.
- **More beaches**, and a way to suggest one.
- **Installable and offline:** a PWA that opens your saved beaches with the last forecast.
- **Your own thresholds:** say how cold or how big is too much for you.
- **Units:** °F, mph and feet.

<br />

## Credits

- Weather and marine forecasts by [Open-Meteo](https://open-meteo.com/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app credits Open-Meteo in its footer.
- The home hero is [React Bits](https://reactbits.dev/)' Waves and the beach score uses React Bits' CountUp, both by David Haz, under MIT + Commons Clause (see the `NOTICE.txt` next to each component).
- Icons from [Lucide](https://lucide.dev/) (ISC).

<br />

## License

No open-source license has been chosen. **All rights reserved.** © Yassine Ben Zriouil. You're welcome to read the code; please ask before reusing it.

<br />

## Author

Made by **Yassine Ben Zriouil**: [ybz.vercel.app](https://ybz.vercel.app) · [GitHub @YassineBenZriouil](https://github.com/YassineBenZriouil)

<br />

---

<div align="center">
  <sub>Made with care by <a href="https://ybz.vercel.app">YBZ</a>.</sub>
</div>
