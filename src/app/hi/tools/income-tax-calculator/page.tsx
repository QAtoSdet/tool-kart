import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { incomeTaxHinglish } from "@/lib/hinglish";
import { IncomeTaxCalculator, type IncomeTaxLabels } from "@/components/tools/IncomeTaxCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/income-tax-calculator";
const path = `/hi${englishPath}`;
const title = "आयकर कैलकुलेटर (AY 2026-27)";
const metaDescription =
  "आयकर कैलकुलेटर हिंदी में: नया बनाम पुराना टैक्स रिजीम, 80C, 80D, HRA, NPS और होम-लोन ब्याज की कटौती, 87A रिबेट, सरचार्ज और सेस के साथ। AY 2026-27 के नियम।";

export const metadata: Metadata = buildMetadata({
  title: "आयकर कैलकुलेटर — नया या पुराना रिजीम",
  description: metaDescription,
  path,
  keywords: ["आयकर कैलकुलेटर", "income tax calculator in hindi", "naya purana tax regime", "15 lakh salary par tax", "hra exemption kaise nikale"],
});

const labels: IncomeTaxLabels = {
  income: "सालाना आय (₹)",
  incomeHint: "टैक्स से पहले की कुल सालाना आय (AY 2026-27 / FY 2025-26 के नियम; FY 2026-27 में भी यही स्लैब)।",
  sliderIncome: "सालाना आय स्लाइडर",
  age: "उम्र",
  ageHint: "सिर्फ़ पुराने रिजीम की टैक्स-मुक्त सीमा बदलती है।",
  below60: "60 से कम",
  age60to80: "60 से 80 (वरिष्ठ नागरिक)",
  above80: "80 से ऊपर (अति वरिष्ठ)",
  salaried: "वेतनभोगी / पेंशनर (स्टैंडर्ड डिडक्शन)",
  deductionsHeading: "पुराने रिजीम की कटौतियाँ और HRA टैक्स-मुक्त हिस्सा",
  deductionsNote:
    "ये सिर्फ़ पुराने रिजीम में मिलती हैं। सीमाएँ अपने आप लागू होती हैं (80C ₹1,50,000; 80D ₹25,000/₹50,000; NPS 80CCD(1B) ₹50,000; होम-लोन ब्याज ₹2,00,000)।",
  section80C: "80C — PF, PPF, ELSS, बीमा (₹)",
  section80DSelf: "80D स्वास्थ्य प्रीमियम — खुद/परिवार (₹)",
  section80DParents: "80D स्वास्थ्य प्रीमियम — माता-पिता (₹)",
  seniorCoveredSelf: "खुद/परिवार में कोई वरिष्ठ नागरिक शामिल है (सीमा ₹50,000)",
  seniorCoveredParents: "माता-पिता में कोई वरिष्ठ नागरिक शामिल है (सीमा ₹50,000)",
  nps: "NPS अतिरिक्त 80CCD(1B) (₹)",
  homeLoan: "होम-लोन ब्याज 24(b), खुद के रहने का घर (₹)",
  otherDeductions: "अन्य कटौतियाँ — 80G, 80E, 80TTA… (₹)",
  cappedAt: "{cap} गिना गया (सीमा)।",
  hraHeading: "HRA टैक्स-मुक्त हिस्सा (पुराना रिजीम)",
  basic: "बेसिक + DA सालाना (₹)",
  hraReceived: "मिला HRA सालाना (₹)",
  rentPaid: "दिया गया किराया सालाना (₹)",
  metro: "मेट्रो शहर (बेसिक + DA का 50%)",
  nonMetro: "गैर-मेट्रो (बेसिक + DA का 40%)",
  hraExemptionIs: "HRA टैक्स-मुक्त हिस्सा (तीनों में सबसे कम — असल HRA, किराया − (बेसिक+DA) का 10%, या (बेसिक+DA) का 50%/40%): {amount}",
  totalDeductions: "पुराने रिजीम में गिना गया कुल (कटौती + HRA टैक्स-मुक्त हिस्सा)",
  errorIncome: "सही सालाना आय डालें।",
  errorDeductions: "कटौती माइनस में नहीं हो सकती — रकम जाँच लें।",
  verdictEqual: "दोनों रिजीम में टैक्स बराबर है।",
  verdictSaves: "{regime} से साल में {amount} बचेंगे।",
  newRegime: "नया रिजीम",
  oldRegime: "पुराना रिजीम",
  standardDeduction: "स्टैंडर्ड डिडक्शन",
  deductionsRow: "कटौतियाँ और HRA टैक्स-मुक्त हिस्सा",
  taxableIncome: "टैक्स-योग्य आय",
  taxOnSlabs: "स्लैब पर टैक्स",
  rebate: "रिबेट (धारा 87A)",
  surcharge: "सरचार्ज",
  cess: "स्वास्थ्य व शिक्षा सेस (4%)",
  totalTax: "कुल टैक्स",
  effectiveRate: "कुल आय पर प्रभावी दर",
  slabHeading: "स्लैब-दर-स्लैब हिसाब",
  slabCol: "स्लैब",
  rateCol: "दर",
  incomeInSlabCol: "स्लैब में आय",
  taxCol: "टैक्स",
  above: "{amount} से ऊपर",
  upTo: "{amount} तक",
  copyResult: "परिणाम कॉपी करें",
  copyLink: "शेयर लिंक कॉपी करें",
  copied: "कॉपी हो गया!",
  notAdvice:
    "निवासी व्यक्तियों के लिए AY 2026-27 (FY 2025-26) का अनुमान; FY 2026-27 में स्लैब वही हैं। विशेष दर वाली आय (कैपिटल गेन्स, लॉटरी, क्रिप्टो) शामिल नहीं है। यह सामान्य जानकारी है, टैक्स सलाह नहीं — फाइल करने से पहले incometax.gov.in पर या CA से पक्का करें।",
};

const faqs: FaqItem[] = [
  {
    question: "₹15 लाख वेतन पर कितना टैक्स लगेगा?",
    answer:
      "नए रिजीम में ₹75,000 स्टैंडर्ड डिडक्शन के बाद टैक्स-योग्य आय ₹14,25,000 और टैक्स लगभग ₹97,500। पुराने रिजीम में ₹1.5 लाख 80C के बाद भी टैक्स लगभग ₹2,10,600, इसलिए नया रिजीम लगभग ₹1,13,100 सस्ता पड़ेगा। यह AY 2026-27 का अनुमान है, टैक्स सलाह नहीं।",
  },
  {
    question: "क्या ₹12 लाख तक आय टैक्स-फ्री है?",
    answer:
      "नए रिजीम में टैक्स-योग्य आय ₹12 लाख तक हो तो ₹60,000 तक की 87A रिबेट से टैक्स शून्य हो जाता है। ध्यान दें: रिबेट आय नहीं घटाती, बने हुए टैक्स को घटाती है — इसलिए आय टैक्स-मुक्त नहीं होती, टैक्स शून्य होता है। वेतनभोगियों को ₹75,000 स्टैंडर्ड डिडक्शन भी मिलता है, इसलिए ₹12.75 लाख तक के वेतन पर टैक्स नहीं लगता। ₹12 लाख से थोड़ा ऊपर जाने पर मार्जिनल रिलीफ़ (marginal relief) से टैक्स अचानक नहीं बढ़ता।",
  },
  {
    question: "पुराने रिजीम में कौन-सी कटौतियाँ मिलती हैं?",
    answer:
      "80C (₹1.5 लाख तक), 80D स्वास्थ्य बीमा (₹25,000, वरिष्ठ नागरिक हो तो ₹50,000; माता-पिता अलग से), NPS 80CCD(1B) अतिरिक्त ₹50,000 तक, HRA टैक्स-मुक्त हिस्सा और खुद के घर के होम-लोन ब्याज पर ₹2 लाख तक। ऊपर हर कटौती अलग डालें — सीमा अपने आप लागू होगी।",
  },
  {
    question: "HRA टैक्स-मुक्त हिस्सा कैसे निकलता है?",
    answer:
      "तीन रकमों में सबसे कम: असल HRA, किराया माइनस बेसिक+DA का 10%, और मेट्रो में बेसिक+DA का 50% (गैर-मेट्रो 40%)।",
  },
  {
    question: "क्या मेरी आय की जानकारी सेव होती है?",
    answer: "नहीं। सारा हिसाब आपके ब्राउज़र में निकलता है और नंबर किसी सर्वर पर नहीं भेजे जाते।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiIncomeTaxCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="नया और पुराना टैक्स रिजीम साथ-साथ निकालें और देखें कौन-सा सस्ता पड़ेगा।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>नया रिजीम या पुराना रिजीम?</h2>
            <p>
              हर साल आप दो तरीकों में से चुन सकते हैं। नए रिजीम में दरें कम और टैक्स-मुक्त सीमा
              ज़्यादा है, पर कटौतियाँ लगभग नहीं मिलतीं। पुराने रिजीम में दरें ज़्यादा हैं, पर 80C,
              स्वास्थ्य बीमा और होम-लोन ब्याज जैसी कटौतियाँ घटती हैं और HRA टैक्स-मुक्त हिस्सा मिलता है। यह कैलकुलेटर दोनों
              निकालकर फ़र्क़ दिखाता है।
            </p>
            <h2 className={h2}>टैक्स कैसे निकलता है</h2>
            <p>
              टैक्स-योग्य आय = कुल आय − स्टैंडर्ड डिडक्शन (नया ₹75,000, पुराना ₹50,000,
              वेतनभोगी/पेंशनर के लिए) − पुराने रिजीम में आपकी कटौतियाँ। फिर स्लैब-दर-स्लैब टैक्स,
              योग्य हों तो 87A रिबेट, ₹50 लाख से ऊपर सरचार्ज और अंत में 4% सेस। आँकड़े AY 2026-27
              (FY 2025-26) के हैं, आयकर विभाग (incometax.gov.in, 20 दिसंबर 2026 को जाँचे गए);
              FY 2026-27 में स्लैब वही हैं। यह सामान्य जानकारी है, टैक्स सलाह नहीं।
            </p>
            <p>
              HRA की महीने की रसीदों के लिए{" "}
              <a href="/hi/tools/rent-receipt-generator" className="text-blue-600 underline">किराया रसीद जनरेटर</a>,
              निवेश के मुनाफ़े पर टैक्स के लिए{" "}
              <a href="/hi/tools/sip-calculator" className="text-blue-600 underline">SIP कैलकुलेटर</a>{" "}
              और FD/RD ब्याज के लिए{" "}
              <a href="/hi/tools/interest-calculator" className="text-blue-600 underline">ब्याज कैलकुलेटर</a>{" "}
              देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-income-tax"
              heading="Salary par tax kitna lagega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={incomeTaxHinglish()}
            />
          </>
        }
      >
        <IncomeTaxCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
