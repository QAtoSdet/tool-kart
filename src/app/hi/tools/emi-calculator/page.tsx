import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { emiHinglish } from "@/lib/hinglish";
import { EmiCalculator, type EmiLabels } from "@/components/tools/EmiCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

const englishPath = "/tools/emi-calculator";
const path = `/hi${englishPath}`;
const title = "EMI कैलकुलेटर";
const metaDescription =
  "मुफ़्त EMI कैलकुलेटर: होम लोन, कार लोन और पर्सनल लोन की मासिक EMI, कुल ब्याज और हर साल का हिसाब तुरंत निकालें। EMI का सूत्र और उदाहरण हिंदी में।";

export const metadata: Metadata = buildMetadata({
  title: "EMI कैलकुलेटर — लोन की EMI कैसे निकाले",
  description: metaDescription,
  path,
  keywords: ["emi कैलकुलेटर", "emi कैसे निकाले", "होम लोन emi", "लोन emi कैलकुलेटर", "emi calculator in hindi"],
});

const labels: EmiLabels = {
  loanAmount: "लोन की रकम (₹)",
  rate: "ब्याज दर (% सालाना)",
  tenureYears: "अवधि (साल)",
  tenureMonths: "अवधि (महीने)",
  yearsUnit: "साल",
  monthsUnit: "महीने",
  presetsHeading: "उदाहरण से शुरू करें",
  presetHome: "होम लोन उदाहरण",
  presetCar: "कार लोन उदाहरण",
  presetPersonal: "पर्सनल लोन उदाहरण",
  presetNote: "उदाहरण सिर्फ़ रकम और अवधि भरते हैं — अपनी ब्याज दर खुद डालें; किसी बैंक की दर नहीं बताई गई है।",
  sliderLoan: "लोन रकम स्लाइडर",
  sliderRate: "ब्याज दर स्लाइडर",
  sliderTenure: "अवधि स्लाइडर (महीने)",
  fee: "प्रोसेसिंग फ़ीस (₹, वैकल्पिक)",
  feeHint: "शुरू में दी जाने वाली एक बार की फ़ीस। यह कुल लागत में जुड़ती है, EMI में नहीं।",
  prepayHeading: "प्रीपेमेंट (वैकल्पिक)",
  lumpSum: "एक बार का प्रीपेमेंट (₹)",
  lumpMonth: "किस महीने में देंगे",
  extraMonthly: "हर महीने अतिरिक्त भुगतान (₹)",
  strategy: "प्रीपेमेंट से क्या घटे",
  reduceTenure: "अवधि घटाएँ (EMI वही)",
  reduceEmi: "EMI घटाएँ (अंतिम तारीख़ वही)",
  strategyHint:
    "अवधि घटाने पर EMI वही रहती है और लोन जल्दी ख़त्म होता है — आमतौर पर ब्याज ज़्यादा बचता है। EMI घटाने पर हर प्रीपेमेंट के बाद नई कम EMI बनती है और अंतिम तारीख़ वही रहती है। पहले अपने बैंक के प्रीपेमेंट शुल्क ज़रूर देखें।",
  errorAmount: "लोन की रकम 0 से ज़्यादा डालें।",
  errorRate: "ब्याज दर 0 से 100 के बीच डालें।",
  errorTenure: "अवधि 0 से ज़्यादा डालें।",
  errorTenureHigh: "यहाँ अवधि ज़्यादा से ज़्यादा 50 साल (600 महीने) रखी गई है।",
  errorFee: "प्रोसेसिंग फ़ीस माइनस में नहीं हो सकती।",
  errorLump: "प्रीपेमेंट माइनस में नहीं हो सकता।",
  errorLumpMonth: "प्रीपेमेंट का महीना लोन की अवधि के अंदर होना चाहिए।",
  errorExtra: "अतिरिक्त मासिक भुगतान माइनस में नहीं हो सकता।",
  monthlyEmi: "मासिक EMI",
  newEmi: "प्रीपेमेंट के बाद EMI: {emi}",
  totalInterest: "कुल ब्याज",
  totalPayable: "कुल भुगतान",
  effectiveCost: "फ़ीस समेत कुल लागत",
  interestSaved: "प्रीपेमेंट से बचा ब्याज: {amount}",
  monthsSaved: "लोन {n} महीने पहले ख़त्म होगा",
  payoffMonths: "लोन {n} महीनों में पूरा होगा",
  whereHeading: "आपका पैसा कहाँ जाता है",
  splitLabel: "कुल भुगतान, मूलधन, ब्याज और प्रोसेसिंग फ़ीस में बँटा हुआ",
  principal: "मूलधन",
  interest: "ब्याज",
  feeSegment: "प्रोसेसिंग फ़ीस",
  eachYearHeading: "हर साल के भुगतान",
  yearlyHeading: "साल-दर-साल हिसाब",
  monthlyHeading: "महीने-दर-महीने हिसाब",
  showMonthly: "महीने का हिसाब दिखाएँ",
  hideMonthly: "महीने का हिसाब छिपाएँ",
  year: "साल",
  month: "महीना",
  emiCol: "EMI",
  principalPaid: "चुकाया मूलधन",
  interestPaid: "चुकाया ब्याज",
  prepaidCol: "प्रीपेमेंट",
  balance: "बाक़ी रकम",
  yearAxis: "{n}",
  summaryOne: "सालाना भुगतान का चार्ट: आपके भुगतान का {share}% ब्याज में जाता है।",
  summaryMany:
    "{years} साल के भुगतान का चार्ट, मूलधन और ब्याज में बँटा हुआ। पहले साल आपके भुगतान का {first}% ब्याज में जाता है; आख़िरी साल तक यह {last}% रह जाता है।",
  copyResult: "परिणाम कॉपी करें",
  copyLink: "शेयर लिंक कॉपी करें",
  copied: "कॉपी हो गया!",
  notAdvice:
    "यह सिर्फ़ अनुमान है, वित्तीय सलाह नहीं। सही आँकड़े आपके बैंक की EMI, फ़ीस और प्रीपेमेंट नियमों से तय होंगे।",
};

const faqs: FaqItem[] = [
  {
    question: "EMI निकालने का सूत्र क्या है?",
    answer:
      "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)। यहाँ P लोन की रकम है, r मासिक ब्याज दर है (सालाना दर ÷ 12 ÷ 100) और n महीनों की संख्या है।",
  },
  {
    question: "₹10 लाख के लोन की EMI कितनी होगी?",
    answer:
      "8.5% सालाना ब्याज पर 10 साल के लिए EMI लगभग ₹12,399 होगी, और कुल ब्याज लगभग ₹4,87,828। यही लोन 20 साल का लें तो EMI घटकर लगभग ₹8,678 हो जाती है, पर कुल ब्याज बढ़कर लगभग ₹10,82,776 हो जाता है।",
  },
  {
    question: "क्या यह होम, कार, पर्सनल और गोल्ड लोन के लिए काम करता है?",
    answer:
      "हाँ। सभी तरह के लोन में EMI का सूत्र एक ही है। बस अपने लोन की रकम, ब्याज दर और अवधि डालें।",
  },
  {
    question: "प्रीपेमेंट करने से क्या होगा?",
    answer:
      "एक बार का प्रीपेमेंट (और वह महीना) और/या हर महीने अतिरिक्त रकम डालकर देखें। अवधि घटाने पर EMI वही रहती है और लोन जल्दी ख़त्म होता है; EMI घटाने पर अंतिम तारीख़ वही रहती है और EMI कम हो जाती है। उदाहरण: ₹10 लाख, 8.5% ब्याज, 10 साल के लोन में 12वें महीने ₹1 लाख प्रीपेमेंट करने से अवधि घटाने पर लगभग ₹1,02,886 ब्याज बचता है और लोन 16 महीने पहले ख़त्म होता है; EMI घटाने पर EMI लगभग ₹11,071 रह जाती है। प्रीपेमेंट से पहले बैंक के शुल्क ज़रूर देखें।",
  },
  {
    question: "क्या इसमें प्रोसेसिंग फ़ीस शामिल है?",
    answer:
      "हाँ — प्रोसेसिंग फ़ीस डालें तो कुल लागत में सभी EMI और फ़ीस जुड़कर दिखेगी। फ़ीस शुरू में दी जाती है, इसलिए EMI नहीं बदलती। बीमा जैसे अन्य शुल्क शामिल नहीं हैं; सही आँकड़े अपने बैंक से पक्के करें।",
  },
  {
    question: "क्या अवधि महीनों में डाल सकते हैं?",
    answer:
      "हाँ। अवधि के नीचे साल/महीने बदलें, जैसे छोटे लोन के लिए 18 महीने। महीने-दर-महीने हिसाब में हर EMI का मूलधन, ब्याज और बाक़ी रकम दिखती है।",
  },
  {
    question: "क्या मेरी लोन की जानकारी सेव होती है?",
    answer: "नहीं। सारा हिसाब आपके ब्राउज़र में निकलता है और आपके नंबर किसी सर्वर पर नहीं भेजे जाते।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const formula = "rounded-md bg-slate-100 px-3 py-2 font-medium text-slate-900 dark:bg-slate-800 dark:text-white";

export default function HindiEmiCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="किसी भी लोन की मासिक EMI, कुल ब्याज, प्रीपेमेंट और महीने-दर-महीने हिसाब देखें।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>EMI क्या है</h2>
            <p>
              EMI (Equated Monthly Instalment) वह तय रकम है जो आप लोन पूरा होने तक हर महीने चुकाते हैं। हर EMI में
              थोड़ा ब्याज और थोड़ा मूलधन होता है। शुरू में ज़्यादातर हिस्सा ब्याज में जाता है, और जैसे-जैसे बाक़ी रकम घटती
              है, मूलधन का हिस्सा बढ़ता जाता है।
            </p>

            <h2 className={h2}>EMI कैसे निकाले (सूत्र)</h2>
            <p className={formula}>EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>P</strong> = लोन की रकम
              </li>
              <li>
                <strong>r</strong> = मासिक ब्याज दर = सालाना दर ÷ 12 ÷ 100
              </li>
              <li>
                <strong>n</strong> = कुल महीने = साल × 12
              </li>
            </ul>

            <h2 className={h2}>उदाहरण: ₹10 लाख का लोन, 8.5% ब्याज, 10 साल</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>r = 8.5 ÷ 12 ÷ 100 = 0.007083, और n = 10 × 12 = 120 महीने।</li>
              <li>
                सूत्र लगाने पर EMI ≈ <strong>₹12,399</strong>। 120 महीनों में कुल भुगतान ≈ ₹14,87,828, यानी कुल ब्याज ≈
                ₹4,87,828।
              </li>
              <li>
                पहली EMI में ब्याज ≈ ₹7,083 (₹10,00,000 × 0.007083) है, और सिर्फ़ ≈ ₹5,315 मूलधन घटता है। ऊपर के
                चार्ट में यही दिखता है: शुरू के सालों में ब्याज का हिस्सा बड़ा होता है।
              </li>
            </ul>

            <h2 className={h2}>लंबी अवधि या छोटी अवधि?</h2>
            <p>
              अवधि बढ़ाने से EMI कम होती है, पर कुल ब्याज बढ़ जाता है। ऊपर वाला लोन 20 साल का लें तो EMI घटकर ≈ ₹8,678
              हो जाती है, लेकिन कुल ब्याज ≈ ₹10,82,776 हो जाता है, यानी दोगुने से भी ज़्यादा। ऐसी EMI चुनें जो आपके
              महीने के बजट में आराम से आ जाए, और उससे ज़्यादा लंबी अवधि न लें।
            </p>

            <h2 className={h2}>प्रीपेमेंट: अवधि घटाएँ या EMI?</h2>
            <p>
              प्रीपेमेंट सीधे मूलधन में जाता है, इसलिए उस रकम पर आगे ब्याज नहीं लगता। ऊपर वाले ₹10 लाख के लोन में
              12वें महीने ₹1 लाख प्रीपेमेंट करके EMI वही रखें तो लोन 16 महीने पहले ख़त्म होता है और लगभग ₹1,02,886
              ब्याज बचता है। अंतिम तारीख़ वही रखें तो EMI घटकर लगभग ₹11,071 रह जाती है और लगभग ₹43,417 बचता है।
              आमतौर पर अवधि घटाने से ब्याज ज़्यादा बचता है; EMI घटाने से महीने का बोझ कम होता है। यह अनुमान है,
              वित्तीय सलाह नहीं — अपने बैंक के प्रीपेमेंट नियम ज़रूर देखें।
            </p>

            <HinglishQuickAnswers
              id="hinglish-emi"
              heading="EMI kaise nikale: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={emiHinglish()}
            />
          </>
        }
      >
        <EmiCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
