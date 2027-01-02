import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon, Glyph, IntentIcon, ToolIcon } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import { Container } from "@/components/ui/Container";
import { ScrollToButton } from "@/components/ScrollToButton";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { getAvailableTools, type Tool, type ToolCategory } from "@/lib/tools";
import { getAvailableHubs, getHubByCategory } from "@/lib/categories";
import { HINDI_PAGES, hindiPath } from "@/lib/hindi";
import { SITE } from "@/lib/site";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import { RetentionSection } from "@/components/retention/RetentionSection";
import { SiteSearch } from "@/components/layout/SiteSearch";

/**
 * Hindi homepage (Overnight Batch 1, 23 Dec 2026).
 *
 * Mirrors the English homepage structure — search hero, intent paths,
 * popular tools, categories, all tools grouped, exams, guides, legal —
 * with every link pointing at the Hindi version where one exists.
 * Category hubs and the exams/guides indexes have no Hindi version yet,
 * so those links stay English and are labelled "(अंग्रेज़ी में)", the same
 * convention as the header/footer. All Hindi copy here is drafted, NOT
 * native-reviewed — flagged for Vikas's review.
 */
const tools = getAvailableTools();
const hindiByEn = new Map(HINDI_PAGES.map((p) => [p.enPath, p]));
const hindiName = (enPath: string, fallback: string) =>
  hindiByEn.get(enPath)?.name ?? fallback;

const base = SITE.url.replace(/\/$/, "");

export const metadata: Metadata = {
  title: {
    absolute: "Tool Kart हिंदी — मुफ़्त ऑनलाइन कैलकुलेटर और टूल",
  },
  description:
    "Tool Kart हिंदी: मुफ़्त ऑनलाइन कैलकुलेटर, फ़ोटो और PDF टूल, परीक्षा फ़ोटो-हस्ताक्षर साइज़। ब्राउज़र में चलता है, साइन-अप नहीं, अपलोड नहीं।",
  alternates: {
    canonical: `${base}/hi`,
    languages: { en: base, hi: `${base}/hi`, "x-default": base },
  },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "hi_IN",
    title: "Tool Kart हिंदी — मुफ़्त ऑनलाइन कैलकुलेटर और टूल",
    description:
      "मुफ़्त ऑनलाइन कैलकुलेटर, फ़ोटो और PDF टूल, परीक्षा फ़ोटो-हस्ताक्षर साइज़ — ब्राउज़र में, बिना अपलोड।",
    url: `${base}/hi`,
  },
  twitter: {
    card: "summary",
    title: "Tool Kart हिंदी — मुफ़्त ऑनलाइन कैलकुलेटर और टूल",
    description:
      "मुफ़्त ऑनलाइन कैलकुलेटर, फ़ोटो और PDF टूल, परीक्षा फ़ोटो-हस्ताक्षर साइज़ — ब्राउज़र में, बिना अपलोड।",
  },
};

const INTENT_PATHS = [
  {
    kind: "exam",
    title: "परीक्षा फ़ॉर्म",
    blurb: "आपकी परीक्षा के ठीक साइज़ और KB सीमा पर फ़ोटो और हस्ताक्षर।",
    hub: { href: "#hindi-exams", label: "सभी परीक्षा साइज़ हिंदी में" },
    links: [
      { href: "/hi/tools/compress-image-to-kb", label: "फ़ोटो का साइज़ KB में कम करें" },
      { href: "/hi/tools/signature-cleaner", label: "हस्ताक्षर साफ़ करें और साइज़ बदलें" },
      { href: "/hi/tools/passport-size-photo", label: "पासपोर्ट साइज़ फ़ोटो बनाएँ" },
      { href: "/hi/tools/white-background-photo", label: "सफ़ेद पृष्ठभूमि फ़ोटो बनाएँ" },
    ],
  },
  {
    kind: "money",
    title: "पैसा और सैलरी",
    blurb: "इन-हैंड सैलरी, HRA, टैक्स और किराया रसीद — प्रूफ़ सीज़न के लिए।",
    hub: { href: "/finance-calculators", label: "सभी वित्त कैलकुलेटर (अंग्रेज़ी में)" },
    links: [
      { href: "/hi/tools/salary-calculator", label: "सैलरी कैलकुलेटर — CTC से इन-हैंड" },
      { href: "/hi/tools/hra-calculator", label: "HRA कैलकुलेटर" },
      { href: "/hi/tools/rent-receipt-generator", label: "किराया रसीद बनाएँ — HRA के लिए" },
      { href: "/hi/tools/income-tax-calculator", label: "आयकर कैलकुलेटर" },
    ],
  },
  {
    kind: "pdf",
    title: "PDF और फ़ोटो",
    blurb: "PDF जोड़ें, अलग करें, छोटा करें और स्कैन करें — बिना कुछ अपलोड किए।",
    hub: { href: "/document-tools", label: "सभी दस्तावेज़ टूल (अंग्रेज़ी में)" },
    links: [
      { href: "/hi/tools/merge-pdf", label: "PDF जोड़ें (Merge PDF)" },
      { href: "/hi/tools/compress-pdf", label: "PDF को KB तक छोटा करें" },
      { href: "/hi/tools/document-scanner", label: "डॉक्यूमेंट स्कैनर — फ़ोन से PDF स्कैन" },
      { href: "/hi/tools/image-to-pdf", label: "Image से PDF बनाएँ" },
    ],
  },
] as const;

/** Same 12 as the English homepage Popular block, Hindi versions. */
const POPULAR: { enPath: string; blurb: string }[] = [
  // 2 Jan 2027: sabse zyada impressions wale teen Hindi pages sabse pehle
  // (percentage 1,696 pos 8.7, age 1,403 pos 10.8, EPF 1,110 pos 7.7).
  { enPath: "/tools/percentage-calculator", blurb: "अंकों का प्रतिशत, डिस्काउंट और बदलाव मुफ़्त निकालें" },
  { enPath: "/tools/age-calculator", blurb: "जन्मतिथि से ठीक उम्र — साल, महीने, दिन" },
  { enPath: "/tools/epf-calculator", blurb: "8.25% दर पर PF बैलेंस, EPS हिस्सा और VPF" },
  { enPath: "/tools/cgpa-to-percentage", blurb: "CBSE, VTU, GTU और Anna University के फ़ॉर्मूले" },
  { enPath: "/tools/compress-image-to-kb", blurb: "फ़ोटो 20, 50 या 100 KB के अंदर करें" },
  { enPath: "/tools/signature-cleaner", blurb: "काग़ज़ के हस्ताक्षर साफ़ करके ठीक KB तक" },
  { enPath: "/tools/salary-calculator", blurb: "CTC से मासिक इन-हैंड सैलरी, दोनों टैक्स रिजीम" },
  { enPath: "/tools/rent-receipt-generator", blurb: "PAN और स्टाम्प की जानकारी के साथ HRA किराया रसीद" },
  { enPath: "/tools/emi-calculator", blurb: "घर, कार और पर्सनल लोन की EMI" },
  { enPath: "/tools/gst-calculator", blurb: "मौजूदा दरों पर GST जोड़ें या हटाएँ" },
  { enPath: "/tools/pdf-tools", blurb: "PDF जोड़ें, अलग करें, छोटा करें, Image से PDF" },
  { enPath: "/tools/sip-calculator", blurb: "नियमित, स्टेप-अप, एकमुश्त और लक्ष्य रकम" },
];

const CATEGORY_ORDER: ToolCategory[] = [
  "Finance",
  "Documents",
  "Image",
  "Calculators",
  "Health",
  "Developer",
  "Generators",
  "Converters",
];

/** Drafted Hindi category names (hub pages themselves are English-only). */
const CATEGORY_HI: Record<ToolCategory, string> = {
  Finance: "वित्त कैलकुलेटर",
  Documents: "दस्तावेज़ और PDF टूल",
  Image: "फ़ोटो टूल",
  Calculators: "कैलकुलेटर",
  Health: "स्वास्थ्य कैलकुलेटर",
  Developer: "डेवलपर टूल",
  Generators: "जनरेटर",
  Converters: "कन्वर्टर",
};

const linkPill =
  "inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-800 dark:hover:bg-blue-950/30";

function HindiToolRow({ tool }: { tool: Tool }) {
  const name = hindiName(`/tools/${tool.slug}`, tool.name);
  return (
    <li className="relative">
      <Link
        href={`/hi/tools/${tool.slug}`}
        className="group flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 pr-12 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-blue-950/30"
      >
        <ToolIcon slug={tool.slug} />
        <span className="font-medium text-slate-900 group-hover:text-blue-600 dark:text-white">
          {name}
        </span>
      </Link>
      <FavouriteButton slug={tool.slug} toolName={name} lang="hi" className="absolute right-0 top-0" />
    </li>
  );
}

export default function HindiHome() {
  const hindiExams = HINDI_PAGES.filter((p) => p.enPath.startsWith("/exams/"));
  const hindiGuides = HINDI_PAGES.filter((p) => p.enPath.startsWith("/guides/"));
  return (
    <>
      <ItemListJsonLd
        items={tools.map((t) => ({
          name: hindiName(`/tools/${t.slug}`, t.name),
          path: `/hi/tools/${t.slug}`,
        }))}
      />

      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white py-12 sm:py-16 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
        <Container className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
            <Glyph def={INTENT_ICONS.lock} className="h-3.5 w-3.5" /> निजी by design — कुछ भी आपके डिवाइस से बाहर नहीं जाता
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            मुफ़्त ऑनलाइन टूल, आपकी फ़ाइलें निजी रहती हैं
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 dark:text-slate-300">
            फ़ोटो छोटी करें, QR कोड बनाएँ और रोज़ के हिसाब निकालें — सब आपके ब्राउज़र में।
            साइन-अप नहीं, अपलोड नहीं, आपके काम की ट्रैकिंग नहीं।
          </p>
          <div className="mt-8">
            <SiteSearch variant="hero" />
          </div>
          <div className="mt-6">
            <ScrollToButton
              targetId="start"
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              काम से शुरू करें
            </ScrollToButton>
          </div>
          <ul className="mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-1.5">✓ ब्राउज़र में चलता है</li>
            <li className="flex items-center gap-1.5">✓ फ़ाइल अपलोड नहीं होती</li>
            <li className="flex items-center gap-1.5">✓ मुफ़्त, अकाउंट नहीं चाहिए</li>
          </ul>
          <p className="mt-6 text-sm">
            <Link href="/" hrefLang="en" lang="en" className="text-blue-600 underline dark:text-blue-400">
              This page in English
            </Link>
          </p>
        </Container>
      </section>

      <section id="start" aria-labelledby="intent-heading" className="pt-12">
        <Container>
          <h2 id="intent-heading" className="mb-2 text-2xl font-semibold text-slate-900 dark:text-white">
            जिस काम के लिए आए हैं, वहाँ से शुरू करें
          </h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            तीन काम जिनके लिए ज़्यादातर लोग Tool Kart खोलते हैं।
          </p>
          <ul className="grid gap-4 md:grid-cols-3">
            {INTENT_PATHS.map((path) => (
              <li
                key={path.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3">
                  <IntentIcon kind={path.kind as "exam" | "money" | "pdf"} />
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{path.title}</h3>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{path.blurb}</p>
                <ul className="mt-4 space-y-1">
                  {path.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="flex min-h-11 items-center font-medium text-blue-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={path.hub.href}
                  className="mt-2 flex min-h-11 items-center text-sm font-semibold text-slate-700 underline-offset-2 hover:text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-200"
                >
                  {path.hub.label} →
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="popular-heading" className="pt-12">
        <Container>
          <h2 id="popular-heading" className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white">
            अभी लोकप्रिय
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR.map((p) => (
              <li key={p.enPath}>
                <Link
                  href={hindiPath(p.enPath)}
                  className="block h-full rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                >
                  <span className="flex items-center gap-3">
                    <ToolIcon slug={p.enPath.replace("/tools/", "")} />
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {hindiName(p.enPath, p.enPath)}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{p.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <RetentionSection lang="hi" />

      <section aria-labelledby="categories-heading" className="pt-12">
        <Container>
          <h2 id="categories-heading" className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white">
            श्रेणी के हिसाब से देखें
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {getAvailableHubs().map((hub) => {
              const count = tools.filter((t) => t.category === hub.category).length;
              return (
                <li key={hub.slug}>
                  <Link
                    href={`/${hub.slug}`}
                    className="block h-full rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                  >
                    <span className="flex items-center gap-3">
                      <CategoryIcon category={hub.category} />
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {CATEGORY_HI[hub.category]}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">
                      {count} टूल · श्रेणी पेज अंग्रेज़ी में
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      <section id="tools" className="py-12">
        <Container>
          <h2 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-white">सभी टूल हिंदी में</h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            हर टूल, श्रेणी के हिसाब से। देखने के लिए समूह खोलें।
          </p>
          <div className="space-y-3">
            {CATEGORY_ORDER.map((category) => {
              const group = tools.filter((t) => t.category === category);
              if (group.length === 0) return null;
              const hub = getHubByCategory(category);
              return (
                <details
                  key={category}
                  className="group rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                >
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-5 py-3 font-semibold text-slate-900 marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-white [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-3">
                      <CategoryIcon category={category} className="h-9 w-9" glyphClassName="h-[18px] w-[18px]" />
                      <span>
                        {CATEGORY_HI[category]}
                        <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                          {group.length} टूल
                        </span>
                      </span>
                    </span>
                    <Glyph def={INTENT_ICONS.chevron} className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-400" />
                  </summary>
                  <ul className="grid gap-1 border-t border-slate-100 px-2 py-3 sm:grid-cols-2 dark:border-slate-800">
                    {group.map((tool) => (
                      <HindiToolRow key={tool.slug} tool={tool} />
                    ))}
                  </ul>
                  {hub && (
                    <p className="border-t border-slate-100 px-5 py-2 dark:border-slate-800">
                      <Link
                        href={`/${hub.slug}`}
                        className="flex min-h-11 items-center text-sm font-semibold text-blue-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
                      >
                        {CATEGORY_HI[category]} श्रेणी पेज (अंग्रेज़ी में) →
                      </Link>
                    </p>
                  )}
                </details>
              );
            })}
          </div>
        </Container>
      </section>

      <section
        id="hindi-exams"
        aria-labelledby="exams-heading"
        className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <Container>
          <h2 id="exams-heading" className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
            परीक्षा फ़ोटो और हस्ताक्षर साइज़
          </h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            हर परीक्षा की आधिकारिक सूचना से अपलोड सीमा, हर एक के लिए मुफ़्त रीसाइज़र के साथ।
          </p>
          <ul className="flex flex-wrap gap-3">
            {hindiExams.map((p) => (
              <li key={p.enPath}>
                <Link href={hindiPath(p.enPath)} className={linkPill}>
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link href="/exams" className="text-blue-600 underline dark:text-blue-400">
              सभी परीक्षा साइज़ (अंग्रेज़ी में)
            </Link>
          </p>
        </Container>
      </section>

      <section aria-labelledby="guides-heading" className="border-t border-slate-200 py-10 dark:border-slate-800">
        <Container>
          <h2 id="guides-heading" className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
            गाइड हिंदी में
          </h2>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {hindiGuides.map((p) => (
              <li key={p.enPath}>
                <Link
                  href={hindiPath(p.enPath)}
                  className="flex min-h-11 items-center text-blue-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
                >
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link href="/guides" className="text-blue-600 underline dark:text-blue-400">
              सभी गाइड (अंग्रेज़ी में)
            </Link>
          </p>
        </Container>
      </section>

      <FaqSection
        heading="अक्सर पूछे जाने वाले सवाल"
        faqs={[
          {
            question: "क्या Tool Kart के टूल सच में मुफ़्त हैं, बिना साइन-अप?",
            answer:
              "हाँ। हर कैलकुलेटर और टूल मुफ़्त है, कोई अकाउंट या साइन-अप नहीं चाहिए। टूल खोलें, संख्या या फ़ाइल डालें, और नतीजा डाउनलोड या कॉपी कर लें।",
          },
          {
            question: "क्या मेरी फ़ोटो, PDF और सैलरी की जानकारी अपलोड होती है?",
            answer:
              "नहीं। सभी टूल आपके ब्राउज़र में चलते हैं, इसलिए फ़ोटो, PDF, सैलरी और टैक्स की जानकारी आपके डिवाइस से बाहर नहीं जाती।",
          },
          {
            question: "सबसे ज़्यादा कौन-से कैलकुलेटर इस्तेमाल होते हैं?",
            answer:
              "प्रतिशत कैलकुलेटर, उम्र कैलकुलेटर और EPF कैलकुलेटर सबसे ज़्यादा खोजे जाते हैं। इसके बाद EMI, सैलरी, आयकर और CGPA से प्रतिशत आते हैं — सब भारतीय नियमों के हिसाब से बने हैं।",
          },
          {
            question: "परीक्षा फ़ॉर्म के लिए फ़ोटो का साइज़ कैसे ठीक करूँ?",
            answer:
              "अपनी परीक्षा का साइज़ पेज खोलें — SSC, UPSC, RRB, JEE, NEET समेत — वहाँ आधिकारिक KB और पिक्सल सीमा लिखी है, और मुफ़्त रीसाइज़र उसी सीमा पर फ़ोटो छोटी कर देता है, बिना अपलोड।",
          },
        ]}
      />

      <section className="border-t border-slate-200 py-10 dark:border-slate-800">
        <Container>
          <div className="mx-auto max-w-2xl space-y-4 text-slate-600 dark:text-slate-300">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              आपकी गोपनीयता का सम्मान करने वाले मुफ़्त टूल
            </h2>
            <p>
              {SITE.name} रोज़ के टूल एक जगह लाता है — फ़ोटो छोटी करना, QR कोड बनाना,
              वित्त कैलकुलेटर, यूनिट कन्वर्टर और बहुत कुछ — एक तेज़, मुफ़्त जगह पर।
              हर टूल पूरी तरह आपके ब्राउज़र में चलता है, यानी आपकी फ़ाइलें और डेटा
              आपके डिवाइस से बाहर नहीं जाते। साइन-अप नहीं, अपलोड नहीं।
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li>
                <Link href="/hi/about" className="text-blue-600 underline dark:text-blue-400">
                  हमारे बारे में
                </Link>
              </li>
              <li>
                <Link href="/hi/privacy" className="text-blue-600 underline dark:text-blue-400">
                  गोपनीयता नीति
                </Link>
              </li>
              <li>
                <Link href="/hi/terms" className="text-blue-600 underline dark:text-blue-400">
                  उपयोग की शर्तें
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-blue-600 underline dark:text-blue-400">
                  संपर्क (अंग्रेज़ी में)
                </Link>
              </li>
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
