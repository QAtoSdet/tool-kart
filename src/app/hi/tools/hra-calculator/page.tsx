import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { hraHinglish } from "@/lib/hinglish";
import { HraCalculator } from "@/components/tools/HraCalculator";
import { HINDI_HRA_LABELS } from "@/lib/salary-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (overnight Batch 4,
// 21 Dec 2026); not native-reviewed.
const englishPath = "/tools/hra-calculator";
const path = `/hi${englishPath}`;
const title = "HRA कैलकुलेटर";
const metaDescription =
  "मुफ़्त HRA कैलकुलेटर हिंदी में: तीन सीमाओं में सबसे कम वाला टैक्स-मुक्त हिस्सा, 1 अप्रैल 2026 से आठ शहरों में 50% सीमा के साथ।";

export const metadata: Metadata = buildMetadata({
  title: "HRA कैलकुलेटर — टैक्स-मुक्त हिस्सा कितना होगा",
  description: metaDescription,
  path,
  keywords: ["hra कैलकुलेटर", "hra calculator in hindi", "hra exemption kaise nikale", "bengaluru metro hra"],
});

const faqs: FaqItem[] = [
  {
    question: "HRA का टैक्स-मुक्त हिस्सा कैसे निकलता है?",
    answer:
      "टैक्स-मुक्त हिस्सा किराए की अवधि के लिए तीन रकमों में सबसे कम होता है: (1) मिला असली HRA, (2) किराया घटा वेतन (बेसिक + सेवानिवृत्ति लाभों वाला DA, और टर्नओवर कमीशन) का 10%, और (3) सूचीबद्ध शहर में उस वेतन का 50%, बाकी जगह 40%। बाकी HRA टैक्स-योग्य है। उदाहरण: बेसिक + DA ₹50,000 महीना, HRA ₹25,000, बेंगलुरु में किराया ₹25,000 — सीमाएँ साल में ₹3,00,000, ₹2,40,000 और ₹3,00,000 हैं, इसलिए टैक्स-मुक्त हिस्सा ₹2,40,000 और टैक्स-योग्य HRA ₹60,000 है।",
  },
  {
    question: "किन शहरों में 50% सीमा है?",
    answer:
      "Tax Year 2026-27 से (1 अप्रैल 2026 की सैलरी से) आठ शहरों में: दिल्ली, मुंबई, कोलकाता, चेन्नई, हैदराबाद, पुणे, अहमदाबाद और बेंगलुरु — आयकर नियम, 2026, नियम 279, जैसा आयकर विभाग की आधिकारिक साइट (incometaxindia.gov.in) पर दिया है। FY 2025-26 तक सिर्फ़ दिल्ली, मुंबई, कोलकाता और चेन्नई में 50% सीमा थी; बेंगलुरु, हैदराबाद, पुणे और अहमदाबाद में 40% थी। बाकी हर जगह दोनों अवधियों में 40% है। जिस साल की घोषणा या फ़ाइलिंग हो, ऊपर वही अवधि चुनें।",
  },
  {
    question: "क्या नए टैक्स रिजीम में HRA का टैक्स-मुक्त हिस्सा मिलता है?",
    answer:
      "नहीं। HRA का टैक्स-मुक्त हिस्सा सिर्फ़ पुराने रिजीम में मिलता है; डिफ़ॉल्ट नए रिजीम में पूरा HRA टैक्स-योग्य है। इसलिए सिर्फ़ HRA देखकर रिजीम न चुनें — आयकर कैलकुलेटर या सैलरी कैलकुलेटर में किराए और छूटों समेत दोनों का कुल टैक्स तुलना करें।",
  },
  {
    question: "अपने घर में रहते हैं या किराया नहीं देते तो?",
    answer:
      "तब कोई टैक्स-मुक्त हिस्सा नहीं — पूरा HRA टैक्स-योग्य है। टैक्स-मुक्त हिस्सा तभी मिलता है जब सच में HRA मिलता हो, आप ऐसे घर का किराया देते हों जो आपका अपना न हो, और वहीं रहते हों। किराया बेसिक + DA के 10% या उससे कम हो तो दूसरी सीमा शून्य होती है और HRA कितना भी बड़ा हो, टैक्स-मुक्त हिस्सा नहीं मिलता।",
  },
  {
    question: "नियोक्ता कौन से कागज़ माँग सकते हैं?",
    answer:
      "आमतौर पर घोषणा के लिए किराया अनुबंध और किराए की रसीदें (Tax Year 2026-27 से Form 124, पहले Form 12BB)। सालाना किराया ₹1,00,000 से ज़्यादा हो तो कर्मचारी को मकान मालिक का नाम, पता और PAN नियोक्ता को देना ज़रूरी है। अनुबंध और भुगतान का प्रमाण (बैंक ट्रांसफ़र सबसे आसान) संभालकर रखें।",
  },
  { question: "अप्रैल 2026 से Bengaluru में किराये पर रहने पर कितना ज़्यादा टैक्स-मुक्त हिस्सा मिलेगा?", answer: "यह इस पर निर्भर है कि किस सीमा का आंकड़ा सबसे कम है। बेसिक + DA ₹50,000/महीना, HRA ₹25,000 और किराया ₹30,000 हो तो FY 2025-26 में टैक्स-मुक्त हिस्सा ₹2,40,000 था (40% सीमा) और कर वर्ष 2026-27 से ₹3,00,000 है — पुराने रिजीम में ₹60,000 ज़्यादा टैक्स-मुक्त। किराये वाली सीमा या असली HRA पहले से सबसे कम हो तो शहर बदलने से कोई अंतर नहीं पड़ता।" },
  { question: "साल के सिर्फ़ कुछ हिस्से किराये पर रहे हों तो?", answer: "टैक्स-मुक्त हिस्सा सिर्फ़ उस अवधि के लिए है जिसमें किराये के घर में रहे और किराया दिया। ऊपर महीनों की संख्या डालें, तीनों सीमाएँ उसी अवधि के हिसाब से बदलती हैं। बेसिक, HRA या किराया साल के बीच बदला हो तो हर हिस्से के लिए कैलकुलेटर अलग चलाकर टैक्स-मुक्त हिस्से जोड़ें।" },
  { question: "क्या मेरे नंबर सेव होते हैं?", answer: "नहीं। सब हिसाब आपके ब्राउज़र में होता है और कुछ भी सर्वर पर नहीं भेजा जाता। शेयर लिंक में सिर्फ़ आपके डाले नंबर होते हैं, और सिर्फ़ तब जब आप उसे कॉपी करें।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiHraCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="तीन सीमाओं में सबसे कम वाले नियम से HRA टैक्स-मुक्त हिस्सा — 1 अप्रैल 2026 से लागू आठ 50%-सीमा वाले शहरों के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>तीन सीमाओं में सबसे कम वाला नियम</h2>
            <p>
              स्लिप पर HRA लिखा होने से पूरा HRA टैक्स-मुक्त नहीं हो जाता। टैक्स-मुक्त हिस्सा इन
              तीन में <strong>सबसे कम</strong> होता है: मिला असली HRA; किराया घटा वेतन
              (बेसिक + सेवानिवृत्ति लाभों वाला DA) का 10%; और सूचीबद्ध शहर में उस वेतन का
              50% या बाकी जगह 40%। बेसिक + DA ₹50,000 महीना, HRA ₹25,000 और बेंगलुरु में
              किराया ₹25,000 हो तो सीमाएँ ₹3,00,000, ₹2,40,000 और ₹3,00,000 हैं — यानी
              ₹2,40,000 टैक्स-मुक्त और ₹60,000 टैक्स-योग्य सैलरी।
            </p>
            <h2 className={h2}>शहरों की सूची 1 अप्रैल 2026 को बदली — जाँची हुई</h2>
            <p>
              FY 2025-26 तक सिर्फ़ दिल्ली, मुंबई, कोलकाता और चेन्नई में 50% सीमा थी (आयकर
              अधिनियम, 1961, धारा 10(13A), नियम 2A)। Tax Year 2026-27 से आयकर नियम, 2026
              (नियम 279) में <strong>हैदराबाद, पुणे, अहमदाबाद और बेंगलुरु</strong> जुड़ गए —
              यह आयकर विभाग की आधिकारिक साइट (incometaxindia.gov.in, TY 2026-27 के लिए
              &quot;Employees – Benefits allowable&quot;) पर जाँचा गया है, सिर्फ़ समाचारों पर
              नहीं। ऊपर अवधि चुनने से सही सूची लगती है: ₹50,000 बेसिक + DA और ₹30,000
              किराए पर बेंगलुरु में टैक्स-मुक्त हिस्सा ₹2,40,000 से बढ़कर ₹3,00,000 हो जाता है।
            </p>
            <p>
              HRA का टैक्स-मुक्त हिस्सा सिर्फ़ पुराने रिजीम में मिलता है। टैक्स-मुक्त हिस्सा{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              में 80C समेत डालकर तुलना करें, या{" "}
              <a href="/hi/tools/salary-calculator" className="text-blue-600 underline">
                सैलरी कैलकुलेटर
              </a>{" "}
              में दोनों रिजीम की इन-हैंड सैलरी देखें। महीने की रसीदें चाहिए तो{" "}
              <a href="/hi/tools/rent-receipt-generator" className="text-blue-600 underline">
                किराया रसीद जनरेटर
              </a>{" "}
              PAN और रेवेन्यू स्टैम्प चेतावनी के साथ 1–12 रसीदें बनाता है। यह शैक्षणिक कैलकुलेटर है, टैक्स
              सलाह नहीं।
            </p>
            <HinglishQuickAnswers
              id="hinglish-hra"
              heading="HRA exemption kaise nikale: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={hraHinglish()}
            />
          </>
        }
      >
        <HraCalculator labels={HINDI_HRA_LABELS} />
      </HindiToolPage>
    </>
  );
}
