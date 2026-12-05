// Demo simulation engine.
//
// This is a deterministic stand-in for the real LLM-backed persona engine. It
// keeps the same shape (population, network, rounds, events, objections) so the
// UI does not change when the backend arrives. Nothing here is real market data.

import type { Reaction } from "../data/cities";
import type { Answers } from "../data/intake";
import { hashString, mulberry32, pick, type Rng } from "./rng";

export type Blocker = "price" | "trial" | "trust" | "delivery" | "none";

export interface SegmentDef {
  id: string;
  label: string;
  appeal: number;
  priceSensitivity: number;
  /** Centre of this segment on the abstract social map, 0..100. */
  cx: number;
  cy: number;
}

export interface Persona {
  id: number;
  name: string;
  age: number;
  segment: string;
  segmentLabel: string;
  x: number;
  y: number;
  priceSensitivity: number;
  trustNeed: number;
  score: number;
  reaction: Reaction;
  blocker: Blocker;
  neighbours: number[];
}

export interface SimEvent {
  id: "competitor" | "review" | "trial";
  label: string;
  description: string;
}

export const EVENTS: SimEvent[] = [
  { id: "competitor", label: "Competitor discount", description: "A rival cuts prices by 20 percent." },
  { id: "review", label: "Local reviewer endorses you", description: "A trusted local voice posts a positive review." },
  { id: "trial", label: "You add a free trial", description: "Customers can try before they buy." },
];

export interface FeedItem {
  round: number;
  who: string;
  what: string;
}

export interface RoundSnapshot {
  round: number;
  counts: Record<Reaction, number>;
  objections: Array<{ blocker: Exclude<Blocker, "none">; count: number }>;
}

export const TOTAL_ROUNDS = 8;
export const POPULATION = 40;
export const COST_CAP = 20;

/** Demo cost model, in rupees: one city is cheap, more cities cost more, and the cap always holds. */
export function estimatedCost(cityCount: number): number {
  const raw = TOTAL_ROUNDS * 1.1 * (1 + 0.55 * (Math.max(1, cityCount) - 1));
  return Math.min(COST_CAP, Math.round(raw * 10) / 10);
}

const CONSUMER_SEGMENTS: SegmentDef[] = [
  { id: "young-pro", label: "Young professionals", appeal: 0.62, priceSensitivity: 0.45, cx: 28, cy: 30 },
  { id: "young-fam", label: "Young families", appeal: 0.5, priceSensitivity: 0.62, cx: 70, cy: 28 },
  { id: "students", label: "Students", appeal: 0.55, priceSensitivity: 0.82, cx: 24, cy: 72 },
  { id: "established", label: "Established households", appeal: 0.42, priceSensitivity: 0.5, cx: 72, cy: 70 },
  { id: "retirees", label: "Retirees", appeal: 0.28, priceSensitivity: 0.55, cx: 50, cy: 52 },
];

const B2B_SEGMENTS: SegmentDef[] = [
  { id: "owner-led", label: "Owner-led firms", appeal: 0.45, priceSensitivity: 0.7, cx: 26, cy: 30 },
  { id: "mid-procurement", label: "Mid-size procurement", appeal: 0.4, priceSensitivity: 0.55, cx: 72, cy: 28 },
  { id: "enterprise-it", label: "Enterprise IT", appeal: 0.38, priceSensitivity: 0.35, cx: 26, cy: 72 },
  { id: "ops-heads", label: "Operations heads", appeal: 0.48, priceSensitivity: 0.5, cx: 72, cy: 70 },
  { id: "finance", label: "Finance heads", appeal: 0.3, priceSensitivity: 0.6, cx: 50, cy: 50 },
];

const FIRST = ["Asha", "Rohan", "Meera", "Vikram", "Isha", "Arjun", "Neha", "Karan", "Divya", "Sameer", "Pooja", "Rahul", "Anita", "Imran", "Sneha", "Nikhil", "Kavya", "Manoj", "Tara", "Yash"];
const LAST = ["S.", "K.", "P.", "R.", "M.", "D.", "N.", "G."];

// Calibrated so a mid price gives roughly 40% buyers and the full price range
// sweeps adoption from about 65% down to 10%, with no one-sided collapse.
const PRICE_WEIGHT = 0.64;
const BASE_BIAS = 0.2;

const PRICE_FACTOR: Record<string, number> = { value: 0.15, mid: 0.4, premium: 0.75 };

export const BLOCKER_LABEL: Record<Exclude<Blocker, "none">, string> = {
  price: "Price above usual range",
  trial: "No way to try it first",
  trust: "Trust in an unknown brand",
  delivery: "Delivery reliability",
};

const LINES: Record<Exclude<Blocker, "none"> | "buys", string[]> = {
  buys: [
    "A friend already uses something similar, so I am in.",
    "This fits what I need. I will order it.",
    "The offer is good value for what it does.",
  ],
  price: [
    "I like it, but it is above what I usually spend.",
    "Too expensive compared with what is available locally.",
    "I would wait for a discount.",
  ],
  trial: [
    "I want to try it before I pay.",
    "Is there a store or a trial I can use first?",
  ],
  trust: [
    "I have not heard of this brand. I will wait for reviews.",
    "Who else here has bought from them?",
  ],
  delivery: [
    "I worry about delivery to my area.",
    "Returns and delivery matter to me. Not sure yet.",
  ],
};

export interface Population {
  segments: SegmentDef[];
  personas: Persona[];
  seed: number;
  cityName: string;
}

const asList = (v: Answers[string]): string[] => (Array.isArray(v) ? v : v ? [v] : []);

export function seedFromAnswers(a: Answers): number {
  return hashString(JSON.stringify(a, Object.keys(a).sort()));
}

function reactionOf(score: number): Reaction {
  if (score > 0.12) return "buys";
  if (score < -0.12) return "rejects";
  return "hesitates";
}

function blockerFor(p: { priceSensitivity: number; trustNeed: number }, score: number, rng: Rng): Blocker {
  if (score > 0.12) return "none";
  const w = { price: p.priceSensitivity, trust: p.trustNeed, trial: 0.35 + rng() * 0.2, delivery: 0.2 + rng() * 0.2 };
  let best: Blocker = "price";
  let max = -1;
  for (const k of Object.keys(w) as Array<keyof typeof w>) {
    if (w[k] > max) {
      max = w[k];
      best = k;
    }
  }
  return best;
}

export function createPopulation(a: Answers, cityName: string, priceFactorOverride?: number): Population {
  const seed = seedFromAnswers(a) ^ hashString(cityName);
  const rng = mulberry32(seed);
  const segments = a.salesModel === "b2b" ? B2B_SEGMENTS : CONSUMER_SEGMENTS;
  const pricePos = typeof a.pricePosition === "string" ? a.pricePosition : "mid";
  const priceFactor = priceFactorOverride ?? PRICE_FACTOR[pricePos] ?? 0.4;
  const edges = asList(a.edge);
  const edgeBoost = (edges.includes("quality") ? 0.06 : 0) + (edges.includes("brand") ? 0.06 : 0) + (edges.includes("convenience") ? 0.04 : 0);
  const priceBoost = edges.includes("price") ? 0.08 : 0;

  const personas: Persona[] = [];
  for (let i = 0; i < POPULATION; i++) {
    const seg = segments[i % segments.length];
    const priceSensitivity = Math.min(1, Math.max(0, seg.priceSensitivity + (rng() - 0.5) * 0.3));
    const trustNeed = Math.min(1, Math.max(0, 0.45 + (rng() - 0.5) * 0.6 + (a.stage === "no" ? 0.1 : 0)));
    const score = seg.appeal + edgeBoost + priceBoost - PRICE_WEIGHT * priceSensitivity * priceFactor - BASE_BIAS - 0.3 * (trustNeed - 0.45) + (rng() - 0.5) * 0.35;
    personas.push({
      id: i,
      name: `${pick(rng, FIRST)} ${pick(rng, LAST)}`,
      age: a.salesModel === "b2b" ? 30 + Math.floor(rng() * 25) : 19 + Math.floor(rng() * 40),
      segment: seg.id,
      segmentLabel: seg.label,
      x: Math.min(95, Math.max(5, seg.cx + (rng() - 0.5) * 30)),
      y: Math.min(92, Math.max(8, seg.cy + (rng() - 0.5) * 30)),
      priceSensitivity,
      trustNeed,
      score,
      reaction: reactionOf(score),
      blocker: "none",
      neighbours: [],
    });
  }

  // Each persona listens to its 3 nearest peers; same-segment peers count as closer.
  for (const p of personas) {
    p.neighbours = personas
      .filter((q) => q.id !== p.id)
      .map((q) => ({
        id: q.id,
        d: Math.hypot(p.x - q.x, p.y - q.y) * (q.segment === p.segment ? 0.7 : 1),
      }))
      .sort((m, n) => m.d - n.d)
      .slice(0, 3)
      .map((m) => m.id);
    p.blocker = blockerFor(p, p.score, rng);
  }

  return { segments, personas, seed, cityName };
}

export function tally(personas: Persona[]): RoundSnapshot["counts"] {
  const counts: Record<Reaction, number> = { buys: 0, hesitates: 0, rejects: 0 };
  for (const p of personas) counts[p.reaction]++;
  return counts;
}

export function objections(personas: Persona[]): RoundSnapshot["objections"] {
  const m = new Map<Exclude<Blocker, "none">, number>();
  for (const p of personas) {
    if (p.blocker === "none") continue;
    m.set(p.blocker, (m.get(p.blocker) ?? 0) + 1);
  }
  return [...m.entries()].map(([blocker, count]) => ({ blocker, count })).sort((x, y) => y.count - x.count);
}

/** Advance one round. Returns a new population and the conversations that happened. */
export function stepRound(
  pop: Population,
  round: number,
  event: SimEvent["id"] | null,
  rng: Rng,
): { population: Population; feed: FeedItem[] } {
  const byId = new Map(pop.personas.map((p) => [p.id, p]));
  const feed: FeedItem[] = [];

  const next = pop.personas.map((p) => {
    const peers = p.neighbours.map((id) => byId.get(id)!).filter(Boolean);
    const avg = peers.reduce((s, q) => s + q.score, 0) / Math.max(1, peers.length);
    let score = p.score + 0.32 * (avg - p.score) + (rng() - 0.5) * 0.06;
    if (event === "competitor") score -= 0.2 * p.priceSensitivity;
    if (event === "review") score += 0.2 * p.trustNeed;
    if (event === "trial") score += p.blocker === "trial" ? 0.28 : 0.06;
    score = Math.max(-1, Math.min(1, score));
    const reaction = reactionOf(score);
    const blocker = blockerFor(p, score, rng);
    return { ...p, score, reaction, blocker };
  });

  // Report up to three conversations from people whose reaction changed or who spoke to a peer.
  const speakers = next
    .filter((p, i) => p.reaction !== pop.personas[i].reaction)
    .slice(0, 3);
  const fillers = next.filter((p) => !speakers.includes(p)).slice(0, 3 - speakers.length);
  for (const p of [...speakers, ...fillers]) {
    const peer = next.find((q) => q.id === pick(rng, p.neighbours));
    const key = p.reaction === "buys" ? "buys" : p.blocker === "none" ? "price" : p.blocker;
    feed.push({
      round,
      who: peer ? `${p.name} to ${peer.name}` : p.name,
      what: pick(rng, LINES[key]),
    });
  }

  return { population: { ...pop, personas: next }, feed };
}
