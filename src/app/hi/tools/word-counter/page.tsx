import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { wordCounterHinglish } from "@/lib/hinglish";
import { WordCounter, type WordLabels } from "@/components/tools/WordCounter";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/word-counter";
const path = `/hi${englishPath}`;
const title = "शब्द और अक्षर गिनें — Word Counter";
const metaDescription =
  "मुफ़्त शब्द गणक हिंदी में: शब्द, अक्षर, वाक्य, keyword density, पढ़ने/बोलने का समय और SMS/X की अक्षर-सीमा। हिंदी (देवनागरी) पाठ सही गिना जाता है।";

export const metadata: Metadata = buildMetadata({
  title: "शब्द गिनें — Hindi Word Counter, अक्षर गणक",
  description: metaDescription,
  path,
  keywords: ["hindi word counter", "shabd gine", "character counter hindi", "keyword density checker"],
});

const labels: WordLabels = {
  placeholder: "अपना पाठ यहाँ लिखें या paste करें…",
  ariaLabel: "गिनने के लिए पाठ",
  words: "शब्द", characters: "अक्षर (कुल)", noSpaces: "बिना खाली जगह",
  visibleChars: "दिखने वाले अक्षर", sentences: "वाक्य", paragraphs: "पैराग्राफ़",
  uniqueWords: "अलग-अलग शब्द", readingTime: "पढ़ने का समय", speakingTime: "बोलने का समय",
  min: "मिनट", sec: "सेकंड",
  avgSentence: "औसत वाक्य", avgWord: "औसत शब्द",
  wordsPerSentence: "शब्द/वाक्य", charsPerWord: "अक्षर/शब्द",
  readability: "पठनीयता (अनुमान)",
  readabilityNote: "Flesch Reading Ease / Flesch–Kincaid grade — ये सूत्र अंग्रेज़ी गद्य के लिए बने हैं, सिर्फ़ अनुमान के तौर पर दिखाए जाते हैं।",
  readingEase: "पढ़ने में आसानी (0–100, ज़्यादा = आसान)",
  gradeLevel: "Grade level (अमेरिकी स्कूल कक्षा)",
  readabilityUnavailable: "पठनीयता अनुमान के लिए कम से कम 10 अंग्रेज़ी शब्द डालें। हिंदी पाठ ऊपर सही गिना जाता है, पर ये अंग्रेज़ी सूत्र उस पर लागू नहीं होते।",
  keywordDensity: "Keyword density",
  keywordNote: "सबसे ज़्यादा दोहराए गए शब्द और दो-शब्द वाले वाक्यांश। अंग्रेज़ी stop words (the, and, of…) हटाए जा सकते हैं; हिंदी शब्द जैसे लिखे हैं वैसे गिने जाते हैं।",
  excludeStopWords: "अंग्रेज़ी stop words हटाएँ",
  phrase: "शब्द / वाक्यांश", count: "संख्या", density: "Density",
  noKeywords: "अभी कोई शब्द दोहराया नहीं गया — कोई शब्द कम से कम दो बार आए तो density दिखेगी।",
  platformLimits: "अक्षर-सीमाएँ",
  overBy: "सीमा से ज़्यादा", left: "बचे हैं",
  caseConverter: "Case बदलें (अंग्रेज़ी)",
  caseModes: { upper: "UPPERCASE", lower: "lowercase", title: "Title Case", sentence: "Sentence case", toggle: "tOGGLE" },
  find: "ढूँढें", replaceWith: "इससे बदलें", replaceAll: "सभी बदलें", replaced: "बदले गए",
  clear: "साफ़ करें", copyText: "पाठ कॉपी करें", copied: "कॉपी हो गया!",
  openTxt: ".txt फ़ाइल खोलें",
  fileError: "यह फ़ाइल पढ़ी नहीं जा सकी। कृपया सादी text (.txt) फ़ाइल चुनें।",
};

const faqs: FaqItem[] = [
  {
    question: "क्या हिंदी (देवनागरी) पाठ सही गिना जाता है?",
    answer:
      "हाँ। शब्द खाली जगह से अलग गिने जाते हैं, दंड (।) वाक्य समाप्त करता है, और “दिखने वाले अक्षर” संयुक्त अक्षर को एक गिनते हैं — क्ष एक अक्षर है, तीन नहीं। Keyword density भी हिंदी पाठ पर काम करती है। सिर्फ़ पठनीयता अंक अंग्रेज़ी के लिए है, क्योंकि Flesch सूत्र अंग्रेज़ी के लिए बने हैं।",
  },
  {
    question: "Keyword density क्या होती है?",
    answer:
      "कोई शब्द कुल शब्दों के कितने प्रतिशत बार आया है। तालिका में सबसे ज़्यादा दोहराए गए शब्द और दो-शब्द वाक्यांश उनकी density के साथ दिखते हैं — ब्लॉग या product page में मुख्य keyword की जाँच के लिए उपयोगी।",
  },
  {
    question: "पढ़ने और बोलने का समय कैसे निकाला जाता है?",
    answer:
      "पढ़ने का समय लगभग 200 शब्द प्रति मिनट और बोलने का समय लगभग 130 शब्द प्रति मिनट (भाषण/प्रस्तुति की गति) मानकर। दोनों अनुमान हैं।",
  },
  {
    question: "क्या मेरा पाठ कहीं भेजा जाता है?",
    answer:
      "नहीं — गिनती पूरी तरह आपके ब्राउज़र में होती है। .txt फ़ाइल भी आपके डिवाइस पर ही पढ़ी जाती है, upload नहीं होती।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiWordCounterPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="शब्द, अक्षर, keyword density और अक्षर-सीमाएँ — हिंदी और अंग्रेज़ी, निजी तौर पर गिने गए।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "कैलकुलेटर", href: "/calculators" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-word-counter"
              heading="Hindi text ke shabd kaise gine: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke counter se mel khaata hai."
              items={wordCounterHinglish()}
            />
            <h2 className={h2}>हिंदी पाठ, सही गिनती</h2>
            <p>
              देवनागरी में मात्रा और संयुक्त अक्षर कई code units होते हैं पर दिखने में एक अक्षर,
              और वाक्य पूर्णविराम से नहीं दंड (।) से समाप्त होता है। यहाँ दिखने वाले अक्षर grapheme
              के हिसाब से गिने जाते हैं (क्ष = 1), दंड वाक्य समाप्त करता है, और density हिंदी शब्दों
              पर भी काम करती है। Flesch पठनीयता अंग्रेज़ी के लिए चिह्नित है और हिंदी पाठ पर अर्थहीन
              अंक नहीं दिखाया जाता।
            </p>
            <h2 className={h2}>फ़ॉर्म और असाइनमेंट की शब्द-सीमा</h2>
            <p>
              आवेदन फ़ॉर्म और असाइनमेंट में आमतौर पर शब्दों की सीमा होती है — 500 शब्द का
              statement, 250 शब्द का सार। जमा करने से पहले ड्राफ़्ट यहाँ डालें: लाइव गिनती, वाक्य
              संख्या और औसत वाक्य लंबाई बताते हैं कि आप सीमा से ऊपर हैं या नहीं। SMS, पोस्ट और
              meta description में अक्षर-सीमा होती है, इसलिए दोनों गिनतियाँ साथ दिखाई जाती हैं।
            </p>
            <p>
              शब्दों के साथ अंक भी गिनने हैं?{" "}
              <Link href="/hi/tools/percentage-calculator" className={link}>प्रतिशत कैलकुलेटर</Link>{" "}
              कुल अंकों में से प्राप्त अंक निकालता है, और{" "}
              <Link href="/hi/tools/cgpa-to-percentage" className={link}>CGPA से प्रतिशत कैलकुलेटर</Link>{" "}
              आपके बोर्ड के फ़ॉर्मूले से ग्रेड बदलता है।
            </p>
          </>
        }
      >
        <WordCounter labels={labels} />
      </HindiToolPage>
    </>
  );
}
