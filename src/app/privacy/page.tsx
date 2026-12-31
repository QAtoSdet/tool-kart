import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { buildMetadata } from "@/components/seo/metadata";
import { SITE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy — No Uploads, No Sign-Up",
  description: `How ${SITE.name} handles your data: tools run in your browser and your files are never uploaded. Learn about cookies and third-party ads.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 2026">
      <p>
        This Privacy Policy explains what data {SITE.name} (&quot;we&quot;, &quot;us&quot;) does
        and does not collect when you use our tools. In plain terms: the content you process with
        our tools stays on your device. Analytics is enabled and collects limited usage data, as
        described below; advertising is not currently enabled.
      </p>

      <h2>The content you process stays on your device</h2>
      <p>
        All of our tools — image, PDF, developer and health tools, calculators, converters and generators — run
        entirely in your web browser. The files you select and the values
        you type are processed locally and are <strong>never uploaded to or stored on our
        servers</strong>. We have no database of your files or inputs because that data never
        reaches us. You can verify this yourself using your browser&apos;s developer tools (Network
        tab): no upload requests are made when you use a tool.
      </p>
      <p>
        A few features store data <strong>on your device only</strong>, never on our servers. The
        GST invoice generator saves drafts you choose to save in your browser&apos;s local
        storage — anyone using the same browser can open them, they stay until you delete the
        draft or clear site data, and logo/signature images are not saved. Our offline support
        uses a service worker that caches pages you have visited so they reopen without a
        connection; that cache also stays on your device and can be cleared with your
        browser&apos;s site-data controls. The &quot;Your tools&quot; section keeps a list of
        tools you recently opened and tools you marked as favourites (tool names only, never
        anything you typed or processed) in local storage so you can find them again; you can
        clear the recent list on the homepage, un-star favourites, or clear site data to remove
        both. If you dismiss the &quot;save this tool&quot; suggestion after finishing a tool, or
        the one-time star hint, those choices are remembered the same way. If you dismiss the
        &quot;add to home screen&quot; suggestion, that choice and a
        simple visit count are also remembered in local storage so we do not keep asking. None
        of this is sent to us or used to identify you.
      </p>
      <p>
        Some calculators offer an opt-in &quot;copy link&quot; button that puts the numbers you
        typed (for example a date of birth or salary) into the link&apos;s URL so the result can
        be shared; other share links carry only settings (for example a chosen preset or page
        range), never your content. Anyone with that link can see those numbers, and the link may remain in
        browser history. We scrub query strings from analytics (below), so those values are not
        sent to Google Analytics, but only share such links with people you trust. Tools with
        secrets, files or body data — password and QR generators, image and PDF tools, the GST
        invoice generator, the developer tools (JSON, Base64 and URL encode/decode, where pasted
        content is never uploaded or put in a link) and the BMI/BMR health calculators (height,
        weight and age are never put in a link) — deliberately have no such link.
      </p>

      <h2>Data collected by third-party services</h2>
      <p>
        To keep the site free, third-party services collect limited data as described below.
        Analytics is live; advertising is not yet enabled and collects nothing until it is:
      </p>
      <ul>
        <li>
          <strong>Advertising (Google AdSense) — not currently enabled.</strong> When advertising
          is enabled, Google and
          its partners may use cookies and similar technologies to serve ads based on your visits
          to this and other sites. Google&apos;s use of advertising cookies enables it and its
          partners to serve ads based on your visits. If you are in the EEA, UK or Switzerland, a
          consent message will be enabled to ask for your choice before personalised ads are
          served; until advertising and that message are live, no ad cookies are set. You can
          learn more and opt out of personalised advertising at{" "}
          <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          .
        </li>
        <li>
          <strong>Analytics (Google Analytics 4) — enabled.</strong> Google Analytics 4 counts
          page views and helps us understand which tools are popular. It collects usage data such
          as page path, referrer, approximate location and device type. We strip query strings
          and fragments from the page address before sending it, so calculator inputs in shared
          links are not sent to Google Analytics, including on those action counts.
          We also count a few category-level actions —
          sharing a tool or page, clicking a related tool, completing a tool (download, copy
          result or print), marking a favourite, clicking a &quot;Your tools&quot; or
          &quot;next step&quot; link, whether the &quot;save this tool&quot; suggestion was shown,
          accepted or dismissed, and whether the &quot;add to home screen&quot;
          suggestion was shown, accepted or dismissed, and clicks on labelled affiliate
          links if any are live — sending only the tool or page name,
          language and action type, never anything you typed, uploaded or downloaded, and never
          file names. In the EEA, UK and Switzerland, analytics
          storage is denied by default; there is currently no consent banner on this site to
          change that, so analytics cookies are not set for visitors in those regions.
        </li>
        <li>
          <strong>Hosting.</strong> Our host records standard server logs (such as IP address and
          requested page) for security and reliability, as any website does.
        </li>
      </ul>

      <h2>Affiliate links</h2>
      <p>
        Some pages may in future contain clearly labelled affiliate links to
        related services (for example, study material for an exam or software
        for a business). If you buy or sign up through such a link,{" "}
        {SITE.name} may earn a commission at no extra cost to you. Affiliate
        links are marked as affiliate links where they appear, open the
        provider&apos;s site in a new tab, and the provider may use cookies to
        attribute the referral under its own privacy policy. No affiliate
        links are live until they are configured and labelled this way, and
        affiliate relationships never change our tools, calculations or exam
        information.
      </p>

      <h2>Cookies</h2>
      <p>
        We do not set our own tracking cookies for the tools. Analytics may set cookies as
        described above (denied by default in the EEA, UK and Switzerland); advertising cookies
        are not set because advertising is not enabled. Local storage and the offline cache
        described above are not cookies and hold only data on your device. You can control or
        delete cookies through your
        browser settings. Third parties such as Google may use cookies to serve ads based on your
        prior visits to this website or other websites.
      </p>

      <h2>Children&apos;s privacy</h2>
      <p>
        Our tools are general-purpose utilities and are not directed at children under 13. We do not
        knowingly collect personal information from children.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Use your browser settings to block or clear cookies.</li>
        <li>Opt out of personalised ads via Google Ads Settings (linked above).</li>
        <li>
          Closing the tab removes tool inputs from memory. Saved GST invoice drafts, the offline
          page cache, your recent/favourite tool lists and the install-suggestion choice remain
          on your device until you delete them or clear site data in your browser.
        </li>
      </ul>

      <h2>Changes to this policy</h2>
      <p>
        We may update this policy as the site evolves. Material changes will be reflected by the
        &quot;Last updated&quot; date above.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Reach us via the{" "}
        <Link href="/contact">contact page</Link> or at {SITE.contactEmail}.
      </p>
    </LegalPage>
  );
}
