import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { ImageToKb } from "@/components/tools/ImageToKb";
import { HINDI_IMAGE_TO_KB_LABELS as labels } from "@/lib/image-to-kb-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

const englishPath = "/tools/compress-image-to-kb";
const path = `/hi${englishPath}`;
const title = "फ़ोटो का साइज़ KB में कम करें";
const metaDescription =
  "फ़ोटो या हस्ताक्षर का साइज़ 20 KB, 50 KB, 100 KB या अपनी ज़रूरत के KB में कम करें, SSC, रेलवे, बैंक के फ़ॉर्म के लिए। मुफ़्त, फ़ोटो अपलोड नहीं होती।";

export const metadata: Metadata = buildMetadata({
  title: "फ़ोटो का साइज़ KB में कम करें — फ़ॉर्म के लिए",
  description: metaDescription,
  path,
  keywords: [
    "फोटो का साइज कम करें",
    "फोटो को kb में कैसे करें",
    "फोटो 50 kb कैसे करें",
    "सिग्नेचर का साइज कम करें",
    "photo size kb kaise kare",
  ],
});


const faqs: FaqItem[] = [
  {
    question: "फ़ोटो को 50 KB या 20 KB में कैसे करें?",
    answer:
      "फ़ोटो चुनें, 50 KB (या 20 KB) बटन दबाएँ, फिर “KB से कम करें” दबाएँ। टूल अपने-आप सबसे अच्छी क्वालिटी ढूँढता है जो सीमा के अंदर आए, और नई JPG फ़ाइल डाउनलोड के लिए देता है।",
  },
  {
    question: "क्या फ़ाइल ठीक 50 KB की बनेगी?",
    answer:
      "फ़ाइल 50 KB या उससे थोड़ी कम होगी, उससे ज़्यादा कभी नहीं। फ़ॉर्म में अधिकतम सीमा होती है, इसलिए थोड़ा कम होना ही सही है।",
  },
  {
    question: "हस्ताक्षर बहुत छोटा (जैसे 10 KB से कम) बन रहा है, क्या करूँ?",
    answer:
      "कुछ फ़ॉर्म, जैसे IBPS (10–20 KB) और RRB (30–49 KB), न्यूनतम साइज़ भी माँगते हैं। हस्ताक्षर की फ़ोटो बड़ी और साफ़ लें या ज़्यादा DPI पर स्कैन करें, और उसे बहुत छोटा क्रॉप न करें। छोटी फ़ोटो को बड़ा करने से उसमें नई जानकारी नहीं आती।",
  },
  {
    question: "नतीजा हमेशा JPG क्यों होता है?",
    answer:
      "लगभग सभी परीक्षा और सरकारी पोर्टल JPG स्वीकार करते हैं, और JPG फ़ोटो एक जैसी क्वालिटी पर PNG से बहुत छोटी होती है। PNG डालने पर वह JPG में बदल जाती है और पारदर्शी हिस्से सफ़ेद हो जाते हैं।",
  },
  {
    question: "क्या मैं फ़ोटो और हस्ताक्षर एक साथ छोटा कर सकता/सकती हूँ?",
    answer:
      "हाँ। एक साथ 10 इमेज तक चुनें या खींचकर छोड़ें; टूल उन्हें एक-एक करके आपके डिवाइस पर ही प्रोसेस करता है और हर फ़ाइल का अलग डाउनलोड बटन देता है। परीक्षा के हिसाब से सही साइज़ के लिए ऊपर दिया फ़ॉर्म प्रीसेट चुनें — जैसे SSC हस्ताक्षर 10–20 KB या IBPS फ़ोटो 20–50 KB (200 × 230 पिक्सल)।",
  },
  {
    question: "भारतीय पासपोर्ट आवेदन के लिए फ़ोटो कितने KB की चाहिए?",
    answer:
      "अपलोड के लिए कोई नहीं। Passport Seva Kendra या Post Office Passport Seva Kendra पर फ़ोटो लाइव ली जाती है, और passportindia.gov.in पर ऑनलाइन फ़ोटो अपलोड का कोई KB या पिक्सल साइज़ नहीं दिया है — इसलिए “पासपोर्ट फ़ोटो KB” का कोई सही प्रीसेट बन ही नहीं सकता। सिर्फ़ 4 साल से छोटे बच्चों के लिए 4.5 × 3.5 cm की छपी फ़ोटो (सफ़ेद पृष्ठभूमि) ले जानी होती है। 20 दिसंबर 2026 को passportindia.gov.in पर जाँचा गया।",
  },
  {
    question: "PAN कार्ड आवेदन में फ़ोटो और हस्ताक्षर का साइज़ कितना चाहिए?",
    answer:
      "Protean (पहले NSDL e-Gov) पर स्कैन-अपलोड का नियम है: फ़ोटो रंगीन JPEG, 200 DPI पर 2.5 × 3.5 cm, ज़्यादा से ज़्यादा 20 KB; हस्ताक्षर 4.5 × 2 cm, ज़्यादा से ज़्यादा 10 KB — दोनों के प्रीसेट ऊपर हैं (197 × 276 और 354 × 157 पिक्सल)। Aadhaar e-KYC तरीके में अपलोड ही नहीं होता। UTIITSL की सीमा अलग हो सकती है, उसकी अपलोड स्क्रीन देखें। 20 दिसंबर 2026 को Protean के आधिकारिक नियमों से जाँचा गया।",
  },
  {
    question: "क्या iPhone की HEIC फ़ोटो चलेगी?",
    answer:
      "हाँ। HEIC/HEIF फ़ोटो आपके डिवाइस पर ही JPG में बदल जाती है और अपलोड नहीं होती। कई फ़ोटो एक साथ बनाएँ तो सबको एक ZIP फ़ाइल में भी डाउनलोड कर सकते हैं।",
  },
  {
    question: "आधार कार्ड की फ़ोटो बदलने के लिए फ़ोटो कितने KB की बनाऊँ?",
    answer:
      "आधार के लिए कोई फ़ोटो अपलोड नहीं होती। UIDAI के अनुसार फ़ोटो बायोमेट्रिक जानकारी है और सिर्फ़ आधार नामांकन/अपडेट केंद्र पर ऑपरेटर द्वारा ली जाती है; ऑनलाइन सिर्फ़ पता अपडेट होता है। इसलिए आधार फ़ोटो के लिए कोई KB या पिक्सल साइज़ तैयार करने की ज़रूरत नहीं है — किसी वेबसाइट को आधार फ़ोटो “अपलोड” करने के लिए पैसे न दें।",
  },
  {
    question: "नतीजा न्यूनतम KB से कम है, पैडिंग क्या है?",
    answer:
      "कुछ पोर्टल बहुत छोटी फ़ाइल अस्वीकार कर देते हैं, और छोटा हस्ताक्षर सबसे अच्छी क्वालिटी पर भी न्यूनतम तक नहीं पहुँच पाता। ऐसा हो तो टूल पैडिंग का विकल्प देता है: JPG के अंदर खाली डेटा जोड़कर साइज़ न्यूनतम तक बढ़ाया जाता है, असली इमेज बिल्कुल नहीं बदलती। यह साफ़ लिखा होता है और सिर्फ़ बटन दबाने पर होता है। जहाँ संभव हो, बड़ी और साफ़ फ़ोटो से शुरू करना ही बेहतर है।",
  },
  {
    question: "क्या मेरी फ़ोटो कहीं अपलोड होती है?",
    answer: "नहीं। फ़ोटो आपके फ़ोन या कंप्यूटर के ब्राउज़र में ही छोटी होती है। आपकी फ़ोटो, हस्ताक्षर या ID कहीं नहीं भेजी जाती।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiCompressImageToKbPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="फ़ॉर्म जितना साइज़ माँगता है, फ़ोटो या हस्ताक्षर को उतने KB के अंदर एक बार में लाएँ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        faqs={faqs}
        privacyText="फ़ोटो आपके ब्राउज़र में ही छोटी होती है। आपकी फ़ोटो या हस्ताक्षर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।"
        explainer={
          <>
            <h2 className={h2}>कैसे इस्तेमाल करें</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>अपनी फ़ोटो या हस्ताक्षर चुनें, बॉक्स पर खींचकर छोड़ें, या Ctrl+V से पेस्ट करें। एक साथ 10 इमेज तक चल सकती हैं।</li>
              <li>अपनी परीक्षा का फ़ॉर्म प्रीसेट चुनें (जैसे SSC हस्ताक्षर या IBPS फ़ोटो), या फ़ॉर्म में दी गई साइज़ सीमा चुनें (जैसे 50 KB), या अपना साइज़ लिखें।</li>
              <li>फ़ॉर्म में पिक्सल साइज़ भी तय हो, तो चौड़ाई भरें। नहीं तो खाली छोड़ दें।</li>
              <li>बटन दबाएँ और JPG डाउनलोड करें।</li>
            </ol>

            <h2 className={h2}>परीक्षा और नौकरी के फ़ॉर्म के लिए</h2>
            <p>
              SSC, रेलवे, बैंक, UPSC और यूनिवर्सिटी के पोर्टल तय साइज़ से बड़ी फ़ोटो और हस्ताक्षर अस्वीकार कर देते हैं।
              यह सीमा आम तौर पर 10 KB से 200 KB के बीच होती है। क्वालिटी का अंदाज़ा लगाकर बार-बार कोशिश करने के बजाय,
              बस सीमा चुनें। टूल सबसे अच्छी दिखने वाली फ़ाइल बनाता है जो उस सीमा में आए।
            </p>
            <p>
              SSC के लिए हस्ताक्षर 10–20 KB करना है?{" "}
              <Link href="/hi/exams/ssc-chsl-photo-signature-size" className={link}>
                SSC हस्ताक्षर साइज़ हिंदी में
              </Link>{" "}
              देखें। अपनी परीक्षा का सही साइज़ जानना है? हमारे{" "}
              <Link href="/exams" className={link}>
                परीक्षा फ़ोटो और हस्ताक्षर साइज़ पेज
              </Link>{" "}
              (अंग्रेज़ी में) SSC, RRB, UPSC, IBPS, SBI, JEE Main, NEET और CTET के आधिकारिक नियम बताते हैं, और यही
              टूल उस परीक्षा की सीमा पर पहले से सेट रहता है।
            </p>

            <h2 className={h2}>Photo ko 50 KB kaise karein?</h2>
            <p>
              Photo choose karein, upar form preset chunein (jaise SSC signature 10–20 KB ya IBPS photo
              20–50 KB), phir button dabayein. Result ke neeche checklist dikhegi — size, pixel aur JPG
              format sahi hai ya nahi. Photo upload nahi hoti, sab kuch aapke phone par hi hota hai.
            </p>

            <h2 className={h2}>अच्छे नतीजे के लिए सुझाव</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>फ़ोटो को पहले क्रॉप करें, ताकि सिर्फ़ चेहरा या सिर्फ़ हस्ताक्षर रहे। बेकार हिस्सा भी KB खाता है।</li>
              <li>हस्ताक्षर सफ़ेद काग़ज़ पर काले पेन से करें और दिन की रोशनी में फ़ोटो लें।</li>
              <li>
                फ़ॉर्म में न्यूनतम साइज़ भी हो (जैसे 10–20 KB), तो बहुत छोटी फ़ोटो से शुरू न करें। टूल ज़रूरत पड़ने पर क्वालिटी
                बढ़ाता है, और फिर भी साइज़ कम रहे तो चेतावनी दिखाता है।
              </li>
            </ul>
          </>
        }
      >
        <ImageToKb labels={labels} allowBatch showFormPresets locale="hi" />
      </HindiToolPage>
    </>
  );
}
