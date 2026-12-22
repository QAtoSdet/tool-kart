import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { urlEncodeHinglish } from "@/lib/hinglish";
import { UrlTool } from "@/components/tools/DevTools";
import { HI_DEV_LABELS } from "@/lib/dev-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026); not native-reviewed.
const englishPath = "/tools/url-encode-decode";
const path = `/hi${englishPath}`;
const title = "URL Encode / Decode हिंदी में";
const metaDescription =
  "मुफ़्त URL encode/decode हिंदी में: link percent-encode करें, वापस पढ़ें, और query parameters तालिका में बदलें। कुछ upload नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title: "URL Encode Decode हिंदी में — Query Editor",
  description: metaDescription,
  path,
  keywords: ["url encode", "url decode hindi", "percent encoding", "query string editor"],
});

const faqs: FaqItem[] = [
  {
    question: "Component mode या Full URL mode — कौन-सा चुनूँ?",
    answer:
      "एक value के लिए Component mode (encodeURIComponent) — जैसे search शब्द या & वाला नाम, क्योंकि यह & = ? / को भी encode करता है। पूरे link के लिए Full URL mode (encodeURI), जहाँ : / ? & = ढाँचा है और वैसा ही रहना चाहिए। गलत mode ही link टूटने की आम वजह है।",
  },
  {
    question: "+ का मतलब space कब होता है?",
    answer:
      "Form और query string में + space का पुराना code है, असली plus %2B लिखा जाता है। Decode करते समय यहाँ + को space मानने का विकल्प है। URL के path हिस्से में + सिर्फ़ plus ही होता है।",
  },
  {
    question: "Link के parameter कैसे बदलूँ?",
    answer:
      "पूरा link paste करके query तालिका खोलें — हर parameter अलग पंक्ति में पढ़ने योग्य रूप में दिखेगा। Value बदलें, parameter जोड़ें या हटाएँ, और बना हुआ नया URL copy कर लें। Hindi text और & सही encode होकर जाएँगे।",
  },
  {
    question: "“Malformed percent-encoding” का क्या मतलब है?",
    answer:
      "किसी % के बाद दो hex अंक नहीं हैं — जैसे link में कच्चा % रह गया हो या %E0%A4 जैसा code आधा copy हुआ हो। Decoder उसकी जगह बता देता है।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiUrlPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="Link सही percent-encode करें, वापस पढ़ें, और query parameters तालिका में बदलें — निजी तौर पर।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "Developer Tools", href: "/developer-tools" }}
        privacyText="Encode, decode और query बदलाव आपके ब्राउज़र में होता है। Paste किया link कहीं upload नहीं होता, और page के share link में भी नहीं जाता।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-url-encode"
              heading="URL encode kyun karte hain: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke tool se mel khaata hai."
              items={urlEncodeHinglish()}
            />
            <h2 className={h2}>दो mode, और link क्यों टूटता है</h2>
            <p>
              URL में &amp;, =, ? और / ढाँचे के निशान हैं। जब ये किसी value के अंदर आएँ — “fish
              &amp; chips” की search, हिंदी नाम, redirect का पता — तो इन्हें percent-encode (%26,
              %3D) करना पड़ता है वरना link टूट जाता है। एक value के लिए Component mode, पूरे
              link के लिए Full URL mode। संदर्भ तालिका में हर खास अक्षर का code दिया है।
            </p>
            <h2 className={h2}>Query string, तालिका में बदलें</h2>
            <p>
              लंबा tracking या search link paste करके query तालिका खोलें: parameter पढ़ने योग्य
              रूप में दिखेंगे, हिंदी फिर से पढ़ी जा सकेगी। Value बदलें, utm वाले tracking parameter हटाएँ, नया
              URL copy करें। API के साथ काम है तो response{" "}
              <Link href="/hi/tools/json-formatter" className={link}>JSON formatter</Link> में
              देखें और token{" "}
              <Link href="/hi/tools/base64-encode-decode" className={link}>Base64 टूल</Link> में —
              सब ब्राउज़र में, क्योंकि query string में भी अक्सर token होता है।
            </p>
          </>
        }
      >
        <UrlTool labels={HI_DEV_LABELS} />
      </HindiToolPage>
    </>
  );
}
