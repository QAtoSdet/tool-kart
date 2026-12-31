import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildMetadata } from "@/components/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Contact Tool Kart — Help, Bugs & Suggestions",
  description: "Contact the Tool Kart team for help, bug reports, tool suggestions and corrections to exam photo sizes, calculators and guides. We read every message.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <LegalPage title="Contact us">
      <p>
        We welcome your questions, suggestions for new tools and bug reports. The best way to reach
        us is by email:
      </p>
      <p>
        <a href={`mailto:${SITE.contactEmail}`} className="font-medium">
          {SITE.contactEmail}
        </a>
      </p>

      <h2>What to include</h2>
      <ul>
        <li>Which tool you were using (if reporting a problem).</li>
        <li>What you expected to happen and what actually happened.</li>
        <li>Your browser and device, if the issue looks technical.</li>
      </ul>

      <p>
        We read every message. Because our tools run in your browser and we don&apos;t store your
        data, we may ask for details to reproduce an issue — never send us sensitive files.
      </p>

      <h2>Corrections and grievances</h2>
      <p>
        Found a wrong rate, size limit or rule? Email us the page address and the official source
        that differs, and we will check it, fix the page if you are right, and update its
        checked date — see our corrections policy on the <Link href="/about#corrections">About page</Link>. The same inbox reaches the site operator for privacy questions and grievances
        about Tool Kart itself.
      </p>
    </LegalPage>
  );
}
