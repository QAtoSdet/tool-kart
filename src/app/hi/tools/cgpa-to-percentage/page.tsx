import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { cgpaHinglish } from "@/lib/hinglish";
import { CgpaCalculator, type CgpaLabels } from "@/components/tools/CgpaCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/cgpa-to-percentage";
const path = `/hi${englishPath}`;
const title = "CGPA से प्रतिशत कैलकुलेटर";
const metaDescription =
  "मुफ़्त CGPA कैलकुलेटर हिंदी में: CBSE (× 9.5), VTU, GTU और Anna University के आधिकारिक फ़ॉर्मूले से प्रतिशत, सेमेस्टर CGPA बिल्डर और टार्गेट SGPA का हिसाब।";

export const metadata: Metadata = buildMetadata({
  title: "CGPA से प्रतिशत — CBSE, VTU, GTU फ़ॉर्मूला",
  description: metaDescription,
  path,
  keywords: ["cgpa से प्रतिशत", "cgpa to percentage in hindi", "8.5 cgpa kitna percent", "cbse cgpa percentage", "semester cgpa kaise nikale"],
});

const labels: CgpaLabels = {
  cgpa: "आपका CGPA (10 में से)", board: "बोर्ड या विश्वविद्यालय",
  customOption: "अन्य — अपने विश्वविद्यालय का फ़ॉर्मूला डालें",
  customHelp: "अपनी मार्कशीट या विश्वविद्यालय के नियमों में छपा फ़ॉर्मूला डालें, (CGPA − घटाएँ) × गुणा के रूप में।",
  subtract: "CGPA से घटाएँ", subtractHint: "न हो तो 0 डालें।", multiply: "गुणा करें",
  equivalent: "बराबर प्रतिशत", source: "स्रोत", copyPercentage: "प्रतिशत कॉपी करें",
  copied: "कॉपी हो गया!", copyLink: "शेयर लिंक कॉपी करें",
  note: "अगर आपकी मार्कशीट या कॉलेज कोई और फ़ॉर्मूला देता है, तो वही मान्य है। स्वायत्त (autonomous) कॉलेजों के अपने नियम हो सकते हैं। यह कैलकुलेटर का नतीजा कोई प्रमाणपत्र नहीं है।",
  reverseHeading: "प्रतिशत से CGPA (उल्टा हिसाब)",
  reverseHelp: "ऊपर चुने बोर्ड के फ़ॉर्मूले को उल्टा लगाता है। प्रतिशत उस फ़ॉर्मूले की अधिकतम सीमा से ऊपर हो तो कैलकुलेटर साफ़ बता देता है।",
  percentage: "आपका प्रतिशत", reverseResult: "बराबर CGPA",
  builderHeading: "सेमेस्टर CGPA बिल्डर (क्रेडिट के हिसाब से)",
  builderHelp: "हर विषय के क्रेडिट और ग्रेड पॉइंट डालें। SGPA = Σ(क्रेडिट × ग्रेड पॉइंट) ÷ Σक्रेडिट; CGPA में हर सेमेस्टर अपने कुल क्रेडिट के भार से जुड़ता है। ग्रेड पॉइंट 10-पॉइंट स्केल पर होते हैं — मार्कशीट पर मिले ग्रेड पॉइंट ही डालें।",
  semester: "सेमेस्टर", subject: "विषय", credits: "क्रेडिट", gradePoint: "ग्रेड पॉइंट",
  addSubject: "विषय जोड़ें", remove: "हटाएँ", addSemester: "सेमेस्टर जोड़ें",
  sgpa: "SGPA", cumulative: "कुल CGPA", totalCredits: "कुल क्रेडिट",
  copyResult: "नतीजा कॉपी करें",
  targetHeading: "टार्गेट CGPA: अगले सेमेस्टर में कितना SGPA चाहिए?",
  targetHelp: "अपना मौजूदा CGPA, पूरे हुए क्रेडिट, टार्गेट और अगले सेमेस्टर के क्रेडिट डालें।",
  currentCgpa: "मौजूदा CGPA", creditsDone: "पूरे हुए क्रेडिट", targetCgpa: "टार्गेट CGPA",
  nextCredits: "अगले सेमेस्टर के क्रेडिट", needed: "अगले सेमेस्टर में चाहिए SGPA",
  alreadyMet: "हिसाब से आपका टार्गेट पहले से पूरा है — अगले सेमेस्टर में 0 आने पर भी आप टार्गेट पर या उससे ऊपर रहेंगे। फिर भी अपने कॉलेज का न्यूनतम SGPA नियम ज़रूर जाँच लें।",
  impossible: "यह टार्गेट अगले सेमेस्टर में पूरे 10 SGPA से भी नहीं मिलेगा। टार्गेट घटाएँ या ज़्यादा सेमेस्टर में बाँटें।",
};

const faqs: FaqItem[] = [
  {
    question: "8.5 CGPA का प्रतिशत कितना होगा?",
    answer: "बोर्ड पर निर्भर है: CBSE में 8.5 × 9.5 = 80.75%, VTU 2022 स्कीम और Anna University में 85%, GTU में (8.5 − 0.5) × 10 = 80%। ऊपर अपना बोर्ड चुनें।",
  },
  {
    question: "CBSE CGPA को प्रतिशत में कैसे बदलें?",
    answer: "CGPA को 9.5 से गुणा करें। जैसे 8.4 CGPA = 79.8%। यह फ़ॉर्मूला CBSE के Circular No. 24 (2010) में दिया गया है और इससे अधिकतम प्रतिशत 95% ही बनता है।",
  },
  {
    question: "सेमेस्टर का SGPA और कुल CGPA कैसे निकलता है?",
    answer: "हर विषय के क्रेडिट × ग्रेड पॉइंट जोड़कर कुल क्रेडिट से भाग दें — यह SGPA है। कुल CGPA में हर सेमेस्टर अपने क्रेडिट के भार से जुड़ता है, साधारण औसत से नहीं। ऊपर बिल्डर यही हिसाब करता है।",
  },
  {
    question: "मेरा विश्वविद्यालय सूची में नहीं है, क्या करूँ?",
    answer: "'अन्य' चुनकर अपनी मार्कशीट या विश्वविद्यालय के नियमों का फ़ॉर्मूला डालें। ज़्यादातर फ़ॉर्मूले (CGPA − संख्या) × गुणक के रूप में होते हैं।",
  },
  { question: "अलग-अलग विश्वविद्यालय अलग प्रतिशत क्यों देते हैं?", answer: "हर बोर्ड या विश्वविद्यालय अपना बदलाव नियम तय करता है। 8.2 CGPA VTU की 2022 योजना में 82% है, पर उसकी 2015–2021 योजनाओं में 74.5% और CBSE फ़ॉर्मूले से 77.9%। हमेशा अपने संस्थान का प्रकाशित फ़ॉर्मूला इस्तेमाल करें।" },
  { question: "मुझ पर कौन-सा VTU फ़ॉर्मूला लागू है?", answer: "यह दाख़िले के साल पर निर्भर है। 2022 योजना के विद्यार्थी, जिनके विषय कोड B से शुरू होते हैं (जैसे BCS301), CGPA × 10 इस्तेमाल करते हैं। पुरानी योजनाएँ, जिनके कोड 18CS32 या 21CS32 जैसे हैं, (CGPA − 0.75) × 10 इस्तेमाल करती हैं।" },
  { question: "प्रतिशत से वापस CGPA कैसे निकालें?", answer: "अपने बोर्ड का फ़ॉर्मूला उल्टा लगाएँ: CBSE CGPA = प्रतिशत ÷ 9.5, GTU CGPA = प्रतिशत ÷ 10 + 0.5। ऊपर वाला उल्टा बॉक्स चुने बोर्ड का इस्तेमाल करता है और प्रतिशत उस फ़ॉर्मूले की अधिकतम सीमा से ऊपर हो तो चेतावनी देता है (CBSE में 95% से ऊपर)।" },
  { question: "लक्ष्य CGPA के लिए अगले सेमेस्टर में कितना SGPA चाहिए?", answer: "चाहिए SGPA = (लक्ष्य CGPA × अगले सेमेस्टर के बाद कुल क्रेडिट − मौजूदा CGPA × पूरे क्रेडिट) ÷ अगले सेमेस्टर के क्रेडिट। ऊपर वाला लक्ष्य प्लानर यह निकालता है और साफ़ बताता है कि लक्ष्य पहले से पक्का है या 10 आने पर भी संभव नहीं।" },
  { question: "क्या मेरा CGPA कहीं सेव होता है?", answer: "नहीं। बदलाव आपके ब्राउज़र में होता है और कुछ भी सर्वर पर नहीं भेजा जाता।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiCgpaPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="अपने बोर्ड या विश्वविद्यालय के आधिकारिक फ़ॉर्मूले से CGPA को प्रतिशत में बदलें, सेमेस्टर-दर-सेमेस्टर CGPA बनाएँ और टार्गेट के लिए चाहिए SGPA जानें।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "कैलकुलेटर", href: "/calculators" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-cgpa"
              heading="CGPA ka percentage: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={cgpaHinglish()}
            />
            <h2 className={h2}>एक CGPA, कई प्रतिशत</h2>
            <p>
              नौकरी, बैंक/PSU परीक्षा और दाख़िले के फ़ॉर्म प्रतिशत माँगते हैं, पर मार्कशीट पर CGPA होता है।
              कोई एक राष्ट्रीय फ़ॉर्मूला नहीं है — हर बोर्ड और विश्वविद्यालय अपना नियम तय करता है। इसलिए
              ऊपर अपना बोर्ड चुनना ज़रूरी है; ग़लत फ़ॉर्मूले से फ़ॉर्म में ग़लत प्रतिशत जा सकता है।
            </p>
            <p>
              सामान्य प्रतिशत का हिसाब चाहिए — अंकों का प्रतिशत या छूट?{" "}
              <Link href="/hi/tools/percentage-calculator" className="text-blue-600 underline dark:text-blue-400">
                प्रतिशत कैलकुलेटर हिंदी में
              </Link>{" "}
              देखें।
            </p>
          </>
        }
      >
        <CgpaCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
