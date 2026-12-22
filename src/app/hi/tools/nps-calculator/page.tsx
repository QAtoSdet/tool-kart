import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { npsHinglish } from "@/lib/hinglish";
import { NpsCalculator } from "@/components/tools/NpsCalculator";
import { HINDI_NPS_LABELS } from "@/lib/nps-gratuity-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse 21 Dec 2026 under Vikas's standing approval;
// not native-reviewed.
const englishPath = "/tools/nps-calculator";
const path = `/hi${englishPath}`;
const title = "NPS कैलकुलेटर";
const metaDescription =
  "मुफ़्त NPS कैलकुलेटर हिंदी में: हर महीने जमा से 60 साल पर कॉर्पस, गैर-सरकारी खातों में 80% लंप सम और 20% एन्युटी (सरकारी में 60/40), पेंशन और टैक्स का हिसाब।";

export const metadata: Metadata = buildMetadata({
  title: "NPS कैलकुलेटर — 60 साल पर कॉर्पस और पेंशन",
  description: metaDescription,
  path,
  keywords: ["nps कैलकुलेटर", "nps calculator in hindi", "nps mein kitna milega", "nps pension hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "NPS में हर महीने 10000 डालें तो 60 साल पर कितना मिलेगा?",
    answer:
      "30 साल की उम्र से 60 साल तक हर महीने ₹10,000 जमा करने पर कुल जमा ₹36,00,000 होगा। 10% सालाना रिटर्न मानें तो कॉर्पस लगभग ₹2,27,93,253 होगा। NPS बाज़ार से जुड़ा है, इसलिए रिटर्न अनुमान है, गारंटी नहीं — ऊपर कम रिटर्न डालकर भी देखें।",
  },
  {
    question: "60 साल पर NPS से कितना लंप सम निकाल सकते हैं?",
    answer:
      "16 दिसंबर 2025 से लागू PFRDA के नए नियमों में गैर-सरकारी खाते (All Citizen और Corporate) में 80% तक लंप सम और कम से कम 20% एन्युटी है; पहले 60/40 था। सरकारी खाते में 60/40 ही है। कॉर्पस ₹8 लाख या कम हो तो 100% निकाल सकते हैं — एक साथ, या SLW (Systematic Lump-sum Withdrawal, तय किस्तों में एकमुश्त निकासी) से किस्तों में; ₹8–12 लाख के बीच ₹6 लाख तक लंप सम और बाकी कम से कम 6 साल में SUR (Systematic Unit Redemption — तय किस्तों में यूनिट बेचकर निकासी) या एन्युटी का विकल्प भी है।",
  },
  {
    question: "क्या 80% लंप सम टैक्स-मुक्त है?",
    answer:
      "नहीं — आयकर छूट कॉर्पस के 60% तक ही है। PFRDA ने लंप सम 80% किया, लेकिन टैक्स छूट नहीं बढ़ी, इसलिए 60% से 80% वाला हिस्सा आपकी आय में जुड़कर स्लैब दर से टैक्स होगा, जैसा कानून दिसंबर 2026 में है। एन्युटी खरीदने में लगी रकम पर धारा 80CCD(5) के तहत खरीद के उसी साल टैक्स नहीं लगता — वह रकम उस साल मिली हुई नहीं मानी जाती; टैक्स पेंशन मिलने पर हर साल लगता है।",
  },
  {
    question: "NPS जमा पर टैक्स छूट कितनी मिलती है?",
    answer:
      "पुराने रिजीम में अपने Tier I योगदान पर 80CCD(1) में कुल 80C सीमा के अंदर ₹1.5 लाख तक और 80CCD(1B) में अतिरिक्त ₹50,000 — कुल ₹2 लाख तक। नए रिजीम में अपने योगदान पर छूट नहीं है। नियोक्ता का योगदान 80CCD(2) में दोनों रिजीम में टैक्स-मुक्त है: गैर-सरकारी कर्मचारी के लिए पुरानी में वेतन का 10%, नई में 14% तक। Tier II जमा पर टैक्स लाभ नहीं है।",
  },
  {
    question: "NPS से निकासी कब होती है? समय से पहले निकाल सकते हैं?",
    answer:
      "All Citizen खाते में सामान्य निकासी 15 साल पूरे होने या 60 साल की उम्र पर होती है, जो पहले हो; Corporate और सरकारी खाते में रिटायरमेंट पर। 85 साल तक खाता जारी रख सकते हैं। समय से पहले निकासी में ज़्यादा से ज़्यादा 20% लंप सम और कम से कम 80% एन्युटी है, कॉर्पस ₹5 लाख या कम हो तो 100% निकासी हो सकती है; पुरानी 5 साल की लॉक-इन दिसंबर 2025 में हट गई।",
  },
  { question: "NPS एन्युटी से पेंशन कितनी मिलेगी?", answer: "यह इस पर निर्भर है कि एन्युटी में कितना लगाया और निकासी के समय बीमा कंपनियाँ क्या एन्युटी दर देती हैं, जो एन्युटी विकल्प (जैसे खरीद कीमत वापसी के साथ या बिना) और उम्र से बदलती है। ऊपर एन्युटी दर बदली जा सकने वाली धारणा है: 7.5% सालाना पर ₹45,58,651 की एन्युटी (₹2.28 करोड़ के उदाहरण कॉर्पस का 20%) लगभग ₹28,492/महीना देती है। पेंशन आय के रूप में टैक्स-योग्य है।" },
  { question: "क्या NPS रिटर्न PPF जैसा पक्का है?", answer: "नहीं। NPS बाज़ार से जुड़े पेंशन फंडों (इक्विटी, कॉर्पोरेट बॉन्ड, सरकारी प्रतिभूतियाँ, विकल्प) में निवेश करता है, जो आप या auto/lifecycle विकल्प चुनता है, इसलिए रिटर्न बदलता है और छोटे समय में माइनस भी हो सकता है। PPF और सुकन्या समृद्धि इसके उलट सरकार की अधिसूचित दर देते हैं। हर NPS आंकड़े को शैक्षणिक अनुमान मानें, वित्तीय सलाह नहीं।" },
  { question: "क्या मेरे नंबर सेव होते हैं?", answer: "नहीं। सब हिसाब आपके ब्राउज़र में होता है और कुछ भी सर्वर पर नहीं भेजा जाता।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiNpsCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="दिसंबर 2025 के नए निकासी नियमों के साथ NPS कॉर्पस: गैर-सरकारी खातों में 80% तक लंप सम, कम से कम 20% एन्युटी (सरकारी में 60/40), पेंशन और टैक्स का बँटवारा।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>NPS क्या है</h2>
            <p>
              NPS (National Pension System) PFRDA के तहत चलने वाली रिटायरमेंट बचत व्यवस्था
              है। Tier I रिटायरमेंट खाता है, जिसमें पैसा बाज़ार से जुड़े पेंशन फ़ंड में लगा
              रहता है; निकासी पर एक हिस्से से एन्युटी (बीमा कंपनी से पेंशन) खरीदनी होती है
              और बाकी लंप सम मिलता है। Tier II कभी भी निकासी वाला खाता है, जिस पर टैक्स
              लाभ नहीं है। NPS बाज़ार से जुड़ा है, इसलिए ऊपर का रिटर्न आपका अनुमान है —{" "}
              <a href="/hi/tools/ppf-calculator" className="text-blue-600 underline">
                PPF कैलकुलेटर
              </a>{" "}
              की घोषित दर जैसा पक्का नहीं।
            </p>
            <h2 className={h2}>उदाहरण: 30 साल से हर महीने ₹10,000</h2>
            <p>
              30 से 60 साल तक हर महीने ₹10,000 जमा करने पर कुल जमा ₹36,00,000 और 10%
              रिटर्न मानने पर कॉर्पस लगभग ₹2,27,93,253 होगा। 80% लंप सम लगभग
              ₹1,82,34,603 मिलेगा, जिसमें कॉर्पस का 60% यानी लगभग ₹1,36,75,952
              टैक्स-मुक्त और बाकी लगभग ₹45,58,651 टैक्स-योग्य होगा; 20% एन्युटी लगभग
              ₹45,58,651 से 7.5% एन्युटी दर पर करीब ₹28,492 महीना पेंशन बनेगी, जो टैक्स
              योग्य है। सैलरी पर टैक्स के लिए{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              और बाज़ार निवेश के लिए{" "}
              <a href="/hi/tools/sip-calculator" className="text-blue-600 underline">
                SIP कैलकुलेटर
              </a>{" "}
              देखें। यह शैक्षणिक कैलकुलेटर है, वित्तीय सलाह नहीं।
            </p>
            <HinglishQuickAnswers
              id="hinglish-nps"
              heading="NPS mein kitna milega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={npsHinglish()}
            />
          </>
        }
      >
        <NpsCalculator labels={HINDI_NPS_LABELS} />
      </HindiToolPage>
    </>
  );
}
