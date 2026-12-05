import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { BarList } from "../components/BarList";
import { IndiaMap } from "../components/IndiaMap";
import { Card, Eyebrow, H2, LinkButton, Meter, REACTION_FILL, ReactionChip, ReactionLegend, Reveal, TierBadge } from "../components/ui";
import type { Reaction } from "../data/cities";
import { SOURCE_STRIP, TIERS } from "../data/sources";
import { runToEnd } from "../lib/analysis";
import { tally } from "../lib/simulation";

const STEPS = [
  { n: 1, title: "Describe your business", body: "Pick your sales model, offer and stage from guided choices." },
  { n: 2, title: "Choose destinations", body: "One city, or several to compare side by side." },
  { n: 3, title: "Watch customers react", body: "Simulated individuals respond to your offer and to each other." },
  { n: 4, title: "Get a sourced report", body: "Verdict, charts and plan. Each number links to its source." },
];

const PERSONAS: Array<{ name: string; meta: string; reaction: Reaction; reason: string }> = [
  { name: "Asha", meta: "29, Pune, salaried", reaction: "hesitates", reason: "Likes it, but the price is above her usual range." },
  { name: "Rohan", meta: "34, Pune, self-employed", reaction: "buys", reason: "A friend already uses a similar brand." },
  { name: "Meera", meta: "41, Pune, family", reaction: "rejects", reason: "No local store to check quality first." },
  { name: "Isha", meta: "24, Pune, student", reaction: "hesitates", reason: "Waits for a discount or a reviewer she trusts." },
  { name: "Karan", meta: "38, Pune, manager", reaction: "buys", reason: "Values convenience and fast delivery." },
  { name: "Anita", meta: "52, Pune, retired", reaction: "rejects", reason: "Prefers to buy in person from known shops." },
];

const AUDIENCES = [
  { title: "Growing brands", body: "Small and mid-size businesses deciding which city to open next." },
  { title: "Indian B2B firms", body: "Test how buyers react before opening a new region." },
  { title: "Global companies", body: "Entering India and unsure which market, price or channel to start with." },
];

const FAQS = [
  { q: "How is this different from asking a chatbot?", a: "A fixed workflow, sourced data and the same structured output every time, so results can be compared across cities." },
  { q: "Where does the data come from?", a: "Open datasets and licensed APIs, ranked by trust tier. Each number in a report links to its source." },
  { q: "How accurate is it?", a: "Directional. Simulated customers are modelled, not surveyed. Each report states its confidence and flags where data is thin." },
  { q: "Is my data private?", a: "What you enter stays yours. Hosting is planned for an India region." },
];

function Hero() {
  return (
    <section className="mx-auto flex max-w-6xl flex-wrap items-center gap-12 px-6 pb-14 pt-14 md:pt-20">
      <div className="min-w-0 flex-[1_1_440px]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-5 inline-block rounded border border-brand px-3 py-1 text-[13px] font-semibold uppercase tracking-[0.08em] text-brand">
            Market rehearsal for India
          </div>
          <h1 className="font-display text-[clamp(38px,5.6vw,60px)] font-bold leading-[1.06] tracking-tight">
            See how customers will react, before you enter the city.
          </h1>
          <p className="mt-5 max-w-[34rem] text-lg text-mute">
            Simulate a crowd of individual customers in your next market. Get a verdict, charts and a report where every number links to a ranked source.
          </p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <LinkButton to="/new">Run a market rehearsal</LinkButton>
            <LinkButton to="/report" variant="secondary">See a sample report</LinkButton>
          </div>
          <p className="mt-5 text-sm text-mute">Directional decision support. Invite-only during testing.</p>
        </motion.div>
      </div>
      <div className="flex-[1_1_440px]">
        <Card className="overflow-hidden bg-fill/60 p-2">
          <div className="mx-auto aspect-square w-full max-w-[520px]">
            <IndiaMap interactive className="h-full w-full" />
          </div>
        </Card>
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-6 py-7">
        <div className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-mute">Built on ranked sources</div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {SOURCE_STRIP.map((s) => (
            <li key={s} className="flex h-12 items-center justify-center rounded bg-fill px-2 text-center text-[13px] text-mute">
              {s}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-10 pt-20">
      <Eyebrow>How it works</Eyebrow>
      <H2 className="mb-8">Four steps, mostly choices instead of typing.</H2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.08}>
            <Card className="h-full p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft font-display text-lg font-bold text-brand-deep">
                {s.n}
              </div>
              <h3 className="mb-2 text-xl font-semibold">{s.title}</h3>
              <p className="text-[15px] text-mute">{s.body}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const DEMO_ANSWERS = { salesModel: "d2c", pricePosition: "mid", stage: "no", edge: ["quality"] };

/** A live taste of the engine: drag the price and 40 simulated customers re-react. */
function PriceDemo() {
  const reduce = useReducedMotion();
  const [price, setPrice] = useState(50);
  const factor = 0.1 + (price / 100) * 0.8;
  const pop = useMemo(() => runToEnd(DEMO_ANSWERS, "Pune", factor), [factor]);
  const counts = tally(pop.personas);
  const total = pop.personas.length;
  const label = price < 34 ? "Low" : price < 67 ? "Mid" : "High";

  return (
    <Card className="p-5">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <div className="font-semibold">Try it: move the price</div>
        <span className="text-xs text-mute">40 simulated customers, sample offer</span>
      </div>
      <label htmlFor="price-demo" className="mb-1 mt-3 block text-sm text-mute">
        Price point: <strong className="text-ink">{label}</strong>
      </label>
      <input
        id="price-demo"
        type="range"
        min={0}
        max={100}
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
        aria-valuetext={`${label} price`}
        className="w-full accent-[#0b6b5f]"
      />
      <ul className="mt-4 grid grid-cols-10 gap-1.5" aria-label="Reaction of each of 40 simulated customers">
        {pop.personas.map((p) => (
          <motion.li
            key={p.id}
            layout={!reduce}
            animate={{ backgroundColor: REACTION_FILL[p.reaction] }}
            transition={{ duration: 0.3 }}
            className="aspect-square rounded-full border-2 border-ink"
            title={`${p.name}: ${p.reaction}`}
          />
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <ReactionLegend />
        <span className="tabular-nums text-mute">
          Buys {Math.round((counts.buys / total) * 100)}% · Hesitates {Math.round((counts.hesitates / total) * 100)}% · Rejects{" "}
          {Math.round((counts.rejects / total) * 100)}%
        </span>
      </div>
    </Card>
  );
}

function Simulation() {
  return (
    <section id="simulation" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-14">
      <div className="flex flex-wrap items-start gap-12">
        <div className="min-w-0 flex-[1_1_360px]">
          <Eyebrow>The simulation</Eyebrow>
          <H2 className="mb-4">Not segments. Individuals.</H2>
          <p className="mb-5 text-mute">
            Each simulated customer has a history, a budget, habits and doubts, built from data about the city and your existing customers. They react to your offer, and to each other.
          </p>
          <ul className="mb-8 flex list-disc flex-col gap-2 pl-5">
            <li>Word of mouth spreads through realistic local networks</li>
            <li>Test a price change or a competitor move mid-run</li>
            <li>Quick run or deep run, with a cost cap on every report</li>
          </ul>
          <PriceDemo />
        </div>
        <div className="grid min-w-0 flex-[1_1_440px] gap-3.5 sm:grid-cols-2">
          {PERSONAS.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.06}>
              <Card className="h-full p-4">
                <div className="mb-2.5 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-fill text-sm font-bold text-mute" aria-hidden="true">
                    {p.name[0]}
                  </div>
                  <div className="text-[13px] leading-tight">
                    <strong>{p.name}</strong>
                    <div className="text-mute">{p.meta}</div>
                  </div>
                </div>
                <ReactionChip reaction={p.reaction} />
                <p className="mt-2 text-[13px] text-mute">{p.reason}</p>
              </Card>
            </Reveal>
          ))}
          <p className="text-xs text-mute sm:col-span-2">Sample personas for illustration.</p>
        </div>
      </div>
    </section>
  );
}

function ReportPreview() {
  return (
    <section className="border-y border-line bg-card">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <Eyebrow>The report</Eyebrow>
        <H2 className="mb-2">Charts first. Evidence one click away.</H2>
        <p className="mb-8 text-mute">Sample data, for illustration.</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Card className="bg-paper p-5">
            <div className="mb-4 font-semibold">City ranking</div>
            <BarList
              highlightFirst
              unit=""
              items={[
                { label: "Pune", value: 82 },
                { label: "Indore", value: 68 },
                { label: "Jaipur", value: 55 },
                { label: "Nagpur", value: 41 },
              ]}
            />
          </Card>
          <Card className="bg-paper p-5">
            <div className="mb-4 font-semibold">Adoption by segment</div>
            <BarList
              items={[
                { label: "Young professionals", value: 78 },
                { label: "Young families", value: 64 },
                { label: "Students", value: 52 },
                { label: "Retirees", value: 21 },
              ]}
            />
          </Card>
          <Card className="bg-paper p-5">
            <div className="mb-3 font-semibold">Verdict and confidence</div>
            <div className="font-display text-3xl font-bold leading-tight">Conditional Go</div>
            <p className="mb-4 mt-1 text-[13px] text-mute">Confidence: medium. Data is thin for two segments.</p>
            <Meter value={62} label="Report confidence" />
            <p className="mt-4 border-t border-dashed border-line pt-3 text-[13px]">
              Every figure carries a source tag and a trust tier.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}

function Sources() {
  return (
    <section id="sources" className="mx-auto flex max-w-6xl scroll-mt-20 flex-wrap items-center gap-12 px-6 py-20">
      <div className="min-w-0 flex-[1_1_360px]">
        <Eyebrow>Sources</Eyebrow>
        <H2 className="mb-4">We rank evidence, and show you when it disagrees.</H2>
        <p className="text-mute">
          Official and statistical sources outrank news, and news outranks everything else. When two sources conflict, the report shows both, with their tiers.
        </p>
      </div>
      <ul className="flex min-w-0 flex-[1_1_420px] flex-col gap-2.5">
        {TIERS.map((t, i) => (
          <Reveal key={t.tier} delay={i * 0.07}>
            <li className="flex items-center gap-4 rounded-lg border border-line bg-card px-4 py-3.5">
              <TierBadge tier={t.tier} />
              <div>
                <div className="font-semibold">{t.title}</div>
                <div className="text-[13px] text-mute">{t.note}</div>
              </div>
            </li>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

function Audiences() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-16">
      <H2 className="mb-6">Who it is for</H2>
      <div className="grid gap-5 md:grid-cols-3">
        {AUDIENCES.map((a, i) => (
          <Reveal key={a.title} delay={i * 0.08}>
            <Card className="h-full p-6">
              <h3 className="mb-2 text-xl font-semibold">{a.title}</h3>
              <p className="text-[15px] text-mute">{a.body}</p>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function HonestNote() {
  return (
    <section className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-2 font-display text-2xl font-bold">Directional, not a guarantee.</div>
        <p className="max-w-3xl text-[#e5e3db]">
          Simulated customers are modelled, not surveyed. Every report states its confidence and flags where data is thin, so you know how far to trust it.
        </p>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-20 px-6 py-20">
      <H2 className="mb-6">Questions</H2>
      <div className="border-b border-line">
        {FAQS.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} className="border-t border-line">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left font-semibold"
                >
                  {f.q}
                  <span aria-hidden="true" className="text-2xl leading-none">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
              </h3>
              {isOpen && (
                <p id={`faq-${i}`} className="pb-4 text-[15px] text-mute">
                  {f.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="border-y border-brand bg-brand-soft">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-6 py-14">
        <h2 className="max-w-2xl font-display text-[clamp(26px,3.4vw,34px)] font-bold leading-tight">
          Rehearse your next market before you spend on it.
        </h2>
        <LinkButton to="/new">Request access</LinkButton>
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <HowItWorks />
      <Simulation />
      <ReportPreview />
      <Sources />
      <Audiences />
      <HonestNote />
      <Faq />
      <FinalCta />
    </>
  );
}
