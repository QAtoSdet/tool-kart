import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ppfHinglish } from "@/lib/hinglish";
import { SmallSavingsCalculator } from "@/components/tools/SmallSavingsCalculator";
import { HINDI_SMALL_SAVINGS_LABELS } from "@/lib/small-savings-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (overnight Batch 2,
// 21 Dec 2026); not native-reviewed.
const englishPath = "/tools/ppf-calculator";
const path = `/hi${englishPath}`;
const title = "PPF कैलकुलेटर";
const metaDescription =
  "मुफ़्त PPF कैलकुलेटर हिंदी में: जनवरी–मार्च 2027 के लिए घोषित 7.1% दर पर मैच्योरिटी, 5 तारीख़ का नियम, 15 साल और विस्तार, साल-दर-साल हिसाब।";

export const metadata: Metadata = buildMetadata({
  title: "PPF कैलकुलेटर — 7.1% दर पर मैच्योरिटी कितनी होगी",
  description: metaDescription,
  path,
  keywords: ["ppf कैलकुलेटर", "ppf calculator in hindi", "ppf mein kitna milega", "ppf interest rate hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "PPF की ब्याज दर अभी कितनी है?",
    answer:
      "7.1% सालाना — जनवरी–मार्च 2027 के लिए वित्त मंत्रालय (आर्थिक कार्य विभाग के 31 दिसंबर 2026 के ज्ञापन F.No.1/4/2019-NS) द्वारा घोषित, दर अक्टूबर–दिसंबर 2026 से अपरिवर्तित। छोटी बचत की दरें हर तिमाही तय होती हैं; अप्रैल–जून 2027 की दर लगभग 31 मार्च 2027 को घोषित होगी, इसलिए ऊपर दर बदली जा सकती है।",
  },
  {
    question: "PPF में हर साल 1.5 लाख डालें तो 15 साल में कितना मिलेगा?",
    answer:
      "हर साल 5 अप्रैल तक ₹1,50,000 जमा करने पर कुल जमा ₹22,50,000 होगा और दर 7.1% ही रहे तो मैच्योरिटी लगभग ₹40,68,209 होगी, जिसमें ब्याज लगभग ₹18,18,209 है। दर हर तिमाही बदल सकती है, इसलिए यह आज की घोषित दर पर अनुमान है, पक्की रकम नहीं।",
  },
  {
    question: "5 तारीख़ तक जमा करना क्यों ज़रूरी है?",
    answer:
      "ब्याज हर महीने 5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक के सबसे कम बैलेंस पर बनता है और साल में एक बार जुड़ता है। 5 तारीख़ तक जमा रकम पर उस महीने का ब्याज मिलता है; 6 तारीख़ या बाद में जमा रकम पर अगले महीने से। इसलिए सालाना जमा 5 अप्रैल तक करना सबसे अच्छा रहता है।",
  },
  {
    question: "PPF में कितना जमा कर सकते हैं और अवधि कितनी है?",
    answer:
      "एक वित्तीय वर्ष में ₹500 से ₹1,50,000 तक (अपने और नाबालिग के खाते की जमा मिलाकर)। खाता खुलने वाले वित्तीय वर्ष के अंत से 15 पूरे वित्तीय वर्ष बाद मैच्योर होता है, फिर 5-5 साल के ब्लॉक में बढ़ाया जा सकता है — जमा जारी रखकर या बिना जमा के।",
  },
  {
    question: "क्या PPF पर टैक्स लगता है? 80C में आता है?",
    answer:
      "पुराने टैक्स रिजीम में जमा पर धारा 80C की छूट मिलती है (कुल ₹1.5 लाख सीमा के अंदर), और ब्याज व मैच्योरिटी टैक्स-मुक्त हैं। नए रिजीम में 80C छूट नहीं है। अपने नंबरों से तुलना के लिए इस साइट का आयकर कैलकुलेटर देखें; यह पेज शैक्षणिक जानकारी है, टैक्स सलाह नहीं।",
  },
  { question: "हर महीने ₹12,500 PPF में डालें तो कितना होगा?", answer: "हर महीने 5 तारीख़ तक ₹12,500 जमा करके 15 साल 7.1% पर ₹22,50,000 निवेश पर लगभग ₹39,44,599 मिलता है। हर महीने 5 तारीख़ के बाद जमा करने पर लगभग ₹39,22,125 — लगभग ₹22,000 कम — क्योंकि उस महीने की जमा पर उस महीने का ब्याज नहीं मिलता।" },
  { question: "क्या PPF 15 साल से आगे बढ़ा सकते हैं?", answer: "हाँ, 5-5 साल के ब्लॉक में, कितनी भी बार। नई जमा के साथ बढ़ा सकते हैं (मैच्योरिटी के एक साल के अंदर आवेदन करें) या बिना जमा के, जिसमें बैलेंस पर ब्याज मिलता रहता है। ऊपर 20, 25, 30 साल या ज़्यादा चुनकर जमा जारी रखना चालू/बंद करके तुलना करें।" },
  { question: "क्या मैच्योरिटी रकम पक्की है?", answer: "ब्याज दर सरकार तय करती है और हर तिमाही समीक्षा होती है, इसलिए आपके 15 साल में यह बदल सकती है। यह कैलकुलेटर मानता है कि डाली दर वैसी ही रहेगी — शैक्षणिक अनुमान है, वित्तीय सलाह नहीं और किसी तय रकम का वादा नहीं।" },
  { question: "क्या मेरे नंबर सेव होते हैं?", answer: "नहीं। सब हिसाब आपके ब्राउज़र में होता है और कुछ भी सर्वर पर नहीं भेजा जाता।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiPpfCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="जनवरी–मार्च 2027 के लिए घोषित 7.1% दर पर PPF मैच्योरिटी — 5 तारीख़ के ब्याज नियम के सही हिसाब के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>PPF क्या है</h2>
            <p>
              PPF (Public Provident Fund) भारत सरकार की लंबी अवधि की बचत योजना है, जो डाकघर
              या अधिकृत बैंक में खुलती है। एक वित्तीय वर्ष में ₹500 से ₹1,50,000 तक जमा होता
              है, खाता 15 पूरे वित्तीय वर्ष बाद मैच्योर होता है और फिर 5-5 साल बढ़ाया जा सकता
              है। ब्याज दर वित्त मंत्रालय हर तिमाही घोषित करता है:{" "}
              <strong>जनवरी–मार्च 2027 के लिए 7.1% सालाना</strong> (31 दिसंबर 2026 का ज्ञापन,
              दर पिछली तिमाही से अपरिवर्तित; 1 जनवरी 2027 को जाँचा गया)। अप्रैल–जून 2027 की दर
              लगभग 31 मार्च 2027 को घोषित होगी, इसलिए ऊपर दर का खाना बदला जा सकता है और तारीख़
              के साथ लिखा है।
            </p>
            <h2 className={h2}>उदाहरण: हर महीने ₹12,500</h2>
            <p>
              हर महीने 5 तारीख़ तक ₹12,500 जमा करने पर 15 साल में कुल जमा ₹22,50,000 और
              7.1% दर पर मैच्योरिटी लगभग ₹39,44,599 होगी। 5 तारीख़ के बाद जमा करने पर लगभग
              ₹39,22,125 — करीब ₹22,000 कम — क्योंकि उस महीने की जमा पर उस महीने का ब्याज
              नहीं मिलता। बेटी के लिए बचत करनी हो तो{" "}
              <a href="/hi/tools/sukanya-samriddhi-calculator" className="text-blue-600 underline">
                सुकन्या समृद्धि कैलकुलेटर
              </a>{" "}
              (8.2% घोषित दर) और वेतन पर टैक्स के लिए{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              देखें। यह शैक्षणिक कैलकुलेटर है, वित्तीय सलाह नहीं; असली मैच्योरिटी हर तिमाही
              घोषित दरों पर निर्भर करेगी।
            </p>
            <HinglishQuickAnswers
              id="hinglish-ppf"
              heading="PPF mein kitna milega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={ppfHinglish()}
            />
          </>
        }
      >
        <SmallSavingsCalculator scheme="ppf" schemeName="PPF" labels={HINDI_SMALL_SAVINGS_LABELS} />
      </HindiToolPage>
    </>
  );
}
