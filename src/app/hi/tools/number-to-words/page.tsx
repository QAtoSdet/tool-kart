import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { numberToWordsHinglish } from "@/lib/hinglish";
import {
  NumberToWords,
  type NumberToWordsLabels,
} from "@/components/tools/NumberToWords";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

const englishPath = "/tools/number-to-words";
const path = `/hi${englishPath}`;
const title = "संख्या को शब्दों में बदलें";
const metaDescription =
  "किसी भी संख्या या रकम को शब्दों में बदलें: भारतीय (लाख, करोड़) या अंतरराष्ट्रीय (million, billion), चेक के लिए रुपये-पैसे वाली लिखावट के साथ। बिना अपलोड।";

export const metadata: Metadata = buildMetadata({
  title: "संख्या शब्दों में — चेक के लिए रकम लिखें",
  description: metaDescription,
  path,
  keywords: [
    "संख्या शब्दों में",
    "रकम शब्दों में लिखें",
    "चेक पर रकम शब्दों में",
    "number to words in hindi",
    "amount in words",
    "100000 ko shabdon mein kaise likhe",
    "cheque par amount shabdon mein",
  ],
});

const labels: NumberToWordsLabels = {
  amount: "संख्या / रकम",
  amountHint: "संख्या लिखें या पेस्ट करें — कॉमा और ₹ चलेगा। शब्द तुरंत बदलते हैं।",
  modeRupees: "रुपये-पैसे (चेक / इनवॉइस)",
  modePlain: "सादी संख्या",
  systemIndian: "भारतीय (लाख, करोड़)",
  systemInternational: "अंतरराष्ट्रीय (million, billion)",
  resultHeading: "शब्दों में",
  otherSystemIndian: "भारतीय पद्धति",
  otherSystemInternational: "अंतरराष्ट्रीय पद्धति",
  examples: "आज़माएँ:",
  copy: "कॉपी करें",
  copied: "कॉपी हो गया!",
  copyResult: "नतीजा कॉपी करें",
  privacyNote:
    "सारी गणना आपके ब्राउज़र में ही होती है — रकम अपलोड नहीं होती, और जान-बूझकर कोई शेयर लिंक नहीं है जिसमें रकम जाए।",
  errors: {
    empty: "ऊपर संख्या लिखें, शब्दों में नतीजा दिखेगा।",
    invalid: "यह संख्या नहीं लग रही — सिर्फ़ अंक, एक दशमलव बिंदु और चाहें तो माइनस चलेगा।",
    "too-large": "यह संख्या शब्दों में सही लिखने के लिए बहुत बड़ी है (18 अंक से ज़्यादा)। रकम जाँचें या हिस्सों में बाँटें।",
    "too-many-decimals": "दशमलव के बाद अंक ज़्यादा हैं — सादी संख्या में ज़्यादा से ज़्यादा 10 अंक चलेंगे।",
    "paise-decimals":
      "पैसे में दशमलव के बाद ज़्यादा से ज़्यादा दो अंक होते हैं। पहले रकम को नज़दीकी पैसे तक राउंड करें — यह टूल पैसे ख़ुद राउंड नहीं करता।",
  },
};

const faqs: FaqItem[] = [
  {
    question: "1,00,000 को शब्दों में कैसे लिखें?",
    answer:
      "One Lakh (एक लाख)। भारतीय पद्धति में 1,00,000 एक लाख है; अंतरराष्ट्रीय पद्धति में यही संख्या One Hundred Thousand कहलाती है। ऊपर के बटन से दोनों देख सकते हैं।",
  },
  {
    question: "चेक पर रकम शब्दों में कैसे लिखें?",
    answer:
      "पहले रुपये, फिर पैसे, और अंत में “Only” लिखें ताकि बाद में कोई शब्द न जोड़ा जा सके: ₹1,23,456.78 का अर्थ है “Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Paise Seventy-Eight Only”। ऊपर रुपये-पैसे वाला मोड यही लिखावट देता है — कॉपी करके अंकों से मिलाकर जाँच लें, फिर दस्तख़त करें।",
  },
  {
    question: "लाख-करोड़ और million-billion में क्या अंतर है?",
    answer:
      "अंक वही रहते हैं, सिर्फ़ समूह और नाम बदलते हैं। भारतीय पद्धति में आख़िरी तीन अंक, फिर दो-दो अंक के समूह बनते हैं (1,00,00,000 = एक करोड़)। अंतरराष्ट्रीय पद्धति में तीन-तीन अंक के समूह बनते हैं (10,000,000 = Ten Million)। एक लाख = 100 thousand और एक करोड़ = 10 million।",
  },
  {
    question: "पैसे शब्दों में कैसे लिखे जाते हैं?",
    answer:
      "पैसे दशमलव के बाद के दो अंक हैं: ₹500.50 का अर्थ है “Rupees Five Hundred and Paise Fifty Only”। रकम में दो से ज़्यादा दशमलव अंक हों तो पहले उसे नज़दीकी पैसे तक राउंड करें — यह टूल पैसे चुपचाप राउंड नहीं करता, क्योंकि शब्द चेक या इनवॉइस पर लिखे जाते हैं।",
  },
  {
    question: "करोड़ के बाद भारतीय पद्धति में क्या आता है?",
    answer:
      "अरब (100 करोड़), फिर खरब, नील, पद्म और शंख — हर कदम पिछले से 100 गुना है। यह टूल 18 अंक तक की संख्या शब्दों में लिखता है और उससे बड़ी संख्या पर साफ़ बता देता है, ग़लत शब्द नहीं लिखता।",
  },
  {
    question: "क्या बैंक या दफ़्तर यही लिखावट मानेगा?",
    answer:
      "यहाँ की लिखावट भारतीय चेक और इनवॉइस के आम चलन के अनुसार है, लेकिन बैंक, दफ़्तर या सरकारी फ़ॉर्म का अपना प्रारूप हो सकता है। फ़ॉर्म में उदाहरण दिया हो तो उसी के अनुसार लिखें — सबसे ज़रूरी है कि शब्द और अंक आपस में मिलें।",
  },
  {
    question: "क्या मेरी रकम अपलोड होती है या शेयर लिंक में जाती है?",
    answer:
      "नहीं। बदलाव पूरी तरह आपके ब्राउज़र में होता है, कुछ अपलोड नहीं होता, और जान-बूझकर कोई शेयर लिंक नहीं रखा गया है जिसमें रकम जाए — कॉपी करने पर सिर्फ़ शब्द कॉपी होते हैं।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiNumberToWordsPage() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={metaDescription}
        path={path}
        faqs={faqs}
        inLanguage="hi"
        howToSteps={[
          "संख्या लिखें या पेस्ट करें — कॉमा और ₹ चलेगा।",
          "चेक या इनवॉइस के लिए रुपये-पैसे वाला मोड चुनें, या सादी संख्या वाला।",
          "भारतीय (लाख, करोड़) या अंतरराष्ट्रीय (million, billion) पद्धति चुनें और शब्द कॉपी करें।",
        ]}
      />
      <HindiToolPage
        title={title}
        description="कोई भी संख्या शब्दों में — भारतीय लाख-करोड़ या अंतरराष्ट्रीय million-billion, चेक और इनवॉइस के लिए रुपये-पैसे वाली लिखावट के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "कन्वर्टर", href: "/converters" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-number-to-words"
              heading="Number ko shabdon mein: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke tool se mel khaata hai."
              items={numberToWordsHinglish()}
            />
            <h2 className={h2}>रकम शब्दों में, बिना मन में हिसाब किए</h2>
            <p>
              चेक, GST इनवॉइस, किराया रसीद, लोन और स्कूल के फ़ॉर्म — हर जगह रकम दो बार माँगी जाती
              है: एक बार अंकों में और एक बार शब्दों में, ताकि दोनों की जाँच हो सके। यह टूल शब्द
              लिख देता है — भारतीय पद्धति में (हज़ार, लाख, करोड़ और आगे) या अंतरराष्ट्रीय पद्धति
              में (thousand, million, billion), और रुपये-पैसे मोड में चेक वाली पूरी लिखावट “Only”
              के साथ। सब कुछ आपके ब्राउज़र में होता है — रकम अपलोड नहीं होती और शेयर लिंक में भी
              नहीं जाती।
            </p>

            <h3 className={h3}>उदाहरण</h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>1,00,000 = One Lakh (अंतरराष्ट्रीय: One Hundred Thousand)।</li>
              <li>1,00,00,000 = One Crore (अंतरराष्ट्रीय: Ten Million)।</li>
              <li>
                चेक पर ₹1,23,456.78 = “Rupees One Lakh Twenty-Three Thousand Four Hundred
                Fifty-Six and Paise Seventy-Eight Only”।
              </li>
              <li>₹500.50 = “Rupees Five Hundred and Paise Fifty Only”।</li>
              <li>सादी संख्या 12.50 = “Twelve Point Five Zero”।</li>
            </ul>

            <h3 className={h3}>भारतीय और अंतरराष्ट्रीय समूह में अंतर</h3>
            <p>
              अंक नहीं बदलते — सिर्फ़ समूह और नाम बदलते हैं। भारतीय पद्धति में आख़िरी तीन अंक, फिर
              दो-दो अंक: 12,34,567। अंतरराष्ट्रीय पद्धति में तीन-तीन अंक: 1,234,567। इसीलिए एक लाख
              (1,00,000) अंतरराष्ट्रीय में “one hundred thousand” है और एक करोड़ (1,00,00,000)
              “ten million”। दोनों पद्धतियों के शब्द अलग हों तो टूल दूसरी पद्धति की लिखावट भी
              नतीजे के नीचे दिखा देता है। करोड़ के आगे अरब, खरब, नील, पद्म, शंख आते हैं; टूल 18 अंक
              तक लिखता है और उससे बड़ी संख्या पर साफ़ मना कर देता है।
            </p>

            <h3 className={h3}>पैसे, दशमलव और साफ़ सीमाएँ</h3>
            <p>
              रुपये मोड में दशमलव के बाद का हिस्सा पैसे है, इसलिए ज़्यादा से ज़्यादा दो अंक चलेंगे।
              ₹10.005 जैसी रकम को पहले आपको नज़दीकी पैसे तक राउंड करना होगा — टूल पैसे चुपचाप
              राउंड नहीं करता, क्योंकि शब्द चेक या इनवॉइस पर लिखे जाते हैं। सादी संख्या में
              दशमलव के अंक “Point” के बाद एक-एक करके पढ़े जाते हैं और अंत के शून्य भी रहते हैं।
              ऋणात्मक संख्या के आगे “Minus” आता है और शून्य “Zero” (या “Rupees Zero Only”) लिखा
              जाता है। बैंक या फ़ॉर्म का अपना प्रारूप हो तो उदाहरण के अनुसार लिखें।
            </p>

            <p>
              दस्तावेज़ ही बनाना है?{" "}
              <Link href="/hi/tools/gst-invoice-generator" className={link}>
                GST इनवॉइस जनरेटर हिंदी में
              </Link>{" "}
              इनवॉइस पर रकम शब्दों में छाप देता है,{" "}
              <Link href="/hi/tools/rent-receipt-generator" className={link}>
                किराया रसीद जनरेटर हिंदी में
              </Link>{" "}
              HRA रसीदों के लिए अंग्रेज़ी और हिंदी दोनों में लिखता है, और{" "}
              <Link href="/hi/tools/emi-calculator" className={link}>
                EMI कैलकुलेटर हिंदी में
              </Link>{" "}
              वह लोन रकम निकाल देता है जो शब्दों में लिखनी पड़ सकती है।
            </p>
          </>
        }
      >
        <NumberToWords labels={labels} />
      </HindiToolPage>
    </>
  );
}
