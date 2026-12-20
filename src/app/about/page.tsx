import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildMetadata } from "@/components/seo/metadata";
import { SITE } from "@/lib/site";
import { getAvailableTools } from "@/lib/tools";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description: `About ${SITE.name} — fast, free, privacy-friendly online tools that run entirely in your browser.`,
  path: "/about",
});

export default function AboutPage() {
  const tools = getAvailableTools();
  return (
    <LegalPage title={`About ${SITE.name}`}>
      <p>
        {SITE.name} is a collection of fast, free online utility tools built around one simple
        idea: the tools you use every day should respect your privacy. Everything here runs
        <strong> entirely in your browser</strong>, so the files and values you work with never
        leave your device.
      </p>

      <h2>Why we built it</h2>
      <p>
        Many &quot;free online tools&quot; upload your files to a server to process them. That is
        slower, and it means handing your data to someone else. We take a different approach:
        modern browsers are powerful enough to compress images, generate QR codes and run
        calculations locally. No upload, no account, no clutter.
      </p>

      <h2>What you can do here</h2>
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
        analytics to understand which tools are useful. We explain exactly what that involves in our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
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
