import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { AttendanceCalculator, type AttendanceLabels } from "@/components/tools/AttendanceCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval; not native-reviewed.
const englishPath = "/tools/attendance-calculator";
const path = `/hi${englishPath}`;
const title = "Attendance कैलकुलेटर — 75% के लिए कितनी क्लास?";
const metaDescription = "मुफ़्त attendance कैलकुलेटर हिंदी में: आपकी attendance %, 75% के लिए कितनी क्लास और जानी हैं, कितनी छोड़ सकते हैं, बची क्लासों का पूरा प्लान। बिना साइन-अप।";
export const metadata: Metadata = buildMetadata({
  title: "Attendance कैलकुलेटर — 75% कितनी क्लास, मुफ़्त",
  description: metaDescription, path,
  keywords: ["attendance calculator hindi", "75 percent attendance kitni class", "attendance kaise nikale", "kitni class miss kar sakte hain", "college attendance percentage"],
});
const labels: AttendanceLabels = {
  attended: "जितनी क्लास गए", total: "कुल हुई क्लास", target: "टार्गेट attendance (%)",
  remaining: "इस सेमेस्टर में बची क्लास (चाहें तो)", remainingHint: "यह भरने से पता चलेगा बची क्लासों में से कम-से-कम कितनी जाना ज़रूरी है।",
  yourAttendance: "आपकी attendance", above: "आप टार्गेट पर या उससे ऊपर हैं।", below: "आप टार्गेट से नीचे हैं।",
  attendNext: "अगली", canMiss: "आप ज़्यादा-से-ज़्यादा छोड़ सकते हैं",
  remainingPlan: "बची क्लासों में से कम-से-कम जाएँ",
  impossible: "बची क्लासों से यह टार्गेट पूरा नहीं होगा — अपने टीचर/कॉलेज से condonation या medical leave के नियम पूछें।",
  copy: "नतीजा कॉपी करें", copied: "कॉपी हो गया!",
  invalid: "संख्या जाँचें: गए वाली क्लास कुल से ज़्यादा नहीं हो सकती, टार्गेट 1–100% रखें।",
  note: "हिसाब आपके ब्राउज़र में होता है — कुछ अपलोड नहीं होता। आपके कॉलेज का अपना नियम (rounding, condonation, medical leave) ही आख़िर में मान्य होगा।",
  classesWord: "क्लास और जाएँ",
};
const faqs: FaqItem[] = [
  { question: "Attendance percentage कैसे निकलता है?", answer: "Attendance % = जितनी क्लास गए ÷ कुल हुई क्लास × 100। 50 में से 30 क्लास गए तो 60%।" },
  { question: "मेरी attendance 60% है, 75% के लिए कितनी क्लास और जाऊँ?", answer: "50 में से 30 गए हैं तो लगातार अगली 30 क्लास जानी होंगी: 80 में से 60 = ठीक 75%। हर क्लास जाने से कुल भी बढ़ता है, इसलिए जवाब अंदाज़े से बड़ा होता है। ऊपर कैलकुलेटर आपके नंबरों का सही हिसाब देता है।" },
  { question: "75% रहते हुए कितनी क्लास छोड़ सकता हूँ?", answer: "50 में से 45 गए हैं (90%) तो 10 क्लास छोड़ सकते हैं: 60 में से 45 = 75%। सेमेस्टर में बची क्लास पता हों तो वह भी भरें, पूरा प्लान मिल जाएगा।" },
  { question: "क्या हर कॉलेज में 75% attendance ज़रूरी है?", answer: "नहीं। कई विश्वविद्यालय 75% रखते हैं, कुछ 70% या 80%, और condonation/medical leave के नियम अलग होते हैं। ऊपर अपना टार्गेट डालें और अपने कॉलेज का छपा नियम ही मानें — यह टूल सिर्फ़ हिसाब करता है।" },
  { question: "टार्गेट अब पूरा ही न हो तो?", answer: "बची क्लासों से टार्गेट न बने तो कैलकुलेटर साफ़ बता देता है। फिर टीचर या कॉलेज कार्यालय से condonation, medical leave या extra class के बारे में पूछें।" },
];
const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
export default function HindiAttendancePage() {
  return (<>
    <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
    <HindiToolPage title={title} description="आपकी attendance %, 75% के लिए कितनी क्लास और जानी हैं, और कितनी सुरक्षित छोड़ सकते हैं।"
      path={path} englishPath={englishPath} hub={{ name: "कैलकुलेटर", href: "/calculators" }} faqs={faqs}
      explainer={<>
        <h2 className={h2}>75% वाला सवाल, सही हिसाब के साथ</h2>
        <p>परीक्षा से पहले हर विद्यार्थी यही पूछता है: 75% के लिए कितनी क्लास और जाऊँ, या कितनी छोड़ सकता हूँ? पेंच यह है कि हर क्लास जाने से कुल क्लास भी बढ़ती है, इसलिए जवाब अंदाज़े से बड़ा होता है। यह कैलकुलेटर सही हिसाब देता है, और बची क्लास भरने पर पूरा प्लान भी: बची Y क्लासों में से कम-से-कम X जाना है।</p>
        <p>अंकों का प्रतिशत चाहिए तो <Link href="/hi/tools/percentage-calculator" className="text-blue-600 underline dark:text-blue-400">प्रतिशत कैलकुलेटर</Link> देखें। CGPA बदलना है तो <Link href="/hi/tools/cgpa-to-percentage" className="text-blue-600 underline dark:text-blue-400">CGPA कैलकुलेटर</Link> आपके बोर्ड का फ़ॉर्मूला लगाता है।</p>
      </>}>
      <AttendanceCalculator labels={labels} />
    </HindiToolPage>
  </>);
}
