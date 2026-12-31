import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getAvailableExams, getExamsByGroup, sizeRange } from "@/lib/exams";
import { ShareButtons } from "@/components/tools/ShareButtons";

export const metadata: Metadata = buildMetadata({
  title: "Exam Photo & Signature Sizes: SSC, UPSC, RRB",
  description:
    "Official photo and signature size rules for SSC, UPSC, RRB, IBPS, SBI, JEE Main, NEET, CTET, CUET PG and more, checked against each notice, with a free resizer.",
  path: "/exams",
  keywords: ["exam photo size", "photo and signature size for exam form", "signature size kb"],
});

const checkedLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export default function ExamsHub() {
  const exams = getAvailableExams();
  const groups = getExamsByGroup();
  return (
    <>
      <ItemListJsonLd items={exams.map((e) => ({ name: e.title, path: `/exams/${e.slug}` }))} />
      <Container className="py-10">
        <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Exam photo sizes" }]} />
        <header className="mb-8 mt-4">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exam photo and signature sizes
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
            Each exam sets its own limits, and many websites still quote old ones. These pages use
            each exam&apos;s official notice, show where the rule comes from and when it was checked,
            and let you resize your photo and signature to fit, without uploading them anywhere.
          </p>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
            Two things catch candidates out most often. First, several exams no longer accept an
            uploaded photo at all — SSC and RRB capture it live in the form, so only the signature
            is a file. Second, minimum sizes matter as much as maximums: a signature below the
            minimum KB is rejected just as surely as one above the limit.
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.name} aria-labelledby={`group-${group.name}`} className="mb-10">
            <h2
              id={`group-${group.name}`}
              className="text-xl font-semibold text-slate-900 dark:text-white"
            >
              {group.name}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">{group.blurb}</p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {group.exams.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/exams/${e.slug}`}
                    className="block h-full rounded-xl border border-slate-200 p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700"
                  >
                    <h3 className="font-semibold text-slate-900 dark:text-white">{e.name}</h3>
                    <ul className="mt-2 space-y-0.5 text-sm text-slate-600 dark:text-slate-400">
                      {e.uploads.map((u) => (
                        <li key={u.id}>
                          {u.label}: {u.uploadable ? sizeRange(u) : "captured live"}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs text-slate-500 dark:text-slate-500">
                      Checked against the official notice on {checkedLabel(e.lastChecked)}
                      {e.cycleNote ? " · cycle status on the page" : ""}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="before-you-upload" className="mb-10 max-w-2xl">
          <h2 id="before-you-upload" className="text-xl font-semibold text-slate-900 dark:text-white">
            Before you upload
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-slate-600 dark:text-slate-300">
            <li>
              Open your exam&apos;s page above and check every file against its range — including
              the minimum. If your exam isn&apos;t listed, use{" "}
              <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                compress image to KB
              </Link>{" "}
              with the size from your notice.
            </li>
            <li>
              Start from a large, sharp original. Resizing can shrink a file, but it cannot add
              detail back to a tiny or blurred scan — that is the usual reason a signature
              can&apos;t reach its minimum KB. Our{" "}
              <Link href="/guides/compress-image-to-50kb-100kb" className="text-blue-600 underline dark:text-blue-400">
                guide to compressing an image for an online form
              </Link>{" "}
              explains the trade-offs.
            </li>
            <li>
              Confirm the cycle. Rules change with each new notice, and several pages here describe
              a cycle that has already closed — each page says so at the top. If your notice
              differs from the page, the notice wins.
            </li>
          </ol>
        </section>

        <div className="max-w-3xl">
          <ShareButtons
            title="Exam Photo & Signature Sizes"
            path="/exams"
            labels={{ heading: "Share this page", copyLink: "Copy link", copied: "Copied!", share: "Share…" }}
          />
        </div>
      </Container>
    </>
  );
}
