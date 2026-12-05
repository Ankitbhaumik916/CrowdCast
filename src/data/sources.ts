export type Tier = 1 | 2 | 3 | 4;

export interface Source {
  n: number;
  tier: Tier;
  title: string;
  meta: string;
  stale?: boolean;
}

export const TIERS: Array<{ tier: Tier; title: string; note: string }> = [
  { tier: 1, title: "Government and statistical bodies", note: "Highest trust. Census-type and official data." },
  { tier: 2, title: "Research and industry reports", note: "Published studies and trade associations." },
  { tier: 3, title: "Reputable news", note: "Dated, attributed reporting." },
  { tier: 4, title: "Everything else", note: "Used sparingly and always flagged." },
];

/**
 * Placeholder sources for the demo report. The real data layer will replace
 * these with live, ranked sources; the titles say "placeholder" on purpose.
 */
export const SAMPLE_SOURCES: Source[] = [
  { n: 1, tier: 1, title: "Official demographic and household data (placeholder)", meta: "Government statistics" },
  { n: 2, tier: 1, title: "Household consumption survey (placeholder)", meta: "Statistical body" },
  { n: 3, tier: 2, title: "Industry research on category growth (placeholder)", meta: "Research firm" },
  { n: 4, tier: 2, title: "City income estimates (placeholder)", meta: "Industry report, older than 2 years", stale: true },
  { n: 5, tier: 3, title: "Retail expansion coverage (placeholder)", meta: "News, dated" },
];

export const SOURCE_STRIP = [
  "Government statistics",
  "Central bank data",
  "Industry research",
  "Trade bodies",
  "Verified news",
];
