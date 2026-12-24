import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getGuideBySlug, getRelatedGuides } from "@/lib/guides";
import { findHindiPage } from "@/lib/hindi";

/**
 * Hindi twin of /guides/aadhaar-photo-update. Drafted Hindi — flagged for
 * native review (docs/STATUS.md). UIDAI facts identical to the English page,
 * checked on uidai.gov.in on 20 December 2026. No KB/pixel size exists.
 */

const englishPath = "/guides/aadhaar-photo-update";
const path = `/hi${englishPath}`;
const guide = getGuideBySlug("aadhaar-photo-update")!;
const title = "आधार कार्ड फ़ोटो अपडेट: ऑनलाइन अपलोड क्यों नहीं होता";
const metaDescription =
  "आधार की फ़ोटो ऑनलाइन नहीं बदली जा सकती — UIDAI केंद्र पर लाइव फ़ोटो लेता है। सही तरीका, ₹125 फ़ीस और ऑनलाइन क्या बदल सकता है। 20 दिसंबर 2026 को जाँचा गया।";

export const metadata: Metadata = buildMetadata({
  title: "आधार फ़ोटो अपडेट: ऑनलाइन अपलोड नहीं होता",
  description: metaDescription,
  path,
  keywords: [
    "आधार कार्ड फोटो अपडेट",
    "aadhar card photo update",
    "aadhaar photo change online",
    "आधार में फोटो कैसे बदलें",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "क्या आधार कार्ड की फ़ोटो ऑनलाइन बदल सकते हैं?",
    answer:
      "नहीं। UIDAI फ़ोटो को बायोमेट्रिक जानकारी मानता है — उंगलियों के निशान और आइरिस (आँख के रंगीन हिस्से) की तरह। myAadhaar या आधार ऐप पर फ़ोटो अपलोड करने का कोई विकल्प नहीं है; फ़ोटो आधार सेवा केंद्र या नामांकन/अपडेट केंद्र पर ऑपरेटर लाइव लेता है। पैसे लेकर ऑनलाइन फ़ोटो बदलने का दावा करने वाली वेबसाइट ऐसा कर ही नहीं सकती।",
  },
  {
    question: "आधार फ़ोटो के लिए कितने KB या पिक्सल की फ़ोटो चाहिए?",
    answer:
      "कोई नहीं। जब अपलोड ही नहीं होता, तो UIDAI ने फ़ोटो का कोई KB या पिक्सल साइज़ दिया ही नहीं है। जो वेबसाइट “आधार फ़ोटो साइज़” बताती है, वह अपने मन से बना रही है। केंद्र जाने से पहले कोई फ़ाइल तैयार या छोटी करने की ज़रूरत नहीं है।",
  },
  {
    question: "आधार फ़ोटो (बायोमेट्रिक) अपडेट की फ़ीस कितनी है?",
    answer:
      "UIDAI की प्रकाशित दरों के अनुसार केंद्र पर ₹125 (20 दिसंबर 2026 को जाँचा गया)। 5–7 साल में पहली बार और 15–17 साल में मुफ़्त है, और 7–15 साल में 30 सितंबर 2027 तक मुफ़्त है। नाम, पता, जन्म तिथि, लिंग, मोबाइल या ईमेल जैसा बदलाव बायोमेट्रिक अपडेट के साथ कराएँ तो मुफ़्त, अलग से कराएँ तो ₹75 लगता है।",
  },
  {
    question: "आधार में ऑनलाइन क्या-क्या बदल सकते हैं?",
    answer:
      "myAadhaar पोर्टल पर पता बदल सकते हैं (₹75, पंजीकृत मोबाइल पर OTP और पते के प्रमाण का अपलोड)। पहचान और पते के दस्तावेज़ myAadhaar पर 14 जून 2027 तक मुफ़्त जमा कर सकते हैं। UIDAI आधार ऐप में मोबाइल नंबर और पता बदलने की सुविधा भी बताता है। नाम, जन्म तिथि, लिंग, ईमेल और फ़ोटो समेत सारा बायोमेट्रिक केंद्र पर ही बदलता है।",
  },
  {
    question: "बच्चों की आधार फ़ोटो अपडेट करनी होती है?",
    answer:
      "हाँ। 5 साल और फिर 15 साल की उम्र पर फ़ोटो समेत बायोमेट्रिक अपडेट होता है (अनिवार्य बायोमेट्रिक अपडेट)। 5–7 और 15–17 साल में मुफ़्त है, और UIDAI ने 7–15 साल में 30 सितंबर 2027 तक मुफ़्त किया है। 15 साल के बाद नामांकन कराने वाले वयस्कों को UIDAI हर 10 साल में बायोमेट्रिक अपडेट की सलाह देता है।",
  },
  {
    question: "केंद्र से लौटने के बाद अपडेट की स्थिति कैसे देखें?",
    answer:
      "ऑपरेटर जो पावती रसीद देता है, उसे संभालकर रखें — उस पर अपडेट रिक्वेस्ट नंबर (URN) या नामांकन ID (EID) होता है, जिससे myAadhaar पर स्थिति देख सकते हैं।",
  },
];

const howToSteps: string[] = [
  "UIDAI की वेबसाइट से आधार सेवा केंद्र पर अपॉइंटमेंट बुक करें, या किसी आधार नामांकन/अपडेट केंद्र जाएँ।",
  "ऑपरेटर से बायोमेट्रिक (फ़ोटो) अपडेट कहें। आधार नंबर साथ रखें; नाम, पता या जन्म तिथि भी बदलनी हो तो मूल दस्तावेज़ ले जाएँ।",
  "ऑपरेटर आपकी पहचान जाँचकर लाइव फ़ोटो लेता है, ज़रूरत हो तो उंगलियों के निशान और आइरिस भी। जमा करने से पहले स्क्रीन पर जानकारी जाँच लें।",
  "सरकारी फ़ीस दें (बायोमेट्रिक अपडेट ₹125; UIDAI की बताई बच्चों की उम्र में मुफ़्त) और URN/EID वाली पावती रसीद संभालकर रखें।",
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";

export default function HindiAadhaarPhotoUpdatePage() {
  return (
    <>
      <ArticleJsonLd
        title={title}
        description={metaDescription}
        path={path}
        datePublished={guide.datePublished}
        dateModified={guide.lastModified}
        faqs={faqs}
        inLanguage="hi"
        howToSteps={howToSteps}
        howToName="आधार केंद्र पर फ़ोटो अपडेट कैसे कराएँ"
      />
      <HindiToolPage
        title={title}
        description="आधार की फ़ोटो ऑनलाइन नहीं बदली जा सकती और कोई फ़ोटो फ़ाइल तैयार नहीं करनी होती। सही तरीका, सरकारी फ़ीस और ऑनलाइन क्या बदल सकता है — UIDAI के पेजों से जाँचकर।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "गाइड", href: "/guides" }}
        faqs={faqs}
        privacyText="यह पेज सिर्फ़ जानकारी के लिए है; इसमें कुछ भी डाला या सेव नहीं होता।"
        explainer={
          <>
            <h2 className={h2}>सीधा जवाब: ऑनलाइन फ़ोटो अपलोड होता ही नहीं</h2>
            <p>
              <strong>आधार कार्ड की फ़ोटो ऑनलाइन नहीं बदली जा सकती, और कोई फ़ोटो फ़ाइल तैयार भी नहीं करनी होती।</strong>{" "}
              UIDAI फ़ोटो को <em>बायोमेट्रिक</em> जानकारी मानता है — उंगलियों के निशान और आइरिस की तरह — और
              बायोमेट्रिक आधार सेवा केंद्र या नामांकन/अपडेट केंद्र पर ऑपरेटर लाइव लेता है। myAadhaar पोर्टल पर
              ऑनलाइन पता बदलता है; वहाँ फ़ोटो अपलोड का विकल्प नहीं है, और आधार ऐप में भी नहीं।
            </p>
            <p>
              इसका मतलब यह भी है कि <strong>“आधार फ़ोटो साइज़” KB या पिक्सल में होता ही नहीं</strong>। जो
              वेबसाइट आधार के लिए फ़ोटो का साइज़ बताती है, वह अपने मन से बना रही है — UIDAI ने ऐसा कोई साइज़
              प्रकाशित नहीं किया, क्योंकि कोई फ़ाइल अपलोड ही नहीं होती। इसके पैसे न दें, और ऐसी साइट पर अपनी
              फ़ोटो व आधार जानकारी न डालें।
            </p>

            <h2 className={h2}>केंद्र पर फ़ोटो अपडेट कैसे कराएँ</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <strong>अपॉइंटमेंट बुक करें या सीधे जाएँ।</strong> UIDAI की वेबसाइट से आधार सेवा केंद्र का
                समय ले सकते हैं (देखें{" "}
                <a href="https://uidai.gov.in/en/my-aadhaar" rel="noopener" className="text-blue-600 underline dark:text-blue-400">
                  UIDAI का My Aadhaar पेज
                </a>
                ), या किसी आधार नामांकन/अपडेट केंद्र जाएँ।
              </li>
              <li>
                <strong>बायोमेट्रिक अपडेट कहें।</strong> आधार नंबर साथ रखें। सिर्फ़ फ़ोटो बदलनी हो तो आपको कोई
                फ़ोटो नहीं ले जानी — ऑपरेटर वहीं लेता है। नाम, पता या जन्म तिथि भी बदलनी हो तो पहचान/पते के
                मूल दस्तावेज़ ले जाएँ; ऑपरेटर केंद्र पर ही उनकी जाँच करता है।
              </li>
              <li>
                <strong>फ़ोटो लाइव ली जाती है।</strong> ऑपरेटर बायोमेट्रिक से आपकी पहचान जाँचकर फ़ोटो लेता
                है (ज़रूरत हो तो निशान/आइरिस भी)। जमा करने से पहले स्क्रीन पर अपनी जानकारी जाँच लें।
              </li>
              <li>
                <strong>फ़ीस दें और रसीद रखें।</strong> आपको URN या EID वाली पावती रसीद मिलती है — उसी से
                अपडेट की स्थिति देख सकते हैं।
              </li>
            </ol>
            <p>
              बच्चों का बायोमेट्रिक, फ़ोटो समेत, 5 साल और फिर 15 साल की उम्र पर अपडेट होता है। 15 साल के बाद
              नामांकन कराने वालों को UIDAI हर 10 साल में बायोमेट्रिक ताज़ा करने की सलाह देता है, और पहचान बार-बार
              असफल हो या चेहरा बहुत बदल गया हो तो उससे पहले भी।
            </p>

            <h2 className={h2}>फ़ीस कितनी है (UIDAI की सरकारी दरें)</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>बायोमेट्रिक अपडेट (फ़ोटो, निशान, आइरिस): ₹125।</strong> 5–7 साल में पहली बार मुफ़्त,
                15–17 साल में मुफ़्त, और 7–15 साल में 30 सितंबर 2027 तक मुफ़्त।
              </li>
              <li>
                <strong>जनसांख्यिकीय बदलाव</strong> (नाम, लिंग, जन्म तिथि, पता, मोबाइल, ईमेल): अलग से{" "}
                <strong>₹75</strong>, बायोमेट्रिक अपडेट के साथ कराएँ तो <strong>मुफ़्त</strong> — दोनों काम हों
                तो एक ही बार में कराएँ।
              </li>
              <li>
                <strong>दस्तावेज़ अपडेट</strong> (पहचान और पते के प्रमाण जमा करना): केंद्र पर ₹75,{" "}
                <strong>myAadhaar पोर्टल पर 14 जून 2027 तक मुफ़्त</strong>।
              </li>
            </ul>
            <p>
              ये दरें UIDAI की प्रकाशित दरें हैं, 20 दिसंबर 2026 को जाँची गईं। जाने से पहले{" "}
              <a href="https://uidai.gov.in/en/aadhaar-seva-kendra" rel="noopener" className="text-blue-600 underline dark:text-blue-400">
                UIDAI के आधार सेवा केंद्र पेज
              </a>{" "}
              पर ताज़ा फ़ीस देख लें, और केंद्र पर सिर्फ़ सरकारी फ़ीस दें।
            </p>

            <h2 className={h2}>ऑनलाइन क्या बदल सकते हैं</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>पता</strong> — myAadhaar पोर्टल पर ₹75 में: आधार नंबर और पंजीकृत मोबाइल पर आए OTP से
                लॉगिन करके पते के प्रमाण का दस्तावेज़ अपलोड करें। UIDAI आधार ऐप में भी पता बदलने की सुविधा
                बताता है।
              </li>
              <li>
                <strong>प्रमाण दस्तावेज़</strong> — पहचान और पते के प्रमाण myAadhaar पर 14 जून 2027 तक मुफ़्त
                जमा कर सकते हैं।
              </li>
              <li>
                <strong>मोबाइल नंबर</strong> — UIDAI आधार ऐप की सुविधाओं में मोबाइल नंबर अपडेट बताता है;
                केंद्र पर भी जनसांख्यिकीय बदलाव के रूप में हो जाता है। ऐप में ताज़ा सुविधा जाँच लें।
              </li>
              <li>
                <strong>सिर्फ़ केंद्र पर:</strong> फ़ोटो, उंगलियों के निशान, आइरिस, और नाम, जन्म तिथि, लिंग,
                ईमेल जैसे बदलाव।
              </li>
            </ul>
            <p>
              सरकारी जानकारी:{" "}
              <a href="https://uidai.gov.in/en/updating-data-on-aadhaar" rel="noopener" className="text-blue-600 underline dark:text-blue-400">
                UIDAI — Updating Data on Aadhaar
              </a>
              ।
            </p>

            <h2 className={h2}>पैसे लेकर “फ़ोटो अपलोड” करने वाली साइटों से सावधान</h2>
            <p>
              “aadhar card photo update” इतना खोजा जाता है कि कुछ साइटें वही बेचती हैं जो हो ही नहीं सकता —
              ऑनलाइन आधार फ़ोटो बदलाव, कभी मनगढ़ंत KB/पिक्सल साइज़ और भुगतान पेज के साथ। UIDAI की ऐसी कोई
              सेवा है ही नहीं जिसका वे इस्तेमाल कर सकें। ज़्यादा से ज़्यादा आपके पैसे जाएँगे; बदतर यह कि आप अपना
              आधार नंबर, फ़ोटो और दस्तावेज़ अजनबियों को दे देंगे। सही रास्ते सिर्फ़ दो हैं: ऑनलाइन कामों के लिए
              UIDAI का अपना पोर्टल/ऐप, और फ़ोटो के लिए केंद्र।
            </p>

            <h2 className={h2}>किसी और फ़ॉर्म के लिए फ़ोटो चाहिए?</h2>
            <p>
              यह खोजने वाले कई लोगों को असल में परीक्षा, नौकरी या किसी और आवेदन के लिए फ़ोटो/हस्ताक्षर फ़ाइल
              चाहिए होती है — उनमें सच में साइज़ सीमा होती है। उनके लिए{" "}
              <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline dark:text-blue-400">
                फ़ोटो का साइज़ KB में कम करने वाला टूल
              </Link>
              ,{" "}
              <Link href="/hi/tools/signature-cleaner" className="text-blue-600 underline dark:text-blue-400">
                हस्ताक्षर साफ़ करने वाला टूल
              </Link>{" "}
              और{" "}
              <Link href="/exams" className="text-blue-600 underline dark:text-blue-400">
                परीक्षा फ़ोटो व हस्ताक्षर साइज़ पेज
              </Link>{" "}
              (अंग्रेज़ी में) देखें। बस इन्हें “आधार के लिए” न इस्तेमाल करें — वहाँ अपलोड करने को कुछ है ही नहीं।
            </p>
            <p>
              <em>
                Tool Kart UIDAI या कोई सरकारी वेबसाइट नहीं है। यह गाइड 20 दिसंबर 2026 को जाँचे गए UIDAI के
                सार्वजनिक पेजों का सार है; कुछ अलग हो तो UIDAI के पेज ही मानें।
              </em>
            </p>

            {/* Related ID-photo guides, same curated strip as HindiGuidePage
                (this custom page previously had no related-guide links). */}
            <p>
              संबंधित गाइड:{" "}
              {getRelatedGuides("aadhaar-photo-update").map((rel, i) => {
                const hasHindi = !!findHindiPage(`/guides/${rel.slug}`);
                return (
                  <span key={rel.slug}>
                    {i > 0 ? " · " : ""}
                    <Link
                      href={hasHindi ? `/hi/guides/${rel.slug}` : `/guides/${rel.slug}`}
                      className="text-blue-600 underline dark:text-blue-400"
                    >
                      {rel.title}
                      {hasHindi ? " (हिंदी में)" : " (अंग्रेज़ी में)"}
                    </Link>
                  </span>
                );
              })}
            </p>

            <HinglishQuickAnswers
              id="aadhaar-hinglish"
              heading="Hinglish mein: aadhar photo update"
              intro="Roman script mein search karne walon ke liye seedhe jawab:"
              items={[
                {
                  question: "Aadhar card photo update online kaise kare?",
                  answer:
                    "Online hota hi nahi. Aadhaar ki photo biometric hai, isliye photo Aadhaar Seva Kendra ya enrolment centre par operator live leta hai. myAadhaar par sirf address aur documents update hote hain, photo nahi.",
                },
                {
                  question: "Aadhaar photo ke liye kitne KB ki photo chahiye?",
                  answer:
                    "Koi KB ya pixel size nahi hai, kyunki koi photo upload hi nahi hoti. Jo website aadhaar photo size bataye, wo man-ghadant hai. Centre jaane se pehle koi file taiyaar karne ki zaroorat nahi.",
                },
                {
                  question: "Aadhaar photo change karne mein kitne paise lagte hain?",
                  answer:
                    "Centre par biometric update ki sarkari fees ₹125 hai (UIDAI ki dar, 20 December 2026 ko check ki gayi). 5–7 aur 15–17 saal mein free hai, aur 7–15 saal mein 30 September 2027 tak free hai.",
                },
              ]}
            />
          </>
        }
      >
        <p className="text-slate-700 dark:text-slate-200">
          <strong>सीधा जवाब:</strong> आधार की फ़ोटो ऑनलाइन नहीं बदलती। केंद्र जाकर लाइव फ़ोटो दिलवाना होता है,
          सरकारी फ़ीस ₹125 है, और कोई फ़ोटो फ़ाइल तैयार नहीं करनी होती। पूरी जानकारी नीचे है।
        </p>
      </HindiToolPage>
    </>
  );
}
