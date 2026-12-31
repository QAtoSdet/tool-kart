import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { PdfToJpg } from "@/components/tools/PdfToJpg";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { pdfToJpgHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/pdf-to-jpg";
const path = `/hi${englishPath}`;
const title = "PDF से JPG बनाएँ मुफ़्त — पेज इमेज में बदलें";
const metaDescription =
  "मुफ़्त PDF से JPG/PNG: झलक देखकर पेज चुनें, 150 या 300 DPI, एक-एक या ZIP में डाउनलोड करें। बिना साइन-अप, अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf to jpg hindi", "pdf se jpg", "pdf page photo banayein", "pdf to image hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF के पेज को JPG कैसे बनाऊँ?",
    answer:
      "PDF चुनें (या खींचकर छोड़ें), जो पेज चाहिए उनकी झलक टैप करें — या 1-3, 5 जैसे पेज लिखें — रेज़ोल्यूशन चुनें और बदलें दबाएँ। हर चुना पेज अलग JPG (या PNG) इमेज बनेगा। एक-एक करके डाउनलोड करें या सभी ZIP में।",
  },
  {
    question: "150 DPI या 300 DPI — क्या चुनूँ?",
    answer:
      "150 DPI (A4 पेज लगभग 1240 × 1754 पिक्सल) स्क्रीन पर साफ़ दिखता है और ज़्यादातर फ़ॉर्म अपलोड के लिए काफ़ी है। 300 DPI प्रिंट के लिए है और फ़ाइल बहुत बड़ी बनाता है। टूल बदलने से पहले साइज़ का अंदाज़ा और बाद में सही साइज़ दिखाता है।",
  },
  {
    question: "JPG फ़ॉर्म की KB सीमा से बड़ी है, क्या करूँ?",
    answer:
      "150 DPI और 70–85% क्वालिटी पर बदलें, फिर इमेज को फ़ोटो का साइज़ KB में कम करें टूल से अपने नोटिस की सही सीमा तक छोटा करें।",
  },
  {
    question: "पासवर्ड वाली PDF बदल सकती है?",
    answer:
      "सीधे नहीं। पासवर्ड पता हो तो पहले इस साइट के PDF पर पासवर्ड लगाएँ टूल से उसे हटाएँ (या रीडर में खोलकर बिना पासवर्ड वाली प्रति सेव करें), फिर उसे बदलें।",
  },
  {
    question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?",
    answer:
      "नहीं। पेज पूरी तरह आपके ब्राउज़र में बनते हैं — सर्टिफिकेट और ID स्कैन आपके डिवाइस से बाहर नहीं जाते। वॉटरमार्क भी नहीं है।",
  },
];

const howToSteps: string[] = [
  "PDF चुनें या खींचकर छोड़ें — पेजों की झलक दिखेगी।",
  "जो पेज चाहिए उन्हें टैप करें, या 1-3, 5 जैसे लिखें (या all)।",
  "फ़ॉर्म/स्क्रीन के लिए 150 DPI या प्रिंट के लिए 300 DPI, JPG या PNG चुनें।",
  "बदलें दबाएँ, फिर हर इमेज या सभी ZIP में डाउनलोड करें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF के पेज JPG या PNG इमेज में बदलें — निजी तौर पर, आपके ब्राउज़र में, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              फ़ॉर्म अक्सर JPG माँगता है, पर दस्तावेज़ PDF में आता है — सर्टिफिकेट, एडमिट कार्ड,
              मार्कशीट का एक पेज। यहाँ PDF चुनें, सिर्फ़ ज़रूरी पेज टैप करें और इमेज डाउनलोड
              करें। सब कुछ आपके डिवाइस पर बनता है, इसलिए संवेदनशील दस्तावेज़ सर्वर पर नहीं
              जाते और वॉटरमार्क भी नहीं लगता।
            </p>
            <p>
              इमेज को KB सीमा में लाना हो तो{" "}
              <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              इस्तेमाल करें। उल्टा काम — फ़ोटो से एक PDF —{" "}
              <Link href="/hi/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                Image से PDF
              </Link>{" "}
              से होता है, और पूरी PDF जोड़ने/अलग करने/छोटी करने के लिए{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF टूल
              </Link>{" "}
              देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-pdf-to-jpg"
              heading="PDF to JPG: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={pdfToJpgHinglish()}
            />
          </>
        }
      >
        <PdfToJpg lang="hi" />
      </HindiToolPage>
    </>
  );
}
