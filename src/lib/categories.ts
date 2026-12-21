/**
 * Central registry of category hub pages — one landing page per tool category.
 *
 * Mirrors the tool/guide registries: each hub is a mid-tail ranking target
 * ("finance calculator india") and a link-equity layer between the homepage and
 * the individual tools. Adding a hub here surfaces it in the sitemap (via
 * `routes.ts`) and on the homepage's "Browse by category" section.
 */
import type { ToolCategory } from "@/lib/tools";

export interface CategoryHub {
  /** The tool category this hub groups. */
  category: ToolCategory;
  /** URL slug; the hub lives at /<slug>. */
  slug: string;
  /** Full hub title — rendered as the H1 and used in metadata. */
  title: string;
  /** Short label for breadcrumbs and the homepage category cards. */
  shortTitle: string;
  /** Meta description (~150 chars). */
  description: string;
  /** Short intro paragraph shown under the H1. */
  intro: string;
  /** Who this hub is for — guidance copy under the tool cards. */
  whoFor: string;
  /** "Choosing the right tool" tips, rendered as a list under the cards. */
  choosing: string[];
  /** ISO date of the last meaningful update (sitemap lastmod). */
  lastModified: string;
}

export const CATEGORY_HUBS: CategoryHub[] = [
  {
    category: "Finance",
    slug: "finance-calculators",
    title: "Finance Calculators: Salary, Tax, EMI, PPF",
    shortTitle: "Finance Calculators",
    description:
      "Free Indian finance calculators: salary CTC to in-hand, HRA, income tax, EMI, GST, SIP, PPF, Sukanya Samriddhi, NPS and gratuity. No sign-up.",
    intro:
      "Plan loans, taxes and investments with calculators built for Indian users. Each runs in your browser — your numbers never leave your device.",
    whoFor:
      "Anyone comparing a loan, tax regime, GST amount or investment before committing money — salaried taxpayers, borrowers, small-business owners and first-time investors in India.",
    choosing: [
      "Comparing a loan offer? Start with the EMI calculator, then check the total interest over the full tenure, not just the monthly payment.",
      "Choosing a tax regime? Run the income-tax calculator with your actual deductions — the old regime only wins when deductions are large enough.",
      "Comparing a job offer? Run the salary calculator to turn CTC into monthly in-hand pay, then the HRA calculator if you rent — the exemption is old-regime only.",
      "Billing or buying? The GST calculator adds or removes GST and splits CGST/SGST; the GST invoice generator makes a printable tax invoice (or composition bill of supply) with the split worked out; the GST guides explain which slab applies.",
      "Saving for the long term or a daughter's future? The PPF and Sukanya Samriddhi calculators use the government-notified small-savings rates, date-stamped on each page, with the 5th-of-month deposit rule modelled.",
      "Planning retirement or leaving a job? The NPS calculator uses the December 2025 exit rules (80% lump sum, 20% annuity, only 60% tax-free) and the gratuity calculator applies the 15/26 formula with the fixed-term 1-year rule.",
      "Every figure is an estimate for planning, not financial advice — verify against your bank, employer or CA before acting.",
    ],
    lastModified: "2026-12-21",
  },
  {
    category: "Image",
    slug: "image-tools",
    title: "Image Tools: Convert, Compress & Resize",
    shortTitle: "Image Tools",
    description:
      "Free online image tools: convert, compress and resize JPG, PNG and WebP images right in your browser. No uploads, fully private.",
    intro:
      "Edit images without uploading them. These tools run entirely in your browser, so your photos never leave your device.",
    whoFor:
      "Students and job applicants fixing photo/signature uploads for exam and government forms, plus anyone shrinking images for WhatsApp, email or a website without uploading them.",
    choosing: [
      "Form asks for an exact KB limit? Use Compress Image to KB and type the limit from your notice — it finds the settings automatically.",
      "Just need a smaller file? The image compressor lets you trade quality and dimensions yourself, with a before/after preview.",
      "Wrong file type? Convert between JPG, PNG and WebP first, then compress — converting alone can make a file bigger.",
      "Signature photographed on paper? The signature cleaner whitens the background, darkens the ink and resizes to your exam's exact limits in one flow.",
      "Need printed copies? The passport-size photo maker crops to 35 × 45 mm at 300 DPI and lays out a print sheet for 4 × 6 inch paper or A4 with cut lines.",
      "Photo taken against a coloured wall but the form wants white? The white background photo maker replaces the background on your device — no upload, unlike popular background removers — then crops and resizes to your exam preset.",
      "Photos and signatures are processed in your browser only; nothing is uploaded or stored.",
    ],
    lastModified: "2026-12-20",
  },
  {
    category: "Calculators",
    slug: "calculators",
    title: "Online Calculators: Age, Percentage, CGPA",
    shortTitle: "Calculators",
    description:
      "Free everyday calculators: exact age from date of birth, percentages, CGPA to percentage for CBSE and universities, and a word counter. No sign-up.",
    intro:
      "Quick, private calculators for everyday tasks — from working out your exact age to converting your CGPA for a job form.",
    whoFor:
      "Students filling admission and job forms, and anyone who needs a quick exact answer — age from date of birth, a percentage, or a CGPA conversion — without installing an app.",
    choosing: [
      "Converting CGPA for a form? Pick your board or university first — CBSE, VTU, GTU and Anna University each use a different formula.",
      "Need age for eligibility? The age calculator gives exact years, months and days, which matters when a notice sets a cut-off date.",
      "Checking marks or discounts? The percentage calculator handles \"what percent\", \"percent of\" and increase/decrease in one place.",
    ],
    lastModified: "2026-12-20",
  },
  {
    category: "Converters",
    slug: "converters",
    title: "Unit Converters: Length, Weight & Area",
    shortTitle: "Converters",
    description:
      "Free online unit converters for length, weight, area and temperature, including sq ft to sq m and Celsius to Fahrenheit. Instant and private.",
    intro:
      "Convert between common units instantly — length, weight, area and temperature — all in your browser.",
    whoFor:
      "Home buyers and renters comparing flat sizes, cooks following recipes in unfamiliar units, and anyone converting length, weight, area or temperature quickly and privately.",
    choosing: [
      "Comparing property sizes? Convert sq ft to sq m (and back) so listings quoted in different units line up.",
      "Cooking or travelling? Weight and temperature conversions cover grams/ounces and Celsius/Fahrenheit.",
      "Results are instant and calculated in your browser — handy for checking a figure mid-conversation.",
    ],
    lastModified: "2026-12-20",
  },
  {
    category: "Generators",
    slug: "generators",
    title: "Online Generators — QR Codes & Strong Passwords",
    shortTitle: "Generators",
    description:
      "Free online generators: create QR codes from any text or URL, and generate strong random passwords. Private, no sign-up.",
    intro:
      "Generate QR codes and strong passwords in your browser — nothing is sent to a server.",
    whoFor:
      "Anyone setting up accounts, sharing a link or payment QR, or replacing a reused password with a strong unique one — without trusting a server with the result.",
    choosing: [
      "Sharing a link, Wi-Fi details or text? The QR generator creates a downloadable PNG or SVG entirely in your browser.",
      "Creating an account? Generate a long random password here, then store it in a password manager — never reuse it elsewhere.",
      "Generated passwords and QR contents never leave your device; there is no account and nothing is logged.",
    ],
    lastModified: "2026-12-20",
  },
  {
    category: "Documents",
    slug: "document-tools",
    title: "Document Tools — Scan, Merge, Split PDFs",
    shortTitle: "Document Tools",
    description:
      "Free PDF tools in your browser: document scanner, merge, split, compress, rotate, page numbers, watermark, images to PDF, PDF to JPG. Never uploaded.",
    intro:
      "Work with PDFs privately. Bank statements, ID scans and forms stay on your device, because everything happens in your browser.",
    whoFor:
      "Applicants assembling documents for online forms — merging certificates into one PDF, extracting a single page, or shrinking a scan under an upload limit — who do not want to upload ID documents to a stranger's server.",
    choosing: [
      "Form wants one file? Merge PDFs in the order the form lists the documents, then check the page count before submitting.",
      "Form wants one page? Split/extract just that page instead of sending the whole document.",
      "Scan too large for a form limit? Compress PDF to KB recompresses scan images toward 100/200/500 KB; optimize suits text PDFs. Note merge/split cannot preserve fillable form fields.",
      "Paper document in hand? The document scanner finds the corners, straightens and cleans each page, and builds one PDF — optionally under a 100/200/500 KB form limit, without uploading.",
      "Only have photos of documents? Image to PDF puts JPG/PNG scans into one A4 PDF in the order you choose.",
      "Form wants a JPG but the document is a PDF? PDF to JPG turns the pages you tap into JPG/PNG images at 150 or 300 DPI, singly or as a ZIP.",
      "Page sideways? Rotate PDF turns just those pages. Assembling a report? Add page numbers (skip the cover, roman numerals if needed) or stamp a DRAFT/COPY watermark — visual only, not security.",
      "Bank statements, ID scans and forms stay on your device — processing happens in your browser.",
    ],
    lastModified: "2026-12-21",
  },
];

/** All category hubs. */
export function getAvailableHubs(): CategoryHub[] {
  return CATEGORY_HUBS;
}

/** Look up a hub by its URL slug. */
export function getHubBySlug(slug: string): CategoryHub | undefined {
  return CATEGORY_HUBS.find((h) => h.slug === slug);
}

/** Look up the hub for a given tool category. */
export function getHubByCategory(category: ToolCategory): CategoryHub | undefined {
  return CATEGORY_HUBS.find((h) => h.category === category);
}

/** All hub routes, as site-relative paths (e.g. "/finance-calculators"). */
export function getHubRoutes(): string[] {
  return CATEGORY_HUBS.map((h) => `/${h.slug}`);
}
