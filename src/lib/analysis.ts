// Turns a set of intake answers into report data by running the demo engine to
// the end for every chosen destination. Deterministic, so the report always
// agrees with what the simulation page showed for the same answers.

import { cityById, type City } from "../data/cities";
import { confidenceLabel, confidenceScore, type Answers } from "../data/intake";
import { effectiveAnswers, hasDestinations } from "../data/sample";
import { SAMPLE_SOURCES, type Source } from "../data/sources";
import { mulberry32 } from "./rng";
import {
  BLOCKER_LABEL,
  TOTAL_ROUNDS,
  createPopulation,
  estimatedCost,
  objections,
  stepRound,
  tally,
  type Blocker,
  type Population,
} from "./simulation";

export interface SegmentResult {
  id: string;
  label: string;
  pct: number;
  src: number;
}

export interface CityResult {
  city: City;
  buys: number;
  hesitates: number;
  rejects: number;
  segments: SegmentResult[];
  objections: Array<{ blocker: Exclude<Blocker, "none">; label: string; pct: number }>;
  curve: Array<{ price: number; adoption: number }>;
}

export type VerdictLabel = "Go" | "Conditional Go" | "No-Go";

export interface Analysis {
  isSample: boolean;
  cities: CityResult[];
  winner: CityResult;
  verdict: { label: VerdictLabel; headline: string; body: string };
  confidence: { score: number; label: string };
  coverage: Array<{ label: string; level: "Strong" | "Medium" | "Thin"; pct: number }>;
  thinDataNote: string | null;
  plan: Array<{ when: string; what: string }>;
  sources: Source[];
  cost: number;
  personas: number;
  rounds: number;
}

const pct = (n: number, total: number) => Math.round((n / total) * 100);

export function runToEnd(a: Answers, cityName: string, priceFactor?: number): Population {
  let pop = createPopulation(a, cityName, priceFactor);
  const rng = mulberry32(pop.seed + 1);
  for (let r = 1; r <= TOTAL_ROUNDS; r++) pop = stepRound(pop, r, null, rng).population;
  return pop;
}

const SEGMENT_SOURCE = [1, 2, 1, 3, 3];

function analyseCity(a: Answers, city: City): CityResult {
  const pop = runToEnd(a, city.name);
  const counts = tally(pop.personas);
  const total = pop.personas.length;

  const segments: SegmentResult[] = pop.segments.map((s, i) => {
    const members = pop.personas.filter((p) => p.segment === s.id);
    return {
      id: s.id,
      label: s.label,
      pct: pct(members.filter((p) => p.reaction === "buys").length, Math.max(1, members.length)),
      src: SEGMENT_SOURCE[i % SEGMENT_SOURCE.length],
    };
  });

  const blocked = pop.personas.filter((p) => p.blocker !== "none").length;
  const obj = objections(pop.personas).map((o) => ({
    blocker: o.blocker,
    label: BLOCKER_LABEL[o.blocker],
    pct: pct(o.count, Math.max(1, blocked)),
  }));

  const curve = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => {
    const end = runToEnd(a, city.name, f);
    return { price: f, adoption: pct(tally(end.personas).buys, end.personas.length) };
  });

  return {
    city,
    buys: pct(counts.buys, total),
    hesitates: pct(counts.hesitates, total),
    rejects: pct(counts.rejects, total),
    segments,
    objections: obj,
    curve,
  };
}

function asList(v: Answers[string]): string[] {
  return Array.isArray(v) ? v : v ? [v] : [];
}

export function analyse(input: Answers): Analysis {
  const isSample = !hasDestinations(input);
  const a = effectiveAnswers(input);
  const chosen = asList(a.destinations)
    .map((id) => cityById(id))
    .filter((c): c is City => Boolean(c));

  const cities = chosen.map((c) => analyseCity(a, c)).sort((x, y) => y.buys - x.buys);
  const winner = cities[0];

  const label: VerdictLabel = winner.buys >= 45 ? "Go" : winner.buys >= 30 ? "Conditional Go" : "No-Go";
  const topBlocker = winner.objections[0]?.label.toLowerCase() ?? "no single blocker";
  const decision = a.decision;
  const multi = cities.length > 1;

  const headline =
    label === "No-Go" && multi
      ? `No-Go in all ${cities.length} cities. ${winner.city.name} is closest.`
      : decision === "price"
        ? `${label} on price in ${winner.city.name}`
        : multi && decision !== "go"
          ? `${winner.city.name} first. ${label}.`
          : `${label} for ${winner.city.name}`;

  const highPrice = winner.curve[winner.curve.length - 1];
  const lowPrice = winner.curve[0];
  const body =
    `About ${winner.buys}% of simulated customers in ${winner.city.name} buy, ` +
    `${winner.hesitates}% hesitate and ${winner.rejects}% reject. ` +
    `The main blocker is ${topBlocker}. ` +
    (lowPrice.adoption > highPrice.adoption
      ? `Adoption ranges from ${highPrice.adoption}% at the highest price point to ${lowPrice.adoption}% at the lowest.`
      : `Price changes move adoption only a little in this run.`);

  const score = confidenceScore(a);
  const conf = { score, label: confidenceLabel(score) };

  const coverage: Analysis["coverage"] = [
    { label: "Demographics", pct: 90 },
    { label: "Spending patterns", pct: Math.min(85, 45 + Math.round(score * 0.25)) },
    { label: "Competitors", pct: 50 },
    { label: "Local sentiment", pct: 25 },
  ].map((c) => ({ ...c, level: c.pct >= 75 ? "Strong" : c.pct >= 45 ? "Medium" : "Thin" }));

  const thin = coverage.filter((c) => c.level === "Thin").map((c) => c.label.toLowerCase());
  const thinDataNote =
    thin.length > 0
      ? `Data on ${thin.join(" and ")} is thin for ${winner.city.name}. Treat results that depend on it as indicative.`
      : null;

  const plan = [
    { when: "Days 1 to 30", what: `Soft launch in two areas of ${winner.city.name} with an introductory offer.` },
    {
      when: "Days 31 to 60",
      what: winner.objections[0]?.blocker === "trial"
        ? "Open a pop-up or trial point so people can try before they buy."
        : winner.objections[0]?.blocker === "trust"
          ? "Collect local reviews and partner with a trusted local voice."
          : "Test a lower entry price or a bundle against the main objection.",
    },
    { when: "Days 61 to 90", what: "Review the numbers and widen to the next areas." },
  ];

  return {
    isSample,
    cities,
    winner,
    verdict: { label, headline, body },
    confidence: conf,
    coverage,
    thinDataNote,
    plan,
    sources: SAMPLE_SOURCES,
    cost: estimatedCost(cities.length),
    personas: 40,
    rounds: TOTAL_ROUNDS,
  };
}
