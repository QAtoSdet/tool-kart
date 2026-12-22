import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { PassportPhotoTool } from "@/components/tools/PassportPhotoTool";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import { passportPhotoHinglish } from "@/lib/hinglish";

// NOTE: all Hindi copy on this page is drafted (overnight Batch 1,
// 20 Dec 2026) and needs native review — flagged for Vikas.
const englishPath = "/tools/passport-size-photo";
const path = `/hi${englishPath}`;
const title = "पासपोर्ट साइज़ फ़ोटो बनाएँ और प्रिंट शीट";
const metaDescription =
  "35 × 45 mm पासपोर्ट साइज़ फ़ोटो 300 DPI पर बनाएँ और 4 × 6 इंच या A4 प्रिंट शीट डाउनलोड करें। मुफ़्त, फ़ोटो अपलोड नहीं होती।";

export const metadata: Metadata = buildMetadata({
  title: "पासपोर्ट साइज़ फ़ोटो बनाएँ — 35×45 mm प्रिंट शीट",
  description: metaDescription,
  path,
  keywords: [
    "पासपोर्ट साइज़ फ़ोटो कैसे बनाएं",
    "passport size photo kaise banaye",
    "passport photo size hindi",
    "35x45 mm photo",
    "photo print sheet hindi",
    "stamp size photo",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "भारत में पासपोर्ट साइज़ फ़ोटो का साइज़ कितनी होती है?",
    answer:
      "आम छपी साइज़ 3.5 cm चौड़ी × 4.5 cm ऊँची (35 × 45 mm) होती है, जो 300 DPI पर 413 × 531 पिक्सल बनता है। स्कूल, दफ़्तर और ज़्यादातर फ़ॉर्म में “पासपोर्ट साइज़ फ़ोटो” का मतलब यही होता है, और इस टूल का प्रीसेट भी यही है। यह प्रिंट साइज़ है — असली पासपोर्ट आवेदन के लिए अगला जवाब देखें।",
  },
  {
    question: "क्या यह फ़ोटो भारतीय पासपोर्ट आवेदन में चलेगी?",
    answer:
      "अपलोड के लिए कोई फ़ोटो नहीं चाहिए। Passport Seva Kendra या Post Office Passport Seva Kendra पर फ़ोटो लाइव ली जाती है, और passportindia.gov.in पर ऑनलाइन फ़ोटो अपलोड का कोई KB या पिक्सल साइज़ नहीं दिया है। सिर्फ़ 4 साल से छोटे बच्चों के लिए 4.5 × 3.5 cm की छपी फ़ोटो (सफ़ेद पृष्ठभूमि) ले जानी होती है, और मैनुअल/अन्य केंद्रों के आवेदनों में भी वही छपी साइज़ चिपकाया जाता है। यहाँ 4.5 × 3.5 का क्रम ऊँचाई × चौड़ाई है — यानी चौड़ाई 3.5 cm × ऊँचाई 4.5 cm, खड़ी (Portrait) फ़ोटो, जो इस टूल के 35 × 45 mm प्रीसेट के बराबर है; इसे आड़ी (Landscape) न छापें। यह टूल ठीक वही प्रिंट साइज़ बनाता है। 20 दिसंबर 2026 को passportindia.gov.in पर जाँचा गया।",
  },
  {
    question: "4 × 6 इंच शीट पर कितनी पासपोर्ट साइज़ फ़ोटो आएँगी?",
    answer:
      "35 × 45 mm की आठ प्रतियाँ, शीट आड़ी रखने पर — यह टूल यह नतीजा खुद चुनता है। A4 पर इससे ज़्यादा प्रतियाँ आती हैं। 100% / असली साइज़ पर छापें, “fit to page” नहीं, वरना हर प्रति 35 × 45 mm से छोटी हो जाएगी।",
  },
  {
    question: "बिना ऐप के सफ़ेद पृष्ठभूमि कैसे मिलेगी?",
    answer:
      "सादी हल्की दीवार के सामने, दिन की रोशनी में, खिड़की की ओर मुँह करके फ़ोटो लें और सिर के पीछे परछाई न पड़ने दें — यह किसी फ़िल्टर से बेहतर है। पृष्ठभूमि पहले से लगभग सफ़ेद हो तो ऊपर वाला विकल्प पृष्ठभूमि को एकसार सफ़ेद कर देता है। यह साधारण थ्रेशोल्ड है, AI से पृष्ठभूमि हटाना नहीं, इसलिए रंगीन पृष्ठभूमि के लिए दोबारा फ़ोटो लेना ही सही रास्ता है।",
  },
  {
    question: "मेरे फ़ॉर्म में फ़ोटो 50 KB से नीचे चाहिए। क्या करें?",
    answer:
      "“एक फ़ोटो को KB सीमा से नीचे भी रखें” वाला विकल्प चालू करके सीमा डालें — सिर्फ़ JPG क्वालिटी बदलेगी, 413 × 531 पिक्सल साइज़ ठीक वही रहेगा। आपकी परीक्षा के अपने नियम हों (IBPS 200 × 230 पिक्सल, CTET 3.5 × 4.5 cm, PAN 197 × 276 पिक्सल) तो उस परीक्षा के प्रीसेट के साथ KB वाला टूल इस्तेमाल करें।",
  },
  {
    question: "क्या मेरी फ़ोटो कहीं अपलोड होती है?",
    answer:
      "नहीं। क्रॉप, सफ़ेद करना, साइज़ बदलना और शीट बनाना — सब आपके ब्राउज़र में होता है। आपकी फ़ोटो आपके फ़ोन या कंप्यूटर से बाहर नहीं जाती।",
  },
];

const howToSteps: string[] = [
  "सादी हल्की दीवार के सामने दिन की रोशनी में खड़े हों, कैमरे की ओर देखें और सिर के ऊपर जगह छोड़कर फ़ोटो लें या चुनें।",
  "फ़ोटो ऊपर डालें — चुनें, कैमरे से लें, खींचकर छोड़ें या पेस्ट करें।",
  "पासपोर्ट साइज़ प्रिंट प्रीसेट (35 × 45 mm) रहने दें या PAN, स्टैम्प, 2 × 2 इंच या कस्टम साइज़ चुनें; चेहरा अंडाकार गाइड के अंदर फ्रेम करें।",
  "प्रिंट शीट चुनें — 4 × 6 इंच फ़ोटो पेपर या A4 — प्रतियों की संख्या और काटने की रेखाएँ तय करें।",
  "“फ़ोटो + प्रिंट शीट बनाएँ” दबाएँ, जाँच-सूची देखें (ठीक पिक्सल, 300 DPI, JPG), फिर एक फ़ोटो और शीट डाउनलोड करके 100% साइज़ पर छापें।",
];

export default function HindiPassportSizePhotoPage() {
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
        description="फ़ोटो को 300 DPI पर 35 × 45 mm में क्रॉप करें और 4 × 6 इंच पेपर या A4 पर प्रतियों की शीट छापें — चेहरा कहीं अपलोड किए बिना।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "इमेज टूल", href: "/image-tools" }}
        privacyText="फ़ोटो की क्रॉप, सफ़ेद करना और शीट बनाना आपके ब्राउज़र में ही होता है। आपकी फ़ोटो कहीं अपलोड नहीं होती।"
        faqs={faqs}
        explainer={
          <>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              फ़ॉर्म, स्कूल और दफ़्तर के लिए पासपोर्ट साइज़ फ़ोटो — घर पर छापें
            </h2>
            <ol className="list-decimal space-y-1 pl-5">
              {howToSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
            <p>
              हर दाख़िला फ़ॉर्म, नौकरी आवेदन, स्कूल ID और दफ़्तर की फ़ाइल में वही चाहिए: हाल की
              पासपोर्ट साइज़ फ़ोटो, अक्सर कई छपी प्रतियाँ। आठ प्रतियों के लिए स्टूडियो जाना समय
              और पैसा दोनों लेता है; यह टूल फ़ोन की फ़ोटो से पूरा काम करता है। चेहरा गाइड के
              अंदर फ्रेम करें (क्रॉप साइज़ बंद रहता है, फ़ोटो खिंचकर नहीं बिगड़ती), और दो फ़ाइलें
              मिलती हैं: ठीक प्रिंट साइज़ की एक JPG और काटने की रेखाओं वाली प्रिंट शीट।
            </p>
            <p>
              साइज़ ईमानदारी से बताए गए हैं। <strong>35 × 45 mm</strong> आम भारतीय पासपोर्ट
              साइज़ <em>प्रिंट</em> साइज़ है (300 DPI पर 413 × 531 पिक्सल)।{" "}
              <strong>25 × 35 mm</strong> Protean के आधिकारिक निर्देशों से PAN कार्ड फ़ोटो साइज़
              है — उसका अपलोड 200 DPI पर 197 × 276 पिक्सल और ज़्यादा से ज़्यादा 20 KB है, जो{" "}
              <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline">
                फ़ोटो का साइज़ KB में कम करें
              </Link>{" "}
              टूल का PAN प्रीसेट ठीक बनाता है। <strong>स्टैम्प साइज़ (20 × 25 mm)</strong> और{" "}
              <strong>2 × 2 इंच</strong> आम प्रिंट साइज़ हैं, किसी संस्था की गारंटी नहीं — अपने
              फ़ॉर्म या वीज़ा निर्देश हमेशा जाँच लें। और असली भारतीय पासपोर्ट के लिए: Passport
              Seva Kendra पर फ़ोटो लाइव ली जाती है, अपलोड कुछ नहीं होता, और सिर्फ़ 4 साल से
              छोटे बच्चों व मैनुअल आवेदनों में 4.5 × 3.5 cm की छपी प्रति लगती है जो यह टूल
              बनाता है — यहाँ क्रम ऊँचाई × चौड़ाई है, यानी चौड़ाई 3.5 cm × ऊँचाई 4.5 cm
              की खड़ी (Portrait) फ़ोटो, यही 35 × 45 mm प्रीसेट है; आड़ी (Landscape) न छापें।
            </p>
            <p>
              पास होने वाली फ़ोटो के लिए: सादी हल्की दीवार, सामने से दिन की रोशनी, टोपी या
              धूप का चश्मा नहीं, सामान्य भाव, आँखें खुली और कैमरे की ओर, सिर और कंधे फ्रेम का
              ज़्यादातर हिस्सा घेरें और बालों के ऊपर थोड़ी जगह रहे। दीवार ग्रे आ गई हो तो सफ़ेद
              करने वाला विकल्प लगभग सफ़ेद पृष्ठभूमि को एकसार सफ़ेद कर देता है — यह थ्रेशोल्ड है, AI से
              हटाना नहीं, इसलिए रंगीन पृष्ठभूमि के लिए दोबारा फ़ोटो लेनी होगी। चमक और
              कॉन्ट्रास्ट फीकी फ़ोन फ़ोटो ठीक करते हैं; पृष्ठभूमि हल्की रखें, क्योंकि ज़्यादा बदली हुई ID
              फ़ोटो अस्वीकार हो जाती है।
            </p>
            <p>
              छपाई: आठ प्रतियों के लिए 4 × 6 इंच फ़ोटो पेपर चुनें (शीट खुद आड़ी हो जाती है) या
              पूरे पन्ने के लिए A4, शीट JPG या PNG में डाउनलोड करें — दोनों में 300 DPI लिखा
              होता है — और <strong>100% / असली साइज़</strong> पर छापें। “Fit to page” हर प्रति
              को चुपचाप छोटा कर देता है। पूरा आवेदन तैयार करना हो तो साथ में{" "}
              <Link href="/hi/tools/signature-cleaner" className="text-blue-600 underline">
                हस्ताक्षर साफ़ करें
              </Link>{" "}
              टूल इस्तेमाल करें और अपनी परीक्षा की आधिकारिक सीमा{" "}
              <Link href="/exams" className="text-blue-600 underline">
                परीक्षा पेजों
              </Link>{" "}
              पर देखें।
            </p>
            <HinglishQuickAnswers
              id="hinglish-passport-photo"
              heading="Passport size photo: Hinglish mein jawab"
              intro="Roman Hindi mein khojne walon ke liye wahi jawab, aasan shabdon mein:"
              items={passportPhotoHinglish()}
            />
          </>
        }
      >
        <PassportPhotoTool locale="hi" />
      </HindiToolPage>
    </>
  );
}
