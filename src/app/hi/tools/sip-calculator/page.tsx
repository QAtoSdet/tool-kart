import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { sipHinglish } from "@/lib/hinglish";
import { SipCalculator, type SipLabels } from "@/components/tools/SipCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/sip-calculator";
const path = `/hi${englishPath}`;
const title = "SIP कैलकुलेटर";
const metaDescription =
  "मुफ़्त SIP कैलकुलेटर हिंदी में: नियमित SIP, स्टेप-अप SIP, एकमुश्त निवेश और लक्ष्य राशि, साल-दर-साल हिसाब, महँगाई के बाद का मूल्य और मुनाफ़े पर टैक्स का अनुमान।";

export const metadata: Metadata = buildMetadata({
  title: "SIP कैलकुलेटर — हर महीने कितना निवेश करें",
  description: metaDescription,
  path,
  keywords: ["sip कैलकुलेटर", "sip calculator in hindi", "म्यूचुअल फंड sip", "1 crore sip", "sip par tax kitna lagega"],
});

const labels: SipLabels = {
  modeRegular: "नियमित SIP", modeStepup: "स्टेप-अप SIP", modeLumpsum: "एकमुश्त (Lumpsum)",
  modeTarget: "लक्ष्य राशि", modeRate: "मेरा रिटर्न निकालें",
  weekly: "हर हफ़्ते", monthly: "हर महीने", quarterly: "हर तिमाही", yearly: "हर साल",
  investment: "{freq} निवेश (₹)",
  expectedReturn: "अनुमानित रिटर्न (% सालाना)", durationYears: "अवधि (साल)",
  howOften: "आप कितनी बार निवेश करते हैं?",
  corpus: "पहले से जमा रकम (₹, वैकल्पिक)",
  corpusHint: "पहले से निवेश की हुई रकम जो SIP के साथ बढ़ती रहेगी।",
  corpusHintTarget: "इस लक्ष्य के लिए पहले से जमा बचत।",
  inflationToggle: "महँगाई के हिसाब से आज का मूल्य भी दिखाएँ",
  inflation: "महँगाई (% सालाना, वैकल्पिक)", inflationHint: "परिणाम आज के रुपयों में भी दिखेगा।",
  investedAmount: "निवेश की गई रकम", totalInvested: "कुल निवेश",
  estimatedReturns: "अनुमानित मुनाफ़ा", totalValue: "कुल मूल्य",
  includingCorpus: "(पहले से जमा रकम समेत)", todaysMoney: "आज के रुपयों में मूल्य",
  afterInflation: "{rate}% सालाना महँगाई के बाद",
  growthOverTime: "समय के साथ बढ़त", amountInvested: "निवेश की रकम",
  stepupIntro: "आपका मासिक निवेश हर साल स्टेप-अप % से बढ़ता है। जैसे ₹5,000/महीना 10% स्टेप-अप पर दूसरे साल ₹5,500 और तीसरे साल ₹6,050 हो जाता है।",
  startingMonthly: "शुरुआती मासिक निवेश (₹)", annualStepup: "सालाना स्टेप-अप (%)",
  finalYearMonthly: "आख़िरी साल का मासिक निवेश", afterStepups: "(स्टेप-अप के बाद)",
  oneTime: "एक बार का निवेश (₹)",
  targetIntro: "कितनी रकम जमा करनी है, अनुमानित रिटर्न और साल डालें। कैलकुलेटर बताएगा कि हर महीने कितनी SIP चाहिए।",
  targetAmount: "लक्ष्य राशि (₹)", monthlyNeeded: "ज़रूरी मासिक SIP",
  totalYouInvest: "कुल आपका निवेश", installmentsOnly: "(सिर्फ़ SIP किस्तें)",
  corpusGrowsTo: "आपकी जमा रकम बढ़कर होगी", gainsOnTop: "ऊपर से मुनाफ़ा",
  noSipNeeded: "आपकी पहले से जमा रकम ही बढ़कर {amount} हो जाएगी, जो लक्ष्य के बराबर या ज़्यादा है, इसलिए SIP की ज़रूरत नहीं है।",
  rateIntro: "पहले से निवेश किया है? कितना लगाया और अब मूल्य कितना है डालें, और यह बताएगा कि सालाना रिटर्न कितना मिला (SIP रिटर्न दर, या एकमुश्त पर CAGR)।",
  whatInvested: "आपने क्या निवेश किया?", monthlySipOption: "मासिक SIP",
  lumpsumOption: "एक बार का (एकमुश्त) निवेश",
  monthlyInvestment: "मासिक निवेश (₹)", amountInvestedField: "निवेश की रकम (₹)",
  timeInvested: "निवेश का समय (साल)", worthNow: "अब मूल्य (₹)",
  yourReturn: "आपका रिटर्न", perYear: "{rate}% सालाना", gain: "मुनाफ़ा", loss: "नुकसान",
  rateNoteSip: "मानता है कि हर महीने की शुरुआत में बराबर किस्त लगी और मासिक कंपाउंडिंग हुई — नियमित SIP वाले हिस्से जैसा ही, इसलिए यह दर वहाँ डालने पर वही मूल्य मिलेगा।",
  rateNoteLump: "मानता है कि रकम साल में एक बार कंपाउंड होती है — एकमुश्त वाले हिस्से जैसा। टैक्स और फ़ीस शामिल नहीं हैं।",
  errInvestment: "{freq} निवेश 0 से ज़्यादा डालें।",
  errMonthly: "मासिक निवेश 0 से ज़्यादा डालें।",
  errDuration: "अवधि 0 से ज़्यादा डालें।",
  errStepup: "स्टेप-अप प्रतिशत 0 या ज़्यादा होना चाहिए।",
  errCorpus: "पहले से जमा रकम माइनस में नहीं हो सकती।",
  errInflation: "महँगाई माइनस में नहीं हो सकती।",
  errOneTime: "निवेश की रकम 0 से ज़्यादा डालें।",
  errTarget: "लक्ष्य राशि 0 से ज़्यादा डालें।",
  errAmountSip: "मासिक निवेश 0 से ज़्यादा डालें।",
  errAmountLump: "निवेश की रकम 0 से ज़्यादा डालें।",
  errWorth: "अब का मूल्य 0 से ज़्यादा डालें।",
  errNoRate: "इन नंबरों से रिटर्न नहीं निकल पाया। रकम और साल जाँच लें।",
  yearTable: "साल-दर-साल हिसाब", yearCol: "समय", investedCol: "निवेश",
  gainsCol: "मुनाफ़ा", valueCol: "मूल्य",
  taxHeading: "मुनाफ़े पर अनुमानित टैक्स (इक्विटी म्यूचुअल फंड)",
  taxLongTerm: "LTCG — लॉन्ग-टर्म (यूनिट 1 साल से ज़्यादा रखी): साल में ₹1.25 लाख से ऊपर के मुनाफ़े पर 12.5%",
  taxShortTerm: "STCG — शॉर्ट-टर्म (यूनिट 1 साल या कम रखी): 20%",
  taxGains: "मुनाफ़ा", taxTaxable: "टैक्स-योग्य मुनाफ़ा", taxEstimate: "अनुमानित टैक्स (4% सेस समेत)",
  afterTaxValue: "टैक्स के बाद अनुमानित मूल्य",
  taxNote: "यह सिर्फ़ अनुमान है। मानो सारा मुनाफ़ा एक ही साल में बेचा गया हो और पूरा मुनाफ़ा चुने हुए प्रकार — LTCG (लॉन्ग-टर्म) या STCG (शॉर्ट-टर्म) — की दर से टैक्स हुआ हो (धारा 112A/111A की दरें, Finance (No.2) Act 2024, PIB के अनुसार)। असली SIP में हर किस्त की यूनिट अलग समय से रखी होती हैं, इसलिए कुछ यूनिट LTCG और कुछ STCG में आ सकती हैं। सरचार्ज शामिल नहीं है। यह टैक्स सलाह नहीं है।",
  sliderAmount: "रकम स्लाइडर", sliderRate: "रिटर्न स्लाइडर", sliderYears: "अवधि स्लाइडर",
  copyResult: "परिणाम कॉपी करें", copyLink: "शेयर लिंक कॉपी करें", copied: "कॉपी हो गया!",
  chartSummary: "SIP बढ़त का चार्ट: {years} बाद {invested} निवेश बढ़कर अनुमानित {value} होगा।",
  chartHalfway: " बीच में, {halfYears} बाद, यह {halfValue} होगा",
  chartBackLoaded: ", यानी ज़्यादातर बढ़त बाद के सालों में आती है।",
  stepupChartSummary: "स्टेप-अप SIP: {years} बाद कुल मूल्य {value} होगा।",
  lumpsumChartSummary: "एकमुश्त: {invested} बढ़कर {years} बाद {value} होगा।",
  yr: "साल", mo: "महीने",
  notAdvice: "अनुमान स्थिर सालाना रिटर्न मानकर है। म्यूचुअल फंड का रिटर्न बदलता रहता है और पक्का नहीं होता। यह सामान्य जानकारी है, वित्तीय सलाह नहीं; फंड शुल्क शामिल नहीं हैं और टैक्स ऊपर अलग से अनुमानित है।",
};

const faqs: FaqItem[] = [
  {
    question: "₹5,000 की SIP 10 साल में कितनी होगी?",
    answer:
      "12% सालाना रिटर्न मानें तो ₹5,000 महीना, 10 साल में कुल ₹6,00,000 लगेगा और मूल्य लगभग ₹11,61,695 होगा। रिटर्न पक्का नहीं होता — यह सिर्फ़ अनुमान है।",
  },
  {
    question: "स्टेप-अप SIP क्या है?",
    answer:
      "हर साल मासिक निवेश तय प्रतिशत से बढ़ता है, जैसे 10% — ₹5,000 दूसरे साल ₹5,500 और तीसरे साल ₹6,050। वेतन बढ़ने के साथ निवेश भी बढ़ता रहता है।",
  },
  {
    question: "₹1 करोड़ के लिए कितनी SIP चाहिए?",
    answer:
      "लक्ष्य राशि वाले हिस्से में 1,00,00,000 डालें। 12% रिटर्न पर 15 साल में लगभग ₹20,000 महीना और 20 साल में लगभग ₹10,000 महीना लगेगा, क्योंकि कंपाउंडिंग को ज़्यादा समय मिलता है।",
  },
  {
    question: "SIP के मुनाफ़े पर टैक्स कितना लगेगा?",
    answer:
      "इक्विटी फंड में 1 साल से ज़्यादा समय तक रखी यूनिटों के मुनाफ़े पर LTCG लगता है: साल में ₹1.25 लाख से ऊपर के मुनाफ़े पर 12.5%। 1 साल या कम समय रखी यूनिटों के मुनाफ़े पर STCG 20% है। दोनों पर 4% सेस भी लगता है (Finance (No.2) Act 2024, PIB)। ऊपर का टैक्स हिस्सा यही अनुमान दिखाता है; यह टैक्स सलाह नहीं है।",
  },
  {
    question: "क्या रिटर्न पक्का होता है?",
    answer:
      "नहीं। म्यूचुअल फंड बाज़ार से जुड़े हैं और रिटर्न हर साल बदलता है। कैलकुलेटर स्थिर रिटर्न मानकर सिर्फ़ अनुमान देता है।",
  },
  { question: "SIP की मैच्योरिटी रकम कैसे निकलती है?", answer: "मासिक कंपाउंडिंग के साथ future-value-of-a-series फ़ॉर्मूला लगता है: मासिक रकम हर महीने अनुमानित दर से बढ़ती है और सब जुड़कर मैच्योरिटी रकम बनती है।" },
  { question: "क्या इससे एकमुश्त निवेश की बढ़त भी निकल सकती है?", answer: "हाँ। एकमुश्त वाला हिस्सा एक बार के निवेश को अनुमानित रिटर्न पर सालाना कंपाउंड करता है — वही हिसाब जो FD या पूरे समय रखे एक म्यूचुअल फंड निवेश के future value का है।" },
  { question: "पहले से निवेश की रकम कैसे शामिल करें?", answer: "नियमित SIP, स्टेप-अप SIP या लक्ष्य राशि वाले हिस्से में वैकल्पिक पहले से जमा रकम वाला बॉक्स इस्तेमाल करें। वह रकम किस्तों के साथ उसी अनुमानित रिटर्न पर बढ़ती है। जैसे ₹1 लाख पहले से निवेश + ₹5,000/महीना 10 साल 12% पर लगभग ₹14.9 लाख होता है, जिसमें लगभग ₹3.3 लाख मूल ₹1 लाख से आता है।" },
  { question: "आज के रुपयों में मूल्य का मतलब क्या है?", answer: "अनुमानित महँगाई दर डालें तो कैलकुलेटर यह भी दिखाता है कि आख़िरी रकम आज के रुपयों में कितनी होगी। 6% सालाना पर 10 साल बाद के लगभग ₹11.6 लाख आज के रुपयों में लगभग ₹6.5 लाख के बराबर हैं, क्योंकि उसी समय में कीमतें बढ़ती हैं।" },
  { question: "क्या कैलकुलेटर में फंड के शुल्क शामिल हैं?", answer: "नहीं। नतीजे expense ratio जैसे फंड शुल्क से पहले के हैं, और टैक्स का आंकड़ा ऊपर बताया अलग अनुमान है।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiSipCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="नियमित SIP, स्टेप-अप SIP, एकमुश्त और लक्ष्य राशि — साल-दर-साल हिसाब और टैक्स अनुमान के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>SIP क्या है</h2>
            <p>
              SIP (Systematic Investment Plan) में आप हर महीने तय रकम म्यूचुअल फंड में लगाते हैं।
              यह कैलकुलेटर अनुमान लगाता है कि अवधि के अंत में रकम कितनी हो सकती है — कितना आपने
              लगाया और कितना मुनाफ़ा ऊपर से जुड़ा।
            </p>
            <h2 className={h2}>उदाहरण: ₹5,000 महीना, 12% रिटर्न, 10 साल</h2>
            <p>
              कुल निवेश ₹6,00,000 और अनुमानित मूल्य लगभग ₹11,61,695, यानी मुनाफ़ा लगभग ₹5,61,695।
              महँगाई 6% मानें तो आज के रुपयों में यह लगभग ₹6,48,685 के बराबर है। इक्विटी फंड में
              लॉन्ग-टर्म टैक्स का अनुमान लगभग ₹56,770 होगा (₹1.25 लाख से ऊपर के मुनाफ़े पर 12.5%
              और 4% सेस)। यह वित्तीय या टैक्स सलाह नहीं है।
            </p>
            <h2 className={h2}>स्टेप-अप और लक्ष्य</h2>
            <p>
              स्टेप-अप SIP में निवेश हर साल बढ़ता है, इसलिए अंतिम रकम तेज़ी से बढ़ती है। लक्ष्य
              राशि वाला हिस्सा उल्टा हिसाब करता है: लक्ष्य, रिटर्न और साल डालें, मासिक SIP पता
              चलेगी। जमा-राशि वाली बढ़त से तुलना के लिए{" "}
              <a href="/hi/tools/interest-calculator" className="text-blue-600 underline">FD/RD ब्याज कैलकुलेटर</a>{" "}
              और वेतन पर टैक्स के लिए{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">आयकर कैलकुलेटर</a>{" "}
              देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-sip"
              heading="SIP kitni hogi: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={sipHinglish()}
            />
          </>
        }
      >
        <SipCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
