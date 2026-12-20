/**
 * Password & passphrase generation — pure logic, unit-tested.
 *
 * Randomness comes only from crypto.getRandomValues (the browser's
 * cryptographically secure generator). There is deliberately NO Math.random
 * fallback: if secure randomness is unavailable this throws rather than
 * quietly producing a predictable password. Indices use rejection sampling,
 * so there is no modulo bias. Nothing is stored or transmitted.
 */

export interface PasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  /** Drop look-alike characters: 0 O o 1 l I | ` ' " */
  excludeAmbiguous?: boolean;
}

const SETS = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?",
};

export const AMBIGUOUS = "0Oo1lI|`'\"";

/** Build the character pool from the selected option flags. */
export function buildPool(options: PasswordOptions): string {
  let pool = "";
  if (options.uppercase) pool += SETS.uppercase;
  if (options.lowercase) pool += SETS.lowercase;
  if (options.numbers) pool += SETS.numbers;
  if (options.symbols) pool += SETS.symbols;
  if (options.excludeAmbiguous) pool = [...pool].filter((c) => !AMBIGUOUS.includes(c)).join("");
  return pool;
}

/**
 * Uniform integer in [0, maxExclusive) via rejection sampling on 32-bit
 * values: values in the incomplete final block are discarded, so every
 * outcome is exactly equally likely (no modulo bias).
 */
export function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0)
    throw new Error("secureRandomInt needs a positive integer bound.");
  if (typeof globalThis.crypto?.getRandomValues !== "function")
    throw new Error("Secure random generation is not available in this browser.");
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  const arr = new Uint32Array(1);
  for (;;) {
    globalThis.crypto.getRandomValues(arr);
    if (arr[0] < limit) return arr[0] % maxExclusive;
  }
}

/** Generate a password. Returns "" if no character set is selected. */
export function generatePassword(options: PasswordOptions): string {
  const pool = buildPool(options);
  const length = Math.max(1, Math.min(128, Math.floor(options.length)));
  if (pool.length === 0) return "";
  let out = "";
  for (let i = 0; i < length; i++) out += pool[secureRandomInt(pool.length)];
  return out;
}

/**
 * Exact entropy of a uniformly random password from this pool:
 * length × log2(pool size). This is the honest figure for a generated
 * password (unlike estimates for human-chosen passwords).
 */
export function passwordEntropyBits(options: PasswordOptions): number {
  const pool = buildPool(options);
  if (pool.length === 0) return 0;
  const length = Math.max(1, Math.min(128, Math.floor(options.length)));
  return length * Math.log2(pool.length);
}

export type Strength = "Weak" | "Fair" | "Strong" | "Very strong";

/** Strength label from entropy bits (not length alone). */
export function strengthFromBits(bits: number): Strength {
  if (bits < 40) return "Weak";
  if (bits < 64) return "Fair";
  if (bits < 96) return "Strong";
  return "Very strong";
}

export function passwordStrength(options: PasswordOptions): Strength {
  return strengthFromBits(passwordEntropyBits(options));
}

/**
 * Passphrase wordlist: 256 common, easy-to-type English words, so each word
 * carries exactly log2(256) = 8 bits. A smaller list than EFF's 7,776-word
 * list, traded for a tiny bundle; the entropy maths shown to the user uses
 * the real list size, so a 6-word passphrase here is 48 bits — use 7–8 words
 * for important accounts.
 */
export const PASSPHRASE_WORDS: readonly string[] = [
  "apple", "river", "mango", "tiger", "ocean", "forest", "mountain", "valley",
  "desert", "island", "bridge", "castle", "garden", "market", "temple", "village",
  "city", "harbour", "meadow", "cliff", "cave", "lake", "pond", "stream",
  "waterfall", "glacier", "volcano", "canyon", "plateau", "oasis", "tundra", "savanna",
  "jungle", "lagoon", "reef", "shore", "beach", "dune", "eagle", "falcon",
  "sparrow", "pigeon", "peacock", "parrot", "owl", "crow", "raven", "heron",
  "crane", "duck", "goose", "swan", "robin", "finch", "lark", "kite",
  "hawk", "osprey", "pelican", "flamingo", "penguin", "ostrich", "kiwi", "emu",
  "lion", "leopard", "cheetah", "jaguar", "panther", "lynx", "wolf", "fox",
  "jackal", "hyena", "bear", "panda", "koala", "kangaroo", "elephant", "rhino",
  "hippo", "giraffe", "zebra", "buffalo", "bison", "camel", "llama", "alpaca",
  "donkey", "horse", "pony", "goat", "sheep", "deer", "stag", "moose",
  "elk", "rabbit", "hare", "squirrel", "monkey", "gorilla", "lemur", "otter",
  "beaver", "badger", "weasel", "mink", "ferret", "banana", "orange", "lemon",
  "grape", "melon", "peach", "pear", "plum", "cherry", "berry", "papaya",
  "guava", "lychee", "fig", "date", "almond", "walnut", "cashew", "peanut",
  "hazel", "chestnut", "coconut", "olive", "avocado", "tomato", "potato", "carrot",
  "onion", "garlic", "ginger", "pepper", "cucumber", "cabbage", "spinach", "lettuce",
  "pumpkin", "brinjal", "okra", "radish", "turnip", "beetroot", "table", "chair",
  "sofa", "bed", "lamp", "mirror", "curtain", "carpet", "window", "door",
  "kitchen", "bathroom", "balcony", "terrace", "staircase", "corridor", "pillar", "arch",
  "dome", "tower", "tunnel", "fountain", "statue", "museum", "library", "school",
  "college", "hospital", "station", "airport", "theatre", "cinema", "bakery", "pharmacy",
  "workshop", "office", "studio", "garage", "barn", "shed", "cottage", "mansion",
  "palace", "fort", "pencil", "notebook", "paper", "scissors", "ruler", "compass",
  "eraser", "crayon", "marker", "chalk", "board", "book", "novel", "poem",
  "story", "letter", "diary", "journal", "atlas", "globe", "map", "chart",
  "graph", "puzzle", "chess", "cards", "dice", "guitar", "piano", "violin",
  "trumpet", "flute", "drum", "tabla", "sitar", "harmonium", "copper", "silver",
  "golden", "iron", "steel", "bronze", "brass", "marble", "granite", "crystal",
  "diamond", "ruby", "emerald", "sapphire", "pearl", "coral", "amber", "ivory",
  "silk", "cotton", "wool", "linen", "leather", "velvet", "satin", "denim",
];

export interface PassphraseOptions {
  /** Number of words, 3–12. */
  words: number;
  separator: string;
  capitalise: boolean;
  /** Append one random digit at the end (+log2(10) ≈ 3.3 bits). */
  addNumber: boolean;
  /** Append one random symbol at the end (+log2(symbol set) bits). */
  addSymbol: boolean;
}

export const PASSPHRASE_SYMBOLS = "!@#$%^&*?";

export function generatePassphrase(options: PassphraseOptions): string {
  const count = Math.max(3, Math.min(12, Math.floor(options.words)));
  const picked: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
    if (options.capitalise) word = word[0].toUpperCase() + word.slice(1);
    picked.push(word);
  }
  let out = picked.join(options.separator);
  if (options.addNumber) out += String(secureRandomInt(10));
  if (options.addSymbol) out += PASSPHRASE_SYMBOLS[secureRandomInt(PASSPHRASE_SYMBOLS.length)];
  return out;
}

/**
 * Exact passphrase entropy. Capitalising every word adds nothing (it is
 * deterministic), and the separator adds nothing — only the random choices
 * count: words, plus the optional random digit/symbol.
 */
export function passphraseEntropyBits(options: PassphraseOptions): number {
  const count = Math.max(3, Math.min(12, Math.floor(options.words)));
  let bits = count * Math.log2(PASSPHRASE_WORDS.length);
  if (options.addNumber) bits += Math.log2(10);
  if (options.addSymbol) bits += Math.log2(PASSPHRASE_SYMBOLS.length);
  return bits;
}

/** Generate up to 50 passwords/passphrases at once. */
export function generateBulk(count: number, make: () => string): string[] {
  const n = Math.max(1, Math.min(50, Math.floor(count)));
  return Array.from({ length: n }, () => make()).filter(Boolean);
}
