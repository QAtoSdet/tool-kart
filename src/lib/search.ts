/**
 * Site search index (UI/UX Batch 1, 22 Dec 2026).
 *
 * Client-side over the existing registries: tools, guides, exams and Hindi
 * pages, with Hinglish aliases for the queries people actually type
 * ("kiraya raseed", "photo size kam"). No query ever leaves the browser —
 * search sends no analytics event at all, so nothing typed can leak to GA.
 */
import { getAvailableTools } from "@/lib/tools";
import { getAvailableGuides } from "@/lib/guides";
import { getAvailableExams } from "@/lib/exams";
import { HINDI_PAGES, hindiPath } from "@/lib/hindi";

export interface SearchEntry {
  title: string;
  href: string;
  kind: "tool" | "guide" | "exam";
  /** Lowercase haystack: title + keywords + aliases. */
  haystack: string;
}

/** Hinglish / common-spelling aliases keyed by tool slug. Drafted, like other Hindi copy. */
const ALIASES: Record<string, string> = {
  "rent-receipt-generator": "kiraya raseed rent receipt hra kiraya",
  "compress-image-to-kb": "photo size kam kb photo chhota resize photo kb",
  "image-compressor": "photo compress image chhota size kam",
  "signature-cleaner": "hastakshar signature saaf sign size",
  "passport-size-photo": "passport photo print sheet",
  "white-background-photo": "photo ka background white safed background",
  "document-scanner": "scan document kagaz scan",
  "emi-calculator": "loan ki kist monthly installment",
  "sip-calculator": "mutual fund nivesh monthly investment",
  "salary-calculator": "tankhwah in hand ctc salary kitni milegi",
  "income-tax-calculator": "aaykar tax kitna lagega",
  "hra-calculator": "kiraya chhoot hra exemption",
  "percentage-calculator": "pratishat percent kitna hoga",
  "age-calculator": "umar kitni hai date of birth",
  "cgpa-to-percentage": "cgpa percentage kitna hoga",
  "gst-calculator": "gst kitna lagega",
  "gst-invoice-generator": "bill invoice banana gst bill",
  "ppf-calculator": "ppf maturity kitna milega",
  "sukanya-samriddhi-calculator": "beti ssy sukanya maturity",
  "merge-pdf": "pdf jodein pdf jodna",
  "split-pdf": "pdf alag karein pdf todna",
  "compress-pdf": "pdf size kam pdf chhota",
  "image-to-pdf": "photo se pdf",
  "pdf-to-jpg": "pdf se photo jpg",
  "qr-code-generator": "upi qr code banana",
  "password-generator": "majboot password banana",
  "word-counter": "shabd ginna word count",
  "bmi-calculator": "vajan height bmi motapa",
  "bmr-calculator": "calorie kitni chahiye tdee",
  "loan-eligibility-calculator": "kitna loan milega salary par loan",
  "gratuity-calculator": "gratuity kitni milegi",
  "epf-calculator": "pf balance epf kitna hoga",
  "nps-calculator": "nps pension corpus",
  "attendance-calculator": "75 percent attendance kitni class bunk miss college haziri",
  "number-to-words": "shabdon mein amount in words cheque par rakam likhe lakh crore",
};

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function buildSearchIndex(locale: "en" | "hi"): SearchEntry[] {
  const hindiByEn = new Map(HINDI_PAGES.map((p) => [p.enPath, p]));
  const entries: SearchEntry[] = [];

  for (const tool of getAvailableTools()) {
    const enPath = `/tools/${tool.slug}`;
    const hindi = hindiByEn.get(enPath);
    const alias = ALIASES[tool.slug] ?? "";
    if (locale === "hi" && hindi) {
      entries.push({
        title: hindi.name,
        href: hindiPath(enPath),
        kind: "tool",
        haystack: norm(`${hindi.name} ${tool.name} ${tool.keywords.join(" ")} ${alias}`),
      });
    } else {
      entries.push({
        title: tool.name,
        href: enPath,
        kind: "tool",
        haystack: norm(
          `${tool.name} ${tool.description} ${tool.keywords.join(" ")} ${alias} ${hindi?.name ?? ""}`,
        ),
      });
    }
  }

  for (const guide of getAvailableGuides()) {
    const enPath = `/guides/${guide.slug}`;
    const hindi = hindiByEn.get(enPath);
    if (locale === "hi" && hindi) {
      entries.push({
        title: hindi.name,
        href: hindiPath(enPath),
        kind: "guide",
        haystack: norm(`${hindi.name} ${guide.title} ${guide.keywords.join(" ")}`),
      });
    } else {
      entries.push({
        title: guide.title,
        href: enPath,
        kind: "guide",
        haystack: norm(`${guide.title} ${guide.keywords.join(" ")} ${hindi?.name ?? ""}`),
      });
    }
  }

  for (const exam of getAvailableExams()) {
    const enPath = `/exams/${exam.slug}`;
    const hindi = hindiByEn.get(enPath);
    if (locale === "hi" && hindi) {
      entries.push({
        title: hindi.name,
        href: hindiPath(enPath),
        kind: "exam",
        haystack: norm(`${hindi.name} ${exam.name} photo signature size ${exam.keywords.join(" ")}`),
      });
    } else {
      entries.push({
        title: `${exam.name} photo & signature size`,
        href: enPath,
        kind: "exam",
        haystack: norm(`${exam.name} ${exam.title} ${exam.keywords.join(" ")} ${hindi?.name ?? ""}`),
      });
    }
  }

  return entries;
}

/** Popular suggestions for the empty state (hrefs must exist in the index). */
export const POPULAR_SEARCH_HREFS = [
  "/tools/rent-receipt-generator",
  "/tools/compress-image-to-kb",
  "/tools/emi-calculator",
  "/tools/merge-pdf",
  "/tools/salary-calculator",
  "/tools/signature-cleaner",
] as const;

export function searchSite(index: SearchEntry[], query: string, limit = 8): SearchEntry[] {
  const q = norm(query);
  if (!q) {
    const popular = POPULAR_SEARCH_HREFS.map((href) =>
      index.find((e) => e.href === href || e.href === `/hi${href}`),
    ).filter((e): e is SearchEntry => Boolean(e));
    return popular.slice(0, limit);
  }
  const terms = q.split(" ");
  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of index) {
    if (!terms.every((t) => entry.haystack.includes(t))) continue;
    const title = norm(entry.title);
    let score = 0;
    if (title.startsWith(q)) score += 4;
    else if (title.includes(q)) score += 3;
    if (entry.kind === "tool") score += 1;
    scored.push({ entry, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map((s) => s.entry);
}
