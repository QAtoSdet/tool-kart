import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { WhiteBackgroundPhoto } from "@/components/tools/WhiteBackgroundPhoto";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { whiteBackgroundHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted and needs native review (flagged for Vikas).
const englishPath = "/tools/white-background-photo";
const path = `/hi${englishPath}`;
const title = "सफ़ेद पृष्ठभूमि फ़ोटो बनाएँ मुफ़्त";
const metaDescription =
  "फ़ोटो की पृष्ठभूमि सफ़ेद करें परीक्षा फ़ॉर्म के लिए, फिर प्रीसेट KB तक क्रॉप और साइज़ बदलें। मुफ़्त, ब्राउज़र में — फ़ोटो अपलोड नहीं होती।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: [
    "photo background white kaise kare",
    "white background photo maker hindi",
    "passport photo background change",
    "exam photo white background",
    "photo ka background safed kare",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "परीक्षा फ़ॉर्म के लिए फ़ोटो की पृष्ठभूमि सफ़ेद कैसे करूँ?",
    answer:
      "अपनी फ़ोटो डालें, सफ़ेद चुना रखें, हटाने की तीव्रता (Background removal strength) इतनी रखें कि पुरानी पृष्ठभूमि हट जाए पर बाल और कपड़े सलामत रहें, किनारे ब्रश से ठीक करें, फिर नीचे अपनी परीक्षा का प्रीसेट चुनकर चेहरा फ्रेम करें और JPG डाउनलोड करें। सब कुछ ब्राउज़र में होता है — कोई अपलोड नहीं, कोई वॉटरमार्क नहीं।",
  },
  {
    question: "क्या मेरी फ़ोटो सर्वर पर अपलोड होती है?",
    answer:
      "नहीं। जाने-पहचाने पृष्ठभूमि हटाने वाले टूल आपकी फ़ोटो अपने सर्वर पर भेजते हैं। यह टूल पृष्ठभूमि पूरी तरह आपके डिवाइस पर बदलता है, इसलिए आपके चेहरे की फ़ोटो आपके फ़ोन से बाहर नहीं जाती।",
  },
  {
    question: "क्या बदली हुई पृष्ठभूमि वाली फ़ोटो अस्वीकार हो सकती है?",
    answer:
      "हो सकती है, अगर चेहरा खुद बदला गया हो। यह टूल सिर्फ़ पृष्ठभूमि बदलता है — चेहरा कभी नहीं सुधारता या बदलता। ऐसा ही रखें और अपना नोटिस जाँचें: ज़्यादातर नोटिस में सादी सफ़ेद पृष्ठभूमि पर हाल की फ़ोटो माँगी जाती है, जिसमें चेहरा फ्रेम का ज़्यादातर हिस्सा भरे। कुछ परीक्षाएँ (SSC, RRB) अपलोड की जगह पोर्टल में लाइव फ़ोटो लेती हैं और ID से मिलान करती हैं, इसलिए वहाँ पुरानी या बदली हुई लगने वाली फ़ोटो जोखिम भरी है।",
  },
  {
    question: "बालों या चश्मे के पास किनारे खराब लग रहे हैं, क्या करूँ?",
    answer:
      "हटाने की तीव्रता थोड़ी घटाएँ, किनारे की कोमलता (Edge softness) बढ़ाएँ, और वापस-लाएँ ब्रश से कटे बाल/चश्मा लौटाएँ या मिटाएँ ब्रश से बची पृष्ठभूमि साफ़ करें। सच यह है कि यह टूल सादी, एक रंग की दीवार के सामने सबसे अच्छा काम करता है: व्यस्त पृष्ठभूमि, उड़ते बाल, पारदर्शी चश्मा और सफ़ेद दीवार पर सफ़ेद कपड़े मुश्किल हैं — सादी पृष्ठभूमि के सामने दोबारा फ़ोटो लेना अक्सर बेहतर होता है।",
  },
  {
    question: "क्या हल्का नीला या पारदर्शी पृष्ठभूमि भी मिल सकता है?",
    answer:
      "हाँ — हल्का ग्रे, हल्का नीला और पारदर्शी (PNG) एक टैप पर है। लेकिन भारत में परीक्षा नोटिस सादी सफ़ेद पृष्ठभूमि ही माँगते हैं; रंगीन पृष्ठभूमि तभी इस्तेमाल करें जब नोटिस या स्टूडियो साफ़ इजाज़त दे। पारदर्शी PNG आम इस्तेमाल के लिए है, परीक्षा अपलोड के लिए नहीं — वहाँ JPG चाहिए।",
  },
  {
    question: "अंतिम फ़ोटो की साइज़ कितनी होनी चाहिए?",
    answer:
      "जो आपके नोटिस में लिखा है — चरण 2 में वही प्रीसेट चुनें (जैसे IBPS/SBI 20–50 KB, 200 × 230 पिक्सल; CTET 10–100 KB, 413 × 531 पिक्सल; PAN 20 KB तक) और जाँच-सूची KB, पिक्सल और फ़ॉर्मेट की पुष्टि करेगी। CTET साइज़ ठीक 35 × 45 mm है, यही पासपोर्ट साइज़ है; छपी कॉपी के लिए पासपोर्ट साइज़ फ़ोटो मेकर इस्तेमाल करें।",
  },
];

const howToSteps: string[] = [
  "अपनी फ़ोटो डालें — अपलोड, कैमरा, पेस्ट या खींचकर छोड़ें (HEIC भी चलेगी)।",
  "सफ़ेद चुना रखें और हटाने की तीव्रता व किनारे की कोमलता ठीक करें।",
  "मिटाएँ/वापस-लाएँ ब्रश से किनारे ठीक करें; स्लाइडर से पहले/बाद तुलना करें।",
  "पूरी साइज़ की JPG डाउनलोड करें, या फ़ॉर्म के लिए चरण 2 पर जाएँ।",
  "परीक्षा प्रीसेट चुनें, गाइड से चेहरा फ्रेम करें और JPG बनाएँ — जाँच-सूची साइज़ की पुष्टि करेगी।",
];

export default function Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} howToSteps={howToSteps} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="सादी पृष्ठभूमि वाली ज़्यादातर फ़ोटो पर परीक्षा के लिए सफ़ेद पृष्ठभूमि बनाएँ — निजी तौर पर, ब्राउज़र में, बिना अपलोड।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        privacyText="पृष्ठभूमि बदलने का काम आपके ब्राउज़र में ही होता है। आपकी फ़ोटो कहीं अपलोड नहीं होती।"
        faqs={faqs}
        explainer={
          <>
            <p>
              परीक्षा नोटिस बार-बार यही माँगते हैं: सादी सफ़ेद पृष्ठभूमि पर हाल की रंगीन फ़ोटो,
              जिसमें चेहरा फ्रेम का ज़्यादातर हिस्सा भरे। ज़्यादातर लोगों के पास अच्छी फ़ोटो रंगीन
              दीवार या पर्दे के सामने होती है — और जाने-पहचाने पृष्ठभूमि हटाने वाले टूल वह चेहरे वाली
              फ़ोटो अपने सर्वर पर भेजने को कहते हैं। यह टूल पूरा काम आपके डिवाइस पर करता है:
              फ़ोटो के किनारों से पृष्ठभूमि पहचानता है, उसे साफ़ सफ़ेद (या हल्का ग्रे, हल्का नीला,
              पारदर्शी) से बदलता है, ब्रश से किनारे ठीक करने देता है, फिर फ़ोटो को उसी क्रॉप,
              प्रीसेट और जाँच-सूची से गुज़ारता है जिससे{" "}
              <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              टूल अंतिम JPG को आपके नोटिस की KB और पिक्सल सीमा से मिलाता है।
            </p>
            <p>
              ईमानदार सीमा: पुरानी पृष्ठभूमि एक ही रंग की हो तो सबसे अच्छा नतीजा मिलता है। व्यस्त
              पृष्ठभूमि, उड़ते बाल और सफ़ेद दीवार पर सफ़ेद कपड़ों में ब्रश या दोबारा फ़ोटो चाहिए।
              सिर्फ़ पृष्ठभूमि बदलती है — चेहरा कभी नहीं बदला जाता — और नोटिस फिर भी जाँचें, क्योंकि
              कुछ परीक्षाएँ अपलोड की जगह लाइव फ़ोटो लेती हैं। छपी कॉपी चाहिए तो{" "}
              <Link href="/hi/tools/passport-size-photo" className="text-blue-600 underline dark:text-blue-400">
                पासपोर्ट साइज़ फ़ोटो मेकर
              </Link>{" "}
              35 × 45 mm फ़ोटो और प्रिंट शीट बनाता है। हस्ताक्षर भी साफ़ करना है तो{" "}
              <Link href="/hi/tools/signature-cleaner" className="text-blue-600 underline dark:text-blue-400">
                हस्ताक्षर साफ़ करें
              </Link>{" "}
              टूल है।
            </p>
            <HinglishQuickAnswers
              id="hinglish-white-background"
              heading="White background photo: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={whiteBackgroundHinglish()}
            />
          </>
        }
      >
        <WhiteBackgroundPhoto locale="hi" />
      </HindiToolPage>
    </>
  );
}
