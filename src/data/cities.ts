export type Reaction = "buys" | "hesitates" | "rejects";

export interface City {
  id: string;
  name: string;
  state: string;
  lon: number;
  lat: number;
  tier: 1 | 2;
  /** Sample reaction mix used only for the illustrative landing-page map. */
  sample: Record<Reaction, number>;
}

export const CITIES: City[] = [
  { id: "delhi", name: "Delhi NCR", state: "Delhi", lon: 77.2, lat: 28.6, tier: 1, sample: { buys: 38, hesitates: 41, rejects: 21 } },
  { id: "mumbai", name: "Mumbai", state: "Maharashtra", lon: 72.88, lat: 19.07, tier: 1, sample: { buys: 36, hesitates: 40, rejects: 24 } },
  { id: "bengaluru", name: "Bengaluru", state: "Karnataka", lon: 77.59, lat: 12.97, tier: 1, sample: { buys: 44, hesitates: 36, rejects: 20 } },
  { id: "hyderabad", name: "Hyderabad", state: "Telangana", lon: 78.48, lat: 17.39, tier: 1, sample: { buys: 40, hesitates: 38, rejects: 22 } },
  { id: "chennai", name: "Chennai", state: "Tamil Nadu", lon: 80.27, lat: 13.08, tier: 1, sample: { buys: 35, hesitates: 42, rejects: 23 } },
  { id: "kolkata", name: "Kolkata", state: "West Bengal", lon: 88.36, lat: 22.57, tier: 1, sample: { buys: 31, hesitates: 43, rejects: 26 } },
  { id: "ahmedabad", name: "Ahmedabad", state: "Gujarat", lon: 72.57, lat: 23.02, tier: 1, sample: { buys: 39, hesitates: 37, rejects: 24 } },
  { id: "pune", name: "Pune", state: "Maharashtra", lon: 73.86, lat: 18.52, tier: 2, sample: { buys: 42, hesitates: 37, rejects: 21 } },
  { id: "jaipur", name: "Jaipur", state: "Rajasthan", lon: 75.79, lat: 26.91, tier: 2, sample: { buys: 33, hesitates: 41, rejects: 26 } },
  { id: "lucknow", name: "Lucknow", state: "Uttar Pradesh", lon: 80.95, lat: 26.85, tier: 2, sample: { buys: 29, hesitates: 42, rejects: 29 } },
  { id: "indore", name: "Indore", state: "Madhya Pradesh", lon: 75.86, lat: 22.72, tier: 2, sample: { buys: 37, hesitates: 39, rejects: 24 } },
  { id: "nagpur", name: "Nagpur", state: "Maharashtra", lon: 79.09, lat: 21.15, tier: 2, sample: { buys: 30, hesitates: 43, rejects: 27 } },
  { id: "kochi", name: "Kochi", state: "Kerala", lon: 76.27, lat: 9.93, tier: 2, sample: { buys: 34, hesitates: 40, rejects: 26 } },
];

export const cityById = (id: string): City | undefined => CITIES.find((c) => c.id === id);
