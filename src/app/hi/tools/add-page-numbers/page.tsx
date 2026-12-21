import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { AddPageNumbers } from "@/components/tools/PdfEditTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { pageNumbersHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/add-page-numbers";
const path = `/hi${englishPath}`;
const title = "PDF में पेज नंबर लगाएँ मुफ़्त";
const metaDescription =
  "PDF में पेज नंबर लगाएँ: 6 जगहें, Page 1 / 1 of N / रोमन फ़ॉर्मेट, कवर पेज छोड़ने का विकल्प। ब्राउज़र में, अपलोड नहीं।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf me page number lagaye", "add page numbers pdf hindi", "pdf page numbering"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF में पेज नंबर कैसे लगाऊँ?",
    answer:
      "PDF चुनें, नंबर की जगह चुनें (नीचे बीच में सबसे आम है), फ़ॉर्मेट चुनें, फिर पेज नंबर लगाएँ दबाकर डाउनलोड करें। लगाने से पहले झलक में पहला पेज आपकी सेटिंग के साथ दिखता है।",
  },
  {
    question: "कवर पेज पर नंबर न लगे तो?",
    answer:
      "पहला पेज छोड़ने वाला विकल्प टिक करें — नंबर पेज 2 से शुरू होंगे। शुरू का नंबर भी बदल सकते हैं, जैसे रिपोर्ट का अध्याय पेज 25 से शुरू करना हो, और नंबर सिर्फ़ किसी रेंज (जैसे 3-20) में भी लगा सकते हैं।",
  },
  {
    question: "कौन से फ़ॉर्मेट मिलते हैं?",
    answer:
      "साधारण नंबर (1, 2, 3), Page 1, कुल के साथ 1 of N, और रोमन नंबर छोटे (i, ii, iii) या बड़े (I, II, III) अक्षरों में — थीसिस और रिपोर्ट के शुरुआती पेजों वाला स्टाइल।",
  },
  {
    question: "घुमाए हुए (landscape) पेजों पर नंबर सही लगेंगे?",
    answer:
      "हाँ। टूल हर पेज की दिशा का ध्यान रखता है, इसलिए नंबर उसी जगह सीधे दिखेंगे जहाँ आपने चुना है — चाहे दस्तावेज़ में खड़े और आड़े पेज मिले-जुले हों।",
  },
  {
    question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?",
    answer:
      "नहीं। नंबर पूरी तरह आपके ब्राउज़र में लगते हैं — रिपोर्ट और ID दस्तावेज़ आपके डिवाइस से बाहर नहीं जाते। सीमा: 100 MB और 500 पेज। पासवर्ड वाली PDF सीधे नहीं चलती; पहले बिना पासवर्ड वाली प्रति सेव करें।",
  },
];

const howToSteps: string[] = [
  "PDF चुनें, खींचकर छोड़ें या पेस्ट करें।",
  "जगह, फ़ॉर्मेट, शुरू का नंबर, साइज़, रंग और margin चुनें — झलक देखें।",
  "चाहें तो कवर पेज छोड़ें या नंबर किसी पेज रेंज तक सीमित रखें।",
  "पेज नंबर लगाएँ दबाएँ, फिर नंबर वाली PDF डाउनलोड करें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="रिपोर्ट या थीसिस में पेज नंबर लगाएँ — जगह, फ़ॉर्मेट और कवर पेज विकल्प, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              जुड़े हुए अध्याय, स्कैन किए annexure और export की रिपोर्ट अक्सर बिना पेज नंबर के
              आती हैं, और बिना नंबर की रिपोर्ट देखना मुश्किल होता है। यहाँ नंबर लगाएँ: छह
              जगहें, साधारण या Page 1 या 1 of N फ़ॉर्मेट, शुरुआती पेजों के लिए रोमन नंबर,
              बीच के अध्याय के लिए शुरू का नंबर, और कवर पेज छोड़ने का विकल्प ताकि टाइटल पेज
              साफ़ रहे। घुमाए हुए आड़े पेजों पर भी नंबर सीधे लगते हैं।
            </p>
            <p>
              पहले दस्तावेज़{" "}
              <Link href="/hi/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">PDF जोड़कर</Link>{" "}
              बनाएँ, टेढ़े पेज{" "}
              <Link href="/hi/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">घुमाकर</Link>{" "}
              ठीक करें, और review कॉपी पर{" "}
              <Link href="/hi/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">वॉटरमार्क</Link>{" "}
              लगाएँ। बाकी सब{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF टूल</Link>{" "}
              पर है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-add-page-numbers"
              heading="Page numbers: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={pageNumbersHinglish()}
            />
          </>
        }
      >
        <AddPageNumbers lang="hi" />
      </HindiToolPage>
    </>
  );
}
