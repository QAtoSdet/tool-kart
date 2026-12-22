import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { unitHinglish } from "@/lib/hinglish";
import { UnitConverter, type UnitLabels } from "@/components/tools/UnitConverter";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
// Unit names stay in English where that is how they appear on land records/deeds.
const englishPath = "/tools/unit-converter";
const path = `/hi${englishPath}`;
const title = "यूनिट कन्वर्टर — बीघा, कट्ठा, गुंठा, एकड़";
const metaDescription =
  "मुफ़्त यूनिट कन्वर्टर हिंदी में: लंबाई, वज़न, क्षेत्रफल (राज्य के हिसाब से बीघा, कट्ठा, गुंठा, एकड़, हेक्टेयर), तापमान, आयतन, गति और डेटा।";

export const metadata: Metadata = buildMetadata({
  title: "यूनिट कन्वर्टर — बीघा कट्ठा गुंठा एकड़",
  description: metaDescription,
  path,
  keywords: ["unit converter in hindi", "1 bigha kitna square feet", "1 guntha kitna square feet", "square feet to square metre", "ज़मीन नाप कैलकुलेटर"],
});

const labels: UnitLabels = {
  category: "श्रेणी", from: "से", to: "में",
  valueToConvert: "बदलने का मान", convertedResult: "बदला हुआ नतीजा",
  swapUnits: "यूनिट बदलें (swap)", copyConverted: "नतीजा कॉपी करें", copied: "कॉपी हो गया!",
  precision: "दशमलव स्थान", precisionAuto: "अपने-आप", decimals: "दशमलव",
  allUnits: "हर यूनिट में", unit: "यूनिट",
  landWarning: "बीघा और कट्ठा जैसी ज़मीन की इकाइयाँ पूरे भारत में एक जैसी नहीं होतीं — राज्य और कभी-कभी ज़िले के हिसाब से बदलती हैं। अपने ज़मीन के काग़ज़ से मेल खाता राज्य वाला विकल्प चुनें और ख़रीद या रजिस्ट्री से पहले स्थानीय भूमि अभिलेख कार्यालय से पक्का करें।",
  sources: "ज़मीन इकाइयों के स्रोत (अंग्रेज़ी में)",
  categoryNames: {
    length: "लंबाई", weight: "वज़न", area: "क्षेत्रफल / ज़मीन", volume: "आयतन",
    speed: "गति", data: "डेटा स्टोरेज", time: "समय", temperature: "तापमान",
  },
};

const faqs: FaqItem[] = [
  {
    question: "1 बीघा में कितने स्क्वायर फ़ीट होते हैं?",
    answer: "राज्य पर निर्भर है: पश्चिम बंगाल में 1 बीघा = 14,400 स्क्वायर फ़ीट, राजस्थान के शाहजहानी जरीब में 27,225 और गंतरी जरीब में 17,424, हरियाणा के पुराने (बंदोबस्त से पहले के) रिकॉर्ड में 9,075। ऊपर Area श्रेणी में अपने राज्य वाला बीघा चुनें।",
  },
  {
    question: "1 गुंठा कितना होता है?",
    answer: "महाराष्ट्र/कर्नाटक में 1 गुंठा = 1,089 स्क्वायर फ़ीट और 40 गुंठा = 1 एकड़। यह 1 are (100 वर्ग मीटर) से थोड़ा बड़ा होता है — दोनों को बराबर न समझें।",
  },
  {
    question: "स्क्वायर फ़ीट को स्क्वायर मीटर में कैसे बदलें?",
    answer: "ऊपर क्षेत्रफल श्रेणी चुनें — यह स्क्वायर फ़ीट से स्क्वायर मीटर पर खुलती है। मान डालते ही नतीजा और हर यूनिट की तालिका दिख जाती है।",
  },
  {
    question: "कट्ठा हर जगह बराबर होता है क्या?",
    answer: "नहीं। यहाँ पश्चिम बंगाल का कट्ठा (720 स्क्वायर फ़ीट) दिया है। बिहार/UP आदि में कट्ठे का मान अलग हो सकता है — अपने काग़ज़ की इकाई स्थानीय कार्यालय से पक्की करें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiUnitConverterPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="लंबाई, वज़न, ज़मीन का क्षेत्रफल, तापमान, आयतन, गति, डेटा और समय — मान डालते ही नतीजा हर यूनिट में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "कन्वर्टर", href: "/converters" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-unit"
              heading="Bigha, guntha kitna hota hai: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke converter se mel khaata hai."
              items={unitHinglish()}
            />
            <h2 className={h2}>ज़मीन की इकाइयाँ राज्य के हिसाब से</h2>
            <p>
              एकड़ और हेक्टेयर हर जगह बराबर होते हैं, पर बीघा और कट्ठा नहीं। इसीलिए यहाँ हर ज़मीन
              इकाई के साथ उसका राज्य लिखा है और स्रोत भी दिए हैं। अपने ख़तौनी/बैनामा में लिखी इकाई
              और क्षेत्रफल ही मान्य है — संदेह हो तो तहसील/भूमि अभिलेख कार्यालय से पक्का करें।
            </p>
            <h2 className={h2}>उदाहरण</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>फ़्लैट: 1,000 स्क्वायर फ़ीट = लगभग 92.90 वर्ग मीटर = लगभग 111.11 वर्ग गज।</li>
              <li>महाराष्ट्र प्लॉट: 10 गुंठा = 10,890 स्क्वायर फ़ीट = चौथाई एकड़ (40 गुंठा = 1 एकड़)।</li>
              <li>पश्चिम बंगाल: 1 बीघा = 20 कट्ठा = 14,400 स्क्वायर फ़ीट — राजस्थान का बीघा इससे बड़ा होता है।</li>
            </ul>
            <p>
              प्रतिशत का हिसाब भी चाहिए?{" "}
              <Link href="/hi/tools/percentage-calculator" className="text-blue-600 underline dark:text-blue-400">
                प्रतिशत कैलकुलेटर हिंदी में
              </Link>{" "}
              देखें।
            </p>
          </>
        }
      >
        <UnitConverter labels={labels} />
      </HindiToolPage>
    </>
  );
}
