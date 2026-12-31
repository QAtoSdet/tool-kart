import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { epfHinglish } from "@/lib/hinglish";
import { EpfCalculator, HINDI_EPF_LABELS } from "@/components/tools/EpfCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (Batch E,
// 21 Dec 2026); not native-reviewed.
const englishPath = "/tools/epf-calculator";
const path = `/hi${englishPath}`;
const title = "EPF कैलकुलेटर";
const metaDescription =
  "मुफ़्त EPF/PF कैलकुलेटर हिंदी में: 8.25% दर (FY2025-26), ₹25,000 वेतन सीमा, EPS हिस्सा व VPF के साथ 58 की उम्र पर PF बैलेंस जानें — बिना साइन-अप।";

export const metadata: Metadata = buildMetadata({
  title: "EPF कैलकुलेटर — PF कितना मिलेगा? 8.25% दर",
  description: metaDescription,
  path,
  keywords: ["epf कैलकुलेटर", "pf calculator in hindi", "epf mein kitna milega", "pf balance hindi", "epf interest rate hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "EPF की ब्याज दर अभी कितनी है?",
    answer:
      "FY2025-26 के लिए 8.25% सालाना — EPFO के Central Board of Trustees ने 2 मार्च 2026 को सिफ़ारिश की (PIB) और सरकार ने जून 2026 में मंज़ूरी दी; FY2024-25 में भी 8.25% थी। FY2026-27 की दर अभी घोषित नहीं है, इसलिए ऊपर दर बदली जा सकती है (21 दिसंबर 2026 को जाँची गई)।",
  },
  {
    question: "EPF वेतन सीमा ₹15,000 है या ₹25,000?",
    answer:
      "17 सितंबर 2026 से ₹25,000 हर महीने (Code on Social Security, 2020 के तहत अधिसूचना S.O. 5109(E); PIB)। 16 सितंबर 2026 तक यह ₹15,000 थी। नई सीमा पर आपका योगदान ₹3,000, EPS में अधिकतम ₹2,083 और नियोक्ता का EPF हिस्सा ₹917 है। ₹1,800/₹1,250/₹550 लिखने वाले पुराने लेख पुरानी सीमा पर हैं।",
  },
  {
    question: "नियोक्ता का 12% कहाँ जाता है?",
    answer:
      "पूरा आपके PF खाते में नहीं आता। नियोक्ता के 12% में से वेतन का 8.33% (₹25,000 सीमा तक, अधिकतम ₹2,083) EPS पेंशन में जाता है और बचा हिस्सा आपके EPF में। आपका 12% पूरा EPF में जाता है। ₹25,000 सीमा पर नियोक्ता का 12% कुल ₹3,000 महीना है: इसमें से ₹2,083 (वेतन का 8.33%, सीमा तक) EPS पेंशन में और ₹917 आपके EPF में जाता है। इसलिए सैलरी कैलकुलेटर में दिखने वाला \"नियोक्ता PF ₹3,000\" वही ₹3,000 है — यह पेज उसी रकम को EPS और EPF हिस्सों में बाँटकर दिखाता है; यह उसके ऊपर अतिरिक्त रकम नहीं है। EDLI बीमा (0.5%, अधिकतम ₹125) और प्रशासन शुल्क (0.5%) नियोक्ता अलग से देते हैं — आपके वेतन से नहीं कटता।",
  },
  {
    question: "58 की उम्र पर EPF कितना होगा?",
    answer:
      "उदाहरण: बेसिक+DA ₹40,000, PF ₹25,000 सीमा पर, मौजूदा बैलेंस ₹2,00,000, उम्र 30 से 58, दर 8.25% ही रहे — लगभग ₹67,23,949। हर महीने ₹5,000 VPF जोड़ने पर यही उदाहरण लगभग ₹1,29,57,201 हो जाता है। यह स्थिर दर पर अनुमान है, पक्की रकम नहीं — EPFO हर साल दर घोषित करता है।",
  },
  {
    question: "VPF क्या है, उस पर टैक्स लगता है?",
    answer:
      "Voluntary Provident Fund आपके वेतन से EPF में डाली गई अतिरिक्त रकम है, ब्याज वही मिलता है; नियोक्ता इसमें हिस्सा नहीं देता। टैक्स: एक वित्तीय वर्ष में आपके अपने योगदान (12% + VPF) के ₹2,50,000 से ऊपर वाले हिस्से के ब्याज पर टैक्स लगता है (जहाँ नियोक्ता योगदान नहीं देते, सीमा ₹5,00,000)। कैलकुलेटर उन सालों को चिह्नित करता है। यह सामान्य जानकारी है, टैक्स सलाह नहीं।",
  },
  {
    question: "EPF कब निकाल सकते हैं?",
    answer:
      "EPFO के 2025 के सरल नियमों के तहत: 12 महीने बाद निकासी के लिए योग्य बैलेंस (आपका हिस्सा + नियोक्ता का EPF हिस्सा + दोनों पर ब्याज) का 75% तक आंशिक निकासी, 25% खाते में रहेगा। बेरोज़गारी में 75% तुरंत और बाकी 25% एक साल बाद। रिटायरमेंट, स्थायी दिव्यांगता, छँटनी, स्वैच्छिक रिटायरमेंट या भारत हमेशा के लिए छोड़ने पर पूरी निकासी। EPS पेंशन आम तौर पर कम से कम 10 साल EPS सदस्यता के बाद 58 की उम्र से मिलती है। चाहें तो 50 की उम्र से घटी हुई पेंशन पहले शुरू कर सकते हैं: 58 से जितने साल पहले शुरू करेंगे, हर साल के लिए पेंशन 4% कम होगी (50 पर शुरू करने से लगभग 32% कम), और यह कटौती स्थायी है — 58 पर पेंशन वापस नहीं बढ़ती (Employees' Pension Scheme, 1995, पैरा 12(7))। 58 के बाद 60 की उम्र तक पेंशन टालने पर हर साल के लिए 4% बढ़ोतरी मिलती है। दावा करने से पहले EPFO के मौजूदा नियम जाँचें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiEpfCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="FY2025-26 की घोषित 8.25% दर पर रिटायरमेंट का PF बैलेंस — नई ₹25,000 वेतन सीमा, EPS बँटवारे और VPF के सही हिसाब के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>EPF क्या है</h2>
            <p>
              EPF (Employees&apos; Provident Fund) EPFO द्वारा चलाई जाने वाली वेतनभोगी
              कर्मचारियों की रिटायरमेंट बचत योजना है। आप बेसिक वेतन + महंगाई भत्ते का 12%
              देते हैं और नियोक्ता भी 12% देते हैं — लेकिन नियोक्ता का हिस्सा बँटता है: वेतन
              का 8.33% (₹25,000 सीमा तक, अधिकतम ₹2,083) EPS पेंशन में जाता है और बचा हिस्सा ही आपके PF खाते में आता है। ब्याज
              दर हर साल घोषित होती है: <strong>FY2025-26 के लिए 8.25%</strong> (Central Board
              of Trustees, 2 मार्च 2026, PIB; जून 2026 में मंज़ूर), FY2024-25 जितनी ही।
              FY2026-27 की दर अभी घोषित नहीं है, इसलिए ऊपर दर बदली जा सकती है — 21 दिसंबर
              2026 को जाँची गई।
            </p>
            <h2 className={h2}>वेतन सीमा सितंबर 2026 में ₹25,000 हो गई</h2>
            <p>
              वैधानिक वेतन सीमा एक दशक से ज़्यादा समय तक ₹15,000 थी।{" "}
              <strong>17 सितंबर 2026 से यह ₹25,000 है</strong> (Code on Social Security, 2020
              के तहत अधिसूचना S.O. 5109(E))। सीमा पर आपका योगदान ₹3,000, EPS में ₹2,083 और
              नियोक्ता का EPF हिस्सा ₹917 है — पुराने लेखों के ₹1,800/₹1,250/₹550 नहीं। यह ₹3,000 सीमा पर नियोक्ता का पूरा 12% है (EPS पेंशन में ₹2,083 + EPF में ₹917), इसलिए सैलरी कैलकुलेटर में दिखने वाला &quot;नियोक्ता PF ₹3,000&quot; और ऊपर का EPS/EPF बँटवारा एक ही रकम है, दो अलग रकमें नहीं। कई
              नियोक्ता PF सीमा तक रखते हैं, कुछ पूरे बेसिक + DA पर देते हैं; सैलरी स्लिप बताती है
              कि आपका कौन सा है, और कैलकुलेटर दोनों का हिसाब करता है।
            </p>
            <h2 className={h2}>उदाहरण: 30 से 58 की उम्र, सीमा पर PF</h2>
            <p>
              बेसिक+DA ₹40,000, PF ₹25,000 सीमा पर, खाते में ₹2,00,000, दर 8.25% ही रहे तो
              58 की उम्र पर लगभग <strong>₹67,23,949</strong>। हर महीने ₹5,000 VPF जोड़ने पर
              यही उदाहरण लगभग ₹1,29,57,201 हो जाता है। स्वैच्छिक बचत के लिए{" "}
              <a href="/hi/tools/ppf-calculator" className="text-blue-600 underline">
                PPF कैलकुलेटर
              </a>{" "}
              और वेतन के लिए{" "}
              <a href="/hi/tools/salary-calculator" className="text-blue-600 underline">
                सैलरी कैलकुलेटर
              </a>{" "}
              देखें। यह शैक्षणिक कैलकुलेटर है, वित्तीय सलाह नहीं; असली बैलेंस EPFO पासबुक में
              देखें।
            </p>
            <h2 className={h2}>EPS पेंशन: 58 से, या 50 से घटी हुई</h2>
            <p>
              EPS पेंशन आम तौर पर कम से कम 10 साल EPS सदस्यता के बाद 58 की उम्र से मिलती है —
              ऊपर के बँटवारे में EPS में जाने वाली रकम पेंशन है, निकालने योग्य PF बैलेंस का हिस्सा
              नहीं। चाहें तो 50 की उम्र से घटी हुई पेंशन पहले शुरू कर सकते हैं: 58 से जितने साल
              पहले, हर साल के लिए 4% कटौती (50 पर शुरू करने से लगभग 32% कम), और यह कटौती स्थायी
              है — 58 पर पेंशन वापस नहीं बढ़ती (Employees&apos; Pension Scheme, 1995, पैरा
              12(7))। 58 के बाद 60 की उम्र तक पेंशन टालने पर हर साल के लिए 4% बढ़ोतरी मिलती है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-epf"
              heading="EPF mein kitna milega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={epfHinglish()}
            />
          </>
        }
      >
        <EpfCalculator labels={HINDI_EPF_LABELS} />
      </HindiToolPage>
    </>
  );
}
