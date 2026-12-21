import type { Metadata } from "next";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { EpfCalculator } from "@/components/tools/EpfCalculator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("epf-calculator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "EPF Calculator: PF Balance at 8.25% Interest",
  description:
    "EPF calculator at the declared 8.25% rate (FY2025-26): employee 12%, employer EPS/EPF split, ₹25,000 wage ceiling, VPF, balance at 58. Free, private.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "What is the current EPF interest rate?",
    answer:
      "8.25% a year for FY2025-26, recommended by EPFO's Central Board of Trustees on 2 March 2026 (PIB) and ratified by the government in June 2026; FY2024-25 was also 8.25%. The FY2026-27 rate has not been declared yet — it is normally announced after the financial year ends — so the rate field above is editable and date-stamped (checked 21 December 2026).",
  },
  {
    question: "What is the EPF wage ceiling now — ₹15,000 or ₹25,000?",
    answer:
      "₹25,000 a month from 17 September 2026 (notification S.O. 5109(E) under the Code on Social Security, 2020; PIB). It was ₹15,000 until 16 September 2026. At the new ceiling the employee contribution is ₹3,000 a month, the EPS diversion is at most ₹2,083, and the employer&rsquo;s EPF share is ₹917. Older articles quoting ₹1,800/₹1,250/₹550 are using the old ceiling.",
  },
  {
    question: "Where does the employer&rsquo;s 12% go?",
    answer:
      "Not all of it reaches your PF account. Of the employer&rsquo;s 12%, 8.33% of wages (up to the ₹25,000 ceiling, so at most ₹2,083 a month) goes to the EPS pension scheme, and the balance goes to your EPF. Your own 12% goes entirely to EPF. The employer also pays EDLI insurance (0.5%, at most ₹125) and admin charges (0.5%) on top — neither is deducted from your salary. At the ₹25,000 ceiling the employer&rsquo;s 12% is ₹3,000 a month in total: ₹2,083 (8.33% of wages, capped at the ceiling) goes to EPS pension and ₹917 goes to your EPF. So if the salary calculator shows \"employer PF ₹3,000\", that is the same ₹3,000 — this page splits it into its EPS and EPF parts; it is not extra money on top. If you joined EPF with wages above the ceiling and have no EPS account, the employer&rsquo;s full 12% goes to EPF; untick the EPS box above.",
  },
  {
    question: "How much EPF will I have at 58?",
    answer:
      "Example: basic+DA ₹40,000 with PF restricted to the ₹25,000 ceiling, current balance ₹2,00,000, age 30 to 58, rate staying 8.25% — about ₹67,23,949. Adding ₹5,000 a month of VPF takes the same example to about ₹1,29,57,201. Your numbers will differ; use the calculator above. These are estimates at a constant rate, not a promise — EPFO declares the rate every year.",
  },
  {
    question: "What is VPF, and is it taxed?",
    answer:
      "Voluntary Provident Fund is extra money you choose to put into EPF from your salary, earning the same EPF interest; your employer does not match it. Tax: interest on your own contribution (12% + VPF) above ₹2,50,000 in a financial year is taxable as income from other sources (the limit is ₹5,00,000 where the employer makes no contribution). The calculator flags years where you cross ₹2.5 lakh. This is general information, not tax advice.",
  },
  {
    question: "When can I withdraw EPF?",
    answer:
      "Under the simplified rules EPFO announced in 2025: partial withdrawal of up to 75% of the balance eligible for withdrawal (your share + the employer&rsquo;s EPF share + interest on both) after 12 months, keeping 25% in the account. If you are unemployed, 75% can be withdrawn immediately and the remaining 25% after one year. Full withdrawal is allowed on retirement, permanent disability, retrenchment, voluntary retirement or permanently leaving India. EPS pension normally starts at age 58, after at least 10 years of EPS membership. You may instead start a reduced early pension from age 50: it is cut by 4% for every year you are short of 58 (starting at 50 means about 32% less), and that reduction is permanent — the pension does not go back up at 58 (Employees' Pension Scheme, 1995, para 12(7)). Deferring pension past 58, up to age 60, raises it by 4% for each year deferred. Check EPFO's current rules before claiming — they change.",
  },
  {
    question: "How is EPF interest calculated?",
    answer:
      "On the monthly running balance — the balance standing in your account each month — and credited once a year after the rate is notified, which is why the interest line appears in your passbook months after the year ends. This calculator models that monthly accrual and yearly compounding.",
  },
  {
    question: "Is this financial advice? Are my numbers saved?",
    answer:
      "No to both. This is an educational calculator that runs in your browser; nothing is uploaded or saved. It assumes the rate, hike and contribution basis you enter never change. Verify your balance in the EPFO passbook and take personal advice before making decisions.",
  },
];

const howToSteps: string[] = [
  "Enter your monthly basic + DA from your payslip, and whether PF is calculated on the ₹25,000 wage ceiling or your full basic + DA (if basic + DA is above ₹25,000, a ₹3,000 PF deduction means PF is restricted to the ceiling).",
  "Add your current EPF balance, age, retirement age, expected yearly hike and any extra VPF. Check the interest rate — 8.25% declared for FY2025-26 — and edit it when a new rate is announced.",
  "See the monthly split (you / employer EPF / EPS pension), your estimated balance at retirement, the year-by-year table and any tax-threshold warning. Copy the result or a shareable link.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function EpfCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="EPF Calculator"
        description="Your PF balance at retirement at the declared 8.25% rate (FY2025-26), with the new ₹25,000 wage ceiling, EPS split and VPF modelled honestly."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>What is EPF?</h2>
            <p>
              The Employees&apos; Provident Fund (EPF) is the retirement savings scheme run by
              EPFO for salaried employees. You contribute 12% of basic pay + dearness allowance
              and your employer contributes another 12% — but the employer&apos;s share is split:
              8.33% of wages (up to the ₹25,000 ceiling, at most ₹2,083) goes to the EPS pension scheme and only the balance reaches your PF
              account. Interest is declared every year: <strong>8.25% for FY2025-26</strong>{" "}
              (Central Board of Trustees, 2 March 2026, PIB; ratified June 2026), the same as
              FY2024-25. The FY2026-27 rate is not declared yet, which is why the rate above is
              editable and date-stamped — checked 21 December 2026.
            </p>
            <h3 className={h3}>The wage ceiling rose to ₹25,000 in September 2026</h3>
            <p>
              The statutory wage ceiling was ₹15,000 a month for over a decade. From{" "}
              <strong>17 September 2026 it is ₹25,000</strong> (notification S.O. 5109(E) under
              the Code on Social Security, 2020). At the ceiling, you contribute ₹3,000, EPS
              takes ₹2,083 and the employer&apos;s EPF share is ₹917 — not the ₹1,800/₹1,250/₹550
              older articles still quote. Many employers restrict PF to the ceiling; some pay on
              full basic + DA. Your payslip tells you which, and the calculator models both.
              That ₹3,000 is the employer&rsquo;s whole 12% at the ceiling — ₹2,083 to EPS pension plus ₹917 to EPF — so the &quot;employer PF ₹3,000&quot; shown in the salary calculator and the EPS/EPF split above are the same money, not two separate amounts. EPS and EDLI stay capped at the ceiling either way, and EDLI (0.5%, max ₹125) plus
              admin charges (0.5%) are employer-paid on top, never deducted from your salary.
            </p>
            <h3 className={h3}>Example: age 30 to 58 on the ceiling</h3>
            <p>
              Basic+DA ₹40,000, PF on the ₹25,000 ceiling, ₹2,00,000 already in the account, rate
              staying 8.25%: about <strong>₹67,23,949 at 58</strong>. Add ₹5,000 a month of VPF
              (extra voluntary contribution, same interest, no employer match) and the same
              example reaches about ₹1,29,57,201. Watch the tax line, though: interest on your
              own contribution above ₹2,50,000 in a year is taxable (₹5,00,000 where the employer
              does not contribute), and the calculator flags those years.
            </p>
            <h3 className={h3}>Withdrawals and pension</h3>
            <p>
              Under EPFO&apos;s simplified 2025 rules, up to 75% of the balance eligible for
              withdrawal (your share + the employer&apos;s EPF share + interest on both) can be
              withdrawn after 12 months, keeping 25% in the account; if unemployed, 75%
              immediately and the rest after a year; full withdrawal on retirement, permanent
              disability, retrenchment, voluntary retirement or permanently leaving India. EPS
              pension normally starts at 58 after at least 10 years of EPS membership — the EPS
              money in the split above is pension, not part of your withdrawable PF balance. A
              reduced early pension can start from age 50 instead, cut by 4% for every year
              short of 58 (about 32% less at 50), and that cut is permanent — it does not go
              back up at 58 (Employees&apos; Pension Scheme, 1995, para 12(7)); deferring past
              58, up to 60, adds 4% for each year deferred. Compare
              voluntary saving in the{" "}
              <a href="/tools/ppf-calculator" className={link}>PPF calculator</a>, retirement
              income in the{" "}
              <a href="/tools/nps-calculator" className={link}>NPS calculator</a>, and your
              take-home pay in the{" "}
              <a href="/tools/salary-calculator" className={link}>salary calculator</a>.
            </p>
            <p>
              This is an educational calculator, not financial advice. It assumes the rate, hike
              and contribution basis you enter stay unchanged; EPFO declares the rate yearly and
              rules change. Verify your balance and current rules on EPFO&apos;s official site
              before acting.
            </p>
          </>
        }
        faqs={faqs}
      >
        <EpfCalculator />
      </ToolPage>
    </>
  );
}
