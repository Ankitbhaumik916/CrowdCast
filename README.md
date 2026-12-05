# Crowdcast

Rehearse a market entry in India before you spend on it. Crowdcast simulates a crowd of individual customers reacting to your offer in a new city, then produces a verdict and a graphical report in which every number links to a ranked source.

Status: **frontend prototype on demo data.** The simulation and the sources are stand-ins; the screens and flow are real.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build
```

## What is here

| Route | Page | Notes |
|---|---|---|
| `/` | Landing | Interactive India map, a live price demo driven by the engine, report preview, source tiers, FAQ |
| `/new` | Intake | Five steps, every field is a pick-list. Follow-up questions adapt to the sales model (D2C, retail, B2B). Confidence rises as more is answered |
| `/run` | Simulation | 40 personas, 8 rounds, social links between them, events you can inject, cost meter with a Rs 20 cap |
| `/report` | Report | Verdict, data coverage, city comparison, segment and price charts, objections, 90-day plan, ranked sources |

Opening `/run` or `/report` without filling in the intake shows a sample (Pune and Indore, D2C fashion).

## Structure

```
src/
  data/      cities, intake questions (config-driven), source tiers, sample answers
  lib/       simulation engine (seeded, demo), analysis (answers -> report), geo, rng
  state/     intake answers, persisted to localStorage
  components/ ui kit, charts, India map, layouts
  pages/     Landing, Intake, Simulation, Report
```

The intake is driven by `src/data/intake.ts`. Adding a question or a sales model is a data change, not a UI change.

## Demo engine, honestly

`src/lib/simulation.ts` is a deterministic stand-in for the real LLM-backed engine. It keeps the same shape (population, network, rounds, events, objections) so the UI will not change when the backend arrives. Same answers always replay the same run, and the report agrees with the simulation page.

Nothing in the demo is real market data. Source titles are marked "placeholder" on purpose.

## Next

1. FastAPI backend and Supabase (auth, invite-only access, saved rehearsals)
2. Persona engine on open-weight models, with a hard per-report cost cap
3. Data layer: open datasets and licensed APIs, ranked by trust tier, with claim-level citations
4. Vertical packs (D2C, retail, B2B) as configuration
5. Backtesting against past India market entries
