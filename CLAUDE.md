# Crowdcast: guide for Claude Code

Frontend for a market-entry rehearsal tool for India. Read `README.md` first.

## Commands
- `npm run dev`: Vite dev server
- `npm run typecheck`: must pass before any commit
- `npm run build`: typecheck plus production build

## Conventions
- React 19, TypeScript strict, Tailwind v4 (theme tokens live in `src/index.css`), Motion (`motion/react`), React Router.
- Colours come from the theme tokens (`brand`, `ink`, `mute`, `line`, `fill`, `hesitate`). Reaction colours must also differ in lightness and always carry a text label, never colour alone.
- Every interactive control is a real `<button>`, `<a>`, `<input>` or `<select>` with a label. Touch targets are at least 44px (`min-h-11`).
- Respect `prefers-reduced-motion` (use `useReducedMotion`).
- Intake is data-driven: change `src/data/intake.ts`, not the page component.
- Keep Recharts out of the landing bundle. The report page is lazy-loaded.

## Demo versus real
- `src/lib/simulation.ts` and `src/data/sources.ts` are demo stand-ins. Never present their output as real market data. UI copy says "demo" or "placeholder" wherever it appears.
- The simulation must stay deterministic for a given set of answers, and `analysis.ts` must agree with what the simulation page shows. Do not advance the seeded RNG inside React state updaters.

## Product rules
- Results are directional decision support, never a guarantee. Always show confidence and data coverage.
- Cost cap is Rs 20 per report. No payment integration yet (invite-only testing).
- Open data and licensed APIs only for now; no scraping.
