import type { Answers } from "./intake";

/** Answers used when someone opens the simulation or report without filling in the intake. */
export const SAMPLE_ANSWERS: Answers = {
  size: "mid",
  salesModel: "d2c",
  stage: "no",
  moveType: "new",
  destinations: ["pune", "indore"],
  timeline: "6m",
  category: "fashion",
  pricePosition: "premium",
  channels: ["own-site", "marketplaces"],
  edge: ["quality", "brand"],
  hasCustomers: "no",
  decision: "rank",
  risk: "balanced",
  mode: "quick",
};

export const hasDestinations = (a: Answers): boolean => Array.isArray(a.destinations) && a.destinations.length > 0;

export const effectiveAnswers = (a: Answers): Answers => (hasDestinations(a) ? a : SAMPLE_ANSWERS);
