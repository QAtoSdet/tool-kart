import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { formatConverterHinglish } from "@/lib/hinglish";
import { ImageFormatConverter } from "@/components/tools/ImageFormatConverter";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/image-format-converter";
const path = `/hi${englishPath}`;
const title = "फ़ोटो फ़ॉर्मेट बदलें — PNG, JPG और WebP";
const metaDescription =
  "HEIC, PNG, JPG और WebP फ़ोटो मुफ़्त में बदलें — iPhone की HEIC फ़ोटो आपके डिवाइस पर ही खुलती है। फ़ाइल अपलोड नहीं होती।";

export const metadata: Metadata = buildMetadata({
  title: "PNG को JPG में बदलें — फ़ॉर्मेट कन्वर्टर",
  description: metaDescription,
  path,
  keywords: ["png ko jpg me badle", "jpg to png hindi", "image format converter hindi", "webp to jpg"],
});

const faqs: FaqItem[] = [
  {
    question: "कौन से फ़ोटो फ़ॉर्मेट बदल सकते हैं?",
    answer:
      "JPG, PNG, WebP और HEIC/HEIF (iPhone) फ़ोटो को JPG, PNG या WebP में बदल सकते हैं। HEIC फ़ोटो आपके डिवाइस पर ही खुलती है और अपलोड नहीं होती।",
  },
  {
    question: "क्या बदलने से फ़ोटो का साइज़ बदलेगी?",
    answer:
      "नहीं। कन्वर्टर मूल पिक्सल साइज़ वही रखता है। साइज़ भी बदलना हो तो इमेज compressor इस्तेमाल करें।",
  },
  {
    question: "JPG में बदलने पर पारदर्शी हिस्से का क्या होता है?",
    answer: "JPG में पारदर्शिता नहीं होती, इसलिए बदली हुई फ़ोटो में पारदर्शी हिस्से सफ़ेद भर दिए जाते हैं।",
  },
  {
    question: "क्या बदलते समय क्वालिटी और फ़ाइल साइज़ तय कर सकते हैं?",
    answer:
      "हाँ। JPG और WebP के लिए क्वालिटी स्लाइडर फ़ाइल साइज़ और साफ़पन के बीच संतुलन करता है: 85–92% पर आमतौर पर मूल जैसा ही दिखता है पर फ़ाइल बहुत छोटी हो जाती है, और कम मान पर फ़ाइल और छोटी होती है। PNG lossless है, इसलिए क्वालिटी लागू नहीं होती। डाउनलोड से पहले नई साइज़ दिखता है और मूल पिक्सल साइज़ कभी नहीं बदलता।",
  },
  {
    question: "क्या मेरी फ़ोटो अपलोड होती है?",
    answer: "नहीं। बदलना आपके ब्राउज़र में होता है। आपकी फ़ोटो आपके डिवाइस पर रहती है, सर्वर पर नहीं भेजी जाती।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiFormatConverterPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="JPG, PNG और WebP के बीच बदलें — बिना अपलोड किए, बिना साइज़ बदले।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        privacyText="फ़ोटो बदलना आपके ब्राउज़र में ही होता है। आपकी फ़ोटो हमारे सर्वर पर न भेजी जाती है, न सेव होती है।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-format-converter"
              heading="PNG ko JPG me kaise badle: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab."
              items={formatConverterHinglish()}
            />
            <h2 className={h2}>निजी तौर पर फ़ॉर्मेट बदलें</h2>
            <p>
              फ़ोटो को उस फ़ॉर्मेट में बदलें जो वेबसाइट, फ़ॉर्म या ऐप माँगता है। कन्वर्टर JPG, PNG और WebP चलाता है, मूल
              पिक्सल साइज़ वही रखता है, और सब कुछ आपके ब्राउज़र में करता है। HEIC/HEIF (iPhone) फ़ोटो भी चलती है — वह आपके डिवाइस पर ही खुलती है।
            </p>
            <h2 className={h2}>कौन-सा फ़ॉर्मेट चुनें?</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>JPG</strong> — फ़ोटो और लगभग हर परीक्षा, नौकरी या सरकारी फ़ॉर्म के लिए।</li>
              <li><strong>PNG</strong> — screenshot, लोगो और पारदर्शी पृष्ठभूमि के लिए; फ़ोटो PNG में आमतौर पर बहुत बड़ी होती है।</li>
              <li><strong>WebP</strong> — अपनी वेबसाइट के लिए अक्सर सबसे छोटी; कुछ फ़ॉर्म अभी भी स्वीकार नहीं करते।</li>
              <li><strong>HEIC से JPG</strong> — iPhone फ़ोटो अपलोड न हो तो प्रति बदलें, मूल प्रति फ़ोन पर रखें।</li>
            </ul>
            <p>
              बदलने से फ़ॉर्मेट बदलता है, साइज़ नहीं: पिक्सल वही रहते हैं, JPG में पारदर्शी हिस्सा
              सफ़ेद हो जाता है। गाइड{" "}
              <Link href="/hi/guides/jpg-vs-png-vs-webp" className={link}>JPG बनाम PNG बनाम WebP</Link>{" "}
              बताती है कि बदलने से फ़ाइल बड़ी कब होती है।
            </p>
            <p>
              फ़ाइल साइज़ या पिक्सल साइज़ भी घटाना हो तो{" "}
              <Link href="/hi/tools/image-compressor" className={link}>
                इमेज compressor
              </Link>{" "}
              इस्तेमाल करें। किसी तय अपलोड सीमा के लिए{" "}
              <Link href="/hi/tools/compress-image-to-kb" className={link}>
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              आज़माएँ।
            </p>
          </>
        }
      >
        <ImageFormatConverter lang="hi" />
      </HindiToolPage>
    </>
  );
}
