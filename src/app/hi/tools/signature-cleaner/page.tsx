import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { SignatureCleanerTool } from "@/components/tools/SignatureCleanerTool";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// NOTE: all Hindi copy on this page is drafted and needs native review before merge.
const englishPath = "/tools/signature-cleaner";
const path = `/hi${englishPath}`;
const title = "हस्ताक्षर साफ़ करें और साइज़ बदलें";
const metaDescription =
  "हस्ताक्षर की फ़ोटो साफ़ करें और SSC 10–20 KB, IBPS 140 × 60 पिक्सल जैसी परीक्षा सीमा में बदलें। मुफ़्त, अपलोड नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title: "हस्ताक्षर साफ़ करें मुफ़्त — SSC साइज़ 10–20 KB",
  description: metaDescription,
  path,
  keywords: [
    "हस्ताक्षर का साइज कम करें",
    "सिग्नेचर 20 kb कैसे करें",
    "ssc signature size hindi",
    "signature resize hindi",
    "hastakshar saaf karein",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "SSC के लिए हस्ताक्षर 10–20 KB का कैसे बनाऊँ?",
    answer:
      "सादे सफ़ेद कागज़ पर हस्ताक्षर करें, उसकी फ़ोटो या स्कैन ऊपर डालें और SSC हस्ताक्षर प्रीसेट चुना रहने दें। टूल पृष्ठभूमि सफ़ेद करके स्याही गहरी करता है, फिर 10–20 KB के अंदर JPG बनाकर जाँच-सूची दिखाता है।",
  },
  {
    question: "साइज़ सही होने पर भी हस्ताक्षर अस्वीकार क्यों होता है?",
    answer:
      "आम वजहें हैं: ग्रे या परछाई वाली पृष्ठभूमि, हल्की स्याही, किनारों से चिपका हस्ताक्षर, या बड़े अक्षरों में हस्ताक्षर जहाँ नोटिस में चलती लिखावट माँगी गई हो। सफ़ाई, किनारे काटना और फ्रेम करना पहली तीन वजहें ठीक कर देते हैं।",
  },
  {
    question: "नीली स्याही से हस्ताक्षर करूँ या काली से?",
    answer:
      "अपने नोटिस के हिसाब से करें: UPSC और NICL काली स्याही माँगते हैं, RRB Group D सिर्फ़ काली, जबकि KEAM और TNPSC काली या नीली दोनों स्वीकार करते हैं। नोटिस में न लिखा हो तो सादे सफ़ेद कागज़ पर काली स्याही सबसे साफ़ आती है।",
  },
  {
    question: "क्या मेरा हस्ताक्षर कहीं अपलोड होता है?",
    answer:
      "नहीं। सफ़ाई, क्रॉप और साइज़ बदलना — सब आपके ब्राउज़र में होता है। हस्ताक्षर आपके फ़ोन या कंप्यूटर से बाहर नहीं जाता।",
  },
];

const howToSteps: string[] = [
  "सादे सफ़ेद कागज़ पर नोटिस में बताई स्याही से हस्ताक्षर करें, फिर अच्छी रोशनी में सीधी फ़ोटो या स्कैन लें।",
  "फ़ोटो ऊपर डालें — चुनें, कैमरे से लें, खींचकर छोड़ें या पेस्ट करें।",
  "पृष्ठभूमि सफ़ेद करना और स्याही का गाढ़ापन तब तक बदलें जब तक कागज़ सफ़ेद और रेखाएँ साफ़ न दिखें।",
  "अपनी परीक्षा का प्रीसेट चुनें, ज़रूरत हो तो हस्ताक्षर फ्रेम करें, फिर साइज़ बदलने का बटन दबाएँ।",
  "जाँच-सूची में सही (Pass) देखकर JPG डाउनलोड करें और पोर्टल पर वही फ़ाइल अपलोड करें।",
];

export default function HindiSignatureCleanerPage() {
  return (
    <>
      <ToolJsonLd
        name={title}
        description={metaDescription}
        path={path}
        faqs={faqs}
        howToSteps={howToSteps}
        inLanguage="hi"
      />
      <HindiToolPage
        title={title}
        description="कागज़ पर किए हस्ताक्षर की फ़ोटो को साफ़ JPG में बदलें, आपकी परीक्षा की ठीक KB और पिक्सल सीमा में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        privacyText="हस्ताक्षर की सफ़ाई और साइज़ बदलना आपके ब्राउज़र में ही होता है। आपका हस्ताक्षर कहीं अपलोड नहीं होता।"
        faqs={faqs}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              कागज़ की फ़ोटो से पोर्टल के लिए तैयार हस्ताक्षर
            </h2>
            <ol className="list-decimal space-y-1 pl-5">
              {howToSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <p>
              ज़्यादातर हस्ताक्षर इसलिए अस्वीकार होते हैं क्योंकि उनकी फ़ोटो खराब होती है — ग्रे
              कागज़, परछाई, हल्की स्याही, या फ़ाइल न्यूनतम KB से भी छोटी। यह टूल पूरी प्रक्रिया एक
              जगह ठीक करता है: पृष्ठभूमि सफ़ेद, स्याही गहरी, खाली किनारे कटे हुए, फिर आपकी
              परीक्षा की ठीक सीमा में साइज़, और अपलोड से पहले जाँच-सूची से पुष्टि।
            </p>
            <p>
              प्रीसेट परीक्षा आयोजित करने वालों के अपने नोटिस से लिए गए हैं — SSC 10–20 KB, RRB
              30–49 KB, IBPS/SBI 10–20 KB (140 × 60 पिक्सल), UPSC तिहरा हस्ताक्षर 20–100 KB और
              अन्य। हर परीक्षा के आधिकारिक नियम{" "}
              <Link href="/exams" className="text-blue-600 underline">
                परीक्षा पेजों
              </Link>{" "}
              पर दिए हैं। फ़ोटो के लिए{" "}
              <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline">
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              टूल इस्तेमाल करें।
            </p>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Signature ko 20 KB kaise karein?
            </h2>
            <p>
              Safed kagaz par signature karke photo lein, upar choose karein, apni exam ka preset
              chunein (SSC signature 10–20 KB pehle se chuna hota hai), phir button dabayein.
              Checklist me size, pixel aur JPG format Pass dikhe to download karke portal par upload
              karein.
            </p>
          </>
        }
      >
        <SignatureCleanerTool locale="hi" />
      </HindiToolPage>
    </>
  );
}
