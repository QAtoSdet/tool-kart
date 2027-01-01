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
  /** Hub-level FAQs, rendered under the guidance and emitted as FAQPage schema. */
  faqs: { question: string; answer: string }[];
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
      "Free Indian finance calculators: salary CTC to in-hand, EPF, HRA, income tax, EMI, GST, SIP, PPF, Sukanya Samriddhi, NPS and gratuity. No sign-up.",
    intro:
      "Plan loans, taxes and investments with calculators built for Indian users. Each runs in your browser — your numbers never leave your device.",
    whoFor:
      "Anyone comparing a loan, tax regime, GST amount or investment before committing money — salaried taxpayers, borrowers, small-business owners and first-time investors in India.",
    choosing: [
      "Comparing a loan offer? Start with the EMI calculator, then check the total interest over the full tenure, not just the monthly payment. Working out how much you can borrow first? The loan eligibility calculator applies the FOIR convention lenders use, with existing EMIs, co-applicant income and RBI home-loan LTV caps.",
      "Choosing a tax regime? Run the income-tax calculator with your actual deductions — the old regime only wins when deductions are large enough.",
      "Comparing a job offer? Run the salary calculator to turn CTC into monthly in-hand pay, then the HRA calculator if you rent — the exemption is old-regime only. Need the monthly proof for your employer? The rent receipt generator makes 1–12 numbered receipts with landlord-PAN, revenue-stamp and tenant-TDS warnings.",
      "Billing or buying? The GST calculator adds or removes GST and splits CGST/SGST; the GST invoice generator makes a printable tax invoice (or composition bill of supply) with the split worked out; the GST guides explain which slab applies.",
      "Saving for the long term or a daughter's future? The PPF and Sukanya Samriddhi calculators use the government-notified small-savings rates, date-stamped on each page, with the 5th-of-month deposit rule modelled.",
      "Planning retirement or leaving a job? The EPF calculator projects your PF balance at the declared 8.25% rate with the ₹25,000 wage ceiling (from 17 Sep 2026), EPS split and VPF; the NPS calculator uses the December 2025 exit rules (80% lump sum, 20% annuity, only 60% tax-free) and the gratuity calculator applies the 15/26 formula with the fixed-term 1-year rule.",
      "Every figure is an estimate for planning, not financial advice — verify against your bank, employer or CA before acting.",
    ],
    faqs: [
      {
        question: "Are these finance calculators free, and is my salary data uploaded?",
        answer:
          "Free, with no sign-up, and nothing is uploaded: every calculator runs in your browser, so salary, rent and tax figures never leave your device. A shareable link only contains the numbers you typed, and only if you copy and send it yourself.",
      },
      {
        question: "Which tax regime should I pick, old or new?",
        answer:
          "It depends on your deductions. HRA exemption and 80C deductions (PPF, Sukanya Samriddhi, ELSS) only count in the old regime; the new regime has lower slabs but almost no deductions. Run the income-tax calculator with your real rent and deductions, or read the old-vs-new-regime guide — there is no universal winner.",
      },
      {
        question: "Where do the PPF, Sukanya Samriddhi and NPS figures come from?",
        answer:
          "From the issuing authorities, date-stamped on each page: PPF 7.1% and Sukanya Samriddhi 8.2% are the rates notified by the Ministry of Finance for Jan–Mar 2027 (reviewed quarterly; unchanged from Oct–Dec 2026), and the NPS calculator uses PFRDA's December 2025 exit rules (up to 80% lump sum, at least 20% annuity for non-government subscribers).",
      },
      {
        question: "Can I rely on these results for filing or investing?",
        answer:
          "Use them to plan and to check figures, not as financial or tax advice. Rules change and personal situations differ — verify against your bank, employer, the official portal, or a CA before filing, borrowing or investing.",
      },
    ],
    lastModified: "2027-01-01",
  },
  {
    category: "Image",
    slug: "image-tools",
    title: "Image Tools: Convert, Compress & Resize",
    shortTitle: "Image Tools",
    description:
      "Free image tools in your browser: compress photos to KB, resize, convert JPG/PNG/WebP/HEIC, white background and passport-size photos. No uploads.",
    intro:
      "Edit images without uploading them. These tools run entirely in your browser, so your photos never leave your device.",
    whoFor:
      "Students and job applicants fixing photo/signature uploads for exam and government forms, plus anyone shrinking images for WhatsApp, email or a website without uploading them.",
    choosing: [
      "Form asks for an exact KB limit? Use Compress Image to KB and type the limit from your notice — it finds the settings automatically.",
      "Just need smaller files? The image compressor lets you trade quality and dimensions yourself, with a before/after preview — and its batch panel does up to 20 images at once with a ZIP download, as does the format converter.",
      "Wrong file type? Convert between JPG, PNG and WebP first, then compress — converting alone can make a file bigger.",
      "Signature photographed on paper? The signature cleaner whitens the background, darkens the ink and resizes to your exam's exact limits in one flow.",
      "Need printed copies? The passport-size photo maker crops to 35 × 45 mm at 300 DPI and lays out a print sheet for 4 × 6 inch paper or A4 with cut lines.",
      "Photo taken against a coloured wall but the form wants white? The white background photo maker replaces the background on your device — no upload, unlike popular background removers — then crops and resizes to your exam preset.",
      "Applying for a voter ID or driving licence? The voter ID (Form 6) and driving licence (Sarathi) photo guides state the official sizes we could verify — including where no official KB limit exists — and the Sarathi photo/signature sizes are one-tap presets in Compress Image to KB.",
      "Photos and signatures are processed in your browser only; nothing is uploaded or stored.",
    ],
    faqs: [
      {
        question: "Are my photos uploaded to a server?",
        answer:
          "No. Every image tool here processes the photo in your browser, including the white-background maker and signature cleaner — unlike most background removers, your face is never uploaded or stored.",
      },
      {
        question: "My form wants a photo under an exact KB limit. Which tool?",
        answer:
          "Compress Image to KB: type the minimum and maximum KB (and pixel size, if the notice gives one) and it searches quality and dimensions automatically. For a named exam, start from the exam size pages, which quote the official notice and pre-fill the limits.",
      },
      {
        question: "What size is a passport-size photo in India?",
        answer:
          "The common print size is 35 × 45 mm (413 × 531 pixels at 300 DPI), which the passport-size photo maker produces with a print sheet. An actual passport application is different — check Passport Seva's current specification, and always follow your own form's notice over any general size.",
      },
    ],
    lastModified: "2026-12-31",
  },
  {
    category: "Calculators",
    slug: "calculators",
    title: "Everyday Calculators: Age, Percentage, CGPA",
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
    faqs: [
      {
        question: "Why does CGPA conversion differ between boards?",
        answer:
          "Because each board and university defines its own formula — CBSE uses × 9.5, others use different multipliers or grade-point tables. Pick your board in the CGPA calculator first; using another board's formula is the most common reason a converted percentage is rejected on a form.",
      },
      {
        question: "How exact is the age calculator?",
        answer:
          "Exact to the day: years, months and days from your date of birth to any date you choose, which is what eligibility cut-offs in exam notices are judged against. Your date of birth is calculated in your browser and never uploaded.",
      },
      {
        question: "Which calculator do I need for marks and discounts?",
        answer:
          "The percentage calculator: it covers marks obtained out of total, what percent one number is of another, percent increase/decrease, and discount price after a percentage off — the four forms these questions take on forms and in shops.",
      },
      {
        question: "Do these calculators work offline or need sign-up?",
        answer:
          "No sign-up, and once a page has loaded the calculation runs entirely in your browser. Results can be copied or shared as a link with the inputs included — only share such links with people you trust, since the values are visible in the link.",
      },
    ],
    lastModified: "2026-12-31",
  },
  {
    category: "Converters",
    slug: "converters",
    title: "Online Unit Converters & Number to Words",
    shortTitle: "Converters",
    description:
      "Free online converters: length, weight, area, temperature (sq ft to sq m, Indian land units) and number to words in lakh/crore. Instant, private.",
    intro:
      "Convert units (length, weight, area including Indian land units, temperature, volume, speed, data and time) and numbers to words (Indian lakh/crore or international million/billion, with rupees-and-paise cheque wording) — instantly, all in your browser. Converting something else? Image formats, CGPA and text encodings have their own converters, linked in the guidance below.",
    whoFor:
      "Home buyers and renters comparing flat sizes, cooks following recipes in unfamiliar units, and anyone converting length, weight, area or temperature quickly and privately.",
    choosing: [
      "Comparing property sizes? Convert sq ft to sq m (and back) so listings quoted in different units line up.",
      "Cooking or travelling? Weight and temperature conversions cover grams/ounces and Celsius/Fahrenheit.",
      "Results are instant and calculated in your browser — handy for checking a figure mid-conversation.",
      "Photo in the wrong format (HEIC, PNG, WebP)? Use the image format converter under Image Tools — it keeps the pixel size and never uploads the photo.",
      "Grades to percentage? The CGPA to percentage calculator uses your board's own formula (CBSE, VTU, GTU and others), because there is no single conversion.",
      "Text encodings for developers — Base64 and URL encode/decode — live under Developer Tools, with Hindi and UTF-8 handled correctly.",
      "Writing an amount in words for a cheque, invoice or rent receipt? The number to words converter gives Indian lakh/crore or international million/billion wording, with rupees and paise and the closing “Only” — and never puts the amount in a share link.",
    ],
    faqs: [
      {
        question: "How do I convert sq ft to sq m for a flat listing?",
        answer:
          "Divide square feet by 10.7639, or use the unit converter's area tab and type the figure — it converts both ways instantly, including Indian land units such as bigha, kattha and guntha where the regional value is stated.",
      },
      {
        question: "Are the conversions rounded?",
        answer:
          "Results are shown rounded for readability, but the underlying conversion uses exact factors (for example 1 inch = 2.54 cm exactly). For legal or survey purposes, confirm with the official measurement.",
      },
      {
        question: "Why do Indian land units like bigha differ by state?",
        answer:
          "Because bigha, kattha and similar units were never standardised nationally — a bigha in one state can be a different area in another. The converter states which regional value it uses; for a property transaction, confirm the local definition in the sale deed or with the revenue office.",
      },
      {
        question: "Which converter do I need for a flat or plot size?",
        answer:
          "The unit converter's Area category: sq ft to sq m for flat listings (1,000 sq ft is about 92.90 sq m), and state-labelled bigha, katha and guntha for land, because those units differ by state. The all-units table shows every equivalent at once.",
      },
      {
        question: "How do I write a cheque amount in words?",
        answer:
          "Rupees first, then paise, ending with “Only”: ₹1,23,456.78 is “Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Paise Seventy-Eight Only”. The number to words converter produces this wording in the Indian or international system; check it against the figures before signing, and match any format your bank or form prescribes.",
      },
      {
        question: "Can I convert temperature for cooking and weather?",
        answer:
          "Yes — Celsius and Fahrenheit convert both ways instantly, which covers oven temperatures in recipes and weather reports quoted in Fahrenheit. The conversion is exact arithmetic in your browser, nothing is uploaded.",
      },
    ],
    lastModified: "2026-12-31",
  },
  {
    category: "Generators",
    slug: "generators",
    title: "QR Code & Password Generator Online, Free",
    shortTitle: "Generators",
    description:
      "Free QR code generator (UPI, Wi-Fi, links) and strong password generator, created privately in your browser. No sign-up, nothing uploaded.",
    intro:
      "Generate QR codes and strong passwords in your browser — nothing is sent to a server.",
    whoFor:
      "Anyone setting up accounts, sharing a link or payment QR, or replacing a reused password with a strong unique one — without trusting a server with the result.",
    choosing: [
      "Sharing a link, Wi-Fi details or text? The QR generator creates a downloadable PNG or SVG entirely in your browser.",
      "Creating an account? Generate a long random password here, then store it in a password manager — never reuse it elsewhere.",
      "Generated passwords and QR contents never leave your device; there is no account and nothing is logged.",
    ],
    faqs: [
      {
        question: "Is it safe to generate a password on a website?",
        answer:
          "On this one, yes: the password is generated in your browser with the Web Crypto API and is never sent to or stored on a server. Still, save it in a password manager, never reuse it, and prefer long passphrases for important accounts.",
      },
      {
        question: "What can I put in a QR code?",
        answer:
          "Links, text, Wi-Fi details, contact cards and UPI payment strings. The QR code is created on your device as a PNG or SVG; test it with your phone camera before printing, especially for payment codes.",
      },
      {
        question: "How long should a generated password be?",
        answer:
          "At least 16 characters for important accounts, or a passphrase of several random words — length beats complexity tricks. The generator shows strength guidance and creates the password locally; store it in a password manager rather than reusing it.",
      },
      {
        question: "Is a UPI QR code from this generator safe to share?",
        answer:
          "The QR only encodes the UPI ID and details you type, created on your device — but always verify the payee name your UPI app shows before paying anyone, and never scan a payment QR sent by a stranger asking you to receive money: receiving never needs a PIN.",
      },
    ],
    lastModified: "2026-12-31",
  },
  {
    category: "Documents",
    slug: "document-tools",
    title: "Document Scanner & Form Tools: Scan to PDF",
    shortTitle: "Document Tools",
    description:
      "Free document scanner and form-document tools: scan paper to PDF, photos to one PDF, shrink scans under form KB limits. Never uploaded.",
    intro:
      "Start from paper or photos and end with a form-ready file: scan documents, turn photos into one PDF, and shrink scans under upload limits — privately, in your browser. Already have PDF files to merge, split or rotate? The PDF Tools page is built for that.",
    whoFor:
      "Applicants assembling documents for online forms — merging certificates into one PDF, extracting a single page, or shrinking a scan under an upload limit — who do not want to upload ID documents to a stranger's server.",
    choosing: [
      "Form wants one file? Merge PDFs in the order the form lists the documents, then check the page count before submitting.",
      "Form wants one page? Split/extract just that page instead of sending the whole document.",
      "Scan too large for a form limit? Compress PDF to KB recompresses scan images toward 100/200/500 KB; optimize suits text PDFs. Note merge/split cannot preserve fillable form fields.",
      "Paper document in hand? The document scanner finds the corners, straightens and cleans each page, and builds one PDF — optionally under a 100/200/500 KB form limit, without uploading.",
      "Only have photos of documents? Image to PDF puts JPG/PNG scans into one A4 PDF in the order you choose.",
      "Form wants a JPG but the document is a PDF? PDF to JPG turns the pages you tap into JPG/PNG images at 150 or 300 DPI, singly or as a ZIP.",
      "Page sideways? Rotate PDF turns just those pages. Scan borders too wide? Crop PDF trims margins (it hides, not deletes, the trimmed area). Sending a sensitive PDF? Protect PDF adds an AES-256 password in your browser, or removes one you know. Assembling a report? Add page numbers (skip the cover, roman numerals if needed) or stamp a DRAFT/COPY watermark — visual only, not security.",
      "Bank statements, ID scans and forms stay on your device — processing happens in your browser.",
    ],
    faqs: [
      {
        question: "Are my documents uploaded?",
        answer:
          "No. Merging, splitting, compressing, scanning and converting all happen in your browser, so bank statements, ID scans and certificates never leave your device — the main reason to prefer these over upload-based PDF sites for form documents.",
      },
      {
        question: "A form wants one PDF under a size limit. What order should I work in?",
        answer:
          "Assemble first, shrink last: scan or collect the pages, merge them in the order the form lists, then compress the merged PDF toward the KB limit. Compressing before merging can waste quality and still miss the final limit.",
      },
      {
        question: "Does the document scanner read text (OCR)?",
        answer:
          "No — it straightens, cleans and builds a PDF or JPGs, but it does not extract text. That limit is stated on the tool page; if you need searchable text, use a dedicated OCR tool and check its privacy terms before uploading ID documents.",
      },
    ],
    lastModified: "2027-01-01",
  },
  {
    category: "Developer",
    slug: "developer-tools",
    title: "Developer Tools — JSON, Base64, URL Encoder",
    shortTitle: "Developer Tools",
    description:
      "Free developer tools that never upload your data: JSON formatter and validator, Base64 encode/decode, URL encode/decode with query editor.",
    intro:
      "Format JSON, convert Base64 and fix URLs without pasting secrets into a stranger's server — everything runs in your browser.",
    whoFor:
      "Developers, testers and students debugging API responses, tokens, webhooks and links — especially anything containing keys or personal data that must not be pasted into an upload-based formatter.",
    choosing: [
      "API response unreadable or rejected? The JSON formatter beautifies it, validates with the exact error line and column, sorts keys for diffs, and shows a collapsible tree with a JSONPath lookup.",
      "Token, image or file as text? Base64 encode/decode handles Hindi and emoji correctly (UTF-8), files up to 10 MB, URL-safe output and data URIs — and decodes back to a file with an honest type guess.",
      "Link broken by spaces, Hindi text or & in a value? URL encode/decode explains component vs full-URL mode, parses the query string into an editable table and rebuilds the link.",
      "Pasted JSON, tokens and files never leave your device; share links never contain what you pasted.",
    ],
    faqs: [
      {
        question: "Is it safe to paste API keys or tokens here?",
        answer:
          "Safer than server-side formatters: formatting, encoding and decoding all happen in your browser, nothing is uploaded, stored or logged, and share links never include pasted content. Still, treat live production secrets with care — rotate any key you have pasted into any website you do not control.",
      },
      {
        question: "Why does my JSON fail validation?",
        answer:
          "The usual causes are trailing commas, single quotes instead of double quotes, unquoted keys, comments, and unclosed brackets — all invalid in strict JSON even though JavaScript allows some. The validator points at the exact line and column so you can fix it in seconds.",
      },
      {
        question: "Is Base64 encryption?",
        answer:
          "No. Base64 is an encoding anyone can reverse instantly — it makes binary data safe to transport as text, it does not hide it. Never treat a Base64-encoded password or token as protected.",
      },
      {
        question: "encodeURIComponent or encodeURI — which do I need?",
        answer:
          "encodeURIComponent for one value inside a URL (a search term, a name with & or spaces); encodeURI for a whole URL, where : / ? & = must stay intact. Using the wrong one is why links break — the URL tool shows both modes side by side.",
      },
    ],
    lastModified: "2026-12-21",
  },
  {
    category: "Health",
    slug: "health-calculators",
    title: "Health Calculators — BMI, BMR & TDEE",
    shortTitle: "Health Calculators",
    description:
      "Free health calculators for Indian adults: BMI on WHO and Indian (23/25) cut-offs, BMR and TDEE daily calories. Private, educational, no sign-up.",
    intro:
      "Understand your weight and daily calorie burn with calculators that show Indian cut-offs alongside WHO bands — educational estimates that run in your browser, never uploaded.",
    whoFor:
      "Indian adults checking whether their weight is in a healthy range for their height, or estimating daily calorie needs before changing food or exercise — who want the Indian 23/25 BMI cut-offs most global calculators hide, and honest limits instead of a diagnosis.",
    choosing: [
      "Checking your weight against your height? The BMI calculator reads the same number on both WHO global bands (overweight from 25, obesity from 30) and Indian/Asian bands (overweight from 23, obesity from 25), because South Asian risk rises at a lower BMI — plus your healthy weight range and optional waist-to-height ratio.",
      "Planning food or exercise around calories? The BMR & TDEE calculator estimates resting burn with the Mifflin–St Jeor equation (the one validation research found most reliable), multiplies by your activity level, and shows maintain / lose / gain targets at safe, gradual rates.",
      "Both are educational estimates, not medical advice, diagnosis or a diet plan: BMI cannot tell muscle from fat, and calorie equations miss by ±10% or more for individuals. Children, pregnancy, athletes and older adults need different assessment — talk to a doctor or registered dietitian for personal guidance.",
      "Your height, weight, age and waist are never uploaded and never put in a share link — unlike finance tools, these pages deliberately have no shareable-link state.",
    ],
    faqs: [
      {
        question: "What is a healthy BMI for Indians?",
        answer:
          "On Indian/Asian bands, 18.5–22.9 is normal, 23–24.9 overweight and 25 or more obesity (WHO Asia-Pacific bands adopted by the 2009 Asian-Indian consensus and used in ICMR-INDIAB). WHO global bands are higher: normal up to 24.9, overweight from 25, obesity from 30. ICMR-NIN's 2024 dietary guidelines keep the healthy ceiling at 23 but place obesity above 27.5 — the BMI page shows both systems and states the disagreement.",
      },
      {
        question: "BMR or TDEE — which calorie number do I use?",
        answer:
          "BMR is what your body burns at complete rest; TDEE is BMR multiplied by your activity level and estimates your full daily burn. Eat around TDEE to maintain weight; the calculator's lose/gain targets move gradually (about 0.25–0.5 kg a week), never crash-diet levels.",
      },
      {
        question: "Are my height and weight uploaded or saved?",
        answer:
          "No. Both calculators run in your browser, nothing is uploaded or stored, and — deliberately, unlike shareable finance links — your body data is never placed in a URL. Copying a result copies only the text you choose to share.",
      },
      {
        question: "Can these calculators diagnose obesity or plan my diet?",
        answer:
          "No. They are educational estimates for adults. BMI misreads muscular people, pregnancy, older adults and children (who need growth charts), and calorie targets are not a diet plan. For diagnosis or a personal plan, see a doctor or registered dietitian.",
      },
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
