import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { imageCompressorHinglish } from "@/lib/hinglish";
import { ImageCompressor } from "@/components/tools/ImageCompressor";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/image-compressor";
const path = `/hi${englishPath}`;
const title = "इमेज छोटी करें और साइज़ बदलें (Image Compressor)";
const metaDescription =
  "JPG, PNG और WebP इमेज मुफ़्त में छोटी करें और साइज़ बदलें — ठीक पिक्सल, प्रतिशत या सेंटीमीटर में। सब कुछ आपके ब्राउज़र में होता है, फ़ोटो अपलोड नहीं होती।";

export const metadata: Metadata = buildMetadata({
  title: "इमेज Compress करें — फ़ोटो का साइज़ कम करें",
  description: metaDescription,
  path,
  keywords: ["photo ka size kam kare", "image compressor hindi", "photo resize hindi", "image size kam karna"],
});

const faqs: FaqItem[] = [
  {
    question: "क्या मेरी इमेज सर्वर पर अपलोड होती है?",
    answer:
      "नहीं। Compress करना पूरी तरह आपके ब्राउज़र में होता है। आपकी फ़ोटो आपके डिवाइस से बाहर नहीं जाती, इसलिए यह निजी भी है और तेज़ भी।",
  },
  {
    question: "कौन से फ़ॉर्मेट चलेंगे?",
    answer: "JPG, PNG और WebP। Compress करते समय इन फ़ॉर्मेटों के बीच बदल भी सकते हैं।",
  },
  {
    question: "क्या इमेज ठीक 100 KB या 50 KB की कर सकते हैं?",
    answer:
      "हाँ। सबसे तेज़ तरीका हमारा KB वाला टूल है: 20, 50, 100 या 200 KB (या कोई भी साइज़) चुनें और वह सही सेटिंग खुद ढूँढ लेता है। यहाँ हाथ से करना हो तो क्वालिटी या ज़्यादा से ज़्यादा चौड़ाई घटाएँ, Compress दबाएँ और नया साइज़ देखें।",
  },
  {
    question: "ऑनलाइन परीक्षा या नौकरी के फ़ॉर्म के लिए फ़ोटो कैसे छोटी करूँ?",
    answer:
      "ज़्यादातर फ़ॉर्म (SSC, UPSC, बैंक, रेलवे और विश्वविद्यालय) फ़ोटो 50–200 KB से कम और हस्ताक्षर 20–50 KB से कम माँगते हैं। इमेज चुनें, ज़्यादा से ज़्यादा चौड़ाई लगभग 600–800 px रखें, क्वालिटी तब तक घटाएँ जब तक साइज़ फ़ॉर्म की सीमा में न आ जाए, फिर डाउनलोड करें। हर परीक्षा की सही सीमा उसके नोटिस में देखें।",
  },
  {
    question: "Compress करने से क्वालिटी घटती है क्या?",
    answer:
      "Lossy फ़ॉर्मेट (JPG और WebP) थोड़ी दिखने वाली क्वालिटी के बदले फ़ाइल बहुत छोटी कर देते हैं। 60–80% क्वालिटी पर फ़र्क आमतौर पर दिखता नहीं। PNG lossless रहता है पर कम छोटा होता है।",
  },
  {
    question: "क्या ठीक पिक्सल, प्रतिशत या सेंटीमीटर में साइज़ बदल सकते हैं?",
    answer:
      "हाँ। ठीक पिक्सल (अनुपात लॉक के साथ), प्रतिशत, या अपने तय DPI पर सेंटीमीटर/मिलीमीटर चुनें — जैसे 3.5 × 4.5 cm पासपोर्ट फ़ोटो 300 DPI पर 413 × 531 पिक्सल बनती है। अगर माँगा गया आकार आपकी फ़ोटो से अलग है तो क्रॉप से फ्रेम करें या बीच का हिस्सा इस्तेमाल होगा — खींचकर कभी नहीं बिगाड़ा जाएगा।",
  },
  {
    question: "क्या यह मेरे फ़ोन पर चलेगा?",
    answer:
      "हाँ। यह किसी भी आधुनिक मोबाइल या डेस्कटॉप ब्राउज़र में चलता है, कोई ऐप नहीं लगाना पड़ता — फ़ोन से ही फ़ॉर्म के लिए फ़ोटो का साइज़ बदलने में काम आता है।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiImageCompressorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="इमेज छोटी करें और साइज़ बदलें, अपने ब्राउज़र में। अपलोड नहीं होता, पूरी तरह निजी।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        privacyText="इमेज का काम आपके ब्राउज़र में ही होता है। आपकी फ़ोटो हमारे सर्वर पर न भेजी जाती है, न सेव होती है।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-image-compressor"
              heading="Photo ka size kaise kam kare: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke tool se mel khaata hai."
              items={imageCompressorHinglish()}
            />
            <h2 className={h2}>बिना अपलोड किए इमेज छोटी करें</h2>
            <p>
              बड़ी इमेज वेबसाइट धीमी करती हैं, स्टोरेज भरती हैं और ईमेल या चैट पर भेजना मुश्किल होता है। यह टूल इमेज
              को छोटे साइज़ या कम क्वालिटी पर फिर बनाकर फ़ाइल छोटी करता है — सब आपके ब्राउज़र के अंदर। काम आपके
              डिवाइस पर होता है, इसलिए फ़ोटो सर्वर पर नहीं भेजी जाती।
            </p>
            <h2 className={h2}>आम इस्तेमाल</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                परीक्षा या नौकरी के फ़ॉर्म की सीमा के हिसाब से फ़ोटो या हस्ताक्षर का साइज़ बदलें। ठीक 50 KB जैसी सीमा
                अपने आप पाने के लिए{" "}
                <Link href="/hi/tools/compress-image-to-kb" className={link}>
                  फ़ोटो का साइज़ KB में कम करें
                </Link>{" "}
                टूल इस्तेमाल करें।
              </li>
              <li>ईमेल करने या WhatsApp पर भेजने से पहले तस्वीरें छोटी करें।</li>
              <li>वेबसाइट या ब्लॉग तेज़ करने के लिए इमेज का वज़न घटाएँ।</li>
              <li>
                क्रॉप आकारों से पासपोर्ट आकार (3.5 × 4.5 cm) की फ़ोटो या हस्ताक्षर पट्टी बनाएँ, फिर फ़ॉर्म में लिखा ठीक
                पिक्सल साइज़ लगाएँ।
              </li>
              <li>
                PNG screenshot को छोटा JPG या WebP बनाएँ। साइज़ बदले बिना सिर्फ़ फ़ॉर्मेट बदलना हो तो{" "}
                <Link href="/hi/tools/image-format-converter" className={link}>
                  इमेज फ़ॉर्मेट कन्वर्टर
                </Link>{" "}
                इस्तेमाल करें।
              </li>
            </ul>
            <p>
              सब कुछ आपके डिवाइस पर होता है, इसलिए ID फ़ोटो जैसे संवेदनशील दस्तावेज़ भी निजी रहते हैं — कुछ भी अपलोड
              नहीं होता।
            </p>
          </>
        }
      >
        <ImageCompressor lang="hi" />
      </HindiToolPage>
    </>
  );
}
