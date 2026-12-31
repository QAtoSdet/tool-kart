import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/compress-pdf";
const path = `/hi${englishPath}`;
const title = "PDF छोटा करें — KB तक, मुफ़्त";
const metaDescription = "मुफ़्त PDF छोटा करें: PDF को 100, 200 या 500 KB फ़ॉर्म सीमा के अंदर करें। स्कैन फ़ोटो छोटी होती हैं, टेक्स्ट selectable रहता है। अपलोड नहीं।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf compress hindi", "pdf size kam karein", "compress pdf 200kb hindi"],
});

const faqs: FaqItem[] = [
  { question: "PDF को 100, 200 या 500 KB कैसे करूँ?", answer: "PDF चुनें, सीमा चुनें (या अपने फ़ॉर्म की सही सीमा लिखें) और छोटा करें दबाएँ। टूल स्कैन फ़ोटो को छोटा करके सीमा में लाता है — या ईमानदारी से बताता है कि नहीं हो सका। 100/200/500 KB सामान्य सीमाएँ हैं; सही आंकड़ा अपने नोटिस में देखें।" },
  { question: "क्या स्कैन किया सर्टिफिकेट पढ़ने योग्य रहेगा?", answer: "पेजों को फ़ोटो नहीं बनाया जाता; सिर्फ़ PDF के अंदर की फ़ोटो छोटी होती हैं, इसलिए टेक्स्ट selectable रहता है। अपलोड से पहले नाम, नंबर और मुहर ज़ूम करके जाँच लें।" },
  { question: "मेरी PDF सीमा तक क्यों नहीं पहुँची?", answer: "कुछ PDF में छोटा करने लायक JPEG स्कैन नहीं होते, या पेज बहुत ज़्यादा होते हैं। टूल सबसे छोटी साइज़ दिखाकर सुझाव देता है — कम resolution पर फिर स्कैन करें, पेज हटाएँ, या JPG से फिर बनाएँ।" },
  { question: "क्या मेरी PDF अपलोड होती है?", answer: "नहीं। छोटा करना पूरी तरह आपके ब्राउज़र में होता है।" },
];

const howToSteps: string[] = [
  "सीमा से बड़ी PDF चुनें।",
  "100, 200 या 500 KB चुनें — या नोटिस की सही सीमा लिखें।",
  "छोटा करें दबाकर पहले/बाद का साइज़ देखें और डाउनलोड करें।"
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF को आपके फ़ॉर्म की KB सीमा के अंदर करें — निजी तौर पर, आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={<p>स्कैन किया सर्टिफिकेट अक्सर कई MB का होता है, जबकि फ़ॉर्म कुछ सौ KB ही लेता है। यह टूल PDF के अंदर की स्कैन फ़ोटो को छोटा करके सीमा में लाता है — 1 KB = 1000 बाइट मानकर, ताकि नतीजा सीमा के अंदर रहे। कुछ भी सर्वर पर नहीं भेजा जाता।</p>}
      >
        <PdfTools fixedMode="compress" lang="hi" />
      </HindiToolPage>
    </>
  );
}
