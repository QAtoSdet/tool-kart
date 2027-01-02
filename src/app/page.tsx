import type { Metadata } from "next";
import { CategoryIcon, Glyph, IntentIcon, ToolIcon } from "@/components/ui/ToolIcon";
import { INTENT_ICONS } from "@/lib/tool-icons";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ScrollToButton } from "@/components/ScrollToButton";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { getAvailableTools, type Tool, type ToolCategory } from "@/lib/tools";
import { getAvailableHubs, getHubByCategory } from "@/lib/categories";
import { getAvailableGuides } from "@/lib/guides";
import { getAvailableExams } from "@/lib/exams";
import { HINDI_PAGES, hindiPath } from "@/lib/hindi";
import { SITE } from "@/lib/site";
import { FavouriteButton } from "@/components/retention/FavouriteButton";
import { RetentionSection } from "@/components/retention/RetentionSection";
import { SiteSearch } from "@/components/layout/SiteSearch";

const tools = getAvailableTools();

/**
 * Homepage metadata. Uses an absolute title (bypassing the layout's
 * "%s | SiteName" template). Search Console shows people search the brand as the one word
 * "toolkart", so the title uses that spelling (the WebSite structured data declares both
 * spellings). The rest names what the site is actually found for: calculators and exam photo
 * sizes. Title ≤ 60 and description ≤ 160 characters, checked in seo-metadata.test.ts.
 */
export const metadata: Metadata = {
  title: {
    absolute: "Tool Kart — Free Online Calculators & Exam Photo Resizer",
  },
  description:
    "Tool Kart: free online calculators, image and PDF tools, and exam photo and signature resizers. Runs in your browser, no sign-up, no uploads.",
  alternates: {
    canonical: SITE.url,
    languages: {
      en: SITE.url,
      hi: `${SITE.url.replace(/\/$/, "")}/hi`,
      "x-default": SITE.url,
    },
  },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: "Tool Kart — Free Online Calculators & Exam Photo Resizer",
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary",
    title: "Tool Kart — Free Online Calculators & Exam Photo Resizer",
    description: SITE.description,
  },
};

/**
 * Pages we want crawled and ranked, linked from the best-crawled page on the site. The exam, guide
 * and Hindi lists below come from their registries, so new pages are linked here automatically.
 */
/**
 * Intent paths (UI/UX audit item 8): three jobs most visitors arrive with,
 * each linking a curated set plus its hub. Presentation only — every link
 * here already exists elsewhere on the page; nothing is removed.
 */
const INTENT_PATHS = [
  {
    kind: "exam",
    title: "Exam forms",
    blurb: "Photo and signature at your exam's exact size and KB limit.",
    hub: { href: "/exams", label: "All exam sizes" },
    links: [
      { href: "/tools/compress-image-to-kb", label: "Compress photo to KB" },
      { href: "/tools/signature-cleaner", label: "Signature cleaner" },
      { href: "/tools/passport-size-photo", label: "Passport-size photo" },
      { href: "/tools/white-background-photo", label: "White background photo" },
    ],
  },
  {
    kind: "money",
    title: "Money & salary",
    blurb: "In-hand pay, HRA, tax and rent receipts for proof season.",
    hub: { href: "/finance-calculators", label: "All finance calculators" },
    links: [
      { href: "/tools/salary-calculator", label: "Salary calculator" },
      { href: "/tools/hra-calculator", label: "HRA calculator" },
      { href: "/tools/rent-receipt-generator", label: "Rent receipt generator" },
      { href: "/tools/income-tax-calculator", label: "Income tax calculator" },
    ],
  },
  {
    kind: "pdf",
    title: "PDF & photos",
    blurb: "Merge, split, compress and scan — without uploading anything.",
    hub: { href: "/document-tools", label: "All document tools" },
    links: [
      { href: "/tools/merge-pdf", label: "Merge PDF" },
      { href: "/tools/compress-pdf", label: "Compress PDF to KB" },
      { href: "/tools/document-scanner", label: "Document scanner" },
      { href: "/tools/image-to-pdf", label: "Image to PDF" },
    ],
  },
] as const;

/**
 * Popular trimmed 26 -> 12 (UI/UX audit item 8); 1 Jan 2027: percentage/age/EPF swapped in —
 * the three highest-impression pages in Search Console (Hindi versions ~1,100/1,045/1,006
 * impressions, positions 8.9/11.4/7.8) were missing from Popular. Merge/scanner/SIP remain
 * in intent paths, categories, footer and the all-tools list. Links dropped from this
 * block remain on the page in intent paths, categories and the grouped
 * all-tools list, so internal-link coverage is unchanged.
 */
const POPULAR_LINKS = [
  // 2 Jan 2027: the three highest-impression pages lead Popular (Hindi
  // percentage 1,696 imp pos 8.7, age 1,403 pos 10.8, EPF 1,110 pos 7.7,
  // 28d to 31 Dec) — internal-link push toward page 1, same 12 links.
  { href: "/tools/percentage-calculator", label: "Percentage Calculator", blurb: "Marks, discount and percentage change, free" },
  { href: "/tools/age-calculator", label: "Age Calculator", blurb: "Exact age from date of birth for form cut-offs" },
  { href: "/tools/epf-calculator", label: "EPF Calculator", blurb: "PF balance at 8.25% with EPS split and VPF" },
  { href: "/tools/cgpa-to-percentage", label: "CGPA to Percentage", blurb: "CBSE, VTU, GTU and Anna University formulas" },
  { href: "/exams", label: "Exam Photo & Signature Sizes", blurb: "Official limits for SSC, RRB, UPSC, IBPS, JEE, NEET and CTET" },
  { href: "/tools/compress-image-to-kb", label: "Compress Image to KB", blurb: "Get a photo under 20, 50 or 100 KB" },
  { href: "/tools/signature-cleaner", label: "Signature Cleaner & Resizer", blurb: "Clean a paper signature to your exam's exact KB" },
  { href: "/tools/salary-calculator", label: "Salary Calculator", blurb: "CTC to monthly in-hand pay, both tax regimes" },
  { href: "/tools/rent-receipt-generator", label: "Rent Receipt Generator", blurb: "HRA rent receipts with PAN and stamp guidance" },
  { href: "/tools/emi-calculator", label: "EMI Calculator", blurb: "Home, car and personal loan EMI" },
  { href: "/tools/gst-calculator", label: "GST Calculator", blurb: "Add or remove GST at the current rates" },
  { href: "/tools/pdf-tools", label: "PDF Tools", blurb: "Merge, split, compress to KB and image to PDF" },
] as const;

/** Display order for the grouped all-tools list. */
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

const linkPill =
  "inline-flex min-h-11 items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-800 dark:hover:bg-blue-950/30";

/**
 * Compact row for the grouped all-tools list. Name + one-line description
 * stay in static HTML inside <details>, so crawlers see every tool link
 * exactly as before; only the presentation is collapsed.
 */
function ToolRow({ tool }: { tool: Tool }) {
  return (
    <li className="relative">
      <Link
        href={`/tools/${tool.slug}`}
        className="group flex min-h-11 items-start gap-3 rounded-lg px-3 py-2.5 pr-12 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-blue-950/30"
      >
        <ToolIcon slug={tool.slug} />
        <span>
          <span className="block font-medium text-slate-900 group-hover:text-blue-600 dark:text-white">
            {tool.name}
          </span>
          <span className="mt-0.5 block text-sm text-slate-600 dark:text-slate-400">
            {tool.description}
          </span>
        </span>
      </Link>
      <FavouriteButton slug={tool.slug} toolName={tool.name} className="absolute right-0 top-0" />
    </li>
  );
}

export default function Home() {
  return (
    <>
      {/* ItemList structured data: declares the site's content map to search
          engines and is eligible for richer listing representations. */}
      <ItemListJsonLd items={tools.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))} />

      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white py-12 sm:py-16 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
        <Container className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
            <Glyph def={INTENT_ICONS.lock} className="h-3.5 w-3.5" /> Private by design — nothing leaves your device
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            Free online tools that keep your files private
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 dark:text-slate-300">
            Compress images, generate QR codes and run everyday calculations — all in your browser.
            No sign-up, no uploads, no tracking of what you process.
          </p>
          <div className="mt-8">
            <SiteSearch variant="hero" />
          </div>
          <div className="mt-6">
            <ScrollToButton
              targetId="start"
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Start with a task
            </ScrollToButton>
          </div>
          <ul className="mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-1.5">✓ Runs in your browser</li>
            <li className="flex items-center gap-1.5">✓ No file uploads</li>
            <li className="flex items-center gap-1.5">✓ Free, no account</li>
          </ul>
        </Container>
      </section>

      <section id="start" aria-labelledby="intent-heading" className="pt-12">
        <Container>
          <h2 id="intent-heading" className="mb-2 text-2xl font-semibold text-slate-900 dark:text-white">
            Start with what you came to do
          </h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            The three jobs most people open Tool Kart for.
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
          <h2
            id="popular-heading"
            className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Popular right now
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_LINKS.map((p) => (
              <li key={p.href}>
                <Link
                  href={p.href}
                  className="block h-full rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
                >
                  <span className="flex items-center gap-3">
                      {p.href.startsWith("/tools/") ? (
                        <ToolIcon slug={p.href.replace("/tools/", "")} />
                      ) : (
                        <IntentIcon kind="exam" />
                      )}
                      <span className="font-semibold text-slate-900 dark:text-white">{p.label}</span>
                    </span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">{p.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Local-only favourites/recents (Batch D). Below "Popular" so the
          client-only section appearing after mount is below the fold and
          cannot shift viewport content (CLS); renders nothing when empty. */}
      <RetentionSection />

      <section aria-labelledby="categories-heading" className="pt-12">
        <Container>
          <h2
            id="categories-heading"
            className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Browse by category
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
                        {hub.shortTitle}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-slate-600 dark:text-slate-400">
                      {count} {count === 1 ? "tool" : "tools"}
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
          <h2 className="mb-2 text-2xl font-semibold text-slate-900 dark:text-white">All tools</h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            Every tool, grouped by category. Open a group to browse it.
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
                      {hub?.shortTitle ?? category}
                      <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                        {group.length} {group.length === 1 ? "tool" : "tools"}
                      </span>
                      </span>
                    </span>
                    <Glyph def={INTENT_ICONS.chevron} className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-400" />
                  </summary>
                  <ul className="grid gap-1 border-t border-slate-100 px-2 py-3 sm:grid-cols-2 dark:border-slate-800">
                    {group.map((tool) => (
                      <ToolRow key={tool.slug} tool={tool} />
                    ))}
                  </ul>
                  {hub && (
                    <p className="border-t border-slate-100 px-5 py-2 dark:border-slate-800">
                      <Link
                        href={`/${hub.slug}`}
                        className="flex min-h-11 items-center text-sm font-semibold text-blue-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
                      >
                        {hub.shortTitle} hub →
                      </Link>
                    </p>
                  )}
                </details>
              );
            })}
          </div>
        </Container>
      </section>

      <section aria-labelledby="exams-heading" className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-900/40">
        <Container>
          <h2 id="exams-heading" className="mb-2 text-xl font-semibold text-slate-900 dark:text-white">
            Exam photo and signature sizes
          </h2>
          <p className="mb-6 text-slate-600 dark:text-slate-400">
            The upload limits from each exam&apos;s official notice, with a free resizer for each.
          </p>
          <ul className="flex flex-wrap gap-3">
            {getAvailableExams().map((exam) => (
              <li key={exam.slug}>
                <Link href={`/exams/${exam.slug}`} className={linkPill}>
                  {exam.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="guides-heading" className="border-t border-slate-200 py-10 dark:border-slate-800">
        <Container>
          <h2 id="guides-heading" className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
            <Link href="/guides" className="hover:text-blue-600 dark:hover:text-blue-400">
              Guides
            </Link>
          </h2>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {getAvailableGuides().map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="flex min-h-11 items-center text-blue-600 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-400"
                >
                  {guide.title}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section
        aria-labelledby="hindi-heading"
        lang="hi"
        className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <Container>
          <h2 id="hindi-heading" className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
            <Link href="/hi" hrefLang="hi" className="hover:text-blue-600 dark:hover:text-blue-400">
              हिंदी में उपलब्ध — हिंदी होमपेज
            </Link>
          </h2>
          <ul className="flex flex-wrap gap-3">
            {HINDI_PAGES.map((p) => (
              <li key={p.enPath}>
                <Link href={hindiPath(p.enPath)} hrefLang="hi" className={linkPill}>
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <FaqSection
        heading="Frequently asked questions"
        faqs={[
          {
            question: "Are Tool Kart tools really free, with no sign-up?",
            answer:
              "Yes. Every calculator and tool is free with no account and no sign-up. There is no trial and no locked result — open the tool, enter your numbers or file, and download or copy the result.",
          },
          {
            question: "Are my photos, PDFs and salary figures uploaded?",
            answer:
              "No. Tools run entirely in your browser, so photos, PDFs, salary and tax figures never leave your device. That is the main difference from upload-based converter sites, especially for ID documents and exam forms.",
          },
          {
            question: "Which calculators do people use most?",
            answer:
              "Percentage, age and EPF calculators get the most searches, followed by EMI, salary, income-tax and CGPA-to-percentage. Each is built for Indian rules — exam cut-off ages, the EPF wage ceiling, and board-wise CGPA formulas.",
          },
          {
            question: "Can I use these tools in Hindi?",
            answer:
              "Yes. Almost every tool, guide and exam size page has a Hindi version, linked from the Hindi homepage. Search in Hindi — for example प्रतिशत कैलकुलेटर or उम्र कैलकुलेटर — and the Hindi page should be the one Google shows you.",
          },
        ]}
      />

      <section className="border-t border-slate-200 py-10 dark:border-slate-800">
        <Container>
          <div className="mx-auto max-w-2xl space-y-4 text-slate-600 dark:text-slate-300">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Free tools that respect your privacy
            </h2>
            <p>
              {SITE.name} brings together the everyday tools you need — image compression, QR
              code generation, finance calculators, unit converters and more — in one fast, free
              place. Every tool runs entirely in your browser, which means your files and data
              never leave your device. No sign-up, no uploads, no tracking of what you work on.
            </p>
            <p>
              Whether you are compressing a photo for an online exam form, calculating your home
              loan EMI, or generating a QR code for your business, you get instant results without
              sending anything to a server. That keeps things fast and your data private by design.
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
