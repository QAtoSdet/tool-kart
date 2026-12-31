import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { rentReceiptHinglish } from "@/lib/hinglish";
import { RentReceiptGenerator } from "@/components/tools/RentReceiptGenerator";
import { HINDI_RENT_LABELS } from "@/lib/rent-receipt-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse (22 Dec 2026); not native-reviewed.
// Loanword register per terminology decisions (टैक्स-मुक्त, रिजीम).
const englishPath = "/tools/rent-receipt-generator";
const path = `/hi${englishPath}`;
const title = "किराया रसीद बनाएँ मुफ़्त — HRA के लिए";
const metaDescription =
  "HRA के लिए मुफ़्त किराया रसीद जनरेटर: 1–12 रसीदें, शब्दों में रकम, मकान मालिक PAN चेतावनी, स्टैम्प बॉक्स, A4 प्रिंट/PDF। बिना साइन-अप, बिना अपलोड।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: [
    "rent receipt generator hindi",
    "kiraya raseed banaye",
    "hra rent receipt format",
    "किराया रसीद प्रारूप",
    "rent receipt kaise banaye",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "HRA के लिए किराया रसीद कैसे बनाएँ?",
    answer:
      "अपना नाम, मकान मालिक का नाम और PAN, किराये के मकान का पता, मासिक किराया और भुगतान का तरीका डालें, पहला महीना और रसीदों की संख्या (1–12, डिफ़ॉल्ट अप्रैल–मार्च) चुनें। हर रसीद पर नंबर, महीने के अंत की तारीख़ और शब्दों में रकम (अंग्रेज़ी और हिंदी) होती है। प्रिंट या PDF सेव करें — A4 पर 2–3 रसीदें डैश लाइन के साथ आती हैं — और हर रसीद पर मकान मालिक के हस्ताक्षर करवाएँ। सब ब्राउज़र में होता है; अपलोड नहीं, शेयर लिंक नहीं, क्योंकि नाम, PAN और पता URL में नहीं होने चाहिए।",
  },
  {
    question: "HRA के लिए मकान मालिक का PAN कब ज़रूरी है?",
    answer:
      "साल का कुल किराया ₹1,00,000 से ज़्यादा (लगभग ₹8,334 महीना) हो तो नियोक्ता (employer) को मकान मालिक का PAN बताना ज़रूरी है (CBDT Circular No. 8/2013)। मकान मालिक के पास सच में PAN न हो तो उनका नाम-पते वाला घोषणा-पत्र दें। साल का किराया ₹1,00,000 या कम हो तो PAN ज़रूरी नहीं, लेकिन मकान मालिक का नाम-पता फिर भी देना होता है। जनरेटर ₹1,00,000 पार होते ही बिना PAN के चेतावनी देता है।",
  },
  {
    question: "क्या किराया रसीद पर रेवेन्यू स्टैम्प लगाना पड़ता है?",
    answer:
      "₹5,000 से ज़्यादा की रसीद पर ₹1 स्टैम्प ड्यूटी लगती है (Indian Stamp Act, 1899, Schedule I, Article 53) — आमतौर पर ₹1 का रेवेन्यू स्टैम्प लगाकर मकान मालिक उस पर हस्ताक्षर करते हैं ताकि स्टैम्प दोबारा न चले। नकद किराये पर नियोक्ता आमतौर पर स्टैम्प वाली रसीद ही माँगते हैं; बैंक ट्रांसफ़र/UPI में बैंक रिकॉर्ड भी सबूत है, फिर भी कुछ नियोक्ता स्टैम्प माँगते हैं। जनरेटर ₹5,000 से ज़्यादा की हर रसीद पर स्टैम्प बॉक्स दिखाता है।",
  },
  {
    question: "मेरा किराया ₹50,000 महीने से ज़्यादा है, कुछ और भी है?",
    answer:
      "हाँ — किरायेदार TDS। महीने का किराया ₹50,000 से ज़्यादा हो तो किरायेदार को किराये पर 2% TDS काटकर जमा/रिपोर्ट करना पड़ सकता है (दर 1 अक्टूबर 2024 से 5% से घटकर 2% हुई)। जनरेटर ₹50,000 पार होते ही चेतावनी देता है। यह सामान्य जानकारी है, टैक्स सलाह नहीं — पूरी रकम देने से पहले मौजूदा नियम जाँचें या CA से पूछें।",
  },
  {
    question: "क्या नए रिजीम में HRA का टैक्स-मुक्त हिस्सा मिलता है?",
    answer:
      "नहीं। HRA का टैक्स-मुक्त हिस्सा सिर्फ़ पुराने रिजीम में मिलता है; नए रिजीम में किराया रसीदों से टैक्स नहीं घटता। रसीदें जमा करने से पहले HRA कैलकुलेटर से टैक्स-मुक्त हिस्सा (असल HRA, किराया घटा basic+DA का 10%, और शहर के हिसाब से 50%/40% सीमा — इनमें सबसे कम) जाँच लें और आयकर कैलकुलेटर से रिजीम तुलना करें।",
  },
  {
    question: "क्या माता-पिता को दिए किराये की रसीद बना सकते हैं?",
    answer:
      "सिर्फ़ तब जब आप सच में उनके मकान में रहते हों और सच में किराया देते हों — बेहतर है बैंक ट्रांसफ़र से, ताकि सबूत रहे — और माता-पिता किराये को अपनी आय में दिखाएँ। बिना दिए किराये की रसीद, किसी के लिए भी, धोखाधड़ी है, और मकान मालिक की जगह हस्ताक्षर करना जालसाज़ी। यह जनरेटर असली भुगतान का दस्तावेज़ बनाने के लिए है; रसीद तभी मान्य है जब मकान मालिक हस्ताक्षर करें।",
  },
  {
    question: "क्या मेरी जानकारी सेव या शेयर होती है?",
    answer:
      "कुछ अपलोड नहीं होता। सेव किया ड्राफ़्ट इसी ब्राउज़र के localStorage में इसी डिवाइस पर रहता है — इस ब्राउज़र का हर उपयोगकर्ता उसे खोल पाएगा, इसलिए साझा कंप्यूटर पर ड्राफ़्ट हटा दें। जानबूझकर शेयर लिंक नहीं है। प्रिंट/PDF रसीदें नियोक्ता को भेजें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline";

export default function HindiRentReceiptGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="HRA दावे के लिए 1–12 महीने की किराया रसीदें बनाएँ — शब्दों में रकम (अंग्रेज़ी + हिंदी), मकान मालिक PAN चेतावनी, रेवेन्यू स्टैम्प बॉक्स, A4 प्रिंट/PDF। मुफ़्त, बिना साइन-अप, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>उदाहरण: ₹15,000 महीना, अप्रैल से मार्च</h2>
            <p>
              ₹15,000 की बारह रसीदों का कुल <strong>₹1,80,000</strong> होता है — ₹1,00,000 से
              ज़्यादा, इसलिए नियोक्ता मकान मालिक का PAN माँगेंगे (CBDT Circular No. 8/2013), या
              PAN न हो तो मकान मालिक का घोषणा-पत्र। हर रसीद ₹5,000 से ज़्यादा है, इसलिए हर पर
              ₹1 रेवेन्यू स्टैम्प का बॉक्स आता है; नकद किराये पर स्टैम्प लगाकर मकान मालिक से उस
              पर हस्ताक्षर करवाएँ। ₹15,000 महीने पर किरायेदार TDS नहीं लगता — वह ₹50,000 महीने
              से ऊपर, 2% की दर से शुरू होता है। पहले{" "}
              <a href="/hi/tools/hra-calculator" className={link}>HRA कैलकुलेटर</a> से टैक्स-मुक्त
              हिस्सा और{" "}
              <a href="/hi/tools/income-tax-calculator" className={link}>आयकर कैलकुलेटर</a> से
              रिजीम तुलना जाँच लें — नए रिजीम में रसीदों से टैक्स बिल्कुल नहीं घटता।{" "}
              <a href="/hi/guides/hra-exemption-and-rent-declaration" className={link}>
                HRA छूट और किराया घोषणा गाइड
              </a>{" "}
              बताती है कि जनवरी–फ़रवरी में नियोक्ता क्या-क्या माँगते हैं।
            </p>
            <h2 className={h2}>साफ़ बात: यह टूल क्या कर सकता है, क्या नहीं</h2>
            <p>
              यह जनरेटर उस किराये की रसीद का प्रारूप बनाता है जो आपने सच में दिया है। रसीद तभी
              मान्य है जब मकान मालिक हस्ताक्षर करें; बिना दिए किराये की रसीद बनाना, या मकान मालिक
              की जगह हस्ताक्षर करना, धोखाधड़ी है। यह कुछ फ़ाइल नहीं करता, PAN असली है या नहीं यह
              नहीं जाँचता (सिर्फ़ फ़ॉर्मेट जाँच), और नियोक्ता की शर्तें अलग-अलग होती हैं — कुछ बैंक
              स्टेटमेंट + किराया एग्रीमेंट मानते हैं, कुछ हर महीने की स्टैम्प वाली रसीद माँगते हैं।
              यह दस्तावेज़ सहायता है, टैक्स सलाह नहीं। नाम, PAN और पता इसी डिवाइस पर रहते हैं:
              ड्राफ़्ट सिर्फ़ इस ब्राउज़र में सेव होता है, शेयर लिंक नहीं है। CTC ऑफ़र तुलना करनी हो
              तो{" "}
              <a href="/hi/tools/salary-calculator" className={link}>सैलरी कैलकुलेटर</a> CTC से
              इन-हैंड सैलरी निकालता है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-rent-receipt"
              heading="Rent receipt kaise banaye: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke generator se mel khaata hai."
              items={rentReceiptHinglish()}
            />
          </>
        }
      >
        <RentReceiptGenerator labels={HINDI_RENT_LABELS} />
      </HindiToolPage>
    </>
  );
}
