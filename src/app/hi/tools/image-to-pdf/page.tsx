import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/image-to-pdf";
const path = `/hi${englishPath}`;
const title = "Image से PDF बनाएँ";
const metaDescription = "JPG/PNG फ़ोटो और स्कैन को एक PDF में बदलें: A4, Letter या तस्वीर के अनुसार, क्रम बदलें, घुमाएँ। अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["image to pdf hindi", "photo se pdf", "jpg to pdf hindi", "scan pdf banayein"],
});

const faqs: FaqItem[] = [
  { question: "दस्तावेज़ों की फ़ोटो को एक PDF कैसे बनाऊँ?", answer: "JPG या PNG फ़ोटो जोड़ें, खींचकर या ↑ ↓ से फ़ॉर्म के क्रम में रखें, टेढ़े पेज घुमाएँ और PDF बनाएँ दबाएँ। हर तस्वीर एक पेज बनेगी।" },
  { question: "A4, Letter या तस्वीर के अनुसार — क्या चुनूँ?", answer: "भारतीय फ़ॉर्म और प्रिंट के लिए A4 ठीक है। Letter अमेरिकी साइज़ है। 'तस्वीर के अनुसार' में पेज ठीक तस्वीर के आकार का होता है।" },
  { question: "HEIC या WebP फ़ोटो चलेंगी?", answer: "HEIC (iPhone) फ़ोटो सीधे चलती है — जोड़ते समय वह आपके डिवाइस पर JPG में बदल जाती है। WebP को पहले image format converter से JPG में बदलना होगा।" },
  { question: "क्या मेरी फ़ोटो अपलोड होती हैं?", answer: "नहीं। PDF पूरी तरह आपके ब्राउज़र में बनता है।" },
];

const howToSteps: string[] = [
  "JPG/PNG फ़ोटो या स्कैन जोड़ें — और फ़ाइलें कभी भी जोड़ सकते हैं।",
  "खींचकर या ↑ ↓ से क्रम रखें; टेढ़े पेज ↻ से घुमाएँ।",
  "A4, दिशा और किनारा चुनकर PDF बनाएँ दबाएँ।"
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="दस्तावेज़ों की फ़ोटो और स्कैन को एक PDF में बदलें — निजी तौर पर, आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={<p>ऑनलाइन फ़ॉर्म एक PDF माँगता है, पर दस्तावेज़ फ़ोन की फ़ोटो होते हैं। यहाँ तस्वीरें जोड़कर एक A4 PDF डाउनलोड करें — सर्टिफिकेट और ID स्कैन सर्वर पर नहीं जाते। साइज़ सीमा से ज़्यादा हो तो PDF Compress करें।</p>}
      >
        <PdfTools fixedMode="images" lang="hi" />
      </HindiToolPage>
    </>
  );
}
