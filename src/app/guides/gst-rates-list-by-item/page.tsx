import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, type TocItem } from "@/components/guides/ContentPage";
import { GstRateFinder } from "@/components/guides/GstRateFinder";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { GST_ITEMS_CHECKED, GST_ITEM_SOURCES } from "@/lib/gst-items";
import { getGuideBySlug } from "@/lib/guides";

const guide = getGuideBySlug("gst-rates-list-by-item")!;
const path = `/guides/${guide.slug}`;

export const metadata: Metadata = buildMetadata({
  title: guide.metaTitle ?? guide.title,
  description: guide.description,
  path,
  keywords: guide.keywords,
});

const toc: TocItem[] = [
  { text: "Find the GST rate on an item", href: "#gst-rate-finder" },
  { text: "Items at 18% GST", href: "#gst-18-percent-items" },
  { text: "Items at 5% GST", href: "#gst-5-percent-items" },
  { text: "Items at 0% (nil) GST", href: "#nil-gst-items" },
  { text: "Items at 40% GST", href: "#gst-40-percent-items" },
  { text: "Also exempt or reduced", href: "#exempt-services" },
  { text: "Source and how current this is", href: "#sources" },
];

const faqs: FaqItem[] = [
  {
    question: "Which items are at 18% GST?",
    answer:
      "The 18% slab is the standard rate. It includes cement, air-conditioning machines, television sets, dishwashing machines, small cars, motorcycles up to 350 cc, buses, trucks, ambulances and auto parts (all cut from 28% on 22 September 2025), plus coal and apparel above ₹2,500 per piece. Biris moved to 18% on 1 February 2026.",
  },
  {
    question: "Which items are at 5% GST?",
    answer:
      "The 5% merit rate covers most everyday goods: pasta and noodles, namkeens, butter, ghee, cheese, chocolates, biscuits, hair oil, shampoo, toothpaste, toilet soap bars, medicines, tractors, bicycles, footwear and apparel up to ₹2,500, hotel rooms up to ₹7,500 a day, and gyms and salons.",
  },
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
      "18%. Two-wheelers up to and including 350cc and small cars were cut from 28% to 18%. Motorcycles above 350 cc and motor cars other than small cars are at 40%.",
  },
  {
    question: "Which items are at 40% GST?",
    answer:
      "Sugared or flavoured aerated waters, motorcycles above 350 cc and motor cars other than small cars have been at 40% since 22 September 2025. Pan masala, cigarettes and other tobacco products (other than biris, which are at 18%) moved to 40% on 1 February 2026 under CBIC Notification No. 19/2025-Central Tax (Rate).",
  },
  {
    question: "What is the GST on gold and jewellery?",
    answer:
      "3%. Gold, silver, platinum, pearls and articles of jewellery keep the special 3% rate, outside the 5%, 18% and 40% slabs.",
  },
  {
    question: "Is this list complete?",
    answer:
      "No. It covers common items named with a rate in the official PIB and GST Council releases and CBIC rate notifications listed below. The GST rate of a product depends on its exact HSN/SAC classification and description in the rate notification, so check the official notification or your invoice for any item not listed here.",
  },
];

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
          Search this list by item name or HSN/SAC code to find the GST rate, the earlier
          rate, and when the current rate took effect. Most rates changed on 22 September
          2025; pan masala and tobacco moved on 1 February 2026, and a few items changed
          again on 1 November 2026 — those rows say so. Every row comes from an official
          PIB, GST Council or CBIC source listed at the end, checked on {GST_ITEMS_CHECKED}.
          A dash means the source does not state that detail. For the slabs themselves and
          how CGST and SGST split, see{" "}
          <Link href="/guides/gst-rates-in-india-explained">GST rates in India explained</Link>;
          to work out the tax on a price, use the{" "}
          <Link href="/tools/gst-calculator">GST calculator</Link>.
        </p>

        <h2 id="gst-rate-finder">Find the GST rate on an item</h2>
        <GstRateFinder />

        <h2 id="gst-18-percent-items">Items at 18% GST</h2>
        <p>
          18% is the standard rate. Common items at 18% GST include cement, air-conditioning
          machines, television sets, dishwashing machines, small cars, motorcycles up to
          350 cc, buses, goods vehicles, ambulances and auto parts — all cut from 28% on
          22 September 2025 — along with coal, lignite and peat (raised from 5%), apparel
          and made-up textiles above ₹2,500 per piece (raised from 12%), and biris, which
          moved to 18% on 1 February 2026.
        </p>

        <h2 id="gst-5-percent-items">Items at 5% GST</h2>
        <p>
          5% is the merit rate for everyday goods and services. Common items at 5% GST
          include pasta and noodles, namkeens and bhujia, butter, ghee, cheese, chocolates,
          biscuits and cakes, hair oil, shampoo, toothpaste, toilet soap bars, medicines,
          diagnostic kits, spectacles, tractors and tractor tyres, bicycles, toys, footwear
          and apparel up to ₹2,500, hotel accommodation up to ₹7,500 a day, and gyms,
          salons and yoga centres. Most of these moved down from 12% or 18%.
        </p>

        <h2 id="nil-gst-items">Items at 0% (nil) GST</h2>
        <p>
          No GST is charged on UHT milk, pre-packaged and labelled paneer, pizza bread,
          khakhra, chapati and roti, paratha and parotta, school stationery such as pencils,
          exercise books, maps, charts and erasers, the 33 specified lifesaving medicines,
          or psyllium seeds (isabgol), which became nil-rated on 1 November 2026.
        </p>

        <h2 id="gst-40-percent-items">Items at 40% GST</h2>
        <p>
          40% is the special rate for a short list of sin and luxury goods: sugared or
          flavoured aerated waters, motorcycles above 350 cc, and motor cars other than
          small cars since 22 September 2025, and pan masala, unmanufactured tobacco,
          cigars and cigarettes, other manufactured tobacco such as chewing tobacco and
          zarda, and tobacco or nicotine products for inhalation without combustion since
          1 February 2026. Biris are the exception at 18%.
        </p>

        <h2 id="exempt-services">Also exempt or reduced</h2>
        <ul>
          <li>Individual life and health insurance policies are exempt from GST.</li>
          <li>Formal school and university education remains exempt.</li>
          <li>Healthcare services by doctors, hospitals and diagnostic centres remain exempt.</li>
          <li>Gold, silver, platinum, pearls and jewellery keep the special 3% rate.</li>
        </ul>

        <h2 id="sources">Source and how current this is</h2>
        <p>
          Sources:{" "}
          {GST_ITEM_SOURCES.map((source, index) => (
            <span key={source.url}>
              {index > 0 ? "; " : ""}
              <a href={source.url} rel="noopener noreferrer" target="_blank">
                {source.label}
              </a>
            </span>
          ))}
          ; the PIB release on the 56th GST Council meeting (3 September 2025) and its
          annexures; and CBIC Notification Nos. 9/2025-Central Tax (Rate) (17 September
          2025), 19/2025-Central Tax (Rate) (31 December 2025, tobacco and pan masala from
          1 February 2026) and 02/2026–10/2026-Central Tax (Rate) (27 October 2026, from
          1 November 2026). Checked on {GST_ITEMS_CHECKED}.
        </p>
        <p>
          This is a summary of common items, not the full rate schedule. A single HSN
          heading can contain goods at different rates, and conditions such as price
          thresholds or input tax credit can change the answer, so the exact description in
          the official rate notification — or the rate on your invoice — prevails. Confirm
          the rate of a specific product there before relying on it. Once you know the rate,
          the <Link href="/tools/gst-calculator">GST calculator</Link> adds or removes GST, and the{" "}
          <Link href="/tools/gst-invoice-generator">GST invoice generator</Link> turns the rate into a printable tax invoice
          and shows the CGST/SGST split.
        </p>
      </ContentPage>
    </>
  );
}
