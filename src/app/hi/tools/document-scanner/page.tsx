import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { DocumentScanner } from "@/components/tools/DocumentScanner";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { documentScannerHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/document-scanner";
const path = `/hi${englishPath}`;
const title = "डॉक्यूमेंट स्कैनर — फ़ोन से PDF स्कैन करें";
const metaDescription =
  "कैमरे से दस्तावेज़ स्कैन कर PDF बनाएँ: कॉर्नर अपने-आप खोजने की कोशिश (सफ़ेद पर सफ़ेद हो तो हाथ से ठीक करें), B&W या कलर, 100/200/500 KB से नीचे। अपलोड नहीं।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: [
    "document scanner hindi",
    "mobile se scan kaise kare",
    "scan to pdf hindi",
    "photo se pdf scan",
    "camscanner alternative hindi",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "बिना ऐप इंस्टॉल किए दस्तावेज़ PDF में कैसे स्कैन करूँ?",
    answer:
      "“कैमरा इस्तेमाल करें” दबाएँ (या पहले से ली फ़ोटो जोड़ें), चारों कॉर्नर काग़ज़ के किनारों पर रखें, बेहतर बनाएँ (Enhance) मोड चुनें और PDF बनाएँ दबाएँ। PDF बनाने से पहले और पेज जोड़ें तो वे एक ही फ़ाइल में आपके क्रम में आ जाएँगे। सब कुछ ब्राउज़र में होता है — कोई ऐप नहीं, कोई वॉटरमार्क नहीं।",
  },
  {
    question: "क्या मेरे दस्तावेज़ सर्वर पर अपलोड होते हैं?",
    answer:
      "नहीं। कॉर्नर खोजना, पेज सीधा करना, साफ़ करना और PDF बनाना — सब आपके डिवाइस पर होता है। मार्कशीट, सर्टिफिकेट, आधार/PAN की कॉपी और बैंक दस्तावेज़ आपके फ़ोन से बाहर नहीं जाते। संवेदनशील दस्तावेज़ों के लिए यही सबसे बड़ी वजह है।",
  },
  {
    question: "कॉर्नर अपने-आप नहीं मिले, क्या करूँ?",
    answer:
      "चारों कॉर्नर हैंडल खुद काग़ज़ के किनारों पर खींचें — मैग्निफ़ायर दिखाता है कि कॉर्नर ठीक कहाँ है। ऑटो-डिटेक्ट के लिए काग़ज़ और सतह के रंग में फ़र्क़ चाहिए: सफ़ेद काग़ज़ सफ़ेद मेज़ पर सबसे मुश्किल है। गहरे रंग की मेज़ या कपड़ा नीचे रखने से कॉर्नर आसानी से मिलते हैं।",
  },
  {
    question: "कलर, ग्रे, ब्लैक एंड व्हाइट या मैजिक — कौन-सा मोड?",
    answer:
      "ब्लैक एंड व्हाइट छपे टेक्स्ट को सबसे साफ़ करता है और फ़ाइल सबसे छोटी बनती है — फ़ॉर्म अपलोड के लिए सबसे अच्छा। मैजिक काग़ज़ सफ़ेद करता है पर रंग रखता है — मोहर, हस्ताक्षर और ID कार्ड के लिए ठीक। कलर फ़ोटो जैसी है वैसी रखता है।",
  },
  {
    question: "फ़ॉर्म के लिए PDF 100, 200 या 500 KB से नीचे कैसे करूँ?",
    answer:
      "PDF बनाने से पहले आउटपुट में साइज़ टारगेट चुनें। स्कैनर क्वालिटी और फिर रेज़ोल्यूशन घटाकर PDF को टारगेट के नीचे लाने की कोशिश करता है, और अगर पढ़ने लायक रखते हुए न हो सके तो साफ़ बता देता है। ब्लैक एंड व्हाइट मोड और 150–200 DPI से छोटा टारगेट आसान होता है।",
  },
  {
    question: "क्या यह स्कैनर टेक्स्ट पढ़ता है (OCR)?",
    answer:
      "नहीं। यह इमेज सीधी और साफ़ करके PDF या JPG बनाता है — टेक्स्ट नहीं निकालता। फ़ॉर्म अपलोड के लिए पोर्टल इमेज PDF ही माँगते हैं।",
  },
];

const howToSteps: string[] = [
  "कैमरा इस्तेमाल करें या दस्तावेज़ की फ़ोटो जोड़ें — क्रम बाद में बदल सकते हैं।",
  "हर पेज के चारों कॉर्नर जाँचें; ज़रूरत हो तो काग़ज़ के किनारों पर खींचें।",
  "कलर, ग्रे, ब्लैक एंड व्हाइट या मैजिक चुनें, ब्राइटनेस/कॉन्ट्रास्ट ठीक करें।",
  "A4/Letter/असली अनुपात, रेज़ोल्यूशन और चाहें तो KB टारगेट चुनकर PDF बनाएँ।",
  "PDF, अलग JPG पेज, या सभी पेज ZIP में डाउनलोड करें।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="काग़ज़ी दस्तावेज़ को साफ़ मल्टी-पेज PDF में स्कैन करें — निजी तौर पर, आपके ब्राउज़र में, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "दस्तावेज़ टूल", href: "/document-tools" }}
        privacyText="स्कैन का काम आपके ब्राउज़र में ही होता है। आपके दस्तावेज़ कहीं अपलोड नहीं होते।"
        faqs={faqs}
        explainer={
          <>
            <p>
              परीक्षा और नौकरी के फ़ॉर्म, बैंक KYC, कॉलेज एडमिशन — हर जगह स्कैन किया PDF
              चाहिए, वह भी तय KB सीमा के नीचे। जाने-पहचाने स्कैनर ऐप आपके पेज अपने सर्वर पर
              भेजते हैं। यह स्कैनर पूरा काम आपके डिवाइस पर करता है: काग़ज़ के कॉर्नर खोजता है,
              टेढ़ा पेज सीधा करता है, साफ़ करता है (ब्लैक एंड व्हाइट, ग्रे, कलर या मैजिक) और
              एक मल्टी-पेज PDF बनाता है — चाहें तो 100, 200 या 500 KB से नीचे, और टारगेट न मिले
              तो साफ़ बता भी देता है।
            </p>
            <p>
              फ़ोटो पहले से सीधी हैं और सिर्फ़ जोड़नी हैं?{" "}
              <Link href="/hi/tools/image-to-pdf" className="text-blue-600 underline dark:text-blue-400">
                Image से PDF
              </Link>{" "}
              इस्तेमाल करें। PDF फिर भी बड़ी है?{" "}
              <Link href="/hi/tools/compress-pdf" className="text-blue-600 underline dark:text-blue-400">
                PDF को KB तक छोटा करें
              </Link>{" "}
              देखें। पेज वापस इमेज में चाहिए तो{" "}
              <Link href="/hi/tools/pdf-to-jpg" className="text-blue-600 underline dark:text-blue-400">
                PDF से JPG
              </Link>{" "}
              है, और बाकी कामों के लिए{" "}
              <Link href="/hi/tools/pdf-tools" className="text-blue-600 underline dark:text-blue-400">
                PDF टूल
              </Link>
              ।
            </p>
            <HinglishQuickAnswers
              id="hinglish-document-scanner"
              heading="Document scanner: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={documentScannerHinglish()}
            />
          </>
        }
      >
        <DocumentScanner lang="hi" />
      </HindiToolPage>
    </>
  );
}
