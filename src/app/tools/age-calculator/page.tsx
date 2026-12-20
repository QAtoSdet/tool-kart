import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { AgeCalculator } from "@/components/tools/AgeCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("age-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Age Calculator: Exact Age & Cut-Off Check",
  description:
    "Exact age from date of birth, age on an exam cut-off date with min/max check, add/subtract dates and days between dates. Free and private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How is my age calculated?",
    answer:
      "We compute the exact difference between your date of birth and the reference date, accounting for leap years and varying month lengths, and show it in years, months and days — plus total months, weeks and days, your next birthday and the weekday you were born.",
  },
  {
    question: "How do I check my age on an exam or job cut-off date?",
    answer:
      "Enter your date of birth, then in the eligibility section set the cut-off date from the notice (the “age as on …” date) and the minimum and maximum age the notice states. You get your exact age on that date, your completed years, and a clear within/outside verdict. No exam's limits are built in — use the limits printed in your own notice, including any category relaxation.",
  },
  {
    question: "If I turn 18 exactly on the cut-off date, do I meet a minimum age of 18?",
    answer:
      "Yes, in this calculator: turning the minimum age on or before the cut-off date counts as meeting it, because completed years are what notices count. The maximum is met while your completed years are at or below it. If your notice gives “born between …” dates instead, those dates prevail.",
  },
  {
    question: "Can I add or subtract days, months or years from a date?",
    answer:
      "Yes. The add/subtract section finds the date a set number of years, months, weeks and days after or before any date — for deadlines, notice periods, or working back 18 years from a cut-off. Adding a month to 31 January lands on 28/29 February, the last day of the shorter month.",
  },
  {
    question: "Can I find the difference between two dates?",
    answer:
      "Yes. Besides age, the tool shows the gap between any two dates in days, years/months/days, weeks, a count including both end dates, and weekdays (Monday–Friday) in between. Public holidays are not subtracted because they differ by state and employer.",
  },
  {
    question: "I was born on 29 February. How is my age counted?",
    answer:
      "In years without 29 February, this calculator treats 28 February as the day your year completes, and the next-birthday countdown uses the same rule. Some official processes may count differently, so check your notice if a boundary date matters.",
  },
  {
    question: "Is my date of birth stored anywhere?",
    answer:
      "No. The calculation runs in your browser and nothing you enter is sent to a server. The shareable link only contains the dates you choose to copy into it.",
  },
];

const howToSteps: string[] = [
  "Type your date of birth as DD/MM/YYYY, or pick it from the calendar.",
  "Optionally set the \"as of\" date (defaults to today).",
  "Read your exact age, totals and the countdown to your next birthday.",
  "For a form, enter the notice's cut-off date and age limits in the eligibility section for a within/outside verdict.",
];

export default function AgeCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Age Calculator"
        description="Exact age from date of birth, an eligibility check for exam cut-off dates, add/subtract dates, and days between dates."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Work out your exact age — and your age on any cut-off date
            </h2>
            <p>
              Type your date of birth as DD/MM/YYYY (the order Indian forms use) or pick it from the
              calendar. You get your exact age in years, months and days, total months, weeks and
              days, completed years, the weekday you were born, and a countdown to your next
              birthday. Copy the result, or copy a shareable link that reopens with the same dates
              filled in.
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Age eligibility for exams and government jobs
            </h2>
            <p>
              Recruitment notices rarely ask your age today. They fix it on a cut-off date — “age as
              on 1 January 2027”, for example — and state a minimum and maximum in completed years.
              The eligibility section above does exactly that sum: enter the cut-off date and the
              limits from your notice and it tells you your age on that date and whether you are
              within the limits, including the exact dates you turn the minimum and maximum ages.
              Turning the minimum age exactly on the cut-off date counts as meeting it. Category
              relaxation and “born between …” conditions differ by notice, so always confirm against
              the notice itself — this tool deliberately has no exam&apos;s limits built in.
            </p>
            <p>
              Worked example: born 15 August 2001, cut-off 1 January 2027, limits 18–27. Age on the
              cut-off is 25 years, 4 months and 17 days — 25 completed years, inside the limits. Try
              it above: type 15/08/2001, set the cut-off to 1 January 2027, minimum 18, maximum 27.
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Add, subtract and count days
            </h2>
            <p>
              The same page adds or subtracts years, months, weeks and days from any date (handy for
              deadlines and notice periods), and counts the days between two dates — including
              weekdays only, without pretending to know your state&apos;s holiday list. Leap years
              and month-end dates are handled explicitly: 31 January plus one month is 28/29
              February, and a 29 February birthday completes on 28 February in non-leap years.
            </p>
            <p>
              Filling a form next? Exam photo and signature sizes are on the{" "}
              <Link href="/exams" className="text-blue-600 underline dark:text-blue-400">
                exam photo &amp; signature size pages
              </Link>
              , and if you came here about an Aadhaar photo, read why there is{" "}
              <Link href="/guides/aadhaar-photo-update" className="text-blue-600 underline dark:text-blue-400">
                no online Aadhaar photo upload
              </Link>
              .
            </p>
            <p lang="hi">
              यह कैलकुलेटर{" "}
              <Link href="/hi/tools/age-calculator" hrefLang="hi" className="text-blue-600 underline">
                हिंदी में
              </Link>{" "}
              भी उपलब्ध है।
            </p>
          </>
        }
        faqs={faqs}
      >
        <AgeCalculator />
      </ToolPage>
    </>
  );
}
