import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { ProtectPdf } from "@/components/tools/PdfEditTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/protect-pdf";
const path = `/hi${englishPath}`;
const title = "PDF पर पासवर्ड लगाएँ — Protect PDF मुफ़्त";
const metaDescription =
  "PDF पर AES-256 पासवर्ड लगाएँ, या पता पासवर्ड हटाएँ — पूरी तरह आपके ब्राउज़र में। अपलोड नहीं होता, वॉटरमार्क नहीं।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["protect pdf hindi", "pdf par password lagaye", "pdf lock kare", "pdf password hataye"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF पर पासवर्ड कैसे लगाऊँ?",
    answer:
      "PDF चुनें, \"पासवर्ड लगाएँ\" चुना रखें, पासवर्ड लिखें (कम से कम 4 अक्षर — याद रहने वाला वाक्यांश मज़बूत होता है), फिर से लिखें, प्रिंट और कॉपी की अनुमति चुनें, फिर सुरक्षित करके डाउनलोड करें। PDF खोलने वाले को पासवर्ड चाहिए होगा।",
  },
  {
    question: "एन्क्रिप्शन कितना मज़बूत है?",
    answer:
      "AES-256 (PDF revision 6), मौजूदा मानक, पूरी तरह आपके ब्राउज़र में। पासवर्ड और फ़ाइल आपके डिवाइस से बाहर नहीं जाते। मज़बूती पासवर्ड पर भी निर्भर है: छोटा कोड अनुमान से टूट सकता है, लंबा वाक्यांश व्यावहारिक रूप से नहीं। पासवर्ड भूल गए तो PDF नहीं खुलेगी — हम भी उसे वापस नहीं ला सकते।",
  },
  {
    question: "क्या PDF का पासवर्ड हटा सकते हैं?",
    answer:
      "हाँ, अगर आपको पता हो: \"मुझे पता पासवर्ड हटाएँ\" चुनें, मौजूदा पासवर्ड डालें और बिना पासवर्ड वाली प्रति डाउनलोड करें। यह टूल अनजान पासवर्ड नहीं तोड़ सकता। जन्मतिथि पासवर्ड वाली बैंक स्टेटमेंट जैसी PDF के लिए यही काम आता है — अपनी प्रति खोलकर फिर यहाँ जोड़ें या बदलें।",
  },
  {
    question: "क्या पासवर्ड वाली PDF फ़ॉर्म अपलोड में चलेगी?",
    answer:
      "आमतौर पर नहीं: ज़्यादातर पोर्टल एन्क्रिप्ट की गई PDF रिजेक्ट करते हैं क्योंकि उनका सिस्टम उसे खोल नहीं सकता। ईमेल या रखने के लिए PDF सुरक्षित करें; पोर्टल पर बिना पासवर्ड वाली प्रति अपलोड करें।",
  },
  {
    question: "क्या मेरे दस्तावेज़ या पासवर्ड अपलोड होते हैं? कोई सीमा?",
    answer:
      "नहीं। एन्क्रिप्शन और पासवर्ड हटाना आपके ब्राउज़र में होता है; पासवर्ड कहीं भेजा या रखा नहीं जाता। सीमा: 100 MB और 500 पेज। डिजिटल हस्ताक्षर वाली PDF फिर से सेव न करें — नई फ़ाइल में हस्ताक्षर मान्य नहीं रहेगा।",
  },
];

const howToSteps: string[] = [
  "अपनी PDF चुनें या खींचकर छोड़ें।",
  "\"पासवर्ड लगाएँ\" या \"मुझे पता पासवर्ड हटाएँ\" चुनें।",
  "पासवर्ड लिखें (लगाते समय दो बार), और प्रिंट/कॉपी अनुमति तय करें।",
  "सुरक्षित करें या पासवर्ड हटाएँ, फिर नई PDF डाउनलोड करके जाँच लें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF पर AES-256 पासवर्ड लगाएँ — या पता पासवर्ड हटाएँ — फ़ाइल या पासवर्ड कहीं अपलोड किए बिना।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ और पासवर्ड कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              सैलरी स्लिप, बैंक स्टेटमेंट या ID स्कैन साधारण PDF में ईमेल करने का मतलब है कि
              फ़ाइल जिस किसी के पास हो, उसके लिए वह खुल जाएगी। यह टूल AES-256 एन्क्रिप्शन से असली खोलने
              का पासवर्ड लगाता है, पूरी तरह आपके ब्राउज़र में — अपलोड वाली साइटों से अलग,
              दस्तावेज़ और पासवर्ड दोनों आपके डिवाइस से बाहर नहीं जाते। पासवर्ड फ़ाइल से अलग
              माध्यम से भेजें, और याद रखें: भूला हुआ PDF पासवर्ड वापस नहीं मिलता।
            </p>
            <p>
              उल्टा भी होता है: बैंक स्टेटमेंट जैसी PDF अक्सर जन्मतिथि पासवर्ड के साथ आती हैं
              और पोर्टल उन्हें रिजेक्ट करते हैं। पासवर्ड पता हो तो यहाँ हटाएँ, फिर{" "}
              <Link href="/hi/tools/merge-pdf" className="text-blue-600 underline dark:text-blue-400">PDF जोड़ें</Link>,{" "}
              <Link href="/hi/tools/crop-pdf" className="text-blue-600 underline dark:text-blue-400">क्रॉप करें</Link> या{" "}
              <Link href="/hi/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">KB तक छोटा करें</Link>।
              वॉटरमार्क सुरक्षा नहीं है — उसके लिए{" "}
              <Link href="/hi/tools/watermark-pdf" className="text-blue-600 underline dark:text-blue-400">Watermark PDF</Link>{" "}
              और उसकी सीमाएँ देखें। बाकी सब{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF टूल</Link>{" "}
              पर है।
            </p>
          </>
        }
      >
        <ProtectPdf lang="hi" />
      </HindiToolPage>
    </>
  );
}
