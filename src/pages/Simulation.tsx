import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BarList } from "../components/BarList";
import { PageContainer } from "../components/layout";
import { Button, Card, LinkButton, Meter, REACTION_FILL, REACTION_LABEL, ReactionLegend } from "../components/ui";
import { cityById, type Reaction } from "../data/cities";
import { effectiveAnswers, hasDestinations } from "../data/sample";
import { mulberry32 } from "../lib/rng";
import {
  BLOCKER_LABEL,
  COST_CAP,
  EVENTS,
  TOTAL_ROUNDS,
  createPopulation,
  estimatedCost,
  objections,
  stepRound,
  tally,
  type FeedItem,
  type Population,
  type SimEvent,
} from "../lib/simulation";
import { useRehearsal } from "../state/rehearsal";

const TICK_MS = 1500;

interface RunState {
  population: Population;
  round: number;
  feed: FeedItem[];
  log: Array<{ round: number; text: string }>;
}

const percent = (n: number, total: number) => Math.round((n / total) * 100);

export default function Simulation() {
  const { answers } = useRehearsal();
  const reduce = useReducedMotion();
  const usingSample = !hasDestinations(answers);
  const eff = useMemo(() => effectiveAnswers(answers), [answers]);
  const cityIds = useMemo(() => (eff.destinations as string[]).filter((id) => cityById(id)), [eff]);

  const [cityId, setCityId] = useState(cityIds[0]);
  const city = cityById(cityIds.includes(cityId) ? cityId : cityIds[0])!;

  const fresh = useCallback((): RunState => ({ population: createPopulation(eff, city.name), round: 0, feed: [], log: [] }), [eff, city.name]);
  const [run, setRun] = useState<RunState>(fresh);
  const [playing, setPlaying] = useState(true);
  const [pendingEvent, setPendingEvent] = useState<SimEvent["id"] | null>(null);
  const [usedEvents, setUsedEvents] = useState<Array<SimEvent["id"]>>([]);
  const rngRef = useRef(mulberry32(run.population.seed + 1));
  // Latest run, read outside React updaters so the seeded RNG advances exactly once per round.
  const runRef = useRef(run);
  runRef.current = run;

  const restart = useCallback(() => {
    const next = fresh();
    rngRef.current = mulberry32(next.population.seed + 1);
    runRef.current = next;
    setRun(next);
    setPendingEvent(null);
    setUsedEvents([]);
    setPlaying(true);
  }, [fresh]);

  // Restart whenever the city or the answers change.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    restart();
  }, [restart]);

  const done = run.round >= TOTAL_ROUNDS;

  const advance = useCallback((event: SimEvent["id"] | null) => {
    const prev = runRef.current;
    if (prev.round >= TOTAL_ROUNDS) return;
    const round = prev.round + 1;
    const { population, feed } = stepRound(prev.population, round, event, rngRef.current);
    const evt = event ? EVENTS.find((e) => e.id === event) : undefined;
    const next: RunState = {
      population,
      round,
      feed: [...feed, ...prev.feed].slice(0, 8),
      log: evt ? [...prev.log, { round, text: evt.description }] : prev.log,
    };
    runRef.current = next;
    setRun(next);
  }, []);

  useEffect(() => {
    if (!playing || done) return;
    const t = window.setTimeout(() => {
      advance(pendingEvent);
      if (pendingEvent) setPendingEvent(null);
    }, reduce ? 600 : TICK_MS);
    return () => window.clearTimeout(t);
  }, [playing, done, run.round, pendingEvent, advance, reduce]);

  const inject = (id: SimEvent["id"]) => {
    setPendingEvent(id);
    setUsedEvents((u) => (u.includes(id) ? u : [...u, id]));
  };

  const skipToEnd = () => {
    setPlaying(false);
    const prev = runRef.current;
    let pop = prev.population;
    let feed = prev.feed;
    for (let r = prev.round + 1; r <= TOTAL_ROUNDS; r++) {
      const out = stepRound(pop, r, r === prev.round + 1 ? pendingEvent : null, rngRef.current);
      pop = out.population;
      feed = [...out.feed, ...feed].slice(0, 8);
    }
    const next: RunState = { ...prev, population: pop, round: TOTAL_ROUNDS, feed };
    runRef.current = next;
    setRun(next);
    setPendingEvent(null);
  };

  const { personas } = run.population;
  const counts = tally(personas);
  const total = personas.length;
  const obj = objections(personas);
  const blocked = obj.reduce((s, o) => s + o.count, 0);
  const costTotal = estimatedCost(cityIds.length);
  const costNow = Math.round(costTotal * (run.round / TOTAL_ROUNDS) * 10) / 10;
  const byId = useMemo(() => new Map(personas.map((p) => [p.id, p])), [personas]);

  return (
    <PageContainer>
      {usingSample && (
        <div className="mb-5 rounded-md border border-dashed border-line bg-fill/60 px-4 py-3 text-sm text-mute">
          Showing a sample run (Pune and Indore, D2C fashion). <Link to="/new" className="font-semibold text-brand underline">Describe your own business</Link> to simulate it.
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-brand">Demo simulation, not real market data</div>
          <h1 className="font-display text-[clamp(24px,3.2vw,32px)] font-bold leading-tight">
            {done ? `Customers have settled in ${city.name}` : `Customers are reacting in ${city.name}`}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={() => setPlaying((p) => !p)} disabled={done}>
            {playing ? "Pause" : "Resume"}
          </Button>
          <Button variant="secondary" onClick={skipToEnd} disabled={done}>Skip to end</Button>
          <Button variant="secondary" onClick={restart}>Restart</Button>
          <LinkButton to="/report" variant={done ? "primary" : "secondary"}>View report</LinkButton>
        </div>
      </div>

      {cityIds.length > 1 && (
        <div role="tablist" aria-label="Destinations" className="mb-4 flex flex-wrap gap-2">
          {cityIds.map((id) => {
            const c = cityById(id)!;
            const on = id === city.id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={on}
                onClick={() => setCityId(id)}
                className={`min-h-11 rounded-md border px-4 text-[15px] font-medium ${on ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}
              >
                {c.name}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <Card className="min-w-0 flex-[2_1_560px] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold">Simulated population ({total} individuals)</div>
            <ReactionLegend />
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-dashed border-[#8c8c85] bg-fill">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label={`Social map of ${total} simulated customers coloured by reaction`}>
              {personas.flatMap((p) =>
                p.neighbours
                  .filter((id) => id > p.id)
                  .map((id) => {
                    const q = byId.get(id)!;
                    return <line key={`${p.id}-${id}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#b9b7ac" strokeWidth={0.2} vectorEffect="non-scaling-stroke" />;
                  }),
              )}
            </svg>
            {run.population.segments.map((s) => (
              <div
                key={s.id}
                className="pointer-events-none absolute -translate-x-1/2 text-[11px] font-semibold uppercase tracking-wide text-mute"
                style={{ left: `${s.cx}%`, top: `${Math.max(2, s.cy - 24)}%` }}
              >
                {s.label}
              </div>
            ))}
            {personas.map((p) => (
              <motion.div
                key={p.id}
                title={`${p.name}, ${p.age}: ${REACTION_LABEL[p.reaction]}`}
                className="absolute h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                animate={{ backgroundColor: REACTION_FILL[p.reaction], scale: pendingEvent ? 1.06 : 1 }}
                transition={{ duration: 0.5 }}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3.5">
            <div className="text-sm font-semibold">Round {run.round} of {TOTAL_ROUNDS}</div>
            <div className="min-w-48 flex-1"><Meter value={Math.round((run.round / TOTAL_ROUNDS) * 100)} label="Simulation progress" /></div>
            <div className="text-[13px] text-mute">Cost so far: Rs {costNow} of Rs {COST_CAP} cap</div>
          </div>

          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2 text-sm font-semibold">Inject an event into the next round</div>
            <div className="flex flex-wrap gap-2">
              {EVENTS.map((e) => (
                <Button
                  key={e.id}
                  variant="secondary"
                  disabled={done || pendingEvent !== null || usedEvents.includes(e.id)}
                  onClick={() => inject(e.id)}
                  className="border-dashed !border-brand !text-brand"
                >
                  {e.label}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-[13px] text-mute" aria-live="polite">
              {pendingEvent
                ? `Queued: ${EVENTS.find((e) => e.id === pendingEvent)!.description} It lands in the next round.`
                : "Each event can be used once per run."}
            </p>
          </div>
        </Card>

        <div className="flex min-w-64 flex-[1_1_300px] flex-col gap-4">
          <Card className="p-5">
            <div className="mb-3 font-semibold">Reactions right now</div>
            <div className="mb-2.5 flex h-6 overflow-hidden rounded-sm border border-ink" role="img" aria-label={`Buys ${percent(counts.buys, total)} percent, hesitates ${percent(counts.hesitates, total)} percent, rejects ${percent(counts.rejects, total)} percent`}>
              {(["buys", "hesitates", "rejects"] as Reaction[]).map((r) => (
                <motion.div key={r} className="h-full" style={{ background: REACTION_FILL[r] }} animate={{ width: `${(counts[r] / total) * 100}%` }} transition={{ duration: 0.5 }} />
              ))}
            </div>
            <div className="flex justify-between text-[13px] tabular-nums">
              {(["buys", "hesitates", "rejects"] as Reaction[]).map((r) => (
                <span key={r}>{REACTION_LABEL[r]} {percent(counts[r], total)}%</span>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 font-semibold">Top objections</div>
            {obj.length === 0 ? (
              <p className="text-[13px] text-mute">No objections right now.</p>
            ) : (
              <BarList items={obj.slice(0, 4).map((o) => ({ label: BLOCKER_LABEL[o.blocker], value: percent(o.count, Math.max(1, blocked)) }))} />
            )}
          </Card>

          <Card className="p-5">
            <div className="mb-2 font-semibold">Live conversations</div>
            <ul className="text-[13px]" aria-live="polite">
              {run.feed.length === 0 && <li className="py-2 text-mute">Waiting for the first round.</li>}
              {run.feed.slice(0, 5).map((f, i) => (
                <li key={`${f.round}-${i}-${f.who}`} className="border-t border-fill py-2 first:border-t-0">
                  <strong>{f.who}:</strong> {f.what}
                </li>
              ))}
            </ul>
            {run.log.length > 0 && (
              <ul className="mt-2 border-t border-line pt-2 text-xs text-mute">
                {run.log.map((l) => (
                  <li key={l.round}>Round {l.round}: {l.text}</li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
