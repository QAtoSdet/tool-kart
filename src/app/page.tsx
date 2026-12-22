import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ScrollToButton } from "@/components/ScrollToButton";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { getAvailableTools, type Tool } from "@/lib/tools";
import { getAvailableHubs } from "@/lib/categories";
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
  alternates: { canonical: SITE.url },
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
const POPULAR_LINKS = [
  { href: "/tools/cgpa-to-percentage", label: "CGPA to Percentage", blurb: "CBSE, VTU, GTU and Anna University formulas" },
  { href: "/tools/sip-calculator", label: "SIP Calculator", blurb: "Regular, step-up, lumpsum and target amount" },
  { href: "/tools/emi-calculator", label: "EMI Calculator", blurb: "Home, car and personal loan EMI" },
  { href: "/tools/loan-eligibility-calculator", label: "Loan Eligibility Calculator", blurb: "How much home loan your salary supports (FOIR)" },
  { href: "/tools/gst-calculator", label: "GST Calculator", blurb: "Add or remove GST at the current rates" },
  { href: "/tools/gst-invoice-generator", label: "GST Invoice Generator", blurb: "Free tax invoice with CGST/SGST or IGST split, print/PDF" },
  { href: "/exams", label: "Exam Photo & Signature Sizes", blurb: "Official limits for SSC, RRB, UPSC, IBPS, JEE, NEET and CTET" },
  { href: "/tools/compress-image-to-kb", label: "Compress Image to KB", blurb: "Get a photo under 20, 50 or 100 KB" },
  { href: "/tools/merge-pdf", label: "Merge PDF", blurb: "Combine PDF files without uploading them" },
  { href: "/tools/pdf-tools", label: "PDF Tools", blurb: "Merge, split, compress to KB and image to PDF" },
  { href: "/tools/compress-pdf", label: "Compress PDF to KB", blurb: "Fit a scan under a 100, 200 or 500 KB form limit" },
  { href: "/tools/document-scanner", label: "Document Scanner", blurb: "Scan paper to a clean PDF, corners auto-found, no upload" },
  { href: "/tools/image-to-pdf", label: "Image to PDF", blurb: "Turn document photos into one A4 PDF" },
  { href: "/tools/pdf-to-jpg", label: "PDF to JPG", blurb: "Turn PDF pages into JPG images, no upload" },
  { href: "/tools/rotate-pdf", label: "Rotate PDF", blurb: "Fix sideways PDF pages, no upload" },
  { href: "/tools/signature-cleaner", label: "Signature Cleaner & Resizer", blurb: "Clean a paper signature to your exam's exact KB" },
  { href: "/tools/ppf-calculator", label: "PPF Calculator", blurb: "Maturity at the notified 7.1% rate, 15 years and extensions" },
  { href: "/tools/sukanya-samriddhi-calculator", label: "Sukanya Samriddhi Calculator", blurb: "SSY maturity at 21 years at the notified 8.2% rate" },
  { href: "/tools/passport-size-photo", label: "Passport-Size Photo Maker", blurb: "35 × 45 mm photo at 300 DPI plus a print sheet" },
  { href: "/tools/white-background-photo", label: "White Background Photo", blurb: "Exam-ready white background, brush fix, no upload" },
  { href: "/tools/salary-calculator", label: "Salary Calculator", blurb: "CTC to monthly in-hand pay, both tax regimes" },
  { href: "/tools/hra-calculator", label: "HRA Calculator", blurb: "Tax-free HRA by the least-of-three rule" },
  { href: "/tools/nps-calculator", label: "NPS Calculator", blurb: "Corpus at 60, 80% lump sum and pension estimate" },
  { href: "/tools/gratuity-calculator", label: "Gratuity Calculator", blurb: "15/26 formula, 5-year rule and tax-free limit" },
  { href: "/tools/bmi-calculator", label: "BMI Calculator", blurb: "WHO and Indian 23/25 cut-offs side by side" },
  { href: "/tools/bmr-calculator", label: "BMR & TDEE Calculator", blurb: "Daily calorie burn and safe targets" },
] as const;

const linkPill =
  "inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-blue-800 dark:hover:bg-blue-950/30";

function ToolCard({ tool }: { tool: Tool }) {
  return (
    <div className="relative h-full">
      <Link href={`/tools/${tool.slug}`} className="group block h-full">
        <Card className="h-full transition-shadow group-hover:shadow-md">
          <div className="flex items-start gap-3 pr-8">
          <span aria-hidden className="text-2xl">
            {tool.icon}
          </span>
          <div>
            <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white">
              {tool.name}
            </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{tool.description}</p>
            </div>
          </div>
        </Card>
      </Link>
      <FavouriteButton slug={tool.slug} toolName={tool.name} className="absolute right-1 top-1" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ItemList structured data: declares the site's content map to search
          engines and is eligible for richer listing representations. */}
      <ItemListJsonLd items={tools.map((t) => ({ name: t.name, path: `/tools/${t.slug}` }))} />

      <section className="border-b border-slate-200 bg-gradient-to-b from-blue-50 to-white py-16 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
        <Container className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-medium text-green-800 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-300">
            🔒 Private by design — nothing leaves your device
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
              targetId="tools"
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-lg bg-blue-600 px-6 text-base font-medium text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Browse tools
            </ScrollToButton>
          </div>
          <ul className="mx-auto mt-8 flex max-w-lg flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-1.5">✓ Runs in your browser</li>
            <li className="flex items-center gap-1.5">✓ No file uploads</li>
            <li className="flex items-center gap-1.5">✓ Free, no account</li>
          </ul>
        </Container>
      </section>

      <section aria-labelledby="popular-heading" className="pt-14">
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
                  <span className="block font-semibold text-slate-900 dark:text-white">{p.label}</span>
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

      <section aria-labelledby="categories-heading" className="pt-14">
        <Container>
          <h2
            id="categories-heading"
            className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white"
          >
            Browse by category
          </h2>
          <ul className="flex flex-wrap gap-3">
            {getAvailableHubs().map((hub) => (
              <li key={hub.slug}>
                <Link href={`/${hub.slug}`} className={linkPill}>
                  {hub.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="tools" className="py-14">
        <Container>
          <h2 className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white">
            All tools
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.slug} tool={tool} />
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="exams-heading" className="border-t border-slate-200 py-14 dark:border-slate-800">
        <Container>
          <h2 id="exams-heading" className="mb-2 text-2xl font-semibold text-slate-900 dark:text-white">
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

      <section aria-labelledby="guides-heading" className="border-t border-slate-200 py-14 dark:border-slate-800">
        <Container>
          <h2 id="guides-heading" className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white">
            <Link href="/guides" className="hover:text-blue-600 dark:hover:text-blue-400">
              Guides
            </Link>
          </h2>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {getAvailableGuides().map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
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
        className="border-t border-slate-200 py-14 dark:border-slate-800"
      >
        <Container>
          <h2 id="hindi-heading" className="mb-6 text-2xl font-semibold text-slate-900 dark:text-white">
            हिंदी में उपलब्ध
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

      <section className="border-t border-slate-200 py-14 dark:border-slate-800">
        <Container>
          <div className="mx-auto max-w-2xl space-y-4 text-slate-600 dark:text-slate-300">
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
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
