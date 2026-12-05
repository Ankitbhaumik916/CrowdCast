import { CITIES } from "./cities";

export type Answers = Record<string, string | string[] | undefined>;

export interface Option {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export type FieldType = "single" | "multi" | "select" | "cities";

export interface Field {
  id: string;
  label: string;
  help?: string;
  type: FieldType;
  options: Option[] | ((a: Answers) => Option[]);
  max?: number;
  /** Counts toward report confidence. `core` fields weigh more. */
  weight: "core" | "boost";
  required?: boolean;
  showIf?: (a: Answers) => boolean;
}

export interface Step {
  id: string;
  title: string;
  question: string;
  intro: string;
  fields: Field[];
}

const isB2B = (a: Answers) => a.salesModel === "b2b";
const asList = (v: Answers[string]): string[] => (Array.isArray(v) ? v : v ? [v] : []);

export const SALES_MODELS: Option[] = [
  { value: "d2c", label: "D2C / online brand", hint: "You sell to consumers online" },
  { value: "retail", label: "Retail / stores", hint: "Physical stores or outlets" },
  { value: "b2b", label: "B2B / services", hint: "You sell to businesses" },
];

const categories = (a: Answers): Option[] => {
  if (a.salesModel === "retail")
    return [
      { value: "fashion", label: "Fashion and apparel" },
      { value: "grocery", label: "Grocery and daily needs" },
      { value: "fnb", label: "Food and beverage" },
      { value: "electronics", label: "Electronics" },
      { value: "home", label: "Home and living" },
    ];
  if (a.salesModel === "b2b")
    return [
      { value: "saas", label: "Software and SaaS" },
      { value: "logistics", label: "Logistics and supply" },
      { value: "manufacturing", label: "Manufacturing inputs" },
      { value: "professional", label: "Professional services" },
      { value: "fintech", label: "Financial services" },
    ];
  return [
    { value: "fashion", label: "Fashion and apparel" },
    { value: "beauty", label: "Beauty and personal care" },
    { value: "food", label: "Food and beverage" },
    { value: "home", label: "Home and living" },
    { value: "wellness", label: "Health and wellness" },
  ];
};

const channels = (a: Answers): Option[] =>
  isB2B(a)
    ? [
        { value: "direct", label: "Direct sales team" },
        { value: "partners", label: "Channel partners" },
        { value: "inbound", label: "Inbound and online" },
        { value: "tenders", label: "Tenders and procurement" },
      ]
    : a.salesModel === "retail"
      ? [
          { value: "own-stores", label: "Own stores" },
          { value: "franchise", label: "Franchise" },
          { value: "marketplaces", label: "Marketplaces" },
          { value: "quick-commerce", label: "Quick commerce" },
        ]
      : [
          { value: "own-site", label: "Own website and app" },
          { value: "marketplaces", label: "Marketplaces" },
          { value: "social", label: "Social commerce" },
          { value: "pop-ups", label: "Pop-ups and offline" },
        ];

export const STEPS: Step[] = [
  {
    id: "business",
    title: "Business",
    question: "What kind of business are you?",
    intro: "These choices decide which data and customer types we use.",
    fields: [
      {
        id: "size",
        label: "Company size",
        type: "single",
        weight: "core",
        required: true,
        options: [
          { value: "smb", label: "Small business" },
          { value: "mid", label: "Mid-size" },
          { value: "large", label: "Large company" },
          { value: "global", label: "Global company entering India" },
        ],
      },
      {
        id: "salesModel",
        label: "How do you sell?",
        help: "This picks the simulation pack.",
        type: "single",
        weight: "core",
        required: true,
        options: SALES_MODELS,
      },
      {
        id: "stage",
        label: "Do you already operate in India?",
        type: "single",
        weight: "boost",
        options: [
          { value: "yes", label: "Yes, in one or more cities" },
          { value: "no", label: "No, this is a new entry" },
        ],
      },
    ],
  },
  {
    id: "move",
    title: "The move",
    question: "Where are you moving?",
    intro: "Choose from the options. Pick several cities to compare them.",
    fields: [
      {
        id: "moveType",
        label: "What kind of move is it?",
        type: "single",
        weight: "core",
        required: true,
        options: [
          { value: "expand", label: "Expand", hint: "Keep the current city and add another" },
          { value: "migrate", label: "Migrate", hint: "Move operations to a new city" },
          { value: "new", label: "New entry to India" },
        ],
      },
      {
        id: "origin",
        label: "Where do you operate today?",
        type: "select",
        weight: "boost",
        showIf: (a) => a.moveType !== "new",
        options: CITIES.map((c) => ({ value: c.id, label: c.name })),
      },
      {
        id: "destinations",
        label: "Destinations to test",
        help: "Pick up to 4. Two or more switches the report to compare mode.",
        type: "cities",
        weight: "core",
        required: true,
        max: 4,
        options: CITIES.map((c) => ({ value: c.id, label: c.name, hint: c.state })),
      },
      {
        id: "timeline",
        label: "When do you want to launch?",
        type: "single",
        weight: "boost",
        options: [
          { value: "3m", label: "Within 3 months" },
          { value: "6m", label: "3 to 6 months" },
          { value: "12m", label: "6 to 12 months" },
        ],
      },
    ],
  },
  {
    id: "offer",
    title: "Your offer",
    question: "What are you offering?",
    intro: "Simulated customers react to this, so it matters most.",
    fields: [
      {
        id: "category",
        label: "Category",
        type: "single",
        weight: "core",
        required: true,
        options: categories,
      },
      {
        id: "pricePosition",
        label: "Where does your price sit?",
        type: "single",
        weight: "core",
        required: true,
        options: [
          { value: "value", label: "Value", hint: "Below most competitors" },
          { value: "mid", label: "Mid-market" },
          { value: "premium", label: "Premium", hint: "Above most competitors" },
        ],
      },
      {
        id: "channels",
        label: "How will you reach customers?",
        type: "multi",
        weight: "boost",
        max: 3,
        options: channels,
      },
      {
        id: "edge",
        label: "What sets you apart?",
        help: "Pick up to two.",
        type: "multi",
        weight: "boost",
        max: 2,
        options: [
          { value: "price", label: "Lower price" },
          { value: "quality", label: "Higher quality" },
          { value: "convenience", label: "Convenience" },
          { value: "brand", label: "Brand and trust" },
          { value: "unique", label: "Something no one else offers" },
        ],
      },
    ],
  },
  {
    id: "customers",
    title: "Your customers",
    question: "Who buys from you today?",
    intro: "If you have customers, describe them. If not, we build the profile from the city's data.",
    fields: [
      {
        id: "hasCustomers",
        label: "Do you have existing customers?",
        type: "single",
        weight: "core",
        required: true,
        options: [
          { value: "yes", label: "Yes, I can describe them" },
          { value: "no", label: "No, build it from location data" },
        ],
      },
      {
        id: "ageBands",
        label: "Main age groups",
        type: "multi",
        weight: "boost",
        max: 3,
        showIf: (a) => a.hasCustomers === "yes" && !isB2B(a),
        options: [
          { value: "18-24", label: "18 to 24" },
          { value: "25-34", label: "25 to 34" },
          { value: "35-44", label: "35 to 44" },
          { value: "45+", label: "45 and over" },
        ],
      },
      {
        id: "incomeBands",
        label: "Household income",
        type: "multi",
        weight: "boost",
        max: 3,
        showIf: (a) => a.hasCustomers === "yes" && !isB2B(a),
        options: [
          { value: "low", label: "Lower" },
          { value: "lower-mid", label: "Lower-middle" },
          { value: "upper-mid", label: "Upper-middle" },
          { value: "high", label: "Higher" },
        ],
      },
      {
        id: "buyingHabit",
        label: "How do they mostly buy?",
        type: "multi",
        weight: "boost",
        max: 2,
        showIf: (a) => a.hasCustomers === "yes" && !isB2B(a),
        options: [
          { value: "impulse", label: "On impulse" },
          { value: "research", label: "After research" },
          { value: "repeat", label: "Repeat purchases" },
          { value: "gift", label: "Gifts and occasions" },
        ],
      },
      {
        id: "buyerRole",
        label: "Who is the buyer?",
        type: "multi",
        weight: "boost",
        max: 2,
        showIf: (a) => isB2B(a),
        options: [
          { value: "owner", label: "Owner or founder" },
          { value: "procurement", label: "Procurement" },
          { value: "ops", label: "Operations head" },
          { value: "it", label: "IT or technology head" },
          { value: "finance", label: "Finance head" },
        ],
      },
      {
        id: "buyerSize",
        label: "Buyer company size",
        type: "multi",
        weight: "boost",
        max: 2,
        showIf: (a) => isB2B(a),
        options: [
          { value: "small", label: "Small" },
          { value: "mid", label: "Mid-size" },
          { value: "large", label: "Large" },
        ],
      },
    ],
  },
  {
    id: "decision",
    title: "The decision",
    question: "What do you want to decide?",
    intro: "The report is organised around this question.",
    fields: [
      {
        id: "decision",
        label: "Decision",
        type: "single",
        weight: "core",
        required: true,
        options: (a) => [
          { value: "go", label: "Go or no-go for this city" },
          ...(asList(a.destinations).length > 1
            ? [{ value: "rank", label: "Which city should come first" }]
            : []),
          { value: "price", label: "Is my price right" },
          { value: "channel", label: "Which channel to start with" },
        ],
      },
      {
        id: "risk",
        label: "Your risk appetite",
        type: "single",
        weight: "boost",
        options: [
          { value: "cautious", label: "Cautious" },
          { value: "balanced", label: "Balanced" },
          { value: "bold", label: "Bold" },
        ],
      },
      {
        id: "mode",
        label: "Run type",
        help: "Quick is about 40 personas. Deep is a few hundred.",
        type: "single",
        weight: "core",
        required: true,
        options: [
          { value: "quick", label: "Quick", hint: "Capped at Rs 20" },
          { value: "deep", label: "Deep", hint: "Coming soon", disabled: true },
        ],
      },
    ],
  },
];

export const resolveOptions = (f: Field, a: Answers): Option[] =>
  typeof f.options === "function" ? f.options(a) : f.options;

export const visibleFields = (step: Step, a: Answers): Field[] =>
  step.fields.filter((f) => (f.showIf ? f.showIf(a) : true));

export const hasValue = (v: Answers[string]): boolean =>
  Array.isArray(v) ? v.length > 0 : Boolean(v);

export function missingRequired(step: Step, a: Answers): Field[] {
  return visibleFields(step, a).filter((f) => f.required && !hasValue(a[f.id]));
}

/** 0..100. Core fields count three times as much as boosters. */
export function confidenceScore(a: Answers): number {
  let got = 0;
  let total = 0;
  for (const step of STEPS) {
    for (const f of visibleFields(step, a)) {
      const w = f.weight === "core" ? 3 : 1;
      total += w;
      if (hasValue(a[f.id])) got += w;
    }
  }
  return total === 0 ? 0 : Math.round((got / total) * 100);
}

export function confidenceLabel(score: number): "Directional" | "Medium" | "High" {
  if (score >= 80) return "High";
  if (score >= 55) return "Medium";
  return "Directional";
}
