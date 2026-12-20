import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { QrCodeGenerator } from "@/components/tools/QrCodeGenerator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("qr-code-generator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "QR Code Generator — UPI, Wi-Fi & URL",
  description:
    "Free QR generator: UPI payment, Wi-Fi, contact card, email, SMS and URL codes. Download PNG/SVG or copy the image. Nothing is stored.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "How do I make a UPI QR code for my shop?",
    answer:
      "Choose “UPI payment”, enter your UPI ID (VPA, like yourshop@okhdfcbank) and your name. Leave the amount blank so each customer enters what they owe, or fix an amount for a set price. Download the PNG, print it, and test it with a ₹1 payment from another phone before putting it on the counter.",
  },
  {
    question: "Is the UPI QR code safe? Does this site process payments?",
    answer:
      "No payment is processed here. The code only contains the standard upi://pay link with your UPI ID; the payer's own UPI app (GPay, PhonePe, Paytm, BHIM…) opens it and they confirm there. Nothing you type is sent to or stored on a server. As a payer, always check the payee name your UPI app shows before entering your PIN.",
  },
  {
    question: "How does a Wi-Fi QR code work?",
    answer:
      "It encodes your network name (SSID) and password in the standard WIFI: format, so a phone camera can join the network without typing. Because the password is inside the code, anyone who can scan it can join — only share it with people you trust. The password is built into the code on your device and never leaves it.",
  },
  {
    question: "Can I download the QR code as SVG or copy it?",
    answer:
      "Yes. Download a PNG for screens and sharing, an SVG for crisp printing at any size, or copy the image straight to your clipboard to paste into a document or chat.",
  },
  {
    question: "Do the QR codes expire?",
    answer:
      "No. The codes are static and encode your content directly, so they never expire and do not depend on our servers. If your UPI ID or Wi-Fi password changes, generate a fresh code.",
  },
  {
    question: "Why won't my coloured QR code scan?",
    answer:
      "Scanners need strong dark-on-light contrast. If you pick light colours, the tool warns you when the contrast ratio drops below about 3:1. Keep the foreground much darker than the background and test with your phone camera before printing.",
  },
];

const howToSteps: string[] = [
  "Pick what the code should do: UPI payment, URL, Wi-Fi, contact card, email, SMS, phone or plain text.",
  "Fill in the fields — the code updates live, and the exact content it encodes is shown under the preview.",
  "Adjust size, error correction and colours if you like (watch the contrast warning).",
  "Download PNG/SVG or copy the image, then test it with your phone camera.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function QrCodeGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="QR Code Generator"
        description="UPI payment, Wi-Fi, contact, URL and text QR codes — generated privately in your browser."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>Typed builders, not just free text</h2>
            <p>
              A QR code is only as good as the string inside it. Instead of asking you to hand-write
              a <code>upi://pay?…</code> link or a <code>WIFI:…</code> string, this generator builds
              the standard payload for each job and shows you exactly what the code encodes before
              you download it. UPI codes carry your VPA, name, an optional fixed amount and note;
              Wi-Fi codes carry the SSID, password and security type; contact codes are proper
              vCards a phone can save.
            </p>
            <h2 className={h2}>UPI codes: verify before you rely on them</h2>
            <p>
              This tool cannot check that a UPI ID exists or belongs to you — only your bank app can.
              After printing a shop code, scan it yourself and confirm the payee name your UPI app
              displays, ideally with a ₹1 test payment. The same check protects you as a payer:
              if the name shown is not who you mean to pay, do not enter your PIN.
            </p>
            <h2 className={h2}>Size, error correction and colour</h2>
            <p>
              Bigger codes scan from further away; higher error correction (Q or H) survives dirt,
              folds and partial covering at the cost of a denser pattern. Colour is fine as long as
              contrast stays high — the tool measures the ratio and warns below about 3:1.
            </p>
            <p>
              Making a code for your shop? Pair it with the{" "}
              <Link href="/tools/gst-calculator" className={link}>GST calculator</Link> for bills,
              or generate a strong password for the account it pays into with the{" "}
              <Link href="/tools/password-generator" className={link}>password generator</Link>.
            </p>
          </>
        }
        faqs={faqs}
      >
        <QrCodeGenerator />
      </ToolPage>
    </>
  );
}
