import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarList } from "../components/BarList";
import { CompareChart, PriceCurve, SegmentChart } from "../components/charts";
import { IndiaMap } from "../components/IndiaMap";
import { PageContainer } from "../components/layout";
import { Button, Card, Meter, TierBadge } from "../components/ui";
import { analyse } from "../lib/analysis";
import { useRehearsal } from "../state/rehearsal";

const PRICE_MARKER: Record<string, number> = { value: 1, mid: 2, premium: 3 };

const levelClass = { Strong: "bg-brand-soft text-brand-deep", Medium: "bg-fill text-ink", Thin: "bg-hesitate-soft text-[#7a4f0e]" } as const;

export default function Report() {
  const { answers } = useRehearsal();
  const a = useMemo(() => analyse(answers), [answers]);
  const [selected, setSelected] = useState<string | null>(null);
  const current = a.cities.find((c) => c.city.id === selected) ?? a.winner;
  const multi = a.cities.length > 1;
  const marker = PRICE_MARKER[String(answers.pricePosition)] ?? 2;
  const staleSources = a.sources.filter((s) => s.stale);

  return (
    <PageContainer>
      {a.isSample && (
        <div className="mb-5 rounded-md border border-dashed border-line bg-fill/60 px-4 py-3 text-sm text-mute print:hidden">
          This is a sample report (Pune and Indore, D2C fashion). <Link to="/new" className="font-semibold text-brand underline">Describe your own business</Link> to get yours.
        </div>
      )}

      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] font-semibold uppercase tracking-[0.08em] text-mute">
          Report · {a.cities.map((c) => c.city.name).join(" vs ")} · demo data
        </div>
        <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
          Print or save as PDF
        </Button>
      </div>

      <div className="mb-5 flex flex-wrap gap-5">
        <Card className="min-w-0 flex-[2_1_480px] p-7">
          <div className="mb-1.5 text-[13px] text-mute">Verdict for your decision</div>
          <h1 className="mb-2.5 font-display text-[clamp(30px,4.4vw,42px)] font-bold leading-[1.1]">{a.verdict.headline}</h1>
          <p className="mb-4 text-mute">{a.verdict.body}</p>
          <div className="flex flex-wrap gap-2.5 text-[13px]">
            <span className="rounded bg-brand-soft px-3 py-1 font-bold text-brand-deep">Confidence: {a.confidence.label.toLowerCase()}</span>
            <span className="rounded bg-fill px-3 py-1">{a.personas} personas per city · {a.rounds} rounds</span>
            <span className="rounded bg-fill px-3 py-1">Cost: Rs {a.cost}</span>
          </div>
        </Card>

        <Card className="min-w-60 flex-[1_1_280px] p-6">
          <div className="mb-3 font-semibold">Data coverage</div>
          <ul className="flex flex-col gap-3">
            {a.coverage.map((c) => (
              <li key={c.label} className="text-[13px]">
                <div className="mb-1 flex items-center justify-between">
                  <span>{c.label}</span>
                  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${levelClass[c.level]}`}>{c.level}</span>
                </div>
                <Meter value={c.pct} label={`${c.label} coverage`} tone={c.level === "Thin" ? "amber" : "brand"} />
              </li>
            ))}
          </ul>
          <div className="mt-4 text-xs text-mute">Report confidence: {a.confidence.score} of 100</div>
        </Card>
      </div>

      {a.thinDataNote && (
        <div role="note" className="mb-5 rounded-md border border-ink border-l-[6px] bg-card px-4 py-3.5 text-sm">
          <strong>Thin data:</strong> {a.thinDataNote}
          {staleSources.length > 0 && ` Some sources are older than two years [${staleSources.map((s) => s.n).join(", ")}].`}
        </div>
      )}

      {multi && (
        <Card className="mb-5 p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold">City comparison</div>
            <div role="tablist" aria-label="Choose a city to inspect" className="flex flex-wrap gap-2 print:hidden">
              {a.cities.map((c) => {
                const on = c.city.id === current.city.id;
                return (
                  <button
                    key={c.city.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setSelected(c.city.id)}
                    className={`min-h-11 rounded-md border px-4 text-sm font-medium ${on ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink"}`}
                  >
                    {c.city.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="min-w-72 flex-[2_1_380px]">
              <CompareChart data={a.cities.map((c) => ({ city: c.city.name, buys: c.buys, hesitates: c.hesitates, rejects: c.rejects }))} />
            </div>
            <div className="min-w-60 flex-[1_1_240px]">
              <div className="mb-2 text-sm font-semibold">Share who buy</div>
              <BarList highlightFirst items={a.cities.map((c) => ({ label: c.city.name, value: c.buys }))} />
            </div>
          </div>
        </Card>
      )}

      <h2 className="mb-2 font-display text-xl font-bold">Details for {current.city.name}</h2>
      <div className="mb-5 flex flex-wrap gap-5">
        <Card className="min-w-0 flex-[1_1_380px] p-5">
          <div className="mb-3 font-semibold">Adoption by segment</div>
          <SegmentChart data={current.segments} />
          <p className="text-xs text-mute">Bracketed numbers point to sources below.</p>
        </Card>
        <Card className="min-w-0 flex-[1_1_340px] p-5">
          <div className="mb-3 font-semibold">Price sensitivity</div>
          <PriceCurve curve={current.curve} markerIndex={marker} />
          <p className="text-xs text-mute">Share who buy at five price points. The ringed point is your price position, approximately.</p>
        </Card>
        <Card className="min-w-0 flex-[1_1_300px] p-5">
          <div className="mb-3 font-semibold">Top objections</div>
          {current.objections.length === 0 ? (
            <p className="text-[13px] text-mute">No clear objections in this run.</p>
          ) : (
            <BarList items={current.objections.map((o) => ({ label: o.label, value: o.pct }))} />
          )}
        </Card>
      </div>

      <div className="mb-5 flex flex-wrap gap-5">
        <Card className="min-w-0 flex-[1_1_440px] p-5">
          <div className="mb-3 font-semibold">Where you are looking</div>
          <div className="mx-auto aspect-square max-h-[360px] w-full max-w-[360px]">
            <IndiaMap highlight={a.cities.map((c) => c.city.id)} className="h-full w-full" />
          </div>
          <p className="mt-2 text-xs text-mute">Ward-level demand heat maps arrive with real city data.</p>
        </Card>
        <Card className="min-w-0 flex-[1_1_400px] p-5">
          <div className="mb-3 font-semibold">First 90 days in {a.winner.city.name}</div>
          <ol>
            {a.plan.map((p) => (
              <li key={p.when} className="flex gap-4 border-t border-fill py-3 first:border-t-0">
                <div className="w-24 shrink-0 text-[13px] font-bold text-brand">{p.when}</div>
                <div className="text-[15px]">{p.what}</div>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold">Sources, ranked by trust</h2>
          <span className="text-[13px] text-mute">Placeholders in this demo. Live sources arrive with the data layer.</span>
        </div>
        <ol>
          {[...a.sources].sort((x, y) => x.tier - y.tier).map((s) => (
            <li key={s.n} id={`source-${s.n}`} className="flex flex-wrap items-center gap-3.5 border-t border-fill py-2.5 text-sm first:border-t-0">
              <span className="w-8 font-bold">[{s.n}]</span>
              <TierBadge tier={s.tier} />
              <span className="min-w-60 flex-1">{s.title}</span>
              <span className="text-xs text-mute">{s.meta}</span>
            </li>
          ))}
        </ol>
      </Card>
    </PageContainer>
  );
}
