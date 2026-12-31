import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PercentageCalculator } from "@/components/tools/PercentageCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("percentage-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Percentage Calculator Free: Marks & Discount",
  description:
    "Free percentage calculator: subject-wise marks with division, discount from MRP, X% of a number, increase/decrease and difference. No sign-up.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I find X% of a number?",
    answer:
      "Multiply the number by the percentage divided by 100. For example, 15% of 200 is 200 × 15/100 = 30. The first box does this for you.",
  },
  {
    question: "How do I find what percent one number is of another?",
    answer:
      "Divide the first number by the second and multiply by 100. For example, 30 out of 200 is 30/200 × 100 = 15%.",
  },
  {
    question: "How do I calculate marks percentage for several subjects?",
    answer:
      "Add all obtained marks and all total marks, then divide: percentage = total obtained ÷ total maximum × 100. Do not average the subject percentages when subjects have different totals. The marks mode above does this and shows the common division band.",
  },
  {
    question: "How do I calculate discount from MRP?",
    answer:
      "Discount = MRP × percent off ÷ 100; you pay MRP minus the discount. For example, 40% off ₹1,999 is ₹799.60 off, so you pay ₹1,199.40. The discount mode also works backwards from the selling price. MRP is usually GST-inclusive — the GST calculator can split the tax out.",
  },
  {
    question: "What is percentage difference, and how is it different from percentage change?",
    answer:
      "Percentage difference divides the gap by the average of the two values; percentage change divides by the starting value. From 80 to 100 is a 25% increase, but the percentage difference between 80 and 100 is about 22.2%. Use difference when neither value is the original.",
  },
  {
    question: "How many marks do I need for 90%?",
    answer:
      "Marks needed = total marks × 90 ÷ 100. Out of 500 that is 450. The marks mode above computes this for any total and target.",
  },
  {
    question: "How is percentage increase or decrease calculated?",
    answer:
      "Subtract the old value from the new value, divide by the old value, and multiply by 100. Going from 200 to 250 is a 25% increase.",
  },
];

const howToSteps = [
  "Pick the mode you need: percent of a number, marks, discount, increase/decrease or difference.",
  "Type your numbers — results update as you type.",
  "Copy the result, or copy a shareable link that reopens with your numbers filled in.",
];

export default function PercentageCalculatorPage() {
  return (
    <>
      <ToolJsonLd
        name={tool.name}
        description={tool.description}
        path={path}
        faqs={faqs}
        howToSteps={howToSteps}
      />
      <ToolPage
        slug={tool.slug}
        title="Percentage Calculator"
        description="Marks, discount, percent-of, increase/decrease and percentage difference — in one place."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Everyday percentage maths
            </h2>
            <p>
              Whether you&apos;re working out a discount, a tip, a test score or a price change,
              this tool handles the common percentage questions: subject-wise marks percentage with
              division, discount from MRP (and back from the selling price), what is X% of a number,
              X is what percent of Y, percentage increase/decrease, and percentage difference.
              Results update as you type, with validation instead of silent blanks.
            </p>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Common uses</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>Discounts and sale prices.</li>
              <li>Marks and exam score percentages.</li>
              <li>Price rises and salary hikes.</li>
              <li>Tips, commissions and interest.</li>
            </ul>
            <p>
              Converting a CGPA instead? Use the{" "}
              <Link href="/tools/cgpa-to-percentage" className="text-blue-600 underline dark:text-blue-400">
                CGPA to percentage calculator
              </Link>{" "}
              with your board&apos;s official formula. Splitting GST out of an MRP? The{" "}
              <Link href="/tools/gst-calculator" className="text-blue-600 underline dark:text-blue-400">
                GST calculator
              </Link>{" "}
              removes GST from an inclusive price.
            </p>
            <p lang="hi">
              यह कैलकुलेटर{" "}
              <Link href="/hi/tools/percentage-calculator" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <PercentageCalculator />
      </ToolPage>
    </>
  );
}
