import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { gstInvoiceHinglish } from "@/lib/hinglish";
import { GstInvoiceGenerator } from "@/components/tools/GstInvoiceGenerator";
import { HINDI_INVOICE_LABELS } from "@/lib/gst-invoice-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026);
// not native-reviewed. Loanword register per PR #23.
const englishPath = "/tools/gst-invoice-generator";
const path = `/hi${englishPath}`;
const title = "GST इनवॉइस जनरेटर — मुफ़्त टैक्स इनवॉइस बनाएँ";
const metaDescription =
  "मुफ़्त GST इनवॉइस जनरेटर हिंदी में: CGST/SGST या IGST अपने आप, GSTIN जाँच, HSN, शब्दों में रकम, UPI QR, प्रिंट/PDF। बिना साइन-अप, बिना अपलोड।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: ["gst invoice generator hindi", "gst bill banaye", "टैक्स इनवॉइस बनाएँ", "gst invoice format hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "GST इनवॉइस मुफ़्त में ऑनलाइन कैसे बनाएँ?",
    answer:
      "अपने बिज़नेस का नाम, पता और GSTIN, ख़रीदने वाले की जानकारी, और हर आइटम HSN/SAC, मात्रा, रेट और GST स्लैब के साथ डालें। जनरेटर बेचने वाले के राज्य और आपूर्ति के स्थान (place of supply) से CGST + SGST (एक ही राज्य) या IGST (दूसरा राज्य) निकालता है, शब्दों में रकम जोड़ता है और A4 प्रिंट-योग्य इनवॉइस देता है — प्रिंट / PDF सेव करें दबाएँ। सब ब्राउज़र में होता है; साइन-अप नहीं, अपलोड नहीं।",
  },
  {
    question: "CGST + SGST लगेगा या IGST?",
    answer:
      "बेचने वाले के राज्य की तुलना आपूर्ति के स्थान (place of supply) से करें। एक ही राज्य हो तो राज्य के अंदर की सप्लाई है: GST आधा CGST और आधा SGST (चंडीगढ़/लद्दाख जैसे बिना विधानसभा वाले केंद्र शासित प्रदेश में UTGST)। आपूर्ति का स्थान दूसरा राज्य हो तो पूरा GST IGST होगा। जनरेटर चुने हुए राज्यों से यह तय करता है, लेकिन कानूनी आपूर्ति का स्थान सप्लाई पर निर्भर है (IGST Act) — सर्विस, एक्सपोर्ट और bill-to/ship-to में जारी करने से पहले पुष्टि करें।",
  },
  {
    question: "Tax invoice में क्या-क्या होना चाहिए (Rule 46)?",
    answer:
      "CGST Rules के Rule 46 में जानकारी तय है: बेचने वाले का नाम, पता, GSTIN; 16 अक्षर तक का क्रम नंबर (अक्षर, अंक, हाइफ़न, स्लैश) जो वित्त वर्ष में अलग हो; तारीख़; ख़रीदने वाले का नाम, पता और रजिस्टर्ड हो तो GSTIN (बिना रजिस्ट्रेशन वाले ख़रीदने वाले के लिए ₹50,000 या ज़्यादा पर नाम/पता/राज्य ज़रूरी); HSN/SAC कोड; विवरण; सामान हो तो मात्रा और यूनिट; डिस्काउंट के बाद टैक्स-योग्य रकम; हर टैक्स की दर और रकम (CGST, SGST/UTGST, IGST, सेस); दूसरे राज्य की सप्लाई में आपूर्ति का स्थान; reverse charge स्थिति; और हस्ताक्षर। Tax Invoice प्रकार में ऊपर की जाँच-सूची कमी बताती है।",
  },
  {
    question: "2025 के रेट बदलाव के बाद कौन से GST स्लैब हैं?",
    answer:
      "22 सितंबर 2025 से (56वीं GST Council) स्लैब 0%, 5% और 18% हैं, कुछ चुने हुए लग्ज़री और हानिकारक सामान (जैसे पान मसाला और गैस वाले पेय — कानून में तय सूची) पर 40% की ऊँची दर, जिसे de-merit रेट कहते हैं, और सोने व कीमती धातुओं पर विशेष 3%। पुराने 12% और 28% स्लैब ख़त्म हो गए, सिवाय कुछ तंबाकू उत्पादों के, जिन पर सरकार की बताई बाद की तारीख़ तक पुराना 28% + सेस ही जारी है। जनरेटर में मौजूदा स्लैब पहले, पुराने बिल के लिए 12/28%, और कस्टम रेट है। आइटम का स्लैब GST दर सूची में जाँचें।",
  },
  {
    question: "क्या यह जनरेटर e-invoice या IRN बनाता है?",
    answer:
      "नहीं। E-invoicing का मतलब है इनवॉइस को सरकारी Invoice Registration Portal (IRP) पर रिपोर्ट करना, जहाँ से IRN और signed QR मिलता है। अगर 2017-18 से किसी वित्त वर्ष में कुल टर्नओवर ₹5 करोड़ से ज़्यादा रहा हो तो B2B इनवॉइस के लिए यह ज़रूरी है (Notification 10/2023-Central Tax)। यह टूल कुछ फ़ाइल नहीं करता और IRN नहीं बना सकता; IRN पहले से मिला हो तो डालकर इनवॉइस पर छपवा सकते हैं।",
  },
  {
    question: "मैं कंपोज़िशन स्कीम में हूँ, क्या यह चलेगा?",
    answer:
      "हाँ — “Bill of Supply (कंपोज़िशन)” चुनें। कंपोज़िशन डीलर ख़रीदने वाले से GST नहीं ले सकता, इसलिए जनरेटर कोई टैक्स नहीं जोड़ता और ज़रूरी शब्द “composition taxable person, not eligible to collect tax on supplies” छापता है। Tax invoice जारी न करें और GST अलग से न दिखाएँ। कंपोज़िशन डीलर दूसरे राज्य की सप्लाई भी नहीं कर सकता, इसलिए आपूर्ति का स्थान अपने ही राज्य में होना चाहिए।",
  },
  {
    question: "क्या GSTIN जाँच से पता चलता है कि GSTIN असली है?",
    answer:
      "नहीं। यह 15 अक्षर का फ़ॉर्मेट, राज्य कोड और चेक अंक जाँचता है, और नंबर से राज्य व PAN पढ़ता है। इससे टाइपिंग की ग़लती पकड़ी जाती है, लेकिन रजिस्ट्रेशन चालू है या नहीं, यह नहीं पता चलता। gst.gov.in (Search Taxpayer) पर स्थिति जाँचें, ख़ासकर input tax credit के लिए।",
  },
  {
    question: "क्या मेरे इनवॉइस की जानकारी सेव या शेयर होती है?",
    answer:
      "कुछ अपलोड नहीं होता। सेव किए ड्राफ़्ट इसी ब्राउज़र के localStorage में इसी डिवाइस पर रहते हैं — इस ब्राउज़र के हर उपयोगकर्ता की उन तक पहुँच है, और लोगो/हस्ताक्षर सेव नहीं होते। जानबूझकर शेयर लिंक नहीं है: बिज़नेस नाम, GSTIN और रकम URL में नहीं होनी चाहिए। प्रिंट/PDF इनवॉइस भेजें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiGstInvoiceGeneratorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="ब्राउज़र में पेशेवर GST टैक्स इनवॉइस बनाएँ — CGST/SGST या IGST बँटवारा, GSTIN जाँच, शब्दों में रकम, UPI QR और A4 प्रिंट/PDF। मुफ़्त, बिना साइन-अप, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "फ़ाइनेंस कैलकुलेटर", href: "/finance-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>उदाहरण: 18% पर ₹10,000 की सर्विस</h2>
            <p>
              मान लें बेंगलुरु (कर्नाटक, कोड 29) का कंसल्टेंट ₹10,000 + 18% GST का बिल बनाता है।
              आपूर्ति का स्थान भी कर्नाटक हो तो राज्य के अंदर की सप्लाई है: टैक्स-योग्य रकम ₹10,000,
              CGST ₹900 (9%), SGST ₹900 (9%), कुल <strong>₹11,800</strong>। वही सर्विस महाराष्ट्र
              आपूर्ति के स्थान के साथ IGST ₹1,800 (18%) लगेगा; कुल वही रहेगा, सिर्फ़ टैक्स का नाम
              बदलेगा। एक रकम का हिसाब{" "}
              <a href="/hi/tools/gst-calculator" className="text-blue-600 underline">GST कैलकुलेटर</a>{" "}
              से और आइटम का स्लैब{" "}
              <a href="/hi/guides/gst-rates-list-by-item" className="text-blue-600 underline">
                GST दर सूची
              </a>{" "}
              से जाँचें।
            </p>
            <h2 className={h2}>Rule 46, e-invoicing और कंपोज़िशन — साफ़ बात</h2>
            <p>
              GST कानून इनवॉइस का डिज़ाइन तय नहीं करता; CGST Rules का Rule 46 जानकारी तय करता है।
              यह जनरेटर सरकारी अनुमोदन प्राप्त <strong>नहीं</strong> है, e-invoice फ़ाइल नहीं करता और
              IRN नहीं बना सकता: 2017-18 से किसी साल टर्नओवर ₹5 करोड़ से ज़्यादा रहा हो तो B2B
              इनवॉइस IRP पर रिपोर्ट करना ज़रूरी है। कंपोज़िशन डीलर Bill of Supply चुनें, जिसमें
              GST नहीं लगता। यह दस्तावेज़ सहायता है, टैक्स सलाह नहीं — GSTIN स्थिति, रेट और आपूर्ति का
              स्थान जाँचें। जानकारी इसी डिवाइस पर रहती है; शेयर लिंक जानबूझकर नहीं है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-gst-invoice"
              heading="GST invoice kaise banaye: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke generator se mel khaata hai."
              items={gstInvoiceHinglish()}
            />
          </>
        }
      >
        <GstInvoiceGenerator labels={HINDI_INVOICE_LABELS} />
      </HindiToolPage>
    </>
  );
}
