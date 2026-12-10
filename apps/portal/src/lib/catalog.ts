// The fixed shape of a service menu. The runner's planner will mirror these.

export const VARIANTS = [
  { id: "synthetic", label: "Synthetic oil" },
  { id: "conventional", label: "Conventional oil" },
  { id: "diesel", label: "Diesel" },
  { id: "hybrid", label: "Hybrid" },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];

const GROUP_NAMES = [
  "Compact cars", "Midsize sedans", "Full-size sedans", "Sports cars",
  "Luxury sedans", "Small SUVs", "Midsize SUVs", "Full-size SUVs",
  "Minivans", "Small pickups", "Full-size pickups", "Heavy-duty pickups",
  "Cargo vans", "Passenger vans", "Crossovers", "Wagons",
  "Hatchbacks", "Coupes", "Convertibles", "Luxury SUVs",
  "Off-road 4x4", "Performance SUVs", "Compact EV-ready", "Fleet sedans",
  "Fleet pickups", "Rideshare vehicles", "Classic cars", "Imports: Europe",
  "Imports: Asia", "Turbo engines", "Rotary engines", "Heavy-duty trucks",
];

export const MILEAGE_GROUPS = GROUP_NAMES.map((name, i) => ({
  id: i + 1,
  label: `Group ${String(i + 1).padStart(2, "0")}: ${name}`,
}));

export const INTERVALS = [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000];

const DESCRIPTIONS: Record<number, string> = {
  5000: "Oil and filter change, tire rotation",
  10000: "Oil change, rotation, brake inspection",
  15000: "Oil change, cabin air filter",
  20000: "Oil change, rotation, engine air filter",
  25000: "Oil and filter change",
  30000: "Major service: fluids, filters, inspection",
  35000: "Oil and filter change",
  40000: "Oil change, brake fluid flush",
  45000: "Oil and filter change",
  50000: "Major service, coolant flush",
};

const VARIANT_MULTIPLIER: Record<VariantId, number> = {
  synthetic: 1.25, conventional: 1, diesel: 1.6, hybrid: 1.1,
};

/** Deterministic default values, so every fresh database looks the same. */
export function defaultSetting(variant: VariantId, group: number, interval: number) {
  const major = interval % 30000 === 0 || interval === 50000;
  const base = major ? 22000 : interval % 10000 === 0 ? 8000 : 4500;
  const groupBump = 1 + (group - 1) * 0.02;
  const priceCents = Math.round((base * VARIANT_MULTIPLIER[variant] * groupBump) / 100) * 100 - 5;
  const laborHours = Math.round((major ? 2.5 : interval % 10000 === 0 ? 1.0 : 0.5) * groupBump * 10) / 10;
  return { enabled: true, priceCents, laborHours, description: DESCRIPTIONS[interval] };
}

export function isVariant(v: string | undefined): v is VariantId {
  return VARIANTS.some((x) => x.id === v);
}
