import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ssyHinglish } from "@/lib/hinglish";
import { SmallSavingsCalculator } from "@/components/tools/SmallSavingsCalculator";
import { HINDI_SMALL_SAVINGS_LABELS } from "@/lib/small-savings-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (overnight Batch 2,
// 21 Dec 2026); not native-reviewed.
const englishPath = "/tools/sukanya-samriddhi-calculator";
const path = `/hi${englishPath}`;
const title = "सुकन्या समृद्धि (SSY) कैलकुलेटर";
const metaDescription =
  "मुफ़्त सुकन्या समृद्धि कैलकुलेटर हिंदी में: जनवरी–मार्च 2027 के लिए घोषित 8.2% दर पर 21 साल की मैच्योरिटी, 15 साल जमा, साल-दर-साल हिसाब।";

export const metadata: Metadata = buildMetadata({
  title: "सुकन्या समृद्धि कैलकुलेटर — 8.2% पर कितना मिलेगा",
  description: metaDescription,
  path,
  keywords: ["सुकन्या समृद्धि कैलकुलेटर", "ssy calculator in hindi", "sukanya samriddhi mein kitna milega"],
});

const faqs: FaqItem[] = [
  {
    question: "सुकन्या समृद्धि की ब्याज दर अभी कितनी है?",
    answer:
      "8.2% सालाना — जनवरी–मार्च 2027 के लिए वित्त मंत्रालय (आर्थिक कार्य विभाग के 31 दिसंबर 2026 के ज्ञापन F.No.1/4/2019-NS) द्वारा घोषित, दर अक्टूबर–दिसंबर 2026 से अपरिवर्तित। छोटी बचत की दरें हर तिमाही तय होती हैं; अप्रैल–जून 2027 की दर लगभग 31 मार्च 2027 को घोषित होगी, इसलिए ऊपर दर बदली जा सकती है।",
  },
  {
    question: "सुकन्या समृद्धि में हर साल 1.5 लाख डालें तो कितना मिलेगा?",
    answer:
      "15 साल तक हर साल ₹1,50,000 जमा करने पर कुल जमा ₹22,50,000 होगा। दर 8.2% ही रहे तो खाता खुलने के 21 साल बाद मैच्योरिटी लगभग ₹71,82,119 होगी, जिसमें ब्याज लगभग ₹49,32,119 है। दर हर तिमाही बदल सकती है, इसलिए यह आज की घोषित दर पर अनुमान है, पक्की रकम नहीं।",
  },
  {
    question: "हर महीने 1,000 डालें तो कितना होगा?",
    answer:
      "हर महीने 5 तारीख़ तक ₹1,000 जमा करने पर 15 साल में कुल जमा ₹1,80,000 और 8.2% दर पर 21 साल पर लगभग ₹5,54,612 मिलेगा। 5 तारीख़ के बाद जमा करने पर थोड़ा कम मिलेगा, क्योंकि उस महीने की जमा पर उस महीने का ब्याज नहीं बनता।",
  },
  {
    question: "खाता किसके लिए और कब खुलता है?",
    answer:
      "माता-पिता या अभिभावक बेटी के 10 साल के होने से पहले उसके नाम पर एक खाता डाकघर या अधिकृत बैंक में खोल सकते हैं; सामान्यतः एक परिवार में अधिकतम दो खाते (हर बेटी के लिए एक)। बेटी के 18 साल होने तक खाता माता-पिता या अभिभावक के संचालन में रहता है।",
  },
  {
    question: "जमा की सीमा और मैच्योरिटी कितनी है?",
    answer:
      "एक वित्तीय वर्ष में ₹250 से ₹1,50,000 तक। जमा खाता खुलने से 15 साल तक होता है; उसके बाद ब्याज जुड़ता रहता है और मैच्योरिटी खाता खुलने के 21 साल बाद होती है। किसी साल ₹250 से कम जमा हो तो खाता निष्क्रिय (irregular) हो जाता है; हर चूक वाले साल के ₹50 जुर्माने और न्यूनतम ₹250 जमा के साथ उसे फिर से चालू किया जा सकता है।",
  },
  {
    question: "क्या 21 साल से पहले खाता बंद हो सकता है?",
    answer:
      "हाँ, बेटी के प्रस्तावित विवाह के लिए: विवाह की तारीख़ पर खाताधारक की उम्र कम से कम 18 साल हो तो 21 साल पूरे होने से पहले खाता बंद किया जा सकता है। आवेदन विवाह से 1 महीने से पहले नहीं और विवाह के 3 महीने बाद तक ही दिया जा सकता है, साथ में प्रस्तावित विवाह की घोषणा और उम्र का प्रमाण देना होता है (सुकन्या समृद्धि खाता योजना, 2019)।",
  },
  {
    question: "क्या सुकन्या समृद्धि पर टैक्स लगता है? 80C में आता है?",
    answer:
      "पुराने टैक्स रिजीम में जमा पर धारा 80C की छूट मिलती है (कुल ₹1.5 लाख सीमा के अंदर), और ब्याज व मैच्योरिटी टैक्स-मुक्त हैं। नए रिजीम में 80C छूट नहीं है। अपने नंबरों से तुलना के लिए इस साइट का आयकर कैलकुलेटर देखें; यह पेज शैक्षणिक जानकारी है, टैक्स सलाह नहीं।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiSukanyaSamriddhiCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="जनवरी–मार्च 2027 के लिए घोषित 8.2% दर पर 21 साल की मैच्योरिटी — 15 साल जमा, फिर 6 साल सिर्फ़ ब्याज।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>सुकन्या समृद्धि योजना क्या है</h2>
            <p>
              सुकन्या समृद्धि योजना (SSY) बेटी के लिए भारत सरकार की बचत योजना है। माता-पिता या
              अभिभावक बेटी के 10 साल के होने से पहले डाकघर या अधिकृत बैंक में खाता खोल सकते
              हैं और 15 साल तक हर वित्तीय वर्ष में ₹250 से ₹1,50,000 तक जमा होता है। मैच्योरिटी
              खाता खुलने के 21 साल बाद होती है — जमा बंद होने के बाद के 6 साल भी ब्याज जुड़ता
              रहता है, हर महीने 5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक के सबसे कम बैलेंस पर। ब्याज दर वित्त मंत्रालय हर तिमाही घोषित करता है:{" "}
              <strong>जनवरी–मार्च 2027 के लिए 8.2% सालाना</strong> (31 दिसंबर 2026 का ज्ञापन,
              दर पिछली तिमाही से अपरिवर्तित; 1 जनवरी 2027 को जाँचा गया)। अप्रैल–जून 2027 की दर
              लगभग 31 मार्च 2027 को घोषित होगी, इसलिए ऊपर दर का खाना बदला जा सकता है।
            </p>
            <h2 className={h2}>उदाहरण: 8.2% दर पर</h2>
            <p>
              अधिकतम ₹1,50,000 सालाना, 15 साल तक जमा करने पर कुल जमा ₹22,50,000 और दर वही
              रहे तो मैच्योरिटी लगभग ₹71,82,119 होगी। छोटी नियमित जमा भी बढ़ती है: हर महीने
              5 तारीख़ तक ₹1,000 जमा करने पर कुल जमा ₹1,80,000 और मैच्योरिटी लगभग ₹5,54,612।
              ब्याज हर महीने 5 तारीख़ का दिन ख़त्म होने के बाद से महीने के अंत तक के सबसे कम बैलेंस पर बनता है, इसलिए
              5 तारीख़ तक (सालाना जमा में 5 अप्रैल तक) जमा करना बेहतर रहता है। अपनी लंबी
              बचत के लिए{" "}
              <a href="/hi/tools/ppf-calculator" className="text-blue-600 underline">
                PPF कैलकुलेटर
              </a>{" "}
              और वेतन पर टैक्स के लिए{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              देखें। यह शैक्षणिक कैलकुलेटर है, वित्तीय सलाह नहीं; असली मैच्योरिटी हर तिमाही
              घोषित दरों पर निर्भर करेगी।
            </p>
            <HinglishQuickAnswers
              id="hinglish-ssy"
              heading="Sukanya Samriddhi mein kitna milega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={ssyHinglish()}
            />
          </>
        }
      >
        <SmallSavingsCalculator scheme="ssy" schemeName="सुकन्या समृद्धि" labels={HINDI_SMALL_SAVINGS_LABELS} />
      </HindiToolPage>
    </>
  );
}
