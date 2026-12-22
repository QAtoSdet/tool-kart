import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { UnitConverter } from "@/components/tools/UnitConverter";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("unit-converter")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Unit Converter: Bigha, Guntha, Sq Ft, Length",
  description:
    "Unit converter for length, weight, temperature, volume, speed, data and land — state-labelled bigha, katha, guntha, acre and sq ft — with all-units table.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Which units can I convert?",
    answer:
      "Length, weight (including quintal), area and Indian land units (state-labelled bigha, katha, guntha, cent, acre, hectare, sq ft, sq m), temperature, volume, speed, data storage and time. Every conversion also shows an all-units table.",
  },
  {
    question: "How do I convert sq ft to sq metre?",
    answer:
      "Select the Area category, choose square feet as the input and square metres as the output, then type your value for an instant result.",
  },
  {
    question: "How many square feet are in 1 bigha?",
    answer:
      "It depends on the state — there is no single Indian bigha. West Bengal: 14,400 sq ft (20 katha). Rajasthan: 27,225 sq ft with the Shahjahani jarib, 17,424 sq ft with the Gantari jarib. Haryana's pre-settlement records: 9,075 sq ft. Pick the state-labelled bigha in the Area category and confirm against your land record.",
  },
  {
    question: "How many square feet are in 1 guntha or 1 katha?",
    answer:
      "1 guntha (Maharashtra/Karnataka) = 1,089 sq ft, and 40 guntha = 1 acre. 1 katha in West Bengal = 720 sq ft (16 chatak); katha sizes differ in other states, so do not use the West Bengal figure for Bihar or UP records.",
  },
  {
    question: "Is 1 are the same as 1 guntha?",
    answer:
      "No. 1 are = 100 sq m (about 1,076 sq ft); 1 guntha = 1,089 sq ft (about 101.17 sq m). Maharashtra 7/12 extracts record hectare-are, while plots are often quoted in guntha — the difference is about 1.2% per unit.",
  },
  {
    question: "How many square metres is a 1,000 sq ft flat?",
    answer:
      "1,000 sq ft ÷ 10.7639 = about 92.90 sq m. The same flat is about 111.11 sq yd (gaj) and about 9.29 are. Type 1000 in the Area category to see every unit at once, which is the quickest way to compare listings quoted in different units.",
  },
  {
    question: "Is temperature handled correctly?",
    answer:
      "Yes. Temperature uses the correct non-linear formulas (for example °C to °F is (°C × 9/5) + 32), not a simple ratio.",
  },
];

const howToSteps: string[] = [
  "Choose a category (length, weight, area/land, temperature, volume, speed, data or time).",
  "Pick the \"from\" and \"to\" units.",
  "Type a value and read the converted result instantly.",
];

export default function UnitConverterPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Unit Converter"
        description="Convert length, weight, land area, temperature, volume, speed, data and time — with state-labelled Indian land units."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Fast, accurate unit conversion
            </h2>
            <p>
              Convert between metric, imperial and Indian land units. Area opens on sq ft to sq m
              and includes acre, hectare, cent/decimal, guntha and state-labelled bigha and katha —
              because a bigha in West Bengal (14,400 sq ft) is not a bigha in Rajasthan (27,225 or
              17,424 sq ft depending on the jarib). Results update as you type, every unit is shown
              in one table, and you can fix the decimal places for deed-style figures.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Everyday conversions
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Property and land: sq ft to sq m, guntha/katha/bigha (state-labelled) to acre and hectare.</li>
              <li>Data and speed: GB vs GiB for storage, km/h to mph and m/s.</li>
              <li>Cooking and shopping: grams, kilograms, pounds and ounces.</li>
              <li>Travel and study: kilometres, miles, metres, feet and inches.</li>
              <li>Weather and science: Celsius, Fahrenheit and Kelvin.</li>
            </ul>
            <p>
              Results update as you type and work both ways, so you can read the value in either
              direction. Use the swap button to flip the units instantly.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Worked examples</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Flat listing: 1,000 sq ft = about 92.90 sq m = about 111.11 sq yd (gaj).</li>
              <li>Maharashtra plot: 10 guntha = 10,890 sq ft = exactly a quarter acre (40 guntha = 1 acre).</li>
              <li>West Bengal land: 1 bigha = 20 katha = 14,400 sq ft — not the Rajasthan bigha, which is larger.</li>
              <li>Weather: 100 °F = about 37.8 °C; 37 °C (body temperature) = 98.6 °F.</li>
            </ul>
            <p>
              Land figures here are for comparing and understanding records; the area and unit in
              your sale deed or revenue record are what legally count, so confirm there before a
              transaction.
            </p>
            <p lang="hi">
              यह कन्वर्टर{" "}
              <Link href="/hi/tools/unit-converter" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <UnitConverter />
      </ToolPage>
    </>
  );
}
