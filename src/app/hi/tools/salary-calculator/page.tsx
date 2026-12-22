import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { salaryHinglish } from "@/lib/hinglish";
import { SalaryCalculator } from "@/components/tools/SalaryCalculator";
import { HINDI_SALARY_LABELS } from "@/lib/salary-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (overnight Batch 4,
// 21 Dec 2026); not native-reviewed.
const englishPath = "/tools/salary-calculator";
const path = `/hi${englishPath}`;
const title = "सैलरी कैलकुलेटर — CTC से इन-हैंड";
const metaDescription =
  "मुफ़्त सैलरी कैलकुलेटर हिंदी में: सालाना CTC से हर महीने की इन-हैंड सैलरी, बेसिक/HRA बँटवारा, PF, प्रोफ़ेशनल टैक्स और नई बनाम पुरानी टैक्स रिजीम।";

export const metadata: Metadata = buildMetadata({
  title: "सैलरी कैलकुलेटर — CTC से इन-हैंड सैलरी",
  description: metaDescription,
  path,
  keywords: ["सैलरी कैलकुलेटर", "salary calculator in hindi", "ctc se in hand salary", "12 lakh ctc par kitna milega"],
});

const faqs: FaqItem[] = [
  {
    question: "₹12 लाख CTC पर इन-हैंड सैलरी कितनी होगी?",
    answer:
      "ऊपर की डिफ़ॉल्ट धारणाओं पर (बेसिक CTC का 50%, HRA बेसिक का 50%, PF ₹25,000 वेतन सीमा पर, ग्रेच्युटी CTC में, प्रोफ़ेशनल टैक्स ₹200/महीना) कुल नकद सैलरी साल में लगभग ₹11,35,154 होगी और नए रिजीम में इन-हैंड लगभग ₹91,396 महीना (₹10,96,754 साल) होगा, क्योंकि ₹75,000 मानक कटौती और 87A रिबेट के बाद टैक्स-योग्य आय ₹12 लाख से कम है, इसलिए टैक्स शून्य है। असली रकम आपके ऑफ़र लेटर के बँटवारे पर निर्भर है — प्रतिशत बदलकर मिलाएँ।",
  },
  {
    question: "इन-हैंड सैलरी CTC ÷ 12 से कम क्यों होती है?",
    answer:
      "CTC कंपनी का कुल खर्च है, आपकी नकद सैलरी नहीं। उसमें आमतौर पर नियोक्ता PF और ग्रेच्युटी प्रावधान होता है, जो बाद में मिलने वाली रकम है। कुल नकद सैलरी से कर्मचारी PF, प्रोफ़ेशनल टैक्स और आयकर (TDS) कटता है। ऊपर ₹12 लाख CTC पर इन-हैंड CTC का लगभग 91.4% है; अंतर ज़्यादातर बाद में मिलने वाली रकम (नियोक्ता PF, ग्रेच्युटी, आपका अपना PF) है, खोया पैसा नहीं।",
  },
  {
    question: "PF कितना कटता है?",
    answer:
      "कानूनन कर्मचारी और नियोक्ता दोनों का PF बेसिक + DA का 12% होता है (वेतन सीमा भी इसी वेतन पर लगती है); यह कैलकुलेटर DA अलग से नहीं लेता, इसलिए PF ऊपर डाले गए बेसिक पर ही निकालता है — DA हो तो उसे बेसिक में जोड़कर प्रतिशत मिलाएँ। वेतन सीमा वाला विकल्प चालू हो तो PF वेतन ₹25,000/महीना पर सीमित रहता है — यह सीमा 17 सितंबर 2026 से है (S.O. 5109(E)); पुराने लेखों में ₹15,000 मिलता है — बेसिक ₹25,000 या ज़्यादा हो तो दोनों तरफ़ ₹3,000 महीना (₹36,000 साल), उससे कम बेसिक पर दोनों तरफ़ बेसिक का 12%। बंद हो तो पूरे बेसिक का 12% — ₹50,000 बेसिक पर ₹6,000 महीना। कंपनियाँ अलग-अलग तरीका अपनाती हैं, सैलरी स्लिप देखें।",
  },
  {
    question: "प्रोफ़ेशनल टैक्स कितना डालूँ?",
    answer:
      "अपनी सैलरी स्लिप वाली सही मासिक रकम डालें। प्रोफ़ेशनल टैक्स राज्य और सैलरी के हिसाब से बदलता है और कुछ राज्यों में लगता ही नहीं, इसलिए इस कैलकुलेटर में जानबूझकर राज्यों की सूची नहीं रखी गई है जो पुरानी पड़ सके। ₹200 सिर्फ़ उदाहरण है।",
  },
  {
    question: "पुराना रिजीम या नया — किसमें इन-हैंड ज़्यादा मिलेगा?",
    answer:
      "कैलकुलेटर दोनों दिखाता है। नए रिजीम में स्लैब दरें कम हैं, मानक कटौती ₹75,000 और ₹12 लाख टैक्स-योग्य आय तक 87A रिबेट है, लेकिन HRA और 80C जैसी छूटें नहीं हैं। पुराना रिजीम (मानक कटौती ₹50,000) तभी फ़ायदेमंद रहती है जब छूटें बड़ी हों — आमतौर पर बड़ा HRA टैक्स-मुक्त हिस्सा, पूरी 80C और होम लोन ब्याज। अपना किराया और छूटें डालकर देखें, फिर आयकर कैलकुलेटर में पूरा हिसाब जाँचें।",
  },
  { question: "CTC, gross सैलरी और take-home में क्या अंतर है?", answer: "CTC (cost to company) नियोक्ता का कुल खर्च है। Gross cash सैलरी बेसिक + HRA + special allowance और दूसरे cash हिस्से हैं — कटौती से पहले सैलरी स्लिप की रकम। Take-home या इन-हैंड gross में से कर्मचारी PF, प्रोफ़ेशनल टैक्स, आयकर और दूसरी कटौतियाँ घटाकर मिलता है — जो बैंक खाते में आता है।" },
  { question: "क्या gratuity मासिक सैलरी का हिस्सा है?", answer: "नहीं। कई नियोक्ता CTC के अंदर बेसिक का लगभग 4.81% gratuity प्रावधान रखते हैं, पर gratuity योग्य सेवा अवधि के बाद नौकरी छोड़ने पर मिलती है, हर महीने नहीं। ऊपर वाला विकल्प उसे CTC से हटाता है अगर आपके offer में यह नहीं है — उस हालत में वही CTC ज़्यादा cash हिस्से देता है।" },
  { question: "क्या मेरे नंबर सेव होते हैं?", answer: "नहीं। सब हिसाब आपके ब्राउज़र में होता है और कुछ भी सर्वर पर नहीं भेजा जाता। शेयर लिंक में सिर्फ़ आपके डाले नंबर होते हैं, और सिर्फ़ तब जब आप उसे कॉपी करें।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiSalaryCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="सालाना CTC से हर महीने की इन-हैंड सैलरी — बेसिक, HRA, स्पेशल अलाउंस, PF, प्रोफ़ेशनल टैक्स और दोनों टैक्स रिजीम का हिसाब।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>CTC से इन-हैंड: पैसा कहाँ जाता है</h2>
            <p>
              ₹12,00,000 CTC का मतलब बैंक खाते में ₹1,00,000 महीना नहीं है। ऊपर के डिफ़ॉल्ट
              ढाँचे पर — बेसिक CTC का 50% (₹6,00,000), HRA बेसिक का 50% (₹3,00,000), नियोक्ता
              PF ₹36,000 साल (₹25,000 वेतन सीमा, 17 सितंबर 2026 से) और ग्रेच्युटी प्रावधान लगभग ₹28,846 — स्पेशल अलाउंस लगभग
              ₹2,35,154 और कुल नकद सैलरी लगभग ₹11,35,154 बनती है। कर्मचारी PF (₹36,000),
              प्रोफ़ेशनल टैक्स (₹200 महीना पर ₹2,400) और आयकर घटाने पर नए रिजीम में
              इन-हैंड लगभग <strong>₹91,396 महीना</strong> है — CTC का करीब 91.4%। अंतर
              ज़्यादातर बाद में मिलने वाली रकम है, खोया पैसा नहीं।
            </p>
            <h2 className={h2}>हर धारणा बदली जा सकती है</h2>
            <p>
              भारत में सैलरी का एक ही ढाँचा नहीं है: बेसिक CTC का 40–50%, HRA बेसिक का
              40–50%, PF सीमा पर या पूरे बेसिक पर, ग्रेच्युटी CTC में या बाहर। प्रोफ़ेशनल
              टैक्स राज्य पर निर्भर है, इसलिए राज्यों की सूची की जगह आप स्लिप वाली रकम
              डालते हैं। किराए पर रहते हैं तो{" "}
              <a href="/hi/tools/hra-calculator" className="text-blue-600 underline">
                HRA कैलकुलेटर
              </a>{" "}
              से टैक्स-मुक्त हिस्सा जानें,{" "}
              <a href="/hi/tools/rent-receipt-generator" className="text-blue-600 underline">
                किराया रसीद जनरेटर
              </a>{" "}
              से महीने की रसीदें बनाएँ और{" "}
              <a href="/hi/tools/income-tax-calculator" className="text-blue-600 underline">
                आयकर कैलकुलेटर
              </a>{" "}
              में दोनों रिजीम का पूरा टैक्स जाँचें। यह शैक्षणिक कैलकुलेटर है, टैक्स
              सलाह नहीं; वेरिएबल पे, बोनस और नियोक्ता NPS/बीमा शामिल नहीं हैं।
            </p>
            <HinglishQuickAnswers
              id="hinglish-salary"
              heading="CTC par in-hand salary kitni hogi: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={salaryHinglish()}
            />
          </>
        }
      >
        <SalaryCalculator labels={HINDI_SALARY_LABELS} />
      </HindiToolPage>
    </>
  );
}
