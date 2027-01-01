import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { ItemListJsonLd } from "@/components/seo/ItemListJsonLd";
import { FaqSection } from "@/components/seo/FaqSection";
import { buildMetadata } from "@/components/seo/metadata";
import { getAvailableGuides, getGuidesByCategory } from "@/lib/guides";
import { SITE } from "@/lib/site";
import { ShareButtons } from "@/components/tools/ShareButtons";

export const metadata: Metadata = buildMetadata({
  title: "Guides: EMI, GST, Tax, Photo Size & PDF",
  description:
    "Practical guides for Indian users: EMI and GST explained, tax regimes, exam photo sizes, image compression and PDF forms — then use the free tool.",
  path: "/guides",
});

export default function GuidesPage() {
  const groups = getGuidesByCategory();
  const guides = getAvailableGuides();

  return (
    <>
      <ItemListJsonLd
        items={guides.map((g) => ({ name: g.title, path: `/guides/${g.slug}` }))}
      />
      <Container className="py-10">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Guides
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
            Plain-English explainers for the tools on {SITE.name} — how the maths works, what the
            rules mean, and how to use them for real Indian situations. Read the guide, then run the
            tool.
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.category} className="mb-12">
            <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
              {group.category}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.guides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group block h-full"
                >
                  <Card className="h-full transition-shadow group-hover:shadow-md">
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white">
                      {guide.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                      {guide.description}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}

        <FaqSection
          heading="Frequently asked questions"
          faqs={[
            {
              question: "What do these guides cover?",
              answer:
                "The rules and maths behind the tools: EMI and interest, GST rates, old vs new tax regime, HRA and rent receipts, PPF vs Sukanya Samriddhi, exam photo sizes, and how to compress images and PDFs for online forms.",
            },
            {
              question: "Are the figures in the guides checked against official sources?",
              answer:
                "Yes — rates, size limits and dates are checked against the issuing authority (for example the Ministry of Finance for PPF/SSY rates and each exam notice for photo sizes) and date-stamped on the page.",
            },
            {
              question: "Do I need an account to read a guide or use the linked tool?",
              answer:
                "No. Guides are free to read and every linked calculator or tool is free with no sign-up, running in your browser without uploads.",
            },
            {
              question: "Are the guides available in Hindi?",
              answer:
                "Yes, every guide has a Hindi version. Open the Hindi homepage and pick the guide in Hindi, or search for the topic in Hindi and Google should show the Hindi page.",
            },
          ]}
        />

        <div className="max-w-3xl">
          <ShareButtons
            title="Tool Kart Guides"
            path="/guides"
            labels={{ heading: "Share this page", copyLink: "Copy link", copied: "Copied!", share: "Share…" }}
          />
        </div>
      </Container>
    </>
  );
}
