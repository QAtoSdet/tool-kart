/**
 * Config-driven unit conversion — pure and unit-tested.
 *
 * Linear categories (length, weight, area) define each unit's factor relative
 * to a base unit; conversion is value * fromFactor / toFactor. Temperature is
 * non-linear and handled with explicit to/from base (Celsius) functions.
 *
 * To add a category, add an entry to CATEGORIES. No other code changes needed.
 */

export interface LinearUnit {
  id: string;
  label: string;
  /** How many base units one of this unit equals. */
  factor: number;
  /** Regional/definition note shown to the user (land units vary by state). */
  note?: string;
}

export interface LinearCategory {
  id: string;
  label: string;
  kind: "linear";
  baseUnit: string;
  units: LinearUnit[];
}

export interface TemperatureUnit {
  id: string;
  label: string;
  toBase: (v: number) => number; // to Celsius
  fromBase: (v: number) => number; // from Celsius
}

export interface TemperatureCategory {
  id: string;
  label: string;
  kind: "temperature";
  units: TemperatureUnit[];
}

export type Category = LinearCategory | TemperatureCategory;

export const CATEGORIES: Category[] = [
  {
    id: "length",
    label: "Length",
    kind: "linear",
    baseUnit: "m",
    units: [
      { id: "mm", label: "Millimetre (mm)", factor: 0.001 },
      { id: "cm", label: "Centimetre (cm)", factor: 0.01 },
      { id: "m", label: "Metre (m)", factor: 1 },
      { id: "km", label: "Kilometre (km)", factor: 1000 },
      { id: "in", label: "Inch (in)", factor: 0.0254 },
      { id: "ft", label: "Foot (ft)", factor: 0.3048 },
      { id: "yd", label: "Yard (yd)", factor: 0.9144 },
      { id: "mi", label: "Mile (mi)", factor: 1609.344 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    kind: "linear",
    baseUnit: "kg",
    units: [
      { id: "mg", label: "Milligram (mg)", factor: 0.000001 },
      { id: "g", label: "Gram (g)", factor: 0.001 },
      { id: "kg", label: "Kilogram (kg)", factor: 1 },
      { id: "t", label: "Tonne (t)", factor: 1000 },
      { id: "lb", label: "Pound (lb)", factor: 0.45359237 },
      { id: "oz", label: "Ounce (oz)", factor: 0.028349523125 },
      { id: "quintal", label: "Quintal (100 kg, India)", factor: 100, note: "1 quintal = 100 kg in India." },
    ],
  },
  {
    id: "area",
    label: "Area",
    kind: "linear",
    baseUnit: "sqm",
    units: [
      { id: "sqm", label: "Square metre (m²)", factor: 1 },
      { id: "sqft", label: "Square foot (sq ft)", factor: 0.09290304 },
      { id: "sqyd", label: "Square yard (sq yd)", factor: 0.83612736 },
      { id: "sqkm", label: "Square kilometre (km²)", factor: 1000000 },
      { id: "acre", label: "Acre", factor: 4046.8564224 },
      { id: "hectare", label: "Hectare", factor: 10000 },
      { id: "are", label: "Are (100 m²)", factor: 100 },
      { id: "cent", label: "Cent / decimal / dismil (1/100 acre)", factor: 40.468564224, note: "1 cent (decimal/dismil/satak) = 1/100 acre = 435.6 sq ft. Used in Kerala, Tamil Nadu, West Bengal, Jharkhand and elsewhere." },
      { id: "guntha", label: "Guntha (Maharashtra/Karnataka, 1/40 acre)", factor: 101.17141056, note: "1 guntha = 1/40 acre = 1,089 sq ft (33 ft × 33 ft), as in the Maharashtra land-records glossary; 40 guntha = 1 acre. Not the same as 1 are (100 m²)." },
      { id: "katha-wb", label: "Katha / kattha (West Bengal)", factor: 66.8901888, note: "West Bengal: 1 katha = 720 sq ft = 16 chatak; 20 katha = 1 bigha. Katha sizes differ in other states — do not use this for Bihar/UP records." },
      { id: "chatak-wb", label: "Chatak (West Bengal)", factor: 4.1806368, note: "West Bengal: 1 chatak = 45 sq ft; 16 chatak = 1 katha." },
      { id: "bigha-wb", label: "Bigha (West Bengal)", factor: 1337.803776, note: "West Bengal: 1 bigha = 20 katha = 14,400 sq ft. A bigha is NOT one national size — check your state below." },
      { id: "bigha-rj-shahjahani", label: "Bigha (Rajasthan, Shahjahani jarib)", factor: 2529.285264, note: "Rajasthan (Shahjahani jarib, 165 ft chain): 1 bigha = 165 × 165 = 27,225 sq ft, per the Department of Land Resources conversion table." },
      { id: "bigha-rj-gantari", label: "Bigha (Rajasthan, Gantari jarib)", factor: 1618.74256896, note: "Rajasthan (Gantari jarib, 132 ft chain): 1 bigha = 132 × 132 = 17,424 sq ft, per the Department of Land Resources conversion table." },
      { id: "bigha-hr", label: "Bigha (Haryana, before settlement)", factor: 843.095088, note: "Haryana before settlement (bandobust): 1 bigha = 20 biswa and 4 bigha 16 biswa = 1 acre, so 1 bigha = 9,075 sq ft, per the Department of Land Resources table. Later Haryana records use kanal/marla." },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    kind: "linear",
    baseUnit: "l",
    units: [
      { id: "ml", label: "Millilitre (ml)", factor: 0.001 },
      { id: "l", label: "Litre (L)", factor: 1 },
      { id: "kl", label: "Kilolitre (kL)", factor: 1000 },
      { id: "m3", label: "Cubic metre (m³)", factor: 1000 },
      { id: "gal-us", label: "US gallon", factor: 3.785411784, note: "US gallon. The UK/imperial gallon is larger — pick the right one." },
      { id: "gal-uk", label: "UK (imperial) gallon", factor: 4.54609, note: "Imperial gallon, as used in the UK." },
      { id: "cup", label: "Cup (US, 240 ml approx.)", factor: 0.2365882365, note: "US measuring cup. Indian kitchen cups vary — for recipes, millilitres are exact." },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    kind: "linear",
    baseUnit: "kmh",
    units: [
      { id: "kmh", label: "Kilometre per hour (km/h)", factor: 1 },
      { id: "ms", label: "Metre per second (m/s)", factor: 3.6 },
      { id: "mph", label: "Mile per hour (mph)", factor: 1.609344 },
      { id: "knot", label: "Knot (nautical miles/hour)", factor: 1.852 },
    ],
  },
  {
    id: "data",
    label: "Data storage",
    kind: "linear",
    baseUnit: "B",
    units: [
      { id: "B", label: "Byte (B)", factor: 1 },
      { id: "KB", label: "Kilobyte (KB = 1,000 B)", factor: 1000, note: "Decimal KB, as storage makers quote. Operating systems often count in KiB instead." },
      { id: "MB", label: "Megabyte (MB = 1,000 KB)", factor: 1e6 },
      { id: "GB", label: "Gigabyte (GB = 1,000 MB)", factor: 1e9 },
      { id: "TB", label: "Terabyte (TB = 1,000 GB)", factor: 1e12 },
      { id: "KiB", label: "Kibibyte (KiB = 1,024 B)", factor: 1024, note: "Binary KiB, as many operating systems count." },
      { id: "MiB", label: "Mebibyte (MiB = 1,024 KiB)", factor: 1048576 },
      { id: "GiB", label: "Gibibyte (GiB = 1,024 MiB)", factor: 1073741824 },
    ],
  },
  {
    id: "time",
    label: "Time",
    kind: "linear",
    baseUnit: "s",
    units: [
      { id: "s", label: "Second (s)", factor: 1 },
      { id: "min", label: "Minute (min)", factor: 60 },
      { id: "h", label: "Hour (h)", factor: 3600 },
      { id: "day", label: "Day", factor: 86400 },
      { id: "week", label: "Week", factor: 604800 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    kind: "temperature",
    units: [
      {
        id: "c",
        label: "Celsius (°C)",
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: "f",
        label: "Fahrenheit (°F)",
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: "k",
        label: "Kelvin (K)",
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
    ],
  },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/**
 * Convert a value within a category from one unit to another.
 * Returns null if the category or units are unknown.
 */
export function convert(
  categoryId: string,
  fromUnitId: string,
  toUnitId: string,
  value: number,
): number | null {
  const category = getCategory(categoryId);
  if (!category) return null;

  if (category.kind === "linear") {
    const from = category.units.find((u) => u.id === fromUnitId);
    const to = category.units.find((u) => u.id === toUnitId);
    if (!from || !to) return null;
    return (value * from.factor) / to.factor;
  }

  // temperature
  const from = category.units.find((u) => u.id === fromUnitId);
  const to = category.units.find((u) => u.id === toUnitId);
  if (!from || !to) return null;
  return to.fromBase(from.toBase(value));
}

/** Trim trailing zeros for display without losing precision. */
export function formatResult(value: number): string {
  if (!Number.isFinite(value)) return "";
  // Up to 6 significant decimals, then strip trailing zeros.
  const rounded = Number(value.toPrecision(10));
  return String(rounded);
}

/** Land-unit sources, shown on the page so factors can be checked. */
export const LAND_UNIT_SOURCES: string[] = [
  "Department of Land Resources (Government of India) area-unit conversion table, in the Meta Data and Data Standards (MDDS) annexure: Rajasthan bigha (Shahjahani jarib 27,225 sq ft; Gantari jarib 17,424 sq ft), Haryana bigha before settlement (20 biswa; 4 bigha 16 biswa = 1 acre), 1 acre = 40 gunta (Andhra Pradesh/Karnataka), 1 acre = 100 cents (Kerala/Tamil Nadu), Jharkhand katha 66.89 m².",
  "West Bengal Directorate of Registration & Stamp Revenue FAQ standard: 1 bigha = 20 katha = 14,400 sq ft, 1 katha = 16 chatak = 720 sq ft.",
  "Maharashtra land-records (Bhumi Abhilekh) glossary: 1 acre = 40 guntha = 43,560 sq ft, 1 guntha = 1,089 sq ft.",
  "Checked 20 December 2026. A bigha or katha in another state or district can be a different size; the area and unit in your land record or sale deed govern.",
];

/**
 * Format with a chosen precision: "auto" trims trailing zeros (formatResult),
 * a number fixes that many decimal places. Indian digit grouping for the
 * integer part when decimals are fixed or the value is large.
 */
export function formatWithPrecision(value: number, precision: number | "auto"): string {
  if (!Number.isFinite(value)) return "";
  if (precision === "auto") return formatResult(value);
  const fixed = value.toFixed(precision);
  const [int, frac] = fixed.split(".");
  const grouped = Number(int).toLocaleString("en-IN");
  return frac !== undefined ? `${grouped}.${frac}` : grouped;
}

/** Convert one value into every unit of a category (for the all-units table). */
export function convertToAll(
  categoryId: string,
  fromUnitId: string,
  value: number,
): { unitId: string; label: string; value: number }[] {
  const category = getCategory(categoryId);
  if (!category) return [];
  return category.units.flatMap((u) => {
    const v = convert(categoryId, fromUnitId, u.id, value);
    return v === null ? [] : [{ unitId: u.id, label: u.label, value: v }];
  });
}
