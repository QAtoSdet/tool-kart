import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { passwordHinglish } from "@/lib/hinglish";
import { PasswordGenerator, type PasswordLabels } from "@/components/tools/PasswordGenerator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/password-generator";
const path = `/hi${englishPath}`;
const title = "पासवर्ड बनाएँ — मज़बूत Password Generator";
const metaDescription =
  "मुफ़्त पासवर्ड जनरेटर हिंदी में: मज़बूत random पासवर्ड और passphrase बनाएँ, entropy bits के साथ। पासवर्ड डिवाइस पर ही बनता है, सेव नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title: "पासवर्ड बनाएँ — Password Generator",
  description: metaDescription,
  path,
  keywords: ["strong password kaise banaye", "password generator hindi", "passphrase generator", "majboot password"],
});

const labels: PasswordLabels = {
  randomTab: "Random पासवर्ड", passphraseTab: "Passphrase (शब्दों वाला)",
  copy: "कॉपी करें", copied: "कॉपी हो गया!", regenerate: "नया पासवर्ड बनाएँ",
  selectOne: "कम से कम एक प्रकार चुनें",
  length: "लंबाई", uppercase: "बड़े अक्षर (A-Z)", lowercase: "छोटे अक्षर (a-z)",
  numbers: "अंक (0-9)", symbols: "चिह्न (!@#…)",
  excludeAmbiguous: "मिलते-जुलते अक्षर हटाएँ (0 O 1 l I)",
  words: "शब्दों की संख्या", separator: "बीच का चिह्न", capitalise: "हर शब्द बड़ा अक्षर से शुरू करें",
  addNumber: "एक अंक जोड़ें", addSymbol: "एक चिह्न जोड़ें",
  strength: "मज़बूती", bitsOfEntropy: "bits entropy",
  strengthNames: { Weak: "कमज़ोर", Fair: "ठीक-ठाक", Strong: "मज़बूत", "Very strong": "बहुत मज़बूत" },
  entropyNote:
    "Entropy का हिसाब सटीक है: लंबाई × log₂(अक्षर-समूह), या passphrase के हर शब्द पर 8 bits (256 शब्दों की सूची)। शब्द बड़े अक्षर से शुरू करना और बीच का चिह्न entropy नहीं बढ़ाते। ज़रूरी खातों के लिए 70+ bits रखें और हर खाते का पासवर्ड अलग रखें।",
  privacyNote:
    "पासवर्ड आपके डिवाइस पर ब्राउज़र के सुरक्षित random generator (crypto.getRandomValues) से बनता है। कभी सेव नहीं होता, कहीं भेजा नहीं जाता।",
  bulk: "एक साथ कई बनाएँ", bulkCount: "कितने (अधिकतम 50)",
  generateBulk: "सूची बनाएँ", copyAll: "सभी कॉपी करें",
};

const faqs: FaqItem[] = [
  {
    question: "क्या बनाया गया पासवर्ड सुरक्षित और निजी है?",
    answer:
      "हाँ। पासवर्ड आपके ब्राउज़र में उसके सुरक्षित random generator से बनता है और किसी सर्वर पर नहीं जाता, न सेव होता है।",
  },
  {
    question: "“Bits of entropy” का क्या मतलब है?",
    answer:
      "यह बताता है कि हमलावर को औसतन कितने अनुमान लगाने पड़ेंगे — हर bit काम को दोगुना कर देता है। बनाए गए पासवर्ड के लिए यह सटीक है: लंबाई × log₂(अक्षर-समूह)। 16 अक्षरों का सामान्य पासवर्ड लगभग 103 bits का होता है। ज़रूरी खातों के लिए 70+ bits अच्छा लक्ष्य है।",
  },
  {
    question: "पासवर्ड या passphrase — कौन-सा बेहतर है?",
    answer:
      "Random शब्दों वाला passphrase याद रखना और टाइप करना आसान होता है। यहाँ हर शब्द 256 शब्दों की सूची से आता है, इसलिए हर शब्द ठीक 8 bits देता है: 8 शब्द = 64 bits। ज़रूरी खातों के लिए 7–8 शब्द (साथ में एक अंक) रखें, या password manager में 16+ अक्षरों का random पासवर्ड रखें।",
  },
  {
    question: "एक साथ कई पासवर्ड बना सकते हैं?",
    answer:
      "हाँ — एक बार में 50 तक, आपकी वर्तमान सेटिंग से, सभी कॉपी करने के विकल्प के साथ। सूची को password manager में रखें, चैट या ईमेल में नहीं।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiPasswordPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="मज़बूत random पासवर्ड और passphrase, सटीक entropy हिसाब के साथ — सिर्फ़ आपके डिवाइस पर।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "जनरेटर", href: "/generators" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-password"
              heading="Strong password kaise banaye: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke generator se mel khaata hai."
              items={passwordHinglish()}
            />
            <h2 className={h2}>ईमानदार मज़बूती, सिर्फ़ रंगीन पट्टी नहीं</h2>
            <p>
              कई जनरेटर सिर्फ़ “मज़बूत” लिख देते हैं। यहाँ असली entropy bits में दिखती है, आपकी
              सेटिंग से सटीक हिसाब लगाकर। शब्द बड़े अक्षर से शुरू करना दिखने में अच्छा है पर
              entropy नहीं बढ़ाता — टूल यह साफ़ बताता है, अंक बढ़ाकर नहीं दिखाता।
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>ज़रूरी खातों के लिए कम से कम 16 अक्षर, या 7–8 शब्दों का passphrase।</li>
              <li>हर खाते का पासवर्ड अलग — एक लीक से बाकी खाते बचेंगे।</li>
              <li>Password manager में रखें और two-factor authentication चालू करें।</li>
            </ul>
            <p>
              दुकान या दफ़्तर के लिए{" "}
              <Link href="/hi/tools/qr-code-generator" className={link}>UPI / Wi-Fi QR कोड</Link> भी
              यहीं बनाएँ।
            </p>
          </>
        }
      >
        <PasswordGenerator labels={labels} />
      </HindiToolPage>
    </>
  );
}
