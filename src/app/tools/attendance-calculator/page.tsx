import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { AttendanceCalculator } from "@/components/tools/AttendanceCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("attendance-calculator")!;
const path = `/tools/${tool.slug}`;
export const metadata: Metadata = buildMetadata({
  title: "Attendance Calculator: 75% Ke Liye Kitni Class?",
  description: "Free attendance calculator: your %, classes to attend for 75% target, classes you can miss, and exact plan for remaining classes. No sign-up.",
  path, keywords: tool.keywords,
});
const faqs: FaqItem[] = [
  { question: "How is attendance percentage calculated?", answer: "Attendance % = classes attended ÷ total classes held × 100. Attended 30 of 50 classes is 60%." },
  { question: "I am at 60%. How many classes for 75%?", answer: "Attending every next class, 30 of 50 needs 30 more classes: 60 of 80 is exactly 75%. The calculator does this for any numbers — each class you attend also raises the total, which is why it takes more than most students guess." },
  { question: "How many classes can I miss and stay at 75%?", answer: "At 45 of 50 (90%) you can miss 10 classes: 45 of 60 is 75%. Enter your numbers above; if you know how many classes remain this term, fill that too for an exact plan." },
  { question: "Is 75% attendance compulsory in every college?", answer: "No. Many universities use 75%, some use 70% or 80%, and condonation/medical-leave rules differ. Set your own target above and follow your college's published rule — this tool only does the maths." },
  { question: "What if the target is impossible now?", answer: "If remaining classes cannot lift you to the target, the calculator says so plainly. Talk to your teacher or college office about condonation, medical leave or extra classes instead of guessing." },
];
const howToSteps = ["Enter classes attended and total classes held.", "Set your target — 75% is filled in, change it if your college differs.", "Optionally enter classes remaining this term for an exact attend/miss plan."];
export default function AttendanceCalculatorPage() {
  return (<>
    <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
    <ToolPage slug={tool.slug} title="Attendance Calculator" description="Your attendance %, classes needed for 75%, and how many you can safely miss." howToSteps={howToSteps}
      explainer={<>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white">The 75% question, answered exactly</h2>
        <p>Every student asks the same thing before exams: how many more classes for 75%, or how many can I miss? The trap is that every class you attend also increases the total, so the answer is bigger than a quick guess. This calculator solves it exactly, and with the remaining-classes box it gives a term plan: attend at least X of the Y classes left.</p>
        <p>Marks percentage instead? Use the <Link href="/tools/percentage-calculator" className="text-blue-600 underline dark:text-blue-400">percentage calculator</Link>. Converting CGPA? The <Link href="/tools/cgpa-to-percentage" className="text-blue-600 underline dark:text-blue-400">CGPA calculator</Link> uses your board&apos;s formula.</p>
        <p lang="hi">यह कैलकुलेटर <Link href="/hi/tools/attendance-calculator" hrefLang="hi" className="text-blue-600 underline">हिंदी में</Link> भी उपलब्ध है।</p>
      </>} faqs={faqs}>
      <AttendanceCalculator />
    </ToolPage>
  </>);
}
