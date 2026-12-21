import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { gratuityHinglish } from "@/lib/hinglish";
import { GratuityCalculator } from "@/components/tools/GratuityCalculator";
import { HINDI_GRATUITY_LABELS } from "@/lib/nps-gratuity-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse 21 Dec 2026 under Vikas's standing approval;
// not native-reviewed.
const englishPath = "/tools/gratuity-calculator";
const path = `/hi${englishPath}`;
const title = "ग्रेच्युटी कैलकुलेटर";
const metaDescription =
  "मुफ़्त ग्रेच्युटी कैलकुलेटर हिंदी में: 15/26 फ़ॉर्मूले से बेसिक + DA और सेवा के सालों पर ग्रेच्युटी, 5 साल का नियम, ₹20 लाख सीमा और टैक्स।";

export const metadata: Metadata = buildMetadata({
  title: "ग्रेच्युटी कैलकुलेटर — कितनी ग्रेच्युटी मिलेगी",
  description: metaDescription,
  path,
  keywords: ["ग्रेच्युटी कैलकुलेटर", "gratuity calculator in hindi", "gratuity kitni milegi", "gratuity formula hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "ग्रेच्युटी कैसे निकलती है?",
    answer:
      "कानून के दायरे में आने वाले (covered) संस्थान में: ग्रेच्युटी = (आख़िरी बेसिक + DA) × 15/26 × सेवा के साल, जहाँ 6 महीने से ज़्यादा का हिस्सा पूरा साल गिना जाता है। उदाहरण: बेसिक + DA ₹50,000 महीना और 10 साल सेवा पर ग्रेच्युटी लगभग ₹2,88,462 होगी। 10 साल 7 महीने पर गिनी गई सेवा 11 साल और ग्रेच्युटी लगभग ₹3,17,308 होगी। कानून के दायरे से बाहर (non-covered) संस्थान में आम फ़ॉर्मूला बेसिक + DA × 15/30 × साल है।",
  },
  {
    question: "ग्रेच्युटी के लिए 5 साल ज़रूरी हैं क्या?",
    answer:
      "रिटायरमेंट, इस्तीफ़े या सेवानिवृत्ति पर कम से कम 5 साल की निरंतर सेवा चाहिए। मृत्यु या दिव्यांगता पर यह शर्त नहीं है। 21 नवंबर 2025 से लागू लेबर कोड के तहत फ़िक्स्ड-टर्म कर्मचारी 1 साल की सेवा के बाद पात्र हैं और उन्हें सेवा की अवधि के अनुपात में ग्रेच्युटी मिलती है — जितनी लंबी सेवा, उतनी ज़्यादा रकम। श्रमजीवी पत्रकारों (working journalists) के लिए यह अवधि 3 साल है।",
  },
  {
    question: "ग्रेच्युटी ज़्यादा से ज़्यादा कितनी और टैक्स कितना?",
    answer:
      "कानूनी ग्रेच्युटी की सीमा ₹20,00,000 है (कॉन्ट्रैक्ट या अवॉर्ड/समझौते — award/settlement, जैसे यूनियन समझौता — में बेहतर शर्तें हों तो ज़्यादा मिल सकता है)। गैर-सरकारी कर्मचारी के लिए धारा 10(10) में छूट फ़ॉर्मूले की रकम, ₹20 लाख और मिली ग्रेच्युटी में सबसे कम तक है, इसलिए ₹20 लाख तक आम तौर पर पूरी टैक्स-मुक्त रहती है। सरकारी कर्मचारी की ग्रेच्युटी पूरी टैक्स-मुक्त है।",
  },
  {
    question: "नए लेबर कोड से ग्रेच्युटी में क्या बदला?",
    answer:
      "चारों लेबर कोड 21 नवंबर 2025 से लागू हुए; ग्रेच्युटी अब Code on Social Security, 2020 की धारा 53 के तहत है और Payment of Gratuity Act, 1972 निरस्त हो गया। फ़ॉर्मूला और ₹20 लाख सीमा वही है, लेकिन फ़िक्स्ड-टर्म कर्मचारी 1 साल बाद पात्र हुए और वेतन की परिभाषा में वेतन कुल पारिश्रमिक का कम से कम 50% माना जाता है। केंद्रीय नियम 8 मई 2026 को अधिसूचित हुए; राज्य क्षेत्र में राज्य के नियम लागू होते हैं।",
  },
  {
    question: "ग्रेच्युटी CTC पर निकलती है या बेसिक पर?",
    answer:
      "बेसिक + DA पर, CTC या ग्रॉस सैलरी पर नहीं। HRA, बोनस और ओवरटाइम शामिल नहीं हैं — लेकिन वे कुल पारिश्रमिक के 50% से ज़्यादा हों तो अतिरिक्त हिस्सा वेतन में जुड़ जाता है। ऊपर कुल मासिक पारिश्रमिक डालने से यह नियम लागू हो जाता है।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiGratuityCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="15/26 फ़ॉर्मूले से आख़िरी बेसिक + DA पर ग्रेच्युटी — 5 साल का नियम, फ़िक्स्ड-टर्म 1 साल से, ₹20 लाख सीमा और टैक्स का बँटवारा।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>ग्रेच्युटी क्या है</h2>
            <p>
              ग्रेच्युटी लंबी सेवा के बाद नौकरी खत्म होने पर नियोक्ता द्वारा दी जाने वाली
              एकमुश्त रकम है — सेवानिवृत्ति, रिटायरमेंट या इस्तीफ़े पर कम से कम 5 साल की
              निरंतर सेवा के बाद, और मृत्यु या दिव्यांगता पर बिना इस शर्त के। हिसाब{" "}
              <strong>बेसिक + DA</strong> पर होता है, CTC पर नहीं; CTC में ग्रेच्युटी
              प्रावधान कैसे बैठता है, यह{" "}
              <a href="/hi/tools/salary-calculator" className="text-blue-600 underline">
                सैलरी कैलकुलेटर
              </a>{" "}
              में देखें।
            </p>
            <h2 className={h2}>उदाहरण: बेसिक + DA ₹50,000, सेवा 10 साल</h2>
            <p>
              ₹50,000 × 15/26 × 10 = लगभग ₹2,88,462 ग्रेच्युटी, जो ₹20 लाख सीमा से कम
              होने से गैर-सरकारी कर्मचारी के लिए पूरी टैक्स-मुक्त है। सेवा 10 साल
              7 महीने हो तो गिनी गई सेवा 11 साल और ग्रेच्युटी लगभग ₹3,17,308 होगी।
              रिटायरमेंट आय की योजना के लिए{" "}
              <a href="/hi/tools/nps-calculator" className="text-blue-600 underline">
                NPS कैलकुलेटर
              </a>{" "}
              और टैक्स के लिए{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              देखें। यह शैक्षणिक कैलकुलेटर है, कानूनी या टैक्स सलाह नहीं।
            </p>
            <HinglishQuickAnswers
              id="hinglish-gratuity"
              heading="Gratuity kitni milegi: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={gratuityHinglish()}
            />
          </>
        }
      >
        <GratuityCalculator labels={HINDI_GRATUITY_LABELS} />
      </HindiToolPage>
    </>
  );
}
