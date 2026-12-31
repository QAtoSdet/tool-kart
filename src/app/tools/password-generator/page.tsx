import type { Metadata } from "next";
import Link from "next/link";
import { ToolPage, type FaqItem } from "@/components/tools/ToolPage";
import { PasswordGenerator } from "@/components/tools/PasswordGenerator";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { getToolBySlug } from "@/lib/tools";

const tool = getToolBySlug("password-generator")!;
const path = `/tools/${tool.slug}`;

export const metadata: Metadata = buildMetadata({
  title: "Password Generator Free — Passphrases, Entropy",
  description:
    "Free password generator: strong random passwords and passphrases in your browser, exact entropy bits and bulk mode. Nothing stored or sent.",
  path,
  keywords: tool.keywords,
});

const faqs: FaqItem[] = [
  {
    question: "Are the generated passwords safe / private?",
    answer:
      "Yes. Passwords are created in your browser using its cryptographically secure random generator (crypto.getRandomValues, with rejection sampling so there is no modulo bias) and are never transmitted or stored on any server. If secure randomness were unavailable, the tool would refuse rather than fall back to a predictable generator.",
  },
  {
    question: "What do “bits of entropy” mean?",
    answer:
      "Entropy measures how many guesses an attacker needs on average: each extra bit doubles the work. For a generated password it is exact — length × log₂(character pool). The default 16-character all-types password is about 103 bits. Around 70+ bits is a sensible target for important accounts; length beats clever substitutions.",
  },
  {
    question: "Password or passphrase — which should I use?",
    answer:
      "A passphrase of random words (like Mango-River-Tiger-…) is easier to type and remember, and strong if it has enough words. Here each word comes from a 256-word list, so each adds exactly 8 bits: 6 words ≈ 48 bits, 8 words = 64 bits. Use 7–8 words (plus a number) for important accounts, or a 16+ character random password stored in a password manager.",
  },
  {
    question: "What does “exclude look-alikes” do?",
    answer:
      "It removes characters that are easy to confuse when reading or typing — 0 and O, 1, l and I. Useful for passwords you may need to read aloud or type from paper. It slightly shrinks the character pool, and the entropy figure updates honestly.",
  },
  {
    question: "Can I generate many passwords at once?",
    answer:
      "Yes — bulk mode makes up to 50 at a time using your current settings, with copy-all. Handy when setting up several accounts or devices. Treat the list like the passwords themselves: paste it into a password manager, not a chat or email.",
  },
];

const howToSteps: string[] = [
  "Choose a random password or a word passphrase.",
  "Set the length (or word count) and character options; watch the entropy bits.",
  "Copy the result into a password manager. Use a different one for every account.",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function PasswordGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={tool.name} description={tool.description} path={path} faqs={faqs} howToSteps={howToSteps} />
      <ToolPage
        slug={tool.slug}
        title="Password Generator"
        description="Strong random passwords and passphrases, with honest entropy maths — created only on your device."
        howToSteps={howToSteps}
        explainer={
          <>
            <h2 className={h2}>Honest strength, not a coloured bar</h2>
            <p>
              Many generators show a vague “strong” label. This one shows the actual entropy in
              bits, computed exactly from your settings: a random password is
              length × log₂(pool size), and a passphrase word from our 256-word list is exactly
              8 bits. Capitalising words and choosing a separator look nice but add no entropy,
              and the tool says so instead of inflating the score.
            </p>
            <h2 className={h2}>How the randomness works</h2>
            <p>
              Every character and word is picked with <code>crypto.getRandomValues</code> — the
              browser&apos;s cryptographically secure random source — using rejection sampling so
              every outcome is exactly equally likely. There is no <code>Math.random</code>{" "}
              fallback. Generation happens entirely on your device; nothing is stored or sent.
            </p>
            <h2 className={h2}>Tips that actually help</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>At least 16 characters, or 7–8 passphrase words, for important accounts.</li>
              <li>A unique password per account — reuse is how one leak becomes many.</li>
              <li>Store them in a reputable password manager; turn on two-factor authentication.</li>
            </ul>
            <p>
              Setting up a shop or office? Create its{" "}
              <Link href="/tools/qr-code-generator" className={link}>UPI / Wi-Fi QR code</Link> here
              too, and check any text you publish with the{" "}
              <Link href="/tools/word-counter" className={link}>word counter</Link>.
            </p>
          </>
        }
        faqs={faqs}
      >
        <PasswordGenerator />
      </ToolPage>
    </>
  );
}
