import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { CropPdf } from "@/components/tools/PdfEditTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/crop-pdf";
const path = `/hi${englishPath}`;
const title = "PDF क्रॉप करें — Crop PDF मुफ़्त";
const metaDescription =
  "PDF के पेजों के किनारे क्रॉप करें: स्कैन के सफ़ेद किनारे, हेडर-फ़ुटर छिपाएँ (क्रॉप छिपाता है, मिटाता नहीं), सभी पेज या सिर्फ़ कुछ, झलक के साथ। अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["crop pdf hindi", "pdf crop kare", "pdf ke kinare kaate", "scan pdf crop"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF कैसे क्रॉप करूँ?",
    answer:
      "PDF चुनें (या खींचकर छोड़ें, या पेस्ट करें), प्रीसेट चुनें या बाएँ/दाएँ/ऊपर/नीचे काटने का प्रतिशत तय करें, सभी पेज या 1-3, 5 जैसी रेंज चुनें, झलक का फ्रेम देखें, फिर क्रॉप की गई PDF बनाकर डाउनलोड करें।",
  },
  {
    question: "क्या क्रॉप से कटा हिस्सा मिट जाता है?",
    answer:
      "नहीं — यह ज़रूरी है। क्रॉप पेज का crop box तय करता है, जिससे कटा हिस्सा रीडर और प्रिंट में छिप जाता है, लेकिन वह फ़ाइल के अंदर फिर भी हो सकता है और दूसरे टूल से वापस मिल सकता है। हस्ताक्षर, खाता नंबर या कोई गुप्त जानकारी छिपाने के लिए क्रॉप न इस्तेमाल करें; उसके लिए redaction (जानकारी स्थायी रूप से मिटाना) चाहिए — क्रॉप वह नहीं है, और यह टूल redaction नहीं करता।",
  },
  {
    question: "क्या सिर्फ़ कुछ पेज क्रॉप हो सकते हैं?",
    answer:
      "हाँ। पेज वाला खाना खाली छोड़ें तो सभी पेज, या 1-3, 5, 8-10 जैसी रेंज लिखें। चुने पेजों पर एक जैसे मार्जिन लगेंगे; दूसरे पेजों के लिए अलग मार्जिन से फिर चलाएँ।",
  },
  {
    question: "मेरे स्कैन में चौड़े सफ़ेद किनारे हैं, क्या सेटिंग रखूँ?",
    answer:
      "स्कैन किनारे वाले प्रीसेट (हर ओर 8%) से शुरू करें और झलक देखते हुए स्लाइडर बदलें। दस्तावेज़ टेढ़ा है तो पहले उसे घुमाएँ ताकि मार्जिन दिखने के हिसाब से लगें।",
  },
  {
    question: "क्या मेरे दस्तावेज़ अपलोड होते हैं? कोई सीमा?",
    answer:
      "नहीं। सब कुछ आपके ब्राउज़र में होता है — सर्टिफिकेट और ID स्कैन आपके डिवाइस से बाहर नहीं जाते। सीमा: 100 MB और 500 पेज। क्वालिटी वही रहती है; साइज़ छोटी करनी हो तो बाद में PDF छोटा करें — KB तक, मुफ़्त।",
  },
];

const howToSteps: string[] = [
  "PDF चुनें, खींचकर छोड़ें या पेस्ट करें — पहले पेज की झलक दिखेगी।",
  "प्रीसेट चुनें या हर ओर काटने का प्रतिशत तय करें; नीला फ्रेम देखें।",
  "सभी पेज चुनें या पेज रेंज लिखें, फिर क्रॉप की गई PDF बनाएँ।",
  "डाउनलोड करें और कहीं जमा करने से पहले एक-दो पेज देख लें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF पेजों के किनारे काटें — स्कैन के सफ़ेद किनारे, हेडर, फ़ुटर — सभी पेज या सिर्फ़ कुछ, निजी तौर पर आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              स्कैन की PDF में अक्सर चौड़े सफ़ेद किनारे, किनारों पर स्कैनर की परछाई, या हर
              पेज पर हेडर-फ़ुटर होता है जो नहीं चाहिए। यह टूल हर ओर से प्रतिशत काटता है —
              सभी पेजों पर एक जैसे मार्जिन, या सिर्फ़ लिखी रेंज पर — झलक के फ्रेम के साथ, ताकि
              डाउनलोड से पहले दिखे कि क्या कटेगा। पेज फिर से नहीं बनते, इसलिए टेक्स्ट
              selectable रहता है, क्वालिटी वही रहती है और दस्तावेज़ आपके डिवाइस से बाहर नहीं
              जाता।
            </p>
            <p>
              एक ईमानदार चेतावनी: क्रॉप कटा हिस्सा <strong>छिपाता</strong> है, मिटाता नहीं।
              छिपा हिस्सा फ़ाइल में फिर भी हो सकता है, इसलिए हस्ताक्षर या खाता नंबर छिपाने के
              लिए क्रॉप न करें — उसके लिए redaction (जानकारी स्थायी रूप से मिटाना) चाहिए,
              जो क्रॉप नहीं है और यह टूल नहीं करता। टेढ़े स्कैन के लिए पहले{" "}
              <Link href="/hi/tools/rotate-pdf" className="text-blue-600 underline dark:text-blue-400">PDF घुमाएँ</Link>,
              फ़ॉर्म सीमा के लिए{" "}
              <Link href="/hi/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">PDF छोटा करें — KB तक, मुफ़्त</Link>,
              और भेजने से पहले पासवर्ड के लिए{" "}
              <Link href="/hi/tools/protect-pdf" className="text-blue-600 underline dark:text-blue-400">Protect PDF</Link>।
              बाकी सब{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">PDF टूल</Link>{" "}
              पर है।
            </p>
          </>
        }
      >
        <CropPdf lang="hi" />
      </HindiToolPage>
    </>
  );
}
