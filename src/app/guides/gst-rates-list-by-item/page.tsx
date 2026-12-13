import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { GST_ITEM_SOURCE, itemsAtRate, type GstItemRate } from "@/lib/gst-items";
import { getGuideBySlug } from "@/lib/guides";

const guide = getGuideBySlug("gst-rates-list-by-item")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const SECTIONS: { rate: GstItemRate; id: string; heading: string; note: string }[] = [
  { rate: 0, id: "nil-gst-items", heading: "Items at 0% (nil) GST", note: "No GST is charged on these." },
  { rate: 5, id: "gst-5-percent-items", heading: "Items at 5% GST", note: "Most items that were at 12% moved here, along with several food items from 18%." },
  { rate: 18, id: "gst-18-percent-items", heading: "Items at 18% GST", note: "These were all cut from 28%." },
  { rate: 40, id: "gst-40-percent-items", heading: "Items at 40% GST", note: "The new slab for tobacco and luxury goods." },
];

const toc: TocItem[] = [
  ...SECTIONS.map((s) => ({ text: s.heading, href: `#${s.id}` })),
  { text: "Also exempt or reduced", href: "#exempt-services" },
  { text: "Source and how current this is", href: "#sources" },
];

const faqs: FaqItem[] = [
  {
    question: "What is the GST on roti, paratha and paneer?",
    answer:
      "Nil. Per the PIB factsheet of 20 September 2025, chapati/roti and pre-packaged, labelled paneer moved from 5% to nil, and paratha and parotta moved from 18% to nil.",
  },
  {
    question: "What is the GST on school stationery?",
    answer:
      "Nil for pencils, sharpeners, crayons, exercise books, graph books, maps and charts (earlier 12%) and for erasers (earlier 5%), from 22 September 2025.",
  },
  {
    question: "What is the GST on bikes and small cars?",
    answer:
      "18%. Two-wheelers up to and including 350cc and small cars were cut from 28% to 18%. Large cars are charged a flat 40% with no cess.",
  },
  {
    question: "Which items are at 40% GST?",
    answer:
      "Tobacco products (raised from 28%) and large cars are listed in the PIB factsheet. The GST Council also placed pan masala, aerated drinks and other luxury goods in this slab; check the notification for the exact list.",
  },
  {
    question: "Is this list complete?",
    answer:
      "No. It covers the items named with a rate in the official PIB factsheet. The GST rate of a product depends on its HSN classification, so check the official notification or your invoice for any item not listed here.",
  },
];

function RateTable({ rate }: { rate: GstItemRate }) {
  const rows = itemsAtRate(rate);
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left dark:bg-slate-800">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              Item
            </th>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              Earlier rate
            </th>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              From 22 Sep 2025
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((r) => (
            <tr key={r.item}>
              <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-800 dark:text-slate-100">
                {r.item}
              </th>
              <td className="px-3 py-1.5 text-slate-700 dark:text-slate-200">
                {r.from === null ? "—" : `${r.from}%`}
              </td>
              <td className="px-3 py-1.5 font-medium text-slate-900 dark:text-white">
                {r.to === 0 ? "Nil" : `${r.to}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function GstItemRatesPage() {
  return (
    <>
      <ArticleJsonLd
        title={guide.title}
        description={guide.description}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={faqs}
      />
      <ContentPage
        slug={guide.slug}
        title={guide.title}
        description={guide.description}
        relatedToolSlug={guide.relatedToolSlug}
        toc={toc}
        faqs={faqs}
      >
        <p>
          This list shows the GST rate on common items, with the rate before and after the changes
          that took effect on 22 September 2025. Every row comes from the Government of India&apos;s
          PIB factsheet on the reforms. A dash means the factsheet does not state the earlier rate.
          For the slabs themselves and how CGST and SGST split, see{" "}
          <Link href="/guides/gst-rates-in-india-explained">GST rates in India explained</Link>.
        </p>

        {SECTIONS.map((s) => (
          <section key={s.id}>
            <h2 id={s.id}>{s.heading}</h2>
            <p>{s.note}</p>
            <RateTable rate={s.rate} />
          </section>
        ))}

        <h2 id="exempt-services">Also exempt or reduced</h2>
        <ul>
          <li>Individual health insurance is exempt from GST.</li>
          <li>Formal school and university education remains exempt.</li>
          <li>Healthcare services by doctors, hospitals and diagnostic centres remain exempt.</li>
          <li>Drugs and medicines were cut from 12% to 5% or nil, depending on the medicine.</li>
        </ul>

        <h2 id="sources">Source and how current this is</h2>
        <p>
          Source:{" "}
          <a href={GST_ITEM_SOURCE.url} rel="noopener noreferrer" target="_blank">
            {GST_ITEM_SOURCE.label}
          </a>
          . Checked on 13 December 2026. The GST Council has issued further rate notifications
          since, so confirm the rate of a specific product in the official notification or on your
          invoice before relying on it. Use the <Link href="/tools/gst-calculator">GST calculator</Link>{" "}
          to add or remove GST at any rate.
        </p>
      </ContentPage>
    </>
  );
}
