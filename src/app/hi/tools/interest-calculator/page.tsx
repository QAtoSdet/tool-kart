import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { interestHinglish } from "@/lib/hinglish";
import { InterestCalculator, type InterestLabels } from "@/components/tools/InterestCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/interest-calculator";
const path = `/hi${englishPath}`;
const title = "FD, RD और ब्याज कैलकुलेटर";
const metaDescription =
  "मुफ़्त FD और RD कैलकुलेटर हिंदी में: तिमाही कंपाउंडिंग से मैच्योरिटी रकम, ब्याज का हिस्सा और साल-दर-साल हिसाब, साथ में साधारण बनाम चक्रवृद्धि ब्याज।";

export const metadata: Metadata = buildMetadata({
  title: "FD RD कैलकुलेटर — ब्याज कैसे निकाले",
  description: metaDescription,
  path,
  keywords: ["fd कैलकुलेटर", "rd कैलकुलेटर", "ब्याज कैलकुलेटर", "fd calculator in hindi", "1 lakh fd 5 saal mein kitni hogi"],
});

const labels: InterestLabels = {
  modeFd: "फिक्स्ड डिपॉज़िट (FD)",
  modeRd: "रिकरिंग डिपॉज़िट (RD)",
  modeCompare: "साधारण बनाम चक्रवृद्धि",
  principal: "मूल रकम (₹)",
  monthlyDeposit: "मासिक जमा (₹)",
  rate: "ब्याज दर (% सालाना)",
  years: "साल",
  months: "महीने",
  compounding: "कंपाउंडिंग",
  compoundingHint: "सिर्फ़ चक्रवृद्धि ब्याज पर लागू।",
  yearly: "सालाना",
  halfYearly: "छमाही",
  quarterlyFd: "तिमाही (ज़्यादातर बैंक FD)",
  monthly: "मासिक",
  sliderPrincipal: "रकम स्लाइडर",
  sliderRate: "ब्याज दर स्लाइडर",
  fdNote: "FD ब्याज तिमाही कंपाउंड होता है, जैसे ज़्यादातर भारतीय बैंक FD में। अपने बैंक की दर डालें — किसी बैंक की दर यहाँ नहीं दी गई है।",
  rdNote: "हर महीने बराबर रकम जमा होती है; ब्याज तिमाही कंपाउंड होता है। अपने बैंक की दर डालें — किसी बैंक की दर यहाँ नहीं दी गई है।",
  deposited: "कुल जमा",
  interestEarned: "मिला ब्याज",
  maturity: "मैच्योरिटी रकम",
  totalAmount: "कुल रकम",
  simpleTitle: "साधारण ब्याज",
  compoundTitle: "चक्रवृद्धि ब्याज",
  interest: "ब्याज",
  extraCompound: "{period} में कंपाउंडिंग से साधारण ब्याज के मुक़ाबले {amount} ज़्यादा मिलता है।",
  sameHere: "यहाँ साधारण और चक्रवृद्धि ब्याज बराबर आते हैं।",
  vsSimple: "यह उसी दर पर साधारण ब्याज से {amount} ज़्यादा है।",
  after: "समय",
  simpleCol: "साधारण",
  compoundCol: "चक्रवृद्धि",
  depositedCol: "जमा",
  valueCol: "मूल्य",
  yearByYear: "साल-दर-साल हिसाब",
  yr: "साल",
  mo: "महीने",
  copyResult: "परिणाम कॉपी करें",
  copyLink: "शेयर लिंक कॉपी करें",
  copied: "कॉपी हो गया!",
  tdsNote:
    "टैक्स से पहले का हिसाब: बैंक FD/RD ब्याज आय में जुड़कर टैक्स-योग्य होता है और लागू सीमा से ऊपर ब्याज पर बैंक TDS काट सकते हैं। अपने बैंक के TDS नियम और Form 15G/15H की पात्रता जाँच लें — यह सामान्य जानकारी है, टैक्स सलाह नहीं।",
  stubNote:
    "जो अवधि पूरे कंपाउंडिंग पीरियड की नहीं है, उसमें बैंक आख़िरी हिस्से का हिसाब अलग तरीक़े से कर सकते हैं, इसलिए रकम को क़रीबी अनुमान मानें।",
};

const faqs: FaqItem[] = [
  {
    question: "₹1 लाख की FD 5 साल में कितनी होगी?",
    answer:
      "7% ब्याज पर तिमाही कंपाउंडिंग से लगभग ₹1,41,478, यानी ब्याज लगभग ₹41,478। अपने बैंक की असली दर ऊपर डालें।",
  },
  {
    question: "₹5,000 की RD 5 साल में कितनी होगी?",
    answer:
      "7% ब्याज पर कुल जमा ₹3,00,000 और मैच्योरिटी लगभग ₹3,59,664, यानी ब्याज लगभग ₹59,664। जमा की तारीख़ों से बैंक का आँकड़ा कुछ रुपये इधर-उधर हो सकता है।",
  },
  {
    question: "साधारण और चक्रवृद्धि ब्याज में क्या फ़र्क़ है?",
    answer:
      "साधारण ब्याज सिर्फ़ मूल रकम पर लगता है; चक्रवृद्धि में ब्याज पर भी ब्याज मिलता है, इसलिए समय के साथ फ़र्क़ बढ़ता जाता है।",
  },
  {
    question: "क्या ब्याज टैक्स के बाद का है?",
    answer:
      "नहीं, टैक्स से पहले का है। FD/RD ब्याज आपकी आय में जुड़ता है और लागू सीमा से ऊपर बैंक TDS काट सकते हैं। यह सामान्य जानकारी है, टैक्स सलाह नहीं।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiInterestCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="FD और RD मैच्योरिटी तिमाही कंपाउंडिंग से, साथ में साधारण बनाम चक्रवृद्धि ब्याज।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>FD और RD कैसे बढ़ते हैं</h2>
            <p>
              FD में एक बार रकम जमा होती है और ब्याज तिमाही कंपाउंड होता है: ₹1 लाख, 7% ब्याज,
              5 साल में लगभग ₹1,41,478। RD में हर महीने बराबर रकम जमा होती है: ₹5,000 महीना, 7%
              ब्याज, 5 साल में जमा ₹3,00,000 और मैच्योरिटी लगभग ₹3,59,664। अपने बैंक की दर खुद
              डालें — यहाँ किसी बैंक की दर नहीं बताई गई है।
            </p>
            <h2 className={h2}>साधारण बनाम चक्रवृद्धि ब्याज</h2>
            <p>
              साधारण ब्याज हर साल बराबर रहता है क्योंकि वह सिर्फ़ मूल रकम पर लगता है। चक्रवृद्धि
              में हर अवधि का ब्याज रकम में जुड़ जाता है, इसलिए अगली अवधि का ब्याज बड़ी रकम पर
              लगता है। ब्याज टैक्स-योग्य होता है और TDS कट सकता है — टैक्स का अनुमान{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">आयकर कैलकुलेटर</a>{" "}
              में और बाज़ार से जुड़ी बढ़त{" "}
              <a href="/hi/tools/sip-calculator" className="text-blue-600 underline">SIP कैलकुलेटर</a>{" "}
              में देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-interest"
              heading="FD RD kitni hogi: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={interestHinglish()}
            />
          </>
        }
      >
        <InterestCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
