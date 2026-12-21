import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { WatermarkPdf } from "@/components/tools/PdfEditTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { watermarkPdfHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/watermark-pdf";
const path = `/hi${englishPath}`;
const title = "PDF पर वॉटरमार्क लगाएँ मुफ़्त";
const metaDescription =
  "PDF पर DRAFT, COPY या लोगो वॉटरमार्क लगाएँ: पारदर्शिता, कोण, tile लेआउट, पेज रेंज। सिर्फ़ दिखने के लिए, अपलोड नहीं।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf watermark hindi", "pdf par watermark lagaye", "draft watermark pdf"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF पर वॉटरमार्क कैसे लगाऊँ?",
    answer:
      "PDF चुनें, वॉटरमार्क टेक्स्ट लिखें (DRAFT, COPY, CONFIDENTIAL, आपका नाम) या लोगो फ़ोटो चुनें, साइज़, पारदर्शिता और कोण सेट करें, झलक देखें, फिर वॉटरमार्क लगाएँ दबाकर डाउनलोड करें। Tile लेआउट में वॉटरमार्क पूरे पेज पर दोहराया जाता है।",
  },
  {
    question: "वॉटरमार्क से PDF सुरक्षित हो जाएगी?",
    answer:
      "नहीं — साफ़ बात यह है कि नहीं होगी। वॉटरमार्क सिर्फ़ दिखने के लिए है: यह PDF को लॉक, encrypt या कॉपी से सुरक्षित नहीं करता, और कोई भी दूसरे सॉफ़्टवेयर से इसे ढक या हटा सकता है। ड्राफ़्ट और कॉपी पर निशान लगाने के लिए इस्तेमाल करें, सुरक्षा के लिए नहीं।",
  },
  {
    question: "टेक्स्ट या लोगो — क्या इस्तेमाल करूँ?",
    answer:
      "DRAFT/COPY जैसे निशान के लिए टेक्स्ट: हर साइज़ और कोण पर साफ़ रहता है। ब्रांडिंग के लिए लोगो फ़ोटो: पारदर्शी पृष्ठभूमि वाला PNG सबसे अच्छा, JPG का सफ़ेद बॉक्स दिखेगा। बने-बनाए फ़ॉन्ट में सिर्फ़ English/Latin अक्षर हैं — हिंदी वॉटरमार्क के लिए उसे लोगो फ़ोटो बनाकर अपलोड करें।",
  },
  {
    question: "सिर्फ़ कुछ पेजों पर वॉटरमार्क लग सकता है?",
    answer:
      "हाँ — पेज रेंज लिखें, जैसे 1-3, 5, या सभी पेज के लिए खाली छोड़ें। सीमा: PDF 100 MB और 500 पेज तक, लोगो फ़ोटो 10 MB तक।",
  },
  {
    question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?",
    answer:
      "नहीं। वॉटरमार्क पूरी तरह आपके ब्राउज़र में लगता है — PDF और लोगो आपके डिवाइस से बाहर नहीं जाते। पासवर्ड वाली PDF सीधे नहीं चलती; पहले बिना पासवर्ड वाली प्रति सेव करें।",
  },
];

const howToSteps: string[] = [
  "PDF चुनें, खींचकर छोड़ें या पेस्ट करें।",
  "वॉटरमार्क टेक्स्ट लिखें या लोगो फ़ोटो चुनें; साइज़, पारदर्शिता, कोण और लेआउट सेट करें।",
  "चाहें तो किसी पेज रेंज तक सीमित रखें, और झलक देखें।",
  "वॉटरमार्क लगाएँ दबाएँ, फिर वॉटरमार्क वाली PDF डाउनलोड करें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF पर DRAFT, COPY या अपना लोगो लगाएँ — पारदर्शिता, कोण और tile लेआउट, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              DRAFT या COPY का निशान review कॉपी को अंतिम प्रति समझने से रोकता है, और हल्का
              लोगो दस्तावेज़ को आपका बताता है। टेक्स्ट या लोगो, कितना हल्का हो, उसका कोण, और
              बीच में एक बार या पूरे पेज पर tile — सब सेट करके डाउनलोड करें। सब कुछ आपके
              डिवाइस पर लगता है; PDF और लोगो अपलोड नहीं होते।
            </p>
            <p>
              साफ़ सीमा भी जान लें: वॉटरमार्क निशान है, ताला नहीं। यह फ़ाइल को encrypt नहीं
              करता, कॉपी नहीं रोकता, और दूसरे सॉफ़्टवेयर से हटाया जा सकता है। दस्तावेज़ पहले{" "}
              <Link href="/hi/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">PDF जोड़कर</Link>{" "}
              और{" "}
              <Link href="/hi/tools/add-page-numbers" className="text-blue-600 underline dark:text-blue-400">पेज नंबर लगाकर</Link>{" "}
              तैयार करें, टेढ़े पेज{" "}
              <Link href="/hi/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">घुमाएँ</Link>,
              और बाकी सब{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF टूल</Link>{" "}
              पर देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-watermark-pdf"
              heading="Watermark PDF: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={watermarkPdfHinglish()}
            />
          </>
        }
      >
        <WatermarkPdf lang="hi" />
      </HindiToolPage>
    </>
  );
}
