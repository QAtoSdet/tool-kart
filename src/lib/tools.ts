/**
 * Central registry of all tools.
 *
 * This is the single source of truth used by the homepage grid, the header nav,
 * and the sitemap. To surface a new tool everywhere, add a descriptor here (and
 * create the matching route at app/tools/<slug>/page.tsx).
 */

export type ToolCategory =
  | "Image"
  | "Finance"
  | "Calculators"
  | "Converters"
  | "Generators"
  | "Documents"
  | "Developer"
  | "Health";

export interface Tool {
  /** URL slug; the tool lives at /tools/<slug> */
  slug: string;
  /** Short name shown in nav and cards */
  name: string;
  /** One-line description shown on cards and used in metadata */
  description: string;
  /** Grouping for the homepage */
  category: ToolCategory;
  /** Icon glyph lives in src/lib/tool-icons.ts keyed by slug (identity batch). */
  /** Primary search keywords this tool targets (used for SEO/meta keywords) */
  keywords: string[];
  /** Whether the tool page is implemented and should be linked/indexed */
  available: boolean;
  /**
   * ISO date string (YYYY-MM-DD) of the last meaningful content/feature update.
   * Used by the sitemap for the <lastmod> tag so crawlers know which pages changed.
   * Update this whenever you significantly change a tool page's content or logic.
   */
  lastModified: string;
}

export const TOOLS: Tool[] = [
  {
    slug: "image-compressor",
    name: "Image Compressor",
    description:
      "Compress and resize JPG, PNG and WebP images — one or a batch of 20 with ZIP download — right in your browser. No upload, fully private.",
    category: "Image",
    keywords: [
      "image compressor",
      "compress image online",
      "image size reducer",
      "reduce image size",
      "resize image online",
      "resize image in pixels",
      "passport photo resizer",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "compress-image-to-kb",
    name: "Compress Image to KB",
    description:
      "Get a photo under 20, 50, 100 KB or any size for exam and job forms. Automatic, private, no upload.",
    category: "Image",
    keywords: [
      "compress image to 50kb",
      "compress image to 20kb",
      "compress image to 100kb",
      "reduce photo size in kb",
      "resize image to kb",
      "photo resize in kb",
      "resize photo to kb",
      "passport photo size in kb",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "image-format-converter",
    name: "Image Format Converter",
    description:
      "Convert JPG, PNG and WebP images — one or a batch of 20 with ZIP download — in your browser without uploading them.",
    category: "Image",
    keywords: [
      "image format converter",
      "png to jpg",
      "jpg to png",
      "png to webp",
      "webp converter",
      "convert image online",
      "png to jpg converter",
      "jpg to webp",
    ],
    available: true,
    lastModified: "2026-12-23",
  },
  {
    slug: "signature-cleaner",
    name: "Signature Cleaner & Resizer",
    description:
      "Clean a photographed signature — whiten the background, darken the ink, trim margins — then resize it to your exam's exact KB and pixel limits. No upload.",
    category: "Image",
    keywords: [
      "signature cleaner",
      "signature resize",
      "resize signature online",
      "ssc signature size",
      "signature size in kb",
      "signature compressor",
      "clean signature background",
      "signature photo to jpg",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "passport-size-photo",
    name: "Passport-Size Photo Maker & Print Sheet",
    description:
      "Make a 35 × 45 mm passport-size photo at 300 DPI and a print sheet of copies for 4 × 6 inch paper or A4. Free, private, no upload.",
    category: "Image",
    keywords: [
      "passport size photo maker",
      "passport photo maker online",
      "passport size photo",
      "passport photo print sheet",
      "passport photo 35x45 mm",
      "stamp size photo maker",
      "photo print sheet 4x6",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "white-background-photo",
    name: "White Background Photo Maker",
    description:
      "Change your photo background to plain white for exam forms, fix edges with a brush, then crop and resize to your preset KB. No upload.",
    category: "Image",
    keywords: [
      "white background photo maker",
      "photo background white",
      "change photo background to white",
      "passport photo background change",
      "exam photo white background",
      "remove background photo",
      "photo ka background white kaise kare",
      "background remover no upload",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "pdf-tools",
    name: "PDF Tools",
    description:
      "Merge, split, compress, rotate, crop, password-protect, add page numbers or a watermark, images to PDF, PDF to JPG — without uploading.",
    category: "Documents",
    keywords: [
      "pdf tools",
      "pdf optimizer",
      "make pdf smaller",
      "reduce pdf file size",
    ],
    available: true,
    lastModified: "2027-01-01",
  },
  {
    slug: "merge-pdf",
    name: "Merge PDF",
    description:
      "Combine PDFs into one document: reorder files, remove or rotate pages, add more any time. No upload, no watermark.",
    category: "Documents",
    keywords: [
      "merge pdf",
      "merge pdf files online",
      "combine pdf",
      "combine pdf files into one",
      "pdf merger",
      "join pdf files",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "split-pdf",
    name: "Split PDF",
    description:
      "Tap pages to extract, split by ranges or every N pages. Free, private, no upload.",
    category: "Documents",
    keywords: [
      "split pdf",
      "extract pages from pdf",
      "pdf page extractor",
      "separate pdf pages online",
      "split pdf into single pages",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    description:
      "Turn JPG/PNG photos and scans into one PDF: A4, Letter or fit-to-image, reorder and rotate. No upload.",
    category: "Documents",
    keywords: [
      "image to pdf",
      "jpg to pdf",
      "photo to pdf",
      "png to pdf",
      "convert image to pdf online",
      "scan to pdf",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "document-scanner",
    name: "Document Scanner",
    description:
      "Scan paper documents to a clean multi-page PDF in your browser: auto corners, straighten, black & white or colour, under 100/200/500 KB. No upload.",
    category: "Documents",
    keywords: [
      "document scanner",
      "scan to pdf",
      "online scanner",
      "scan document online",
      "photo to pdf scanner",
      "camscanner alternative",
      "scan documents to pdf free",
      "document scan kaise kare",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "pdf-to-jpg",
    name: "PDF to JPG",
    description:
      "Convert PDF pages to JPG or PNG images: tap pages from previews, 150 or 300 DPI, download singly or as ZIP. No upload, no watermark.",
    category: "Documents",
    keywords: [
      "pdf to jpg",
      "pdf to image",
      "convert pdf to jpg online",
      "pdf page to jpg",
      "pdf to png",
      "pdf se jpg",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "compress-pdf",
    name: "Compress PDF to KB",
    description:
      "Shrink a PDF under a 100, 200 or 500 KB form limit by recompressing scan images. Private, no upload.",
    category: "Documents",
    keywords: [
      "compress pdf to 100kb",
      "compress pdf to 200kb",
      "compress pdf to 500kb",
      "reduce pdf size in kb",
      "pdf size reducer",
      "compress pdf online",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "rotate-pdf",
    name: "Rotate PDF",
    description:
      "Rotate PDF pages 90, 180 or 270 degrees — all pages or just the sideways ones. No re-rendering, no upload, quality unchanged.",
    category: "Documents",
    keywords: [
      "rotate pdf",
      "rotate pdf pages",
      "rotate pdf online",
      "turn pdf page",
      "pdf page sideways fix",
      "rotate scanned pdf",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "add-page-numbers",
    name: "Add Page Numbers to PDF",
    description:
      "Stamp page numbers on a PDF: 6 positions, 1 / Page 1 / 1 of N / roman formats, start number, skip cover page. No upload.",
    category: "Documents",
    keywords: [
      "add page numbers to pdf",
      "pdf page numbering",
      "number pdf pages online",
      "page numbers in pdf",
      "pdf pagination",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "watermark-pdf",
    name: "Watermark PDF",
    description:
      "Add a text or logo watermark to a PDF: DRAFT, COPY, CONFIDENTIAL or your logo, with opacity, angle and tiling. No upload.",
    category: "Documents",
    keywords: [
      "watermark pdf",
      "add watermark to pdf",
      "pdf watermark online",
      "draft watermark pdf",
      "logo watermark pdf",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    description:
      "Create UPI payment, Wi-Fi, contact-card, URL and text QR codes. Download PNG/SVG or copy the image. Free, private, no expiry.",
    category: "Generators",
    keywords: [
      "qr code generator",
      "qr code generator free",
      "create qr code online",
      "url to qr code",
      "upi qr code generator",
      "wifi qr code generator",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "age-calculator",
    name: "Age Calculator",
    description:
      "Exact age from date of birth, age on an exam cut-off date with eligibility check, add/subtract dates and days between dates.",
    category: "Calculators",
    keywords: [
      "age calculator",
      "age calculator online",
      "age calculator by date of birth",
      "age on cut off date calculator",
      "date difference calculator",
      "how old am i",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "emi-calculator",
    name: "EMI Calculator",
    description:
      "EMI calculator with prepayment modelling (reduce tenure or EMI), tenure in years or months, processing-fee effective cost and a monthly schedule.",
    category: "Finance",
    keywords: [
      "emi calculator",
      "loan emi calculator",
      "home loan emi calculator india",
      "car loan emi",
      "emi prepayment calculator",
      "loan prepayment calculator",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "unit-converter",
    name: "Unit Converter",
    description:
      "Convert length, weight, area (state-labelled bigha, katha, guntha, acre, hectare), temperature, volume, speed, data and time, with an all-units table.",
    category: "Converters",
    keywords: [
      "unit converter",
      "length converter",
      "sq ft to sq meter",
      "kg to pound converter",
      "celsius to fahrenheit",
      "bigha to square feet",
      "guntha to square feet",
      "katha to square feet",
      "acre to hectare",
    ],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "gst-calculator",
    name: "GST Calculator",
    description:
      "Add or remove GST at current or custom rates with CGST/SGST or IGST split, invoice breakdown and amount in words.",
    category: "Finance",
    keywords: [
      "gst calculator",
      "gst calculator india",
      "add gst",
      "remove gst",
      "cgst sgst calculator",
      "new gst rates calculator",
      "igst calculator",
      "gst invoice calculator",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "gst-invoice-generator",
    name: "GST Invoice Generator",
    description:
      "Create a GST tax invoice in your browser: CGST/SGST or IGST auto-split, GSTIN check, HSN, amount in words, UPI QR, A4 print/PDF. No upload.",
    category: "Finance",
    keywords: [
      "gst invoice generator",
      "gst invoice maker",
      "tax invoice generator",
      "gst bill generator",
      "gst invoice format",
      "free invoice generator india",
      "bill of supply generator",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "sip-calculator",
    name: "SIP Calculator",
    description:
      "SIP calculator with step-up, lumpsum, target and return-finder modes, year-by-year table, inflation view and equity tax estimate. Runs in your browser.",
    category: "Finance",
    keywords: [
      "sip calculator",
      "sip calculator india",
      "mutual fund sip calculator",
      "step up sip calculator",
      "growing sip calculator",
      "lumpsum calculator",
      "sip calculator for target amount",
      "sip return calculator",
      "sip calculator with existing corpus",
      "sip return rate calculator",
      "sip cagr calculator",
      "yearly sip calculator",
      "weekly sip calculator",
      "sip calculator with inflation",
      "sip tax calculator",
      "step up sip calculator with tax",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "income-tax-calculator",
    name: "Income Tax Calculator",
    description:
      "Compare income tax under the new and old regimes for AY 2026-27, with 80C, 80D, HRA, NPS and home-loan deduction breakdown.",
    category: "Finance",
    keywords: [
      "income tax calculator",
      "income tax calculator fy 2026-27",
      "new vs old tax regime calculator",
      "tax calculator india",
      "income tax calculator ay 2026-27",
      "80c 80d deduction calculator",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "salary-calculator",
    name: "Salary Calculator: CTC to In-Hand",
    description:
      "Convert annual CTC to monthly in-hand salary with basic/HRA breakup, PF, professional tax and old vs new regime income tax.",
    category: "Finance",
    keywords: [
      "salary calculator",
      "ctc to in hand salary calculator",
      "take home salary calculator",
      "in hand salary calculator india",
      "ctc calculator",
      "salary breakup calculator",
      "12 lakh ctc in hand salary",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "hra-calculator",
    name: "HRA Calculator",
    description:
      "HRA exemption by the least-of-three rule: actual HRA, rent minus 10% of basic+DA, and the 50%/40% city cap (eight 50% cities from Apr 2026).",
    category: "Finance",
    keywords: [
      "hra calculator",
      "hra exemption calculator",
      "hra tax exemption calculator",
      "house rent allowance calculator",
      "hra calculation formula",
      "metro cities for hra",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "rent-receipt-generator",
    name: "Rent Receipt Generator for HRA",
    description:
      "Generate 1–12 monthly rent receipts for HRA claims: amount in words (English + Hindi), landlord PAN warning, revenue-stamp box, A4 print/PDF. No upload.",
    category: "Finance",
    keywords: [
      "rent receipt generator",
      "rent receipt for hra",
      "hra rent receipt format",
      "rent receipt maker",
      "monthly rent receipt format",
      "rent receipt pdf",
      "landlord pan hra",
    ],
    available: true,
    lastModified: "2026-12-22",
  },
  {
    slug: "interest-calculator",
    name: "FD, RD & Interest Calculator",
    description:
      "FD and RD maturity with quarterly compounding, plus simple vs compound interest side by side.",
    category: "Finance",
    keywords: [
      "compound interest calculator",
      "simple interest calculator",
      "simple and compound interest calculator",
      "fd interest calculator",
      "compound interest calculator india",
      "rd calculator",
      "recurring deposit calculator",
      "fd maturity calculator",
    ],
    available: true,
    lastModified: "2026-12-20",
  },
  {
    slug: "ppf-calculator",
    name: "PPF Calculator",
    description:
      "PPF maturity calculator at the notified 7.1% rate (Jan–Mar 2027): monthly or yearly deposits, 5th-of-month interest rule, 15-year term and 5-year extensions.",
    category: "Finance",
    keywords: [
      "ppf calculator",
      "ppf calculator india",
      "public provident fund calculator",
      "ppf maturity calculator",
      "ppf interest rate",
      "ppf calculator 15 years",
      "ppf 1.5 lakh calculator",
    ],
    available: true,
    lastModified: "2027-01-01",
  },
  {
    slug: "sukanya-samriddhi-calculator",
    name: "Sukanya Samriddhi (SSY) Calculator",
    description:
      "Sukanya Samriddhi Yojana maturity calculator at the notified 8.2% rate (Jan–Mar 2027): deposits for 15 years, maturity at 21 years, year-by-year table.",
    category: "Finance",
    keywords: [
      "sukanya samriddhi calculator",
      "ssy calculator",
      "sukanya samriddhi yojana calculator",
      "ssy maturity calculator",
      "sukanya samriddhi interest rate",
      "beti bachao calculator",
    ],
    available: true,
    lastModified: "2027-01-01",
  },
  {
    slug: "nps-calculator",
    name: "NPS Calculator",
    description:
      "NPS corpus at 60 from monthly contributions, with December 2025 exit rules: up to 80% lump sum, at least 20% annuity, pension and tax split.",
    category: "Finance",
    keywords: [
      "nps calculator",
      "nps calculator india",
      "national pension system calculator",
      "nps pension calculator",
      "nps corpus calculator",
      "nps lump sum calculator",
      "nps annuity calculator",
      "nps tax benefit 80ccd",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "gratuity-calculator",
    name: "Gratuity Calculator",
    description:
      "Gratuity by the 15/26 formula on last basic + DA: 5-year rule, fixed-term from 1 year, ₹20 lakh ceiling and tax-exempt part.",
    category: "Finance",
    keywords: [
      "gratuity calculator",
      "gratuity calculator india",
      "gratuity formula",
      "gratuity calculation",
      "gratuity eligibility 5 years",
      "fixed term gratuity",
      "gratuity tax exemption 20 lakh",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "percentage-calculator",
    name: "Percentage Calculator",
    description:
      "Marks percentage subject-wise, discount from MRP, X% of a number, percentage increase/decrease and percentage difference.",
    category: "Calculators",
    keywords: [
      "percentage calculator",
      "percent of a number",
      "percentage increase calculator",
      "what percent is x of y",
      "marks percentage calculator",
      "discount calculator",
      "percentage difference calculator",
    ],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "cgpa-to-percentage",
    name: "CGPA to Percentage Calculator",
    description:
      "Convert CGPA to percentage with the official CBSE, VTU, GTU or Anna University formula, build semester CGPA credit-wise, and find the SGPA needed for a target.",
    category: "Calculators",
    keywords: [
      "cgpa to percentage",
      "cgpa to percentage calculator",
      "convert cgpa into percentage",
      "cgpa calculator",
      "cgpa to percentage chart",
      "semester cgpa calculator",
      "percentage to cgpa",
      "sgpa calculator",
    ],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "attendance-calculator",
    name: "Attendance Calculator",
    description:
      "Attendance % with classes needed for a 75% target, classes you can miss, and an exact plan for remaining classes.",
    category: "Calculators",
    keywords: [
      "attendance calculator",
      "75 percent attendance calculator",
      "how many classes for 75 percent attendance",
      "attendance percentage calculator",
      "classes needed for 75 attendance",
      "how many classes can i miss",
    ],
    available: true,
    lastModified: "2027-01-01",
  },
  {
    slug: "word-counter",
    name: "Word & Character Counter",
    description:
      "Count words and characters (Hindi/Devanagari-aware), keyword density, readability estimate, reading/speaking time and platform limits.",
    category: "Calculators",
    keywords: [
      "word counter",
      "character counter",
      "word count tool",
      "count words online",
      "keyword density checker",
      "hindi word counter",
    ],
    available: true,
    lastModified: "2026-12-23",
  },
  {
    slug: "password-generator",
    name: "Password Generator",
    description:
      "Create strong random passwords and passphrases in your browser, with exact entropy bits, exclude-look-alikes and bulk generate.",
    category: "Generators",
    keywords: [
      "password generator",
      "strong password generator",
      "random password generator",
      "secure password",
      "passphrase generator",
      "password entropy",
    ],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "epf-calculator",
    name: "EPF Calculator",
    description:
      "EPF balance at retirement at the declared 8.25% rate (FY2025-26): 12% + employer split, EPS pension share, ₹25,000 wage ceiling, VPF and tax flag.",
    category: "Finance",
    keywords: [
      "epf calculator",
      "pf calculator",
      "epf interest rate",
      "provident fund calculator",
      "epf balance calculator",
      "pf balance at retirement",
      "eps calculator",
      "vpf calculator",
      "epf wage ceiling 25000",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "crop-pdf",
    name: "Crop PDF",
    description:
      "Crop PDF pages by trimming margins — all pages or selected ones, with preview. No upload, no watermark.",
    category: "Documents",
    keywords: [
      "crop pdf",
      "crop pdf pages",
      "trim pdf margins",
      "pdf crop online",
      "remove pdf margins",
      "crop scanned pdf",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "protect-pdf",
    name: "Protect PDF with Password",
    description:
      "Add an AES-256 password to a PDF, or remove a password you know — entirely in your browser, no upload.",
    category: "Documents",
    keywords: [
      "protect pdf",
      "password protect pdf",
      "add password to pdf",
      "lock pdf",
      "unlock pdf",
      "remove pdf password",
      "encrypt pdf online",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "loan-eligibility-calculator",
    name: "Loan Eligibility Calculator",
    description:
      "How much loan can you get on your salary? FOIR-based eligibility with existing EMIs, co-applicant income, RBI home-loan LTV caps and sensitivity table.",
    category: "Finance",
    keywords: [
      "loan eligibility calculator",
      "home loan eligibility calculator",
      "how much home loan can i get",
      "foir calculator",
      "loan eligibility on salary",
      "home loan eligibility india",
    ],
    available: true,
    lastModified: "2026-12-21",
  },
  // Developer tools (21 Dec 2026)
  {
    slug: "json-formatter",
    name: "JSON Formatter & Validator",
    description:
      "Format, validate and minify JSON in your browser with exact error line/column and a tree view. Nothing is uploaded.",
    category: "Developer",
    keywords: ["json formatter", "json validator", "format json online", "json beautifier", "json minifier", "validate json"],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "base64-encode-decode",
    name: "Base64 Encode / Decode",
    description:
      "Encode text or files to Base64 and decode back, UTF-8 safe for Hindi and emoji, URL-safe option. Private, no upload.",
    category: "Developer",
    keywords: ["base64 encode", "base64 decode", "base64 encoder online", "file to base64", "base64 to file"],
    available: true,
    lastModified: "2026-12-31",
  },
  {
    slug: "url-encode-decode",
    name: "URL Encode / Decode",
    description:
      "Percent-encode or decode URLs and query strings, edit query parameters in a table. Private, in your browser.",
    category: "Developer",
    keywords: ["url encode", "url decode", "percent encoding", "encodeURIComponent online", "query string parser"],
    available: true,
    lastModified: "2026-12-31",
  },
  // Health tools (21 Dec 2026) — new Health category/hub, like Developer:
  // BMI/BMR are a YMYL cluster that does not fit Calculators/Finance honestly.
  {
    slug: "bmi-calculator",
    name: "BMI Calculator",
    description:
      "Body mass index on both WHO global (25/30) and Indian/Asian (23/25) cut-offs, healthy weight range and waist-to-height. Private, no upload.",
    category: "Health",
    keywords: ["bmi calculator", "bmi calculator india", "body mass index calculator", "healthy weight calculator", "bmi chart india", "waist to height ratio"],
    available: true,
    lastModified: "2026-12-21",
  },
  {
    slug: "bmr-calculator",
    name: "BMR & TDEE Calculator",
    description:
      "Daily calorie burn by Mifflin–St Jeor BMR × activity (TDEE), with maintain/lose/gain targets and macro split. Private, no upload.",
    category: "Health",
    keywords: ["bmr calculator", "tdee calculator", "calorie calculator", "daily calorie calculator", "maintenance calories", "mifflin st jeor calculator"],
    available: true,
    lastModified: "2026-12-21",
  },
  // Number to words (25 Dec 2026): cheque/invoice season companion to the
  // GST invoice, rent receipt and EMI tools.
  {
    slug: "number-to-words",
    name: "Number to Words Converter",
    description:
      "Convert any number to words in the Indian system (lakh, crore) or international (million, billion), with rupees-and-paise cheque wording. Private, no upload.",
    category: "Converters",
    keywords: [
      "number to words",
      "amount in words",
      "rupees in words",
      "number to words converter",
      "cheque amount in words",
      "lakh crore in words",
      "convert number to words india",
    ],
    available: true,
    lastModified: "2026-12-31",
  },
];

/** Tools that are implemented and should be shown/indexed. */
export function getAvailableTools(): Tool[] {
  return TOOLS.filter((t) => t.available);
}

/** Look up a single tool by slug. */
export function getToolBySlug(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** Group available tools by category, preserving category order of first appearance. */
export function getToolsByCategory(): { category: ToolCategory; tools: Tool[] }[] {
  const order: ToolCategory[] = [];
  const map = new Map<ToolCategory, Tool[]>();
  for (const tool of getAvailableTools()) {
    if (!map.has(tool.category)) {
      map.set(tool.category, []);
      order.push(tool.category);
    }
    map.get(tool.category)!.push(tool);
  }
  return order.map((category) => ({ category, tools: map.get(category)! }));
}