import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { RotatePdf } from "@/components/tools/PdfEditTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { rotatePdfHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/rotate-pdf";
const path = `/hi${englishPath}`;
const title = "PDF पेज घुमाएँ — Rotate PDF मुफ़्त";
const metaDescription =
  "PDF के पेज 90, 180 या 270 डिग्री घुमाएँ: टेढ़े स्कैन ठीक करें, सभी पेज या सिर्फ़ कुछ। क्वालिटी वही, अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["rotate pdf hindi", "pdf ghumayein", "pdf page seedha kare", "ulta pdf theek kare"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF का पेज कैसे घुमाऊँ?",
    answer:
      "PDF चुनें (या खींचकर छोड़ें, या पेस्ट करें), जो पेज घुमाने हैं उन्हें टैप करें — या एक पेज पर ↻ दबाएँ — 90° या 180° चुनें, फिर घुमाई हुई PDF बनाकर डाउनलोड करें। झलक साथ-साथ घूमती है, इसलिए डाउनलोड से पहले देख सकते हैं।",
  },
  {
    question: "स्कैन की PDF उल्टी आ गई है, क्या करूँ?",
    answer:
      "सभी पेज चुनकर 180° दबाएँ। अगर सिर्फ़ कुछ पेज टेढ़े (sideways) हैं — स्कैनर में अक्सर होता है — तो सिर्फ़ उन्हीं को 90° घुमाएँ।",
  },
  {
    question: "घुमाने से क्वालिटी या साइज़ बदलेगा?",
    answer:
      "नहीं। घुमाने से सिर्फ़ पेज की दिशा बदलती है — पेज फिर से नहीं बनते और छोटा नहीं किया जाता, इसलिए टेक्स्ट selectable रहता है, फ़ोटो साफ़ रहती है और साइज़ लगभग वही रहता है।",
  },
  {
    question: "पासवर्ड वाली PDF घूम सकती है?",
    answer:
      "सीधे नहीं, और यह टूल पासवर्ड नहीं हटाता। PDF को अपने रीडर में पासवर्ड डालकर खोलें, बिना पासवर्ड वाली प्रति सेव करें (या Print to PDF करें), फिर उसे घुमाएँ।",
  },
  {
    question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?",
    answer:
      "नहीं। सब कुछ आपके ब्राउज़र में होता है — सर्टिफिकेट और ID स्कैन आपके डिवाइस से बाहर नहीं जाते। कोई वॉटरमार्क भी नहीं लगता। सीमा: 100 MB और 500 पेज।",
  },
];

const howToSteps: string[] = [
  "PDF चुनें, खींचकर छोड़ें या पेस्ट करें — पेजों की झलक दिखेगी।",
  "पेज टैप करके चुनें, या एक पेज पर ↻ दबाकर सिर्फ़ उसे घुमाएँ।",
  "चुने पेज या सभी पेज 90° या 180° घुमाएँ। रीसेट कभी भी कर सकते हैं।",
  "घुमाई हुई PDF बनाकर डाउनलोड करें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="टेढ़े या उल्टे PDF पेज ठीक करें — सभी या सिर्फ़ कुछ, निजी तौर पर आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              स्कैनर और फ़ोन के स्कैन ऐप अक्सर ऐसी PDF बनाते हैं जिसमें कुछ पेज टेढ़े या उल्टे
              होते हैं — और फ़ॉर्म या देखने वाला इसे तुरंत पकड़ लेता है। यहाँ PDF चुनें, गलत
              पेज टैप करें, घुमाएँ और डाउनलोड करें। घुमाने से फ़ाइल के अंदर सिर्फ़ दिशा बदलती
              है, इसलिए क्वालिटी, selectable टेक्स्ट और साइज़ वैसे ही रहते हैं और दस्तावेज़
              आपके डिवाइस से बाहर नहीं जाते।
            </p>
            <p>
              दस्तावेज़ जोड़ना भी है तो पहले{" "}
              <Link href="/hi/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">PDF जोड़ें</Link>,
              फिर घुमाएँ। तैयार रिपोर्ट में नंबर चाहिए तो{" "}
              <Link href="/hi/tools/add-page-numbers" className="text-blue-600 underline dark:text-blue-400">पेज नंबर लगाएँ</Link>,
              या{" "}
              <Link href="/hi/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">DRAFT वॉटरमार्क</Link>{" "}
              लगाएँ। बाकी सब{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF टूल</Link>{" "}
              पर है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-rotate-pdf"
              heading="Rotate PDF: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={rotatePdfHinglish()}
            />
          </>
        }
      >
        <RotatePdf lang="hi" />
      </HindiToolPage>
    </>
  );
}
