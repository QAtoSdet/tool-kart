/**
 * Central registry of long-form guides (the content hub).
 *
 * Mirrors `lib/tools.ts`: a single source of truth used by the guides index,
 * the sitemap, and the "related guides" strip on tool pages. Adding a guide
 * means adding a descriptor here and creating the route at
 * `app/guides/<slug>/page.tsx`.
 *
 * Each guide links to one tool via `relatedToolSlug` so the two form a topic
 * cluster — the guide answers the informational query and drives link equity
 * into the tool, while the tool page links back to its related guides.
 */

export type GuideCategory = "Finance" | "Image" | "Calculators" | "Documents";

export interface Guide {
  /** URL slug; the guide lives at /guides/<slug>. */
  slug: string;
  /** Full guide title, rendered as the H1 and used in Article structured data. */
  title: string;
  /** Shorter title for the <title> tag and search results (≤ 48 characters; see seo-metadata.test.ts). */
  metaTitle?: string;
  /** Short description shown on cards and in metadata. */
  description: string;
  /** Grouping for the guides index page. */
  category: GuideCategory;
  /** Slug of the tool this guide clusters with (bidirectional linking). */
  relatedToolSlug: string;
  /** Primary search keywords (used for meta keywords). */
  keywords: string[];
  /** ISO date (YYYY-MM-DD) the guide was first published (Article datePublished). */
  datePublished: string;
  /** ISO date of the last meaningful content update (sitemap lastmod + Article dateModified). */
  lastModified: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "how-to-calculate-emi",
    title: "How to Calculate EMI for a Home Loan in India (With Examples)",
    metaTitle: "How to Calculate EMI for a Home Loan",
    description:
      "Understand how loan EMI is calculated, what affects your monthly payment, and how to compare tenures — with a worked home-loan example.",
    category: "Finance",
    relatedToolSlug: "emi-calculator",
    keywords: [
      "how to calculate emi",
      "home loan emi calculation",
      "emi formula explained",
      "loan emi calculator india",
    ],
    datePublished: "2026-11-09",
    lastModified: "2026-12-20",
  },
  {
    slug: "gst-rates-in-india-explained",
    title: "GST Rates in India Explained (New 5%, 18% and 40% Slabs)",
    metaTitle: "GST Rates in India Explained: 5%, 18%, 40%",
    description:
      "India's GST slabs since 22 September 2025, what replaced the old 12% and 28% rates, what CGST and SGST mean, and how to add or remove GST from any amount.",
    category: "Finance",
    relatedToolSlug: "gst-calculator",
    keywords: [
      "gst rates india",
      "gst slabs explained",
      "cgst sgst explained",
      "how to calculate gst",
      "new gst slabs 2025",
    ],
    datePublished: "2026-11-09",
    lastModified: "2026-12-23",
  },
  {
    slug: "gst-rates-list-by-item",
    title: "GST Rates List by Item: 0%, 5%, 18% and 40% (After 22 Sep 2025)",
    metaTitle: "GST Rates List by Item: 0%, 5%, 18%, 40%",
    description:
      "Search GST rates by item and HSN/SAC code: nil, 5%, 18%, 40% and 3% gold, with earlier rates and official sources. Checked 20 December 2026.",
    category: "Finance",
    relatedToolSlug: "gst-calculator",
    keywords: [
      "gst rate list by item",
      "gst rate on items",
      "gst rate chart india",
      "items under 5% gst",
      "items under 18% gst",
      "18 percent gst items list",
      "5 percent gst items",
      "40 percent gst items",
      "gst rate finder",
      "hsn code gst rate",
      "nil gst items",
    ],
    datePublished: "2026-12-13",
    lastModified: "2026-12-20",
  },
  {
    slug: "sip-vs-lump-sum",
    title: "SIP vs Lump Sum: Which Is Better for You?",
    description:
      "A honest comparison of investing a fixed amount every month (SIP) versus all at once (lump sum), with a worked example showing how returns differ.",
    category: "Finance",
    relatedToolSlug: "sip-calculator",
    keywords: [
      "sip vs lump sum",
      "sip or lump sum which is better",
      "mutual fund sip vs one time investment",
      "lump sum investment india",
    ],
    datePublished: "2026-11-09",
    lastModified: "2026-12-20",
  },
  {
    slug: "old-vs-new-tax-regime",
    title: "Old vs New Tax Regime for FY 2026-27: Which Should You Choose?",
    metaTitle: "Old vs New Tax Regime 2026-27: Which to Pick?",
    description:
      "How the new and old income-tax regimes differ, when deductions make the old regime worth it, and worked examples at ₹10, ₹15 and ₹20 lakh.",
    category: "Finance",
    relatedToolSlug: "income-tax-calculator",
    keywords: [
      "old vs new tax regime",
      "which tax regime is better",
      "new tax regime fy 2026-27",
      "income tax slabs 2026-27",
    ],
    datePublished: "2026-11-09",
    lastModified: "2026-12-20",
  },
  {
    slug: "how-to-convert-cgpa-to-percentage",
    title: "CGPA to Percentage Formula Explained: Why Every Board Differs",
    metaTitle: "CGPA to Percentage Formula, Explained",
    description:
      "Why CGPA conversion has no single formula, how CBSE's × 9.5 and university rules work, worked examples, and what to write on job and admission forms.",
    category: "Calculators",
    relatedToolSlug: "cgpa-to-percentage",
    keywords: [
      "cgpa to percentage formula",
      "why multiply cgpa by 9.5",
      "cgpa conversion explained",
      "cgpa to percentage for job application",
    ],
    datePublished: "2026-11-10",
    lastModified: "2026-12-20",
  },
  {
    slug: "simple-vs-compound-interest",
    title: "Simple vs Compound Interest: The Difference, With FD Examples",
    metaTitle: "Simple vs Compound Interest, With FD Examples",
    description:
      "How simple and compound interest are calculated, why compounding frequency matters for fixed deposits, and how the gap grows over 5 and 20 years.",
    category: "Finance",
    relatedToolSlug: "interest-calculator",
    keywords: [
      "simple vs compound interest",
      "difference between simple and compound interest",
      "compound interest formula",
      "fd interest compounded quarterly",
    ],
    datePublished: "2026-11-10",
    lastModified: "2026-12-20",
  },
  {
    slug: "jpg-vs-png-vs-webp",
    title: "JPG vs PNG vs WebP: Which Image Format Should You Use?",
    metaTitle: "JPG vs PNG vs WebP: Which Format to Use?",
    description:
      "What each format is good at, when converting makes a file bigger instead of smaller, and which format to pick for forms, websites and WhatsApp.",
    category: "Image",
    relatedToolSlug: "image-format-converter",
    keywords: [
      "jpg vs png",
      "png vs webp",
      "which image format is best",
      "should i convert png to jpg",
    ],
    datePublished: "2026-11-14",
    lastModified: "2026-12-23",
  },
  {
    slug: "merge-and-split-pdf-for-online-forms",
    title: "How to Merge PDFs and Extract Pages for Online Forms (Without Uploading)",
    metaTitle: "How to Merge PDFs and Extract Pages for Forms",
    description:
      "Combine documents into one PDF, extract the single page a form asks for, and avoid common problems like large scans, locked files and lost form fields.",
    category: "Documents",
    relatedToolSlug: "merge-pdf",
    keywords: [
      "how to merge pdf files",
      "combine documents into one pdf for form",
      "extract one page from pdf",
      "merge pdf without uploading",
    ],
    datePublished: "2026-12-13",
    lastModified: "2026-12-20",
  },
  {
    slug: "compress-image-to-50kb-100kb",
    title: "Compress an Image to 50 KB or 100 KB for Online Forms (SSC, Passport)",
    metaTitle: "Compress Image to 50 KB or 100 KB for Forms",
    description:
      "Step-by-step ways to reduce an image's file size to the exact KB limits Indian exam and government forms require — right in your browser.",
    category: "Image",
    relatedToolSlug: "compress-image-to-kb",
    keywords: [
      "compress image to 50kb",
      "compress image to 100kb",
      "reduce image size for online form",
      "passport photo size in kb",
      "photo resize in kb",
    ],
    datePublished: "2026-11-09",
    lastModified: "2026-12-20",
  },
  {
    slug: "aadhaar-photo-update",
    title: "Aadhaar Card Photo Update: Why There Is No Online Upload",
    metaTitle: "Aadhaar Photo Update: No Online Upload",
    description:
      "No online Aadhaar photo upload exists — UIDAI captures it live at a centre. Official process, ₹125 fee, what can update online. Checked 20 Dec 2026.",
    category: "Documents",
    relatedToolSlug: "compress-image-to-kb",
    keywords: [
      "aadhar card photo update",
      "aadhaar photo update online",
      "how to change photo in aadhaar card",
      "aadhaar photo change",
      "update photo in aadhaar",
    ],
    datePublished: "2026-12-20",
    lastModified: "2026-12-20",
  },
  {
    slug: "ppf-vs-sukanya-samriddhi",
    title: "PPF vs Sukanya Samriddhi (SSY): Which 80C Account Fits Your Family?",
    metaTitle: "PPF vs Sukanya Samriddhi: Which to Choose?",
    description:
      "PPF at 7.1% vs Sukanya Samriddhi at 8.2% (Oct–Dec 2026): who can open each, lock-ins, the 5th-of-month rule, 80C limits and when holding both makes sense.",
    category: "Finance",
    relatedToolSlug: "ppf-calculator",
    keywords: [
      "ppf vs sukanya samriddhi",
      "ppf or ssy which is better",
      "sukanya samriddhi vs ppf interest rate",
      "80c ppf ssy january investment",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-21",
  },
  {
    slug: "hra-exemption-and-rent-declaration",
    title: "HRA Exemption and Rent Declaration: What to Submit, and When",
    metaTitle: "HRA Exemption & Rent Declaration Guide",
    description:
      "HRA exemption in declaration season: least-of-three rule, eight 50% cities from April 2026, rent receipts, landlord PAN over ₹1 lakh, January investment-proof checklist, old regime only.",
    category: "Finance",
    relatedToolSlug: "hra-calculator",
    keywords: [
      "hra exemption declaration",
      "rent declaration for hra",
      "hra exemption documents employer",
      "landlord pan hra 1 lakh",
      "investment proof submission january",
      "form 124 replaces 12bb",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-26",
  },
  {
    slug: "nps-new-exit-rules-80-20",
    title: "NPS New Exit Rules: 80% Lump Sum, 20% Annuity — and the Tax Gap",
    metaTitle: "NPS New Exit Rules: 80:20 Explained",
    description:
      "PFRDA Dec 2025 NPS exit rules: non-government 80% lump sum, 20% annuity (government 60/40), ₹8/₹12 lakh bands, All Citizen 15-year vesting; only 60% tax-free.",
    category: "Finance",
    relatedToolSlug: "nps-calculator",
    keywords: [
      "nps new exit rules 80 20",
      "nps withdrawal rules 2025 pfrda",
      "nps 80 percent lump sum tax",
      "nps annuity 20 percent",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-21",
  },
  {
    slug: "passport-size-photo-printing-guide",
    title: "Passport-Size Photo Printing: Sizes, DPI and Print Sheets Explained",
    metaTitle: "Passport-Size Photo Printing Guide",
    description:
      "35 × 45 mm vs 2 × 2 inch, why 300 DPI matters, how many copies fit on 4 × 6 and A4, printing at 100% scale, and when a form wants an upload instead of a print.",
    category: "Image",
    relatedToolSlug: "passport-size-photo",
    keywords: [
      "passport size photo printing",
      "35x45 mm photo print size",
      "passport photo print sheet 4x6",
      "passport size photo dpi",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-21",
  },
  {
    slug: "voter-id-photo-size",
    title: "Voter ID Photo Size for Form 6: 4.5 × 3.5 cm, White Background",
    metaTitle: "Voter ID Photo Size (Form 6): 4.5 × 3.5 cm",
    description:
      "ECI Form 6 photo rules checked 21 Dec 2026: unsigned colour photo 4.5 × 3.5 cm on white. No official KB/pixel upload limit is published.",
    category: "Image",
    relatedToolSlug: "passport-size-photo",
    keywords: [
      "voter id photo size",
      "form 6 photo size",
      "voter id photo size in kb",
      "epic card photo size",
      "voter registration photo size",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-21",
  },
  {
    slug: "driving-licence-photo-size",
    title: "Driving Licence Photo Size (Sarathi): 420 × 525 px, 10–20 KB",
    metaTitle: "Driving Licence Photo Size: 420 × 525, 10–20 KB",
    description:
      "Sarathi's official upload spec checked 21 Dec 2026: photo 420 × 525 px, signature 256 × 64 px, each JPG 10–20 KB. State variations and RTO capture explained.",
    category: "Image",
    relatedToolSlug: "compress-image-to-kb",
    keywords: [
      "driving licence photo size",
      "sarathi photo size kb",
      "driving license photo size in kb",
      "learner licence photo signature size",
      "parivahan photo upload size",
    ],
    datePublished: "2026-12-21",
    lastModified: "2026-12-21",
  },
];

/** All published guides. */
export function getAvailableGuides(): Guide[] {
  return GUIDES;
}

/** Look up a single guide by slug. */
export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}

/** Guides whose related tool matches the given tool slug (for the tool-page strip). */
export function getGuidesForTool(toolSlug: string): Guide[] {
  return GUIDES.filter((g) => g.relatedToolSlug === toolSlug);
}

/** Group guides by category, preserving first-appearance order. */
export function getGuidesByCategory(): { category: GuideCategory; guides: Guide[] }[] {
  const order: GuideCategory[] = [];
  const map = new Map<GuideCategory, Guide[]>();
  for (const guide of getAvailableGuides()) {
    if (!map.has(guide.category)) {
      map.set(guide.category, []);
      order.push(guide.category);
    }
    map.get(guide.category)!.push(guide);
  }
  return order.map((category) => ({ category, guides: map.get(category)! }));
}

/**
 * Curated related guides per guide (2026-12-24 daily growth run).
 *
 * The previous strip took same-category guides in registry order, which
 * concentrated every link on the first few Finance guides: five guides
 * (CGPA, simple-vs-compound, PPF-vs-SSY, HRA, NPS) received no inbound
 * related-guide link at all, and the Aadhaar guide — already earning
 * impressions — linked out to EMI/GST guides instead of its ID-photo
 * cluster. This map links each guide to its topical neighbours (tax
 * declaration cluster, ID-photo cluster, online-forms cluster, investing
 * cluster) so every guide is reachable from the strip and seasonal pages
 * (HRA/PPF/NPS in declaration season) collect links from their cluster.
 * The same map drives the Hindi guide strip, so Hindi pages get the same
 * cluster links. Pinned by related-guides.test.ts: four per guide, no
 * self-links or duplicates, every guide linked from at least one strip.
 */
export const RELATED_GUIDES: Record<string, string[]> = {
  "how-to-calculate-emi": [
    "simple-vs-compound-interest",
    "sip-vs-lump-sum",
    "old-vs-new-tax-regime",
    "ppf-vs-sukanya-samriddhi",
  ],
  "gst-rates-in-india-explained": [
    "gst-rates-list-by-item",
    "hra-exemption-and-rent-declaration",
    "old-vs-new-tax-regime",
    "nps-new-exit-rules-80-20",
  ],
  "gst-rates-list-by-item": [
    "gst-rates-in-india-explained",
    "hra-exemption-and-rent-declaration",
    "old-vs-new-tax-regime",
    "merge-and-split-pdf-for-online-forms",
  ],
  "sip-vs-lump-sum": [
    "ppf-vs-sukanya-samriddhi",
    "nps-new-exit-rules-80-20",
    "simple-vs-compound-interest",
    "old-vs-new-tax-regime",
  ],
  "old-vs-new-tax-regime": [
    "hra-exemption-and-rent-declaration",
    "ppf-vs-sukanya-samriddhi",
    "nps-new-exit-rules-80-20",
    "sip-vs-lump-sum",
  ],
  "how-to-convert-cgpa-to-percentage": [
    "compress-image-to-50kb-100kb",
    "merge-and-split-pdf-for-online-forms",
    "aadhaar-photo-update",
    "passport-size-photo-printing-guide",
  ],
  "simple-vs-compound-interest": [
    "sip-vs-lump-sum",
    "ppf-vs-sukanya-samriddhi",
    "how-to-calculate-emi",
    "nps-new-exit-rules-80-20",
  ],
  "jpg-vs-png-vs-webp": [
    "compress-image-to-50kb-100kb",
    "passport-size-photo-printing-guide",
    "voter-id-photo-size",
    "driving-licence-photo-size",
  ],
  "merge-and-split-pdf-for-online-forms": [
    "compress-image-to-50kb-100kb",
    "aadhaar-photo-update",
    "voter-id-photo-size",
    "how-to-convert-cgpa-to-percentage",
  ],
  "compress-image-to-50kb-100kb": [
    "jpg-vs-png-vs-webp",
    "aadhaar-photo-update",
    "driving-licence-photo-size",
    "voter-id-photo-size",
  ],
  "aadhaar-photo-update": [
    "voter-id-photo-size",
    "driving-licence-photo-size",
    "compress-image-to-50kb-100kb",
    "passport-size-photo-printing-guide",
  ],
  "ppf-vs-sukanya-samriddhi": [
    "sip-vs-lump-sum",
    "nps-new-exit-rules-80-20",
    "old-vs-new-tax-regime",
    "simple-vs-compound-interest",
  ],
  "hra-exemption-and-rent-declaration": [
    "old-vs-new-tax-regime",
    "ppf-vs-sukanya-samriddhi",
    "nps-new-exit-rules-80-20",
    "merge-and-split-pdf-for-online-forms",
  ],
  "nps-new-exit-rules-80-20": [
    "ppf-vs-sukanya-samriddhi",
    "sip-vs-lump-sum",
    "old-vs-new-tax-regime",
    "hra-exemption-and-rent-declaration",
  ],
  "passport-size-photo-printing-guide": [
    "voter-id-photo-size",
    "driving-licence-photo-size",
    "aadhaar-photo-update",
    "jpg-vs-png-vs-webp",
  ],
  "voter-id-photo-size": [
    "aadhaar-photo-update",
    "driving-licence-photo-size",
    "passport-size-photo-printing-guide",
    "compress-image-to-50kb-100kb",
  ],
  "driving-licence-photo-size": [
    "aadhaar-photo-update",
    "voter-id-photo-size",
    "compress-image-to-50kb-100kb",
    "passport-size-photo-printing-guide",
  ],
};

/**
 * Related guides for a guide page: the curated cluster above, capped at
 * four. Guides without a curated entry (newly added, not yet mapped) fall
 * back to same-category guides in registry order so the strip never renders
 * empty or self-links.
 */
export function getRelatedGuides(slug: string, limit = 4): Guide[] {
  const current = getGuideBySlug(slug);
  const others = getAvailableGuides().filter((g) => g.slug !== slug);
  if (!current) return others.slice(0, limit);
  const curated = (RELATED_GUIDES[slug] ?? [])
    .map((relatedSlug) => getGuideBySlug(relatedSlug))
    .filter((g): g is Guide => g !== undefined && g.slug !== slug);
  if (curated.length > 0) return curated.slice(0, limit);
  const sameCategory = others.filter((g) => g.category === current.category);
  const rest = others.filter((g) => g.category !== current.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
