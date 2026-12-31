import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { pdfToolsHinglish } from "@/lib/hinglish";
import { PdfTools } from "@/components/tools/PdfTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/pdf-tools";
const path = `/hi${englishPath}`;
const title = "PDF टूल — जोड़ें, अलग करें, छोटा करें";
const metaDescription =
  "PDF जोड़ें, अलग करें, KB सीमा तक छोटा करें, फ़ोटो से PDF बनाएँ या optimize करें — मुफ़्त, आपके ब्राउज़र में, दस्तावेज़ अपलोड नहीं होते।";

export const metadata: Metadata = buildMetadata({
  title: "PDF टूल मुफ़्त — Merge, Split, Compress PDF",
  description: metaDescription,
  path,
  keywords: ["pdf jodein hindi", "pdf merge hindi", "pdf split hindi", "pdf size kam kare"],
});

const faqs: FaqItem[] = [
  {
    question: "PDF फ़ाइलें कैसे जोड़ूँ?",
    answer:
      "PDF जोड़ें चुनें और किसी भी क्रम में फ़ाइलें जोड़ें — और जोड़ने से सूची कभी बदली नहीं जाती। खींचकर या ↑ ↓ से क्रम बदलें, पेज हटाने या घुमाने के लिए पेज चिप टैप करें, फिर एक जुड़ी हुई PDF डाउनलोड करें।",
  },
  {
    question: "PDF अलग करना कैसे काम करता है?",
    answer:
      "PDF अलग करें चुनें, एक फ़ाइल चुनें, फिर पेज चिप टैप करें, 1-3, 5 जैसे पेज लिखें, रेंज से अलग करें (1-3; 4-6) या हर N पेज पर अलग करें।",
  },
  {
    question: "क्या Optimize से मेरी PDF छोटी होगी?",
    answer:
      "अक्सर, टेक्स्ट से बनी PDF के लिए — जैसे दस्तावेज़ print या export करके बनी PDF। यह फ़ाइल को ज़्यादा compact तरीके से फिर बनाता है, दिखने में कुछ नहीं बदलता। यह फ़ोटो को फिर छोटा नहीं करता, इसलिए स्कैन की हुई PDF मुश्किल से छोटी होती है। टूल पहले और बाद का साइज़ दिखाता है, ताकि जो छोटी हो वही रख सकें।",
  },
  {
    question: "भरने वाले फ़ॉर्म और डिजिटल हस्ताक्षर का क्या होता है?",
    answer:
      "Optimize फ़ॉर्म फ़ील्ड और उनकी भरी जानकारी रखता है। जोड़ना और अलग करना भरने वाले फ़ील्ड आगे नहीं ले जा सकता, इसलिए टूल चेतावनी देता है; पहले फ़ॉर्म भरकर सेव कर लें। डिजिटल हस्ताक्षर वाली PDF में कोई भी बदलाव हस्ताक्षर को अमान्य कर देता है, इसलिए हस्ताक्षर वाली मूल फ़ाइल जहाँ चाहिए वहाँ रखें।",
  },
  {
    question: "क्या पासवर्ड वाली PDF इस्तेमाल कर सकते हैं?",
    answer:
      "सीधे नहीं। पासवर्ड से अपने PDF रीडर में खोलें, फिर Print to PDF से (या पासवर्ड हटाकर) बिना पासवर्ड वाली कॉपी सेव करें और वही यहाँ इस्तेमाल करें।",
  },
  {
    question: "क्या मेरी PDF कहीं अपलोड होती है?",
    answer:
      "नहीं। प्रोसेसिंग पूरी तरह आपके ब्राउज़र में होती है, इसलिए बैंक स्टेटमेंट, ID स्कैन और फ़ॉर्म आपके डिवाइस पर रहते हैं।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiPdfToolsPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF जोड़ें, अलग करें, KB तक छोटा करें, फ़ोटो से PDF बनाएँ और optimize करें — निजी तौर पर, आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-pdf-tools"
              heading="PDF kaise jodein: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab."
              items={pdfToolsHinglish()}
            />
            <h2 className={h2}>रोज़ के PDF काम, दस्तावेज़ अपलोड किए बिना</h2>
            <p>
              बिल या सर्टिफिकेट एक फ़ाइल में जोड़ें, फ़ॉर्म जितने पेज माँगता है उतने ही निकालें, या दूसरे ऐप से export
              की हुई PDF ठीक करें। PDF में अक्सर संवेदनशील जानकारी होती है, इसलिए यहाँ सब कुछ आपके डिवाइस पर होता है
              और कुछ भी सर्वर पर नहीं भेजा जाता।
            </p>
            <p>
              अपलोड सीमा के लिए स्कैन की हुई PDF छोटी करनी है? ऊपर Compress to KB तरीका इस्तेमाल करें (या अलग{" "}
              <Link href="/hi/tools/compress-pdf" className={link}>
                PDF छोटा करें — KB तक, मुफ़्त
              </Link>{" "}
              पेज): यह स्कैन फ़ोटो को 100/200/500 KB की ओर छोटा करता है और सीमा तक न पहुँचे तो साफ़ बता देता है।
              एक फ़ोटो के लिए{" "}
              <Link href="/hi/tools/compress-image-to-kb" className={link}>
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              आमतौर पर बेहतर काम करता है।
            </p>
            <p>
              यह पेज all-in-one hub है: जोड़ना, अलग करना, छोटा करना, Image से PDF और optimize एक
              ही जगह, तरीका बदलकर। नीचे के अलग-अलग पेज वही निजी टूल एक काम पर केंद्रित करके चलाते
              हैं — जिस पर भी पहुँचें, दस्तावेज़ आपके डिवाइस पर ही रहते हैं। काग़ज़ के दस्तावेज़ पहले
              स्कैन करने हैं?{" "}
              <Link href="/hi/tools/document-scanner" className={link}>डॉक्यूमेंट स्कैनर</Link>{" "}
              हर पेज को सीधा और साफ़ करके PDF बनाता है।
            </p>
            <h2 className={h2}>आपको कौन सा PDF टूल चाहिए?</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>कई से एक फ़ाइल:</strong> जोड़ें — जैसे सर्टिफिकेट और ID स्कैन उसी एक PDF में जो ऑनलाइन फ़ॉर्म
                माँगता है, फ़ॉर्म के बताए क्रम में।
              </li>
              <li>
                <strong>सिर्फ़ कुछ पेज:</strong> अलग करें — पूरा दस्तावेज़ भेजे बिना स्टेटमेंट का पेज 2 भेजें।
              </li>
              <li>
                <strong>फ़ाइल बहुत बड़ी:</strong> फ़ॉर्म सीमा वाली स्कैन PDF के लिए KB तक छोटा करना; टेक्स्ट PDF
                (Word, Excel या ब्राउज़र से export) के लिए optimize।
              </li>
              <li>
                <strong>टेढ़े पेज:</strong>{" "}
                <Link href="/hi/tools/rotate-pdf" className={link}>
                  PDF पेज घुमाएँ
                </Link>{" "}
                सिर्फ़ गलत पेजों को 90° या 180° घुमाता है, क्वालिटी छुए बिना।
              </li>
              <li>
                <strong>चौड़े स्कैन किनारे:</strong>{" "}
                <Link href="/hi/tools/crop-pdf" className={link}>
                  PDF क्रॉप करें
                </Link>{" "}
                सभी या चुने पेजों के किनारे काटता है (कटा हिस्सा छिपता है, मिटता नहीं)।
              </li>
              <li>
                <strong>संवेदनशील दस्तावेज़:</strong>{" "}
                <Link href="/hi/tools/protect-pdf" className={link}>
                  PDF पर पासवर्ड लगाएँ
                </Link>{" "}
                आपके ब्राउज़र में AES-256 पासवर्ड लगाता है, या पता पासवर्ड हटाता है।
              </li>
              <li>
                <strong>रिपोर्ट पूरी करना:</strong>{" "}
                <Link href="/hi/tools/add-page-numbers" className={link}>
                  पेज नंबर लगाएँ
                </Link>{" "}
                (कवर पेज छोड़कर, रोमन नंबर के साथ) और{" "}
                <Link href="/hi/tools/watermark-pdf" className={link}>
                  DRAFT वॉटरमार्क
                </Link>{" "}
                लगाएँ — सिर्फ़ दिखने के लिए, सुरक्षा के लिए नहीं।
              </li>
              <li>
                <strong>सिर्फ़ फ़ोटो:</strong>{" "}
                <Link href="/hi/tools/image-to-pdf" className={link}>
                  JPG PNG से PDF बनाएँ मुफ़्त, अपलोड नहीं
                </Link>{" "}
                JPG/PNG दस्तावेज़ फ़ोटो को आपके क्रम में एक A4 PDF में रखता है।
              </li>
            </ul>
            <p>
              एक ही काम करना है? अलग{" "}
              <Link href="/hi/tools/merge-pdf" className={link}>
                PDF जोड़ें
              </Link>{" "}
              और{" "}
              <Link href="/hi/tools/split-pdf" className={link}>
                PDF अलग करें
              </Link>{" "}
              पेज वही निजी टूल बिना तरीका बदले चलाते हैं।
            </p>
          </>
        }
      >
        <PdfTools lang="hi" />
      </HindiToolPage>
    </>
  );
}
