import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { jsonFormatterHinglish } from "@/lib/hinglish";
import { JsonFormatter } from "@/components/tools/DevTools";
import { HI_DEV_LABELS } from "@/lib/dev-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026); not native-reviewed.
const englishPath = "/tools/json-formatter";
const path = `/hi${englishPath}`;
const title = "JSON Formatter — JSON format करें और जाँचें";
const metaDescription =
  "मुफ़्त JSON formatter हिंदी में: JSON format, validate और minify करें, गलती की exact पंक्ति और कॉलम के साथ। कुछ upload नहीं होता, सब ब्राउज़र में।";

export const metadata: Metadata = buildMetadata({
  title: "JSON Formatter हिंदी में — Validate और Minify",
  description: metaDescription,
  path,
  keywords: ["json formatter", "json validator hindi", "json format kaise karein", "json minify"],
});

const faqs: FaqItem[] = [
  {
    question: "क्या मेरा JSON कहीं upload होता है?",
    answer:
      "नहीं। Format, validate और tree view — सब आपके ब्राउज़र में होता है। API response में अक्सर token और personal data होता है, इसलिए paste किया JSON किसी server पर नहीं जाना चाहिए। यहाँ वह आपके डिवाइस से बाहर नहीं जाता।",
  },
  {
    question: "मेरा JSON invalid क्यों बता रहा है?",
    answer:
      "आम वजहें: आख़िरी item के बाद extra comma, single quote (' ') की जगह double quote चाहिए, key पर quote न लगाना, comment, या बंद न हुआ bracket। ऊपर गलती की exact पंक्ति और कॉलम दिखता है — वही जगह ठीक करें।",
  },
  {
    question: "Minify और sort keys से क्या होता है?",
    answer:
      "Minify extra जगह हटाकर JSON छोटा कर देता है, API में भेजने के लिए। Sort keys हर object की keys A–Z क्रम में लगा देता है, जिससे दो JSON का फर्क (diff) देखना आसान होता है।",
  },
  {
    question: "कितना बड़ा JSON चलेगा?",
    answer:
      "लगभग 2 MB तक का text। यह सीमा फ़ोन पर page को अटकने से बचाती है; उससे बड़ी फ़ाइल desktop editor में खोलें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiJsonFormatterPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="JSON format, validate और minify करें — गलती की exact पंक्ति और कॉलम के साथ, निजी तौर पर।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "Developer Tools", href: "/developer-tools" }}
        privacyText="JSON की सारी processing आपके ब्राउज़र में होती है। Paste किया JSON कहीं upload या सेव नहीं होता, और किसी share link में भी नहीं जाता।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-json-formatter"
              heading="JSON format kaise karein: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke tool se mel khaata hai."
              items={jsonFormatterHinglish()}
            />
            <h2 className={h2}>Server पर JSON paste करना जोखिम भरा क्यों है</h2>
            <p>
              जो JSON लोग formatter में paste करते हैं वह अक्सर हानिरहित नहीं होता — API response
              में token, webhook में customer का email, config में key। Server वाला formatter यह सब
              अपने पास लेता है। यह टूल आपके ब्राउज़र में चलता है, इसलिए paste आपके डिवाइस से
              बाहर नहीं जाता। यही नियम हमारे{" "}
              <Link href="/hi/tools/base64-encode-decode" className={link}>Base64 टूल</Link> और{" "}
              <Link href="/hi/tools/url-encode-decode" className={link}>URL encoder</Link> पर भी
              लागू है।
            </p>
            <h2 className={h2}>गलती की exact जगह</h2>
            <p>
              ज़्यादातर validator सिर्फ़ “invalid JSON” कहकर छोड़ देते हैं। यहाँ पहली गलती की
              पंक्ति, कॉलम और आसान भाषा में वजह मिलती है — trailing comma, single quote, बिना
              quote की key या बंद न हुआ bracket। वह जगह ठीक करें, नतीजा तुरंत बदलता है। Tree view
              और JSONPath lookup ($.user.name) से बड़े response में एक value जल्दी मिल जाती है।
            </p>
          </>
        }
      >
        <JsonFormatter labels={HI_DEV_LABELS} />
      </HindiToolPage>
    </>
  );
}
