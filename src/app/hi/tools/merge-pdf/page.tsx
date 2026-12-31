import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/merge-pdf";
const path = `/hi${englishPath}`;
const title = "PDF जोड़ें मुफ़्त (Merge PDF), अपलोड नहीं";
const metaDescription = "कई PDF को एक फ़ाइल में जोड़ें: क्रम बदलें, पेज हटाएँ या घुमाएँ। मुफ़्त, बिना साइन-अप, ब्राउज़र में ही — दस्तावेज़ अपलोड नहीं होते।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf merge hindi", "pdf jodein", "merge pdf online hindi", "pdf ek file mein"],
});

const faqs: FaqItem[] = [
  { question: "PDF फ़ाइलें एक में कैसे जोड़ूँ?", answer: "PDF जोड़ें — एक साथ या एक-एक करके; और फ़ाइलें जोड़ने से सूची बदली नहीं जाती। खींचकर या ↑ ↓ बटन से क्रम बदलें, पेज हटाने के लिए पेज चिप टैप करें, टेढ़े पेज घुमाएँ, फिर PDF जोड़ें बटन दबाएँ।" },
  { question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?", answer: "नहीं। जोड़ना पूरी तरह आपके डिवाइस पर होता है, इसलिए बैंक स्टेटमेंट, ID स्कैन और सर्टिफिकेट निजी रहते हैं।" },
  { question: "पासवर्ड वाली PDF जोड़ सकते हैं?", answer: "सीधे नहीं। पासवर्ड से खोलकर Print to PDF से बिना पासवर्ड वाली कॉपी सेव करें और वही जोड़ें।" },
  { question: "जोड़ी हुई PDF का क्रम कैसे तय करें?", answer: "फ़ाइल को खींचकर नई जगह ले जाएँ, या उसके ↑ ↓ बटन इस्तेमाल करें (keyboard से भी चलता है)। नंबर वाली सूची में जोड़ने का क्रम हमेशा दिखता है — हर फ़ाइल के पेज और साइज़ के साथ, और जोड़ने से पहले कुल पेज/साइज़ भी।" },
  { question: "फ़ाइल साइज़ या PDF की संख्या की कोई सीमा है?", answer: "सीमा सिर्फ़ आपके डिवाइस की मेमोरी है, क्योंकि जोड़ना सर्वर पर नहीं, आपके ब्राउज़र में होता है। बहुत बड़े स्कैन धीमे हो सकते हैं, पर कुछ अपलोड नहीं होता और कोई वॉटरमार्क नहीं लगता।" },
  { question: "भरने वाले फ़ॉर्म और digital signature का क्या होगा?", answer: "भरने वाले फ़ॉर्म फ़ील्ड जोड़ने पर साथ नहीं जा सकते, इसलिए फ़ाइल में वे हों तो टूल चेतावनी देता है — फ़ॉर्म पहले भरकर सेव करें। Digital signature वाली PDF को जोड़कर दोबारा लिखने पर वह signature नहीं रहता, इसलिए जहाँ ज़रूरी हो हस्ताक्षर वाला मूल रखें।" },
];

const howToSteps: string[] = [
  "PDF फ़ाइलें जोड़ें — एक साथ या एक-एक करके।",
  "खींचकर या ↑ ↓ से क्रम बदलें; पेज हटाने के लिए चिप टैप करें।",
  "कुल पेज और साइज़ देखें, फिर PDF जोड़ें दबाकर डाउनलोड करें।"
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF फ़ाइलों को एक दस्तावेज़ में जोड़ें — निजी तौर पर, आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={<p>सर्टिफिकेट, मार्कशीट या आवेदन के पेज एक फ़ाइल में जोड़ें — फ़ॉर्म जिस क्रम में माँगता है उसी क्रम में। सब कुछ आपके डिवाइस पर होता है; कुछ भी सर्वर पर नहीं भेजा जाता और कोई वॉटरमार्क नहीं लगता। फ़ोटो से PDF बनाना हो तो Image से PDF, और फ़ाइल सीमा से बड़ी हो तो PDF छोटा करें।</p>}
      >
        <PdfTools fixedMode="merge" lang="hi" />
      </HindiToolPage>
    </>
  );
}
