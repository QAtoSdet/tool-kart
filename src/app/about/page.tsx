import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildMetadata } from "@/components/seo/metadata";
import { SITE } from "@/lib/site";
import { getAvailableTools } from "@/lib/tools";
import { getAvailableGuides } from "@/lib/guides";

export const metadata: Metadata = buildMetadata({
  title: "About Tool Kart — Free, Private, No Sign-Up",
  description: `About ${SITE.name} — who runs it, how the tools are built and tested, where the facts come from, and how to get an error corrected.`,
  path: "/about",
});

export default function AboutPage() {
  const tools = getAvailableTools();
  const guides = getAvailableGuides();
  return (
    <LegalPage title={`About ${SITE.name}`} updated="21 December 2026">
      <p>
        {SITE.name} is a collection of fast, free online utility tools built around one simple
        idea: the tools you use every day should respect your privacy. Everything here runs
        <strong> entirely in your browser</strong>, so the files and values you work with never
        leave your device.
      </p>

      <h2>Who runs Tool Kart</h2>
      <p>
        Tool Kart is run by the <strong>Tool Kart team</strong> as an independent website — it is
        not a government website, and it is not affiliated with UIDAI, SSC, UPSC, NTA, the Election Commission
        of India, the Income Tax Department, PFRDA, or any other body whose rules its pages summarise. Pages are
        published under the Tool Kart name rather than an individual byline; where a page states a
        rule, rate or size limit, it names the official source it came from and the date it was
        checked, so you can verify it yourself instead of trusting us. The way to reach the
        operator — for corrections, questions, or anything else — is{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> (also on the{" "}
        <Link href="/contact">contact page</Link>).
      </p>

      <h2>Why we built it</h2>
      <p>
        Many &quot;free online tools&quot; upload your files to a server to process them. That is
        slower, and it means handing your data to someone else. We take a different approach:
        modern browsers are powerful enough to compress images, generate QR codes and run
        calculations locally. No upload, no account, no clutter.
      </p>

      <h2>How the tools are built and tested</h2>
      <p>
        Every tool is client-side code that runs on your device; there is no server processing
        your files or numbers (see the <Link href="/privacy">Privacy Policy</Link> for the few
        things that do leave the device, such as privacy-scrubbed analytics). The calculation
        logic behind each tool — EMI, tax, PPF/SSY, NPS, GST, gratuity and the rest — is covered
        by an automated test suite that runs in continuous integration before changes are published — lint, type checks, the full test suite and a production build must all pass —
        including worked examples checked against the official rules the pages cite. Where a tool
        has a real limit (a background remover that struggles with flyaway hair, a scanner without
        OCR), the page says so plainly instead of overselling it.
      </p>

      <h2>What you can do here</h2>
      <p>
        {tools.length} tools in English and Hindi, {guides.length} long-form guides, and exam
        photo/signature size pages taken from official notices:
      </p>
      <ul>
        {tools.map((tool) => (
          <li key={tool.slug}>
            <Link href={`/tools/${tool.slug}`}>{tool.name}</Link> — {tool.description}
          </li>
        ))}
      </ul>

      <h2>How we keep it free</h2>
      <p>
        The site may be supported by non-intrusive advertising and, when configured, lightweight
        analytics to understand which tools are useful. Advertising and affiliate links are not
        currently enabled; if that changes, affiliate links will be labelled where they appear
        and will never change what a calculator recommends. We explain exactly what is involved
        in our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2 id="how-we-check-facts">How we check facts</h2>
      <p>
        Exam photo and signature sizes come from the conducting body&apos;s own notice, and each
        exam page names its source document and the date we last checked it. Tax, GST and
        interest figures come from official sources (Income Tax Department, CBIC/PIB, RBI
        notifications) with the assessment year or effective date stated on the page. Calculator
        results are estimates to help you plan — not financial or tax advice, and not a guarantee
        that a portal will accept a file. Where a rule could not be verified from an official
        source, we leave it out rather than guess. If you spot an error, tell us via the{" "}
        <Link href="/contact">contact page</Link> and we will correct it and update the page date.
      </p>
      <p>
        We do not publish star ratings or reviews of our own tools, and no page claims a rating
        we have not earned. Tool and guide pages show when they were last updated.
      </p>

      <h2>Sources policy</h2>
      <ul>
        <li>
          <strong>Official sources first.</strong> Rates, slabs, size limits and deadlines are
          taken from the issuing authority — the Ministry of Finance (Department of Economic
          Affairs) for small-savings rates, PFRDA for NPS exit rules, the Income Tax Department
          for tax and HRA rules, CBIC/PIB for GST, the Election Commission of India and Sarathi
          (Parivahan) for voter ID and driving licence photo rules, WHO/ICMR guidance for
          health bands, and each exam body&apos;s own notice for upload rules. Coaching, calculator and news sites are never the source for a figure.
        </li>
        <li>
          <strong>Date-stamped.</strong> Every rate or rule that can change carries the period it
          applies to (for example, &quot;PPF 7.1% notified for Oct–Dec 2026&quot;) and the date
          we last checked it. A page&apos;s &quot;last updated&quot; date only moves when the
          content actually changes — we do not refresh dates to look fresh.
        </li>
        <li>
          <strong>Contradictions are shown, not hidden.</strong> When an official notice
          contradicts itself (SSC&apos;s signature dimensions are one example), the page says so
          and tells you which figure to follow.
        </li>
        <li>
          <strong>The official source prevails.</strong> If anything here differs from the
          authority&apos;s own notice or portal, follow the authority and please tell us.
        </li>
      </ul>

      <h2>How often pages are re-checked</h2>
      <ul>
        <li>
          <strong>Small-savings rates (PPF, Sukanya Samriddhi):</strong> every quarter, when the
          Ministry of Finance notifies the next quarter&apos;s rates (the Jan–Mar 2027 rates are
          expected around 31 December 2026).
        </li>
        <li>
          <strong>Exam pages:</strong> against each new cycle&apos;s official notice, and the
          &quot;last checked&quot; date on the page only changes when that check actually
          happens.
        </li>
        <li>
          <strong>Tax, HRA, NPS and GST rules:</strong> when the relevant authority notifies a
          change (Budget, PFRDA amendment, GST Council decision) and at the start of each
          financial/tax year.
        </li>
        <li>
          <strong>Guides:</strong> reviewed when the rule they explain changes; the published and
          last-updated dates on each guide are real.
        </li>
      </ul>

      <h2 id="corrections">Corrections policy</h2>
      <p>
        If a figure, size limit or rule on this site is wrong, email{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a> with the page address and,
        if you have it, the official source that differs. We will check it against that source,
        fix the page if you are right, and update the page&apos;s checked/updated date to the day
        of the fix. The same address reaches the operator for privacy questions and grievances
        about this site.
      </p>

      <h2>Works offline for pages you have visited</h2>
      <p>
        After your first visit, your browser saves the pages and tools you open, so they can
        reopen without internet — handy on a train or with a weak signal. A tool you have never
        opened on that device is not saved and needs a connection the first time. Everything
        still runs on your device; offline saving never uploads your files or numbers.
      </p>

      <h2>Feedback</h2>
      <p>
        Have a tool you&apos;d like to see, or found a bug? We&apos;d love to hear from you on the{" "}
        <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
