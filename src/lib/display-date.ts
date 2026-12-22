/**
 * Human display dates for bylines / "last updated" lines (UI/UX Batch 2).
 * ISO strings (2026-12-22) stay in <time dateTime> and sitemap/schema;
 * only the visible text is localised. Month names are spelled out here
 * instead of Intl so server, client and tests render identically on
 * every ICU build. Digits stay Latin, matching the Hindi pages' numbers.
 */

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Hindi month names (drafted, not native-reviewed).
const MONTHS_HI = [
  "जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून",
  "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर",
];

/** "2026-12-22" → "22 December 2026" / "22 दिसंबर 2026". Bad input passes through. */
export function formatDisplayDate(iso: string, lang: "en" | "hi" = "en"): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const [, year, month, day] = match;
  const monthIndex = Number(month) - 1;
  if (monthIndex < 0 || monthIndex > 11) return iso;
  const months = lang === "hi" ? MONTHS_HI : MONTHS_EN;
  return `${Number(day)} ${months[monthIndex]} ${year}`;
}
