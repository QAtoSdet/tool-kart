import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getExamBySlug } from "@/lib/exams";
import { formatDisplayDate } from "@/lib/display-date";

const englishPath = "/exams/ssc-chsl-photo-signature-size";
const path = `/hi${englishPath}`;
const chsl = getExamBySlug("ssc-chsl-photo-signature-size")!;
const cgl = getExamBySlug("ssc-cgl-photo-signature-size")!;
const signature = chsl.uploads.find((u) => u.id === "signature")!;
const minKb = signature.minKb!;
const maxKb = signature.maxKb!;
const title = `SSC हस्ताक्षर साइज़ ${minKb}–${maxKb} KB कैसे करें`;
const metaDescription =
  "SSC CHSL व CGL में फ़ोटो लाइव ली जाती है और हस्ताक्षर 10–20 KB JPG चाहिए। हस्ताक्षर को 20 KB के अंदर कैसे करें, आधिकारिक नोटिस के नियम हिंदी में।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: [
    "ssc हस्ताक्षर साइज़",
    "ssc signature size in hindi",
    "ssc signature 20 kb me kaise kare",
    "ssc chsl signature size",
    "हस्ताक्षर 20 kb कैसे करें",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "क्या SSC CHSL 2026 में फ़ोटो अपलोड करनी होती है?",
    answer:
      "नहीं। फ़ोटो आवेदन के दौरान वेबकैम या SSC मोबाइल ऐप से लाइव ली जाती है। अपलोड सिर्फ़ हस्ताक्षर की फ़ाइल होती है।",
  },
  {
    question: `SSC हस्ताक्षर का साइज़ कितनी होनी चाहिए?`,
    answer: `JPG या JPEG फ़ाइल ${minKb} KB से ${maxKb} KB के बीच। नोटिस में साइज़ लगभग 6.0 cm चौड़ा और 2.0 cm ऊँचा बताया गया है, जबकि एक अनुलग्नक में 4.0 × 2.0 cm लिखा है। दोनों जगह JPG और ${minKb}–${maxKb} KB पर सहमति है।`,
  },
  {
    question: "हस्ताक्षर 20 KB के अंदर कैसे करें?",
    answer:
      "सफ़ेद काग़ज़ पर काली स्याही के पेन से हस्ताक्षर करें, दिन की रोशनी में साफ़ फ़ोटो लें या स्कैन करें, हस्ताक्षर के आस-पास का खाली हिस्सा क्रॉप करें, फिर हमारे फ़ोटो साइज़ टूल में 20 KB सीमा चुनकर JPG डाउनलोड करें। फ़ाइल 10 KB से छोटी भी न हो, यह भी देख लें।",
  },
  {
    question: "हस्ताक्षर अस्वीकार क्यों हो जाता है?",
    answer:
      "आम कारण हैं: फ़ाइल 10–20 KB की सीमा से बाहर होना, या हस्ताक्षर का धुंधला या फ़ोटो में बहुत छोटा होना। हस्ताक्षर के पास से क्रॉप करें, गहरी स्याही से लिखें और 20 KB से थोड़ा कम साइज़ रखें।",
  },
  {
    question: "क्या CHSL और CGL के फ़ोटो-हस्ताक्षर नियम एक जैसे हैं?",
    answer:
      "2026 के लिए हाँ। दोनों नोटिसों में लाइव फ़ोटो और 10–20 KB JPG हस्ताक्षर है, और दोनों में 6 cm बनाम 4 cm वाला शब्दों का अंतर भी है। फिर भी हर परीक्षा का अपना नोटिस होता है, इसलिए अपना नोटिस ज़रूर देखें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiSscSignaturePage() {
  return (
    <>
      <ArticleJsonLd
        title={title}
        description={metaDescription}
        path={path}
        datePublished="2026-12-20"
        dateModified="2026-12-20"
        faqs={faqs}
        inLanguage="hi"
      />
      <HindiToolPage
        title={title}
        description="SSC CHSL और CGL 2026 में फ़ोटो अपलोड नहीं होती — वह लाइव ली जाती है। अपलोड सिर्फ़ हस्ताक्षर होता है, 10–20 KB की JPG फ़ाइल में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "परीक्षा फ़ोटो और हस्ताक्षर साइज़", href: "/exams" }}
        faqs={faqs}
        privacyText="हस्ताक्षर की फ़ोटो आपके ब्राउज़र में ही छोटी होती है। आपकी फ़ोटो या हस्ताक्षर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।"
        explainer={
          <>
            <h2 className={h2}>आधिकारिक नियम (SSC CHSL और CGL 2026)</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>फ़ोटो:</strong> आवेदन के दौरान वेबकैम या SSC मोबाइल ऐप से लाइव ली जाती है। पहले से ली गई
                फ़ोटो अपलोड नहीं कर सकते, और लाइव फ़ोटो की जगह पुरानी फ़ोटो खींचने पर आवेदन अस्वीकार हो सकता है।
                टोपी, मास्क या चश्मा न पहनें; चेहरा कैमरे के तय हिस्से के अंदर पूरा दिखना चाहिए।
              </li>
              <li>
                <strong>हस्ताक्षर:</strong> JPG/JPEG फ़ाइल, {minKb} KB से {maxKb} KB के बीच। साइज़ लगभग 6.0 cm × 2.0
                cm (नोटिस का पैरा 9.6), हालाँकि आवेदन-विधि वाले अनुलग्नक में लगभग 4.0 cm × 2.0 cm लिखा है। हस्ताक्षर
                चौड़ा रखें, ऊँचा नहीं।
              </li>
              <li>धुंधले, पढ़ने में न आने वाले या बहुत छोटे हस्ताक्षर तुरंत अस्वीकार कर दिए जाते हैं।</li>
              <li>
                नोटिस के अनुसार, Aadhaar-आधारित प्रमाणीकरण पूरा करने वाले उम्मीदवारों का आवेदन इन फ़ोटो-हस्ताक्षर
                कारणों से अस्वीकार नहीं होगा।
              </li>
            </ul>
            <p>
              ध्यान दें: CHSL 2026 के आवेदन 7 अक्टूबर 2026 को बंद हो गए थे और सुधार विंडो 14–16 अक्टूबर 2026 थी।
              अगला CHSL नोटिस नियम बदल सकता है, इसलिए नया नोटिस आने पर उसे ज़रूर देखें। SSC के अन्य 2026 नोटिसों
              (CGL, JE, Sub-Inspector/CAPF और Stenographer) में भी यही लाइव फ़ोटो और {minKb}–{maxKb} KB हस्ताक्षर वाला
              नियम है।
            </p>

            <h2 className={h2}>हस्ताक्षर {maxKb} KB के अंदर कैसे करें</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>सफ़ेद काग़ज़ पर काली स्याही के पेन से साफ़ हस्ताक्षर करें।</li>
              <li>दिन की रोशनी में, बिना छाया के, हस्ताक्षर की फ़ोटो लें या स्कैन करें।</li>
              <li>खाली हिस्सा क्रॉप करें ताकि हस्ताक्षर फ़ोटो में बड़ा और साफ़ दिखे।</li>
              <li>
                <Link href="/hi/tools/compress-image-to-kb" className={link}>
                  फ़ोटो का साइज़ KB में कम करें
                </Link>{" "}
                टूल में {maxKb} KB सीमा चुनें और JPG डाउनलोड करें।
              </li>
              <li>
                डाउनलोड की गई फ़ाइल देखें: वह {minKb} KB से छोटी भी नहीं होनी चाहिए। बहुत छोटी फ़ोटो से शुरू करने पर
                फ़ाइल न्यूनतम सीमा से नीचे जा सकती है; ऐसी स्थिति में बड़ी, साफ़ फ़ोटो लेकर दोबारा कोशिश करें।
              </li>
            </ol>

            <h2 className={h2}>स्रोत</h2>
            <ul className="list-disc space-y-1 pl-5">
              {[...chsl.sources, ...cgl.sources].map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener noreferrer" target="_blank" className={link}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <p>
              ये आँकड़े अंग्रेज़ी पेज पर {formatDisplayDate(chsl.lastChecked, "hi")} को आधिकारिक नोटिस से जाँचे गए थे। अगर आपके नोटिस में कुछ
              अलग लिखा हो, तो नोटिस की बात ही सही मानी जाएगी। अन्य परीक्षाओं के नियम{" "}
              <Link href="/exams" className={link}>
                परीक्षा फ़ोटो और हस्ताक्षर साइज़ पेज
              </Link>{" "}
              (अंग्रेज़ी में) पर हैं।
            </p>

            <HinglishQuickAnswers
              id="hinglish-ssc-signature"
              heading="SSC signature size: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab."
              items={[
                {
                  question: `SSC signature ${maxKb} KB me kaise kare?`,
                  answer: `Safed kagaz par gehre pen se signature karein, saaf photo lein, khaali hissa crop karein, phir photo size tool mein ${maxKb} KB limit chun kar JPG download karein. File ${minKb} KB se chhoti bhi nahi honi chahiye.`,
                },
                {
                  question: "SSC mein photo upload karni hoti hai kya?",
                  answer:
                    "Nahi. SSC CHSL aur CGL 2026 mein photo webcam ya SSC mobile app se live li jaati hai. Upload sirf signature hota hai, 10–20 KB ki JPG file mein.",
                },
              ]}
            />
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-medium text-slate-900 dark:text-white">
            सीधा जवाब: फ़ोटो लाइव ली जाती है, अपलोड नहीं होती। हस्ताक्षर JPG में {minKb}–{maxKb} KB होना चाहिए —{" "}
            {maxKb} KB से बड़ा नहीं, {minKb} KB से छोटा भी नहीं।
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <Link href="/hi/tools/compress-image-to-kb" className={link}>
              हस्ताक्षर को {maxKb} KB के अंदर करें
            </Link>{" "}
            — मुफ़्त, और फ़ोटो अपलोड नहीं होती।
          </p>
        </div>
      </HindiToolPage>
    </>
  );
}
