import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { PdfTools } from "@/components/tools/PdfTools";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/split-pdf";
const path = `/hi${englishPath}`;
const title = "PDF अलग करें मुफ़्त (Split PDF), अपलोड नहीं";
const metaDescription = "PDF से पेज निकालें: पेज टैप करें, रेंज लिखें या हर N पेज पर अलग करें। मुफ़्त, बिना साइन-अप, ब्राउज़र में ही — अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["pdf split hindi", "pdf page nikalein", "split pdf online hindi"],
});

const faqs: FaqItem[] = [
  { question: "PDF से पेज कैसे निकालूँ?", answer: "PDF चुनें, फिर पेज चिप टैप करें या 1-3, 5 जैसा लिखें — दोनों साथ-साथ बदलते हैं। हर रेंज की अलग फ़ाइल (1-3; 4-6) या हर N पेज पर अलग करना भी चुन सकते हैं।" },
  { question: "कई पेज एक ही PDF में मिल सकते हैं?", answer: "हाँ। ‘चुने गए पेज एक ही PDF में रखें’ वाला विकल्प चुनें।" },
  { question: "क्या मेरे दस्तावेज़ अपलोड होते हैं?", answer: "नहीं। अलग करना पूरी तरह आपके ब्राउज़र में होता है।" },
  { question: "PDF को अलग-अलग पेजों में कैसे बाँटें?", answer: "पेज वाले बॉक्स में all लिखें। दस्तावेज़ का हर पेज अपनी अलग एक-पेज PDF बन जाएगा, ताकि सिर्फ़ ज़रूरी पेज रखें या भेजें।" },
  { question: "भरने वाले फ़ॉर्म और digital signature का क्या होगा?", answer: "भरने वाले फ़ॉर्म फ़ील्ड निकाले गए पेज में साथ नहीं जा सकते, इसलिए वे हों तो टूल चेतावनी देता है — फ़ॉर्म पहले भरकर सेव करें। निकाले गए पेजों पर मूल PDF का digital signature भी नहीं रहता, इसलिए जहाँ ज़रूरी हो हस्ताक्षर वाला मूल रखें।" },
  { question: "पासवर्ड वाली PDF अलग कर सकते हैं?", answer: "सीधे नहीं। पासवर्ड से खोलकर Print to PDF से बिना पासवर्ड वाली कॉपी सेव करें और वही अलग करें।" },
];

const howToSteps: string[] = [
  "PDF चुनें — पेज संख्या और पेज चिप्स दिखेंगे।",
  "पेज टैप करें, रेंज लिखें, या हर N पेज चुनें।",
  "PDF अलग करें दबाकर नतीजा डाउनलोड करें।"
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="PDF से ज़रूरी पेज निकालें — निजी तौर पर, आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="PDF का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={<p>फ़ॉर्म अक्सर एक खास पेज माँगता है — मार्कशीट, पता प्रमाण या घोषणा। पेज चिप टैप करके सिर्फ़ वही पेज निकालें; बाकी दस्तावेज़ निजी रहता है। निकाली फ़ाइल सीमा से बड़ी हो तो PDF छोटा करें; फ़ाइलें जोड़नी हों तो PDF जोड़ें इस्तेमाल करें।</p>}
      >
        <PdfTools fixedMode="split" lang="hi" />
      </HindiToolPage>
    </>
  );
}
