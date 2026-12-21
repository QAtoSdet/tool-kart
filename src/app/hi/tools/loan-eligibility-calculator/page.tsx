import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { loanEligibilityHinglish } from "@/lib/hinglish";
import {
  LoanEligibilityCalculator,
  HINDI_LOAN_LABELS,
} from "@/components/tools/LoanEligibilityCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026);
// not native-reviewed. FOIR bands are lender convention; LTV caps from RBI
// Master Circular – Housing Finance para 3(a), checked 21 Dec 2026.
const englishPath = "/tools/loan-eligibility-calculator";
const path = `/hi${englishPath}`;
const title = "लोन पात्रता कैलकुलेटर";
const metaDescription =
  "सैलरी पर कितना होम लोन मिलेगा? FOIR से पात्रता — मौजूदा EMI, सह-आवेदक की आय और RBI LTV सीमा के साथ। मुफ़्त, निजी, बिना साइन-अप।";

export const metadata: Metadata = buildMetadata({
  title: "लोन पात्रता कैलकुलेटर — सैलरी पर कितना लोन",
  description: metaDescription,
  path,
  keywords: [
    "लोन पात्रता कैलकुलेटर",
    "salary par kitna home loan milega",
    "foir calculator hindi",
    "home loan eligibility hindi",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "₹1 लाख सैलरी पर कितना होम लोन मिलेगा?",
    answer:
      "आम 50% FOIR का उदाहरण: नेट आय ₹1,00,000, मौजूदा EMI ₹10,000 — FOIR सीमा सभी EMI मिलाकर ₹50,000 है, इसलिए नए लोन के लिए ₹40,000 बचता है। 8.5% दर और 20 साल की अवधि पर यह लगभग ₹46,09,234 का लोन बनता है; मौजूदा EMI न हो तो यही सैलरी लगभग ₹57,61,542 तक जाती है। आपके बैंक की FOIR सीमा, दर और अवधि से रकम बदलेगी — ऊपर अपने नंबर डालें।",
  },
  {
    question: "FOIR क्या है और बैंक कितना FOIR लेते हैं?",
    answer:
      "FOIR (Fixed Obligation to Income Ratio — आय के मुक़ाबले तय मासिक देनदारियों का अनुपात) आपकी नेट मासिक आय का वह हिस्सा है जो बैंक सभी EMI मिलाकर जाने देते हैं, नए लोन समेत। RBI ने कोई FOIR तय नहीं किया — हर बैंक की अपनी सीमा होती है। भारतीय बैंकों/HFC की प्रकाशित पात्रता गाइडों में कम आय पर 40–50%, आमतौर पर लगभग 50%, और ज़्यादा आय पर 55–65% देखने को मिलता है (21 दिसंबर 2026 को जाँचा गया)। इसलिए स्लाइडर 50% से शुरू होता है और बदला जा सकता है।",
  },
  {
    question: "मौजूदा EMI और क्रेडिट कार्ड से पात्रता घटती है?",
    answer:
      "हाँ, रुपये-रुपये घटती है: नए लोन के लिए दे सकने योग्य EMI = आय × FOIR − मौजूदा EMI। कई बैंक क्रेडिट कार्ड का न्यूनतम देय (कभी-कभी स्वीकृत लिमिट का कुछ %, बैलेंस शून्य हो तब भी) और कुछ उत्पादों में किराया भी गिनते हैं। आवेदन से पहले छोटा लोन बंद करना अक्सर उसकी बची रकम से ज़्यादा पात्रता बढ़ाता है, क्योंकि FOIR मासिक निकासी पर प्रतिक्रिया करता है।",
  },
  {
    question: "सह-आवेदक (co-applicant) जोड़ने से पात्रता बढ़ती है?",
    answer:
      "आमतौर पर हाँ: कामकाजी सह-आवेदक की नेट आय आपकी आय से जुड़ जाती है और FOIR सीमा दोनों पर मिलाकर लगती है। उनकी मौजूदा EMI भी गिनी जाती है। किसकी आय बैंक जोड़ेगा (जीवनसाथी, माता-पिता) और कितनी गिनेगा, यह बैंक पर निर्भर है — बैंक से पक्का करें।",
  },
  {
    question: "होम लोन पर RBI की LTV सीमा क्या है?",
    answer:
      "बैंक संपत्ति के मूल्य के तय प्रतिशत तक ही लोन दे सकता है। व्यक्तिगत होम लोन पर RBI यह प्रतिशत (loan-to-value, LTV) लोन की रकम के हिसाब से तय करता है: ₹30 लाख तक के लोन पर 90% तक, ₹30 लाख से ऊपर और ₹75 लाख तक 80%, और ₹75 लाख से ऊपर 75% (RBI Master Circular – Housing Finance, पैरा 3(a); 21 दिसंबर 2026 को जाँचा गया)। आय ज़्यादा लोन सह सके तब भी संपत्ति का मूल्य सीमा बनता है — कम से कम 10–25% डाउन पेमेंट और स्टाम्प ड्यूटी/रजिस्ट्रेशन अपने पैसे से। बैंक RBI से कम सीमा भी रख सकते हैं।",
  },
  {
    question: "उम्र से लोन की अवधि सीमित होती है?",
    answer:
      "आमतौर पर हाँ। बैंक अक्सर अवधि इतनी रखते हैं कि लोन रिटायरमेंट तक ख़त्म हो जाए — वेतनभोगी के लिए अक्सर 60–65 साल, स्व-रोज़गार के लिए कभी-कभी बाद में — लेकिन सही उम्र हर बैंक की नीति है, RBI का नियम नहीं। कम अवधि मतलब उसी लोन पर ज़्यादा EMI, इसलिए पात्रता घटती है। कैलकुलेटर चेतावनी देता है जब अवधि रिटायरमेंट उम्र से आगे जाती है।",
  },
  {
    question: "क्या यह लोन का प्रस्ताव या वित्तीय सलाह है? मेरे नंबर सेव होते हैं?",
    answer:
      "दोनों नहीं। यह FOIR पर आधारित संकेतात्मक अनुमान है जो आपके ब्राउज़र में चलता है; कुछ भी अपलोड या सेव नहीं होता, और इस पेज से कोई बैंक जुड़ा नहीं है। असली मंज़ूरी बैंक की FOIR सीमा, क्रेडिट स्कोर, नौकरी/प्रोफ़ाइल, आय दस्तावेज़ और संपत्ति पर निर्भर करती है। कुछ बुक करने से पहले बैंक से पात्रता पक्की करें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiLoanEligibilityPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="आपकी सैलरी कितना लोन सह सकती है, उसी तरीके से जैसे बैंक तय करते हैं: FOIR सीमा में से मौजूदा EMI घटाकर, आपकी दर और अवधि पर — सह-आवेदक की आय और RBI होम लोन LTV सीमा के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>बैंक कैसे तय करते हैं कि कितना लोन मिलेगा</h2>
            <p>
              संपत्ति देखने से पहले ज़्यादातर भारतीय बैंक वही हिसाब चलाते हैं: आपकी तय
              ज़िम्मेदारियाँ — हर EMI, नए लोन समेत — आपकी नेट मासिक आय के तय हिस्से से ऊपर नहीं
              होनी चाहिए। वही हिस्सा <strong>FOIR</strong> (Fixed Obligation to Income Ratio — आय के मुक़ाबले तय
              मासिक देनदारियों का अनुपात) है। दे सकने योग्य EMI = (आपकी आय +
              सह-आवेदक की आय) × FOIR − मौजूदा EMI, और अनुमानित अधिकतम लोन उस EMI को मानक घटते-बैलेंस
              फ़ॉर्मूले से उल्टा निकालकर मिलता है —{" "}
              <a href="/hi/tools/emi-calculator" className={link}>EMI कैलकुलेटर</a> का उल्टा हिसाब।
            </p>
            <h2 className={h2}>FOIR बैंकों का तरीका है, कानून नहीं</h2>
            <p>
              <strong>RBI ने कोई FOIR तय नहीं किया</strong>; हर बैंक और हाउसिंग फ़ाइनेंस कंपनी
              आय, नौकरी की श्रेणी, क्रेडिट स्कोर और उत्पाद देखकर अपनी सीमा रखती है। प्रकाशित
              पात्रता गाइडों में <strong>कम आय पर 40–50%, आमतौर पर लगभग 50%, और ज़्यादा आय पर
              55–65%</strong> देखने को मिलता है (21 दिसंबर 2026 को जाँचा गया)। स्व-रोज़गार की आय
              ITR से ली जाती है, अक्सर सालों का औसत, और कुछ बैंक कम अनुपात रखते हैं। ऊपर का
              स्लाइडर 50% से शुरू होता है — अपने बैंक की सीमा पता हो तो वहाँ रखें, और परिणाम को
              संकेतात्मक ही मानें।
            </p>
            <h2 className={h2}>उदाहरण: ₹1 लाख सैलरी, ₹10,000 मौजूदा EMI</h2>
            <p>
              नेट आय ₹1,00,000 पर 50% FOIR सभी EMI मिलाकर ₹50,000 देता है; ₹10,000 मौजूदा EMI के
              बाद नए लोन के लिए ₹40,000 बचता है। 8.5% दर और 20 साल पर अनुमानित अधिकतम लोन लगभग{" "}
              <strong>₹46,09,234</strong>। मौजूदा EMI पहले बंद कर दें तो यही सैलरी लगभग
              ₹57,61,542 तक जाती है। सह-आवेदक उल्टी दिशा में काम करता है: आय जुड़ जाती है, पर
              उनकी EMI भी गिनी जाती है। इन-हैंड सैलरी{" "}
              <a href="/hi/tools/salary-calculator" className={link}>सैलरी कैलकुलेटर</a> में निकाल
              सकते हैं।
            </p>
            <h2 className={h2}>होम लोन: ऊपर से RBI की LTV सीमा</h2>
            <p>
              होम लोन पर आय दो सीमाओं में से एक है। दूसरी सीमा संपत्ति का मूल्य है: बैंक उसके तय
              प्रतिशत तक ही लोन दे सकता है, और RBI व्यक्तिगत होम लोन पर यह प्रतिशत
              (loan-to-value, LTV) लोन की रकम के हिसाब से तय करता है: <strong>₹30 लाख तक के लोन पर 90% तक, ₹30 लाख से
              ऊपर और ₹75 लाख तक 80%, ₹75 लाख से ऊपर 75%</strong> (RBI Master Circular – Housing
              Finance, पैरा 3(a); 21 दिसंबर 2026 को rbi.org.in पर जाँचा गया)। सीमा लोन की रकम से
              तय होती है, संपत्ति के मूल्य से नहीं, और स्टाम्प ड्यूटी/रजिस्ट्रेशन संपत्ति मूल्य से
              बाहर रहते हैं (₹10 लाख तक के घरों को छोड़कर) — इसलिए कम से कम 10–25% डाउन पेमेंट और
              वे शुल्क अपने पैसे से रखें। बैंक इससे कम सीमा भी रख सकते हैं। उम्र भी मायने रखती है:
              बैंकों की अपेक्षा आमतौर पर लोन रिटायरमेंट तक ख़त्म करने की होती है (वेतनभोगी के लिए अक्सर 60–65 साल)।
            </p>
            <p>
              यह संकेतात्मक अनुमान है, वित्तीय सलाह या लोन का प्रस्ताव नहीं; इस पेज से कोई बैंक
              जुड़ा नहीं है। मंज़ूरी क्रेडिट स्कोर, नौकरी/प्रोफ़ाइल, आय दस्तावेज़ और संपत्ति पर भी
              निर्भर करती है। कुछ बुक करने से पहले बैंक से पात्रता पक्की करें, और किसी प्रस्ताव की
              EMI व कुल ब्याज{" "}
              <a href="/hi/tools/emi-calculator" className={link}>EMI कैलकुलेटर</a> में तुलना करें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-loan-eligibility"
              heading="Salary par kitna loan milega: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={loanEligibilityHinglish()}
            />
          </>
        }
      >
        <LoanEligibilityCalculator labels={HINDI_LOAN_LABELS} emiHref="/hi/tools/emi-calculator" />
      </HindiToolPage>
    </>
  );
}
