# CLAUDE.md

Guidance for Claude Code when working in this repository.

Beach Today is a swim/surf beach-conditions web app: it scores beaches from 0 to 100 for swimming or surfing from Open-Meteo weather and marine forecasts. Vite 8 + React 19 + strict TypeScript 5.9, Tailwind 3, lucide-react icons, `motion` 15 (only React Bits CountUp imports it; `framer-motion` is also a dependency but nothing in `src/` imports it), Vitest 5, ESLint 10. Single-page app with no backend, hosted on Vercel.

## Rules

- TypeScript only: no `.js`/`.jsx`/`.mjs`/`.cjs` files outside `node_modules/` and `dist/`. JSX files are `.tsx`, plain modules `.ts`. Strict mode plus `noUncheckedIndexedAccess`, `noUnusedLocals`/`Parameters`; avoid `any` (use `unknown` + narrowing).
- All Markdown files use uppercase names (e.g. `CLAUDE.md`, `README.md`).
- The UI follows the **YBZ Design System**; source of truth is `/Users/ybz/Documents/Pro/YBZ-Design-System` (read its `DESIGN.md` before UI work).
- Work on `main` directly; never create branches.
- No GitHub or repo links anywhere in the app UI. The only credit link is `https://ybz.vercel.app` (footer "Made by").

## Commands

Imports use the `@/` alias for `src/` (`vite.config.ts` + `tsconfig.app.json` `paths`). `verbatimModuleSyntax` is on: use `import type` for type-only imports. `package.json` is `"type": "module"`.

- `npm run dev` — Vite dev server (no port configured, so Vite's default http://localhost:5173)
- `npm run typecheck` — `tsc -b`: checks `tsconfig.app.json` (`src/`) and `tsconfig.node.json` (`vite.config.ts`, `eslint.config.ts`, `tailwind.config.ts`); the root `tsconfig.json` only references them. No output.
- `npm run lint` — `eslint .` with the flat config `eslint.config.ts` (loaded through `jiti`): `typescript-eslint` `strictTypeChecked` + `stylisticTypeChecked` (type-aware), React Hooks, react-refresh. House rule: object shapes are `type` aliases, not interfaces (`consistent-type-definitions: type`).
- `npm test` — `vitest run`. Tests: `src/scoring/bestTime.test.ts`, `src/services/openMeteo.test.ts`, `src/services/search.test.ts`.
- `npm run build` — `npm run typecheck && vite build` (build is gated on the type check) into `dist/`. Rolldown splits vendor code into `react`, `motion` and `vendor` chunks so app deploys don't bust them.
- `npm run preview` — serve the production build.

Tailwind and autoprefixer run as PostCSS plugins configured inline in `vite.config.ts` (no PostCSS config file).

## Types

- `src/types/beach.ts` — `Beach` (`id`, `name`, `city`, `country`, `latitude`, `longitude`, `timezone`, optional `orientation`: coast facing in degrees, used by surf scoring).
- `src/types/forecast.ts` — app models: `HourlyCondition` (every value optional; undefined when the API sent null; `isDay` from Open-Meteo `is_day`), `DailyCondition` (daily values plus that day's `hours`), `Forecast` (`hourly`, `daily`, `timezone`, `fetchedAt`), `Mode` (`'swim' | 'surf'`), `ScoreLevel` (`PERFECT` … `POOR`), `ScoreBreakdownItem`, `ScoreResult`.
- `src/types/openMeteo.ts` — raw Open-Meteo response shapes for the requested variables: the variable-name unions (`HourlyWeatherVar`, `DailyWeatherVar`, `HourlyMarineVar`, `DailyMarineVar`), `OpenMeteoSeries` (`(number | null)[]`), `OpenMeteoBlock<V>`, `WeatherResponse`, `MarineResponse`.
- Component props are typed with a local `type Props` or inline.

## Architecture

### Forecast service (`src/services/openMeteo.ts`)
- `fetchForecast(lat, lon, timezone, { signal, timeoutMs, force })` calls the weather API (`api.open-meteo.com/v1/forecast`) and the marine API (`marine-api.open-meteo.com/v1/marine`) in parallel, 7 days, km/h and °C. Responses are parsed from `unknown` (non-finite values become null) and merged by timestamp into `HourlyCondition[]` / `DailyCondition[]`. Daily water temperature is the mean of that day's hourly sea-surface values.
- Weather is required; marine is optional (inland points have none, and a failed or unreadable marine answer just means no wave data, unless the whole load timed out or was cancelled).
- Errors are a typed `ForecastError` (`isForecastError()`), `kind`: `aborted`, `timeout`, `network`, `rate-limit` (429, with `retryAfter` parsed from `Retry-After`), `http`, `invalid`. `message` is safe to show. `components/loadForecast.ts` wraps the call and maps errors to UI text (`forecastErrorMessage`).
- Cache: in-memory, keyed by rounded lat/lon + timezone + the place's local date (a new day never reuses yesterday's hours), fresh for 10 minutes. `force` skips the fresh cache. Stale-if-error: a failed refetch returns the same-day cached forecast instead of an error. `clearForecastCache()` empties it.
- In-flight sharing: concurrent callers for the same key share one request. A caller's `signal` rejects only that caller (`aborted`); the network request is cancelled only when every signalled caller has aborted and no caller without a signal joined. A cancelled request is removed so the next caller starts fresh.
- Timeout: 12 s default for the whole load, body included (`kind: 'timeout'`).
- `getCurrentHour(forecast)` picks the hour matching the place's current local time (`localHourKey`), falling back to the first hour only when now is outside the forecast.

### Scoring (`src/scoring/`, pure, no React)
- `swimScore.ts` — `scoreSwim(hour)`: weighted breakdown of waves 35, water temperature 20, wind 15, weather 10, air temperature 10, UV 5, tide 5 (tide is a proxy from wave height). Missing data scores a neutral value with an "unavailable" note.
- `surfScore.ts` — `scoreSurf(hour, orientation)`: wave height 25, swell height 20, swell period 20, wind 20, wave direction 10 (against the beach's `orientation`), weather 5.
- `scoreUtils.ts` — `weightedScore`, `buildScoreResult`, `levelFromScore` (90 PERFECT, 80 EXCELLENT, 70 GREAT, 60 GOOD, 50 FAIR, 40 NOT IDEAL, else POOR), formatting (`formatTime`, `bestWindowLabel`, `degToCompass`, `weatherCodeLabel`, `weatherCodeIcon`). `levelColor` / `levelTextColor` return colours and are unused; don't use them (the UI is monochrome).
- `score.ts` — `hourOf`, `isDaylight` (Open-Meteo `is_day`, else 06:00–20:00 local), `scoreHour`, `scoreDay` (average over the day's daylight hours, all hours if none). `hooks/useScore.ts` re-exports these and memoises the current-hour `ScoreResult`.
- `bestTime.ts` — `findBestWindow(hours, mode, orientation, minWindow = 2, minScore = 50)`: the day and start come from the first entry of `hours`; only that date's hours at or after it count. Windows are contiguous daylight hours on one day (never across a gap or midnight), up to 6 hours, at least `minWindow` (fewer late in the day when fewer daylight hours remain); highest average wins, ties go to the longer window; null when the best average is below 50 (FAIR). `findBestWindowToday` searches the rest of today from the current hour. `build24HourScores` gives per-hour scores for one day's chart.

### Favourites (`src/services/favorites.ts`, `src/hooks/useFavoriteIds.ts`)
- Stored in `localStorage.beach_today_favorites` as a JSON array of ids. `parseFavoriteIds` drops malformed entries, maps legacy ids to current ones, dedupes, and caps at 200.
- When storage fails (private mode, quota, disabled) favourites fall back to an in-memory copy for the session; `toggleFavoriteDetailed` reports `persisted: false` and `FavoriteButton` tells the user.
- External store for `useSyncExternalStore`: `subscribeFavorites` (also listens to `storage` events for other tabs, and rewrites stored legacy/junk ids once on first subscribe) and `getFavoritesSnapshot` (the raw string, so the snapshot is stable). `useFavoriteIds()` returns the parsed list.

### Geolocation (`src/services/geo.ts`)
- `getGeolocation()` rejects with a typed `GeoError` (`isGeoError()`), `reason`: `unsupported`, `insecure` (not a secure context), `denied`, `unavailable`, `timeout`; `message` is user-facing. 10 s device timeout plus a 30 s overall guard that also covers an unanswered permission prompt.
- `findNearbyBeaches(lat, lon, maxKm = 300, limit = 5)` by haversine distance. Used by "Near me" in `BeachSearch`.

### Search (`src/services/searchText.ts`, `search.ts`)
- `normalizeText` folds case, strips accents (NFD) and collapses punctuation/spaces ("nazare" finds Nazaré). `rankBeaches` ranks name over city over country (exact > prefix > word prefix > substring); a multi-word query also matches when every word appears somewhere. `searchBeaches(query, limit = 8)` in `search.ts` is the entry point.

### Beach data (`src/data/beaches.ts`)
- `beaches`: the static list (no beach API). `LEGACY_BEACH_IDS` maps renamed ids (`cascias` → `carcavelos`, `ittacare` → `itacare`, `cannes` → `cagnes`); always resolve ids through `canonicalBeachId` / `findBeachById`. It also keeps a `searchBeaches` re-export for old imports; new code imports from `@/services/search`.

### State and routing
- No router and no URL routes: `App.tsx` holds `mode` (swim/surf), `view` (`home` or `beach` with the selected `Beach`) and whether the search dialog is open. Selecting a beach or going home scrolls to top instantly. The theme comes from `useTheme()`.
- `pages/Home.tsx` (eager): hero, search, Featured / Saved segmented list. Cards for featured ids plus favourites load in parallel (`Promise.allSettled`, aborted on change) and score the current hour.
- `pages/Beach.tsx` is lazy-loaded in its own chunk (`React.lazy`, with `LoadingOcean` as the Suspense fallback), so CountUp ships with it. It is keyed by beach id; a retry bumps an attempt counter and loads with `force: true`. Sections: `ScoreDisplay`, `WhyScore`, `SeaState`, `ConditionsGrid`, `BestTime`, `Forecast7Days`.

## Hosting

- Vercel, at https://ybz-beach-today.vercel.app. `vercel.json`: `vite` framework, `npm run build`, output `dist`, SPA rewrite of everything except `/assets/` to `/index.html`.
- Security headers on every path: CSP (`script-src 'self'` plus one `sha256-…` hash, `connect-src` limited to `self` and the two Open-Meteo hosts, `frame-ancestors 'none'`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (`geolocation=(self)` only), `X-Frame-Options: DENY`, HSTS.
- The CSP hash is the SHA-256 of the inline theme script in `index.html` (exact text between `<script>` and `</script>`, whitespace included). Whenever that script changes, recompute it and update `vercel.json`, or production blocks the script:
  `python3 -c "import re,hashlib,base64;s=open('index.html').read();print(base64.b64encode(hashlib.sha256(re.search(r'<script>(.*?)</script>',s,re.S).group(1).encode()).digest()).decode())"`
- Caching: `/assets/*` is `public, max-age=31536000, immutable`; everything else `max-age=0, must-revalidate`.

## UI

- Design system: YBZ (black, white and greys; no accent colours, gradients, glows or shadows; Apple-HIG feel). The score is shown monochrome.
- Tokens: `src/style/ybz-tokens.css` is copied unchanged from `YBZ-Design-System/dist/css/tokens.css` (never edit; re-copy to update). It defines the `--c-*` palette (dark on `:root`, light on `:root.light`) and the `--ybz-*` tokens. App extensions live in `src/style/beach-today.css` as `--bt-*` aliases of palette slots: `--bt-chart-bar`, `--bt-chart-bar-best`, `--bt-wave-line`, `--bt-ring-track`, `--bt-ring-fill`. `src/index.css` imports both, then Tailwind, base styles and shared classes.
- Tailwind (`tailwind.config.ts`, v3) maps the variables to YBZ role classes, so one class covers both themes: grounds `bg-bg-page`, `bg-surface-chrome`, `bg-surface-card`, `bg-state-hover|active`; edges `border-border-default|subtle|input`; text `text-text-primary|secondary|tertiary|muted|ghost|disabled`; `bg-action-bg`/`text-action-text`, `text-error-text`, `bg-scrim`, `text-icon-active|inactive`; extensions `chart-bar`, `chart-bar-best`, `wave-line`. Type roles `text-headline(-mobile)`, `text-heading`, `text-display(-mobile)`, `text-title`, `text-value`, `text-body`, `text-tab`, `text-caption`, `text-label`, `text-micro`, `text-button(-ghost)`, `text-input`, plus the extension `text-score`. Radii `rounded-chip|tab|control|card|card-mobile|pill`; spacing roles (`px-panel-x`, `pt-panel-top`, `p-card-padding`, `gap-stack-*`, `h-topbar`); `max-w-flow` (760px extension); z `z-raised|sheet|dialog`; durations `duration-hover|focus|theme|tab|dialog|layout`. No raw palette colours, hex values, opacity modifiers or `dark:` variants.
- Shared classes (`index.css`): `flow` (the centred column), `page-title`, `section-title`, `eyebrow`, `tabular`, `btn` + `btn-primary|btn-ghost|btn-plain`, `btn-icon`, `field`, `panel`, `card`, `divider`, `chip`, `segmented` + `segment`, `row-button`, `card-link`, `chevron`, `no-scrollbar`, `progress-track`/`progress-fill`/`progress-indeterminate`, `skeleton`, `dialog-in`.
- Theme (`src/theme/`): `useTheme.ts` stores `dark | light | system` in `localStorage.theme` (dark by default), toggles `.light` on `<html>`, updates `theme-color` (`#000000` / `#f5f5f7`) and suppresses transitions for two frames while switching (`.theme-switching`). The inline script in `index.html` applies the theme before first paint. `useThemeColor.ts` reads a CSS variable and re-reads it when the `<html>` class changes (for canvas/WebGL colours). The Dark / Light / Auto `ThemeControl` sits in the footer.
- Layout: centred flow, no sidebar, no dashboard. A sticky top bar (`Header`: logo/home, Swim / Surf `ModeToggle`, search button opening `SearchDialog`) over one `flow` column; `Footer` holds the Open-Meteo credit, the ybz.vercel.app credit and the theme control. Controls use `Segmented` (native radios).
- Icons: `lucide-react`, outline, `strokeWidth={1.75}`, `currentColor`. The app mark is `Logo.tsx` (three wave lines, SVG). No emoji as icons.
- Motion: restrained, per the system. Only token durations (hover, focus, tab, dialog, layout); no route animation, springs or hover lifts. `SeaState` is a still SVG sketch. Under `prefers-reduced-motion`, token durations drop to 0, progress/skeleton/dialog animations stop, and the React Bits pieces fall back (`hooks/useReducedMotion.ts`).

## React Bits exceptions

Two vendored React Bits components (TypeScript + Tailwind variant, commit `c58b18c`, by David Haz). Each folder has a `NOTICE.txt` with source and licence (MIT + Commons Clause: may be used in the app, not sold or redistributed on its own); keep it. The vendored files are verbatim apart from a header and type-only fixes; adapt in the wrappers, never in the vendored file.

- **Waves** (home hero): `components/reactbits/Waves/Waves.tsx` (raw WebGL2, no dependency), wrapped by `components/reactbits/HeroWaves.tsx` (line colour from `--bt-wave-line` via `useThemeColor`). `Home.tsx` lazy-loads `HeroWaves` into its own chunk and only when WebGL2 works and reduced motion is off; otherwise, and while the chunk loads, it shows `components/reactbits/WavesFallback.tsx` (static SVG lines). A deliberate, home-only exception to the motion rules (slow drift, pointer push, click ripple).
- **CountUp** (detail score): `components/reactbits/CountUp/CountUp.tsx` (uses `motion/react`), wrapped by `components/reactbits/ScoreCount.tsx`, used in `ScoreDisplay`. Counts from 0 over 1.1 s on load and when the score changes; colour from the surrounding text class. Under reduced motion it renders the plain number. The one exception to the 300 ms motion rule, limited to this number.

## File map

```
index.html                 entry; inline pre-paint theme script (its hash is in vercel.json CSP)
vercel.json                build, SPA rewrite, security headers, cache headers
vite.config.ts             React plugin, inline PostCSS (Tailwind + autoprefixer), @ alias, vendor chunks
tailwind.config.ts         YBZ role classes + Beach Today extensions
eslint.config.ts           type-aware flat config
public/favicon.svg
src/
  main.tsx                 React root (StrictMode)
  App.tsx                  mode, view, search dialog, theme; lazy BeachPage
  index.css                imports tokens, Tailwind, base, shared classes, reduced motion
  style/ybz-tokens.css     YBZ tokens (copied, never edited)
  style/beach-today.css    --bt-* extension tokens
  theme/                   useTheme, useThemeColor
  types/                   beach, forecast, openMeteo
  data/beaches.ts          beach list, legacy ids, findBeachById
  services/                openMeteo (+test), geo, favorites, search, searchText (+search.test)
  scoring/                 swimScore, surfScore, scoreUtils, score, bestTime (+test)
  hooks/                   useFavoriteIds, useReducedMotion, useScore
  pages/                   Home, Beach
  components/              Header, Footer, Logo, ModeToggle, ThemeControl, Segmented,
                           BeachSearch, SearchDialog, BeachCard, FavoriteButton,
                           ScoreDisplay, ScoreRing, WhyScore, SeaState, ConditionsGrid,
                           ConditionCard, BestTime, HourlyForecast, Forecast7Days,
                           LoadingOcean, ErrorState, loadForecast, scoreText
  components/reactbits/    Waves/, CountUp/ (vendored + NOTICE.txt), HeroWaves,
                           WavesFallback, ScoreCount
```
