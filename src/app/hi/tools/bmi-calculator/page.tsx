import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { bmiHinglish } from "@/lib/hinglish";
import { BmiCalculator, HINDI_HEALTH_LABELS } from "@/components/tools/HealthCalculators";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026);
// not native-reviewed. WHO bands (TRS 894, 2000) beside Asian-Indian bands
// (WHO Asia-Pacific 2000; Misra et al. JAPI 2009; ICMR-INDIAB 2023);
// ICMR-NIN 2024 obesity >27.5 disagreement stated on-page.
const englishPath = "/tools/bmi-calculator";
const path = `/hi${englishPath}`;
const title = "BMI कैलकुलेटर";
const metaDescription =
  "BMI WHO बैंड (25/30) और भारतीय कट-ऑफ़ दोनों में देखें: स्वस्थ 23 से नीचे, overweight 23 से; obesity 25 से (ICMR-NIN: 27.5 से ऊपर)। मुफ़्त, निजी।";

export const metadata: Metadata = buildMetadata({
  title: "BMI कैलकुलेटर — भारतीय कट-ऑफ़ के साथ",
  description: metaDescription,
  path,
  keywords: ["bmi calculator hindi", "bmi kaise nikale", "normal bmi for indians", "भारतीय BMI", "healthy weight calculator hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "भारतीयों के लिए सामान्य BMI कितना होता है?",
    answer:
      "भारतीय/एशियाई बैंड में 18.5–22.9 सामान्य, 23–24.9 overweight और 25 या ज़्यादा मोटापा (obesity)। WHO वैश्विक बैंड ऊँचे हैं — सामान्य 18.5–24.9, overweight 25 से, मोटापा 30 से। उदाहरण: 170 cm और 70 kg का BMI 24.2 है, जो WHO में सामान्य लेकिन भारतीय बैंड में overweight है, और 170 cm पर भारतीय स्वस्थ वज़न सीमा लगभग 53.5–66.5 kg है। यह कैलकुलेटर दोनों हमेशा साथ दिखाता है।",
  },
  {
    question: "भारतीय BMI कट-ऑफ़ WHO से कम क्यों हैं?",
    answer:
      "दक्षिण एशियाई शरीरों में उसी BMI पर पेट की अंदरूनी चर्बी (visceral fat) ज़्यादा होती है और diabetes व हृदय रोग कम BMI पर शुरू होते हैं। इसलिए WHO Asia-Pacific (2000) ने नीचे बैंड सुझाए, 2009 के एशियाई-भारतीय विशेषज्ञ consensus (Misra et al.) ने overweight ≥23, obesity ≥25 और कमर पुरुषों में ≥90 cm व महिलाओं में ≥80 cm अपनाया, और ICMR के ICMR-INDIAB राष्ट्रीय सर्वे में भी यही बैंड चले।",
  },
  {
    question: "क्या सभी भारतीय मार्गदर्शन BMI 25 पर मोटापा मानते हैं?",
    answer:
      "पूरी तरह नहीं, और यह पेज यह छिपाता नहीं। ICMR-NIN की Dietary Guidelines for Indians (2024), Guideline 9, स्वस्थ सीमा 23 पर रखती है लेकिन 23–27.5 को overweight और 27.5 से ऊपर मोटापा कहती है; 2025 की भारतीय विशेषज्ञ परिभाषा BMI 23 से ऊपर को कमर और सेहत के असर के साथ मोटापा मानती है। सभी मानते हैं कि जोखिम लगभग 23 से बढ़ता है — फ़र्क़ सिर्फ़ नाम का है।",
  },
  {
    question: "BMI कैसे निकलता है, feet-inch में ऊँचाई हो तो?",
    answer:
      "BMI = वज़न (kg) ÷ ऊँचाई (metre) का वर्ग। 170 cm (1.70 m) और 70 kg पर: 70 ÷ (1.70 × 1.70) = 24.2। ऊँचाई feet-inch में पता हो तो ft/in बटन चुनें — 5 ft 7 in लगभग 170 cm होता है (1 inch = 2.54 cm) और कैलकुलेटर ख़ुद बदल लेगा।",
  },
  {
    question: "BMI की सीमाएँ क्या हैं? ये बैंड किसके लिए नहीं हैं?",
    answer:
      "BMI मांसपेशी और चर्बी में फ़र्क़ नहीं कर सकता, इसलिए खिलाड़ियों का BMI ऊँचा आता है; गर्भावस्था, बुज़ुर्गों और कुछ स्थितियों में भी ग़लत नतीजा दे सकता है। यह वयस्कों का screening नंबर है, निदान नहीं। बच्चों और किशोरों के लिए उम्र/लिंग growth chart (IAP/WHO) चाहिए। कमर अतिरिक्त जानकारी देती है — कमर ऊँचाई की आधी से कम (ratio 0.5 से नीचे) आम कम-जोखिम मार्गदर्शक है।",
  },
  {
    question: "क्या यह चिकित्सा सलाह है? मेरी ऊँचाई-वज़न सेव होता है?",
    answer:
      "दोनों नहीं। यह शैक्षणिक अनुमान आपके ब्राउज़र में चलता है; कुछ भी upload, सेव या share link में नहीं जाता — शरीर का डेटा जानबूझकर URL में कभी नहीं डाला जाता। वज़न या सेहत की चिंता हो तो डॉक्टर या registered dietitian से बात करें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiBmiPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="आपका BMI दो तरीकों से: WHO वैश्विक बैंड और नीचे भारतीय/एशियाई कट-ऑफ़ (overweight 23 से, obesity 25 से) — स्वस्थ वज़न सीमा और waist-to-height के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "हेल्थ कैलकुलेटर", href: "/health-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>एक BMI, दो पैमाने — भारत में कट-ऑफ़ नीचे क्यों</h2>
            <p>
              BMI यानी वज़न (kg) भागा ऊँचाई (metre) का वर्ग। 170 cm और 70 kg पर यह 70 ÷
              (1.70 × 1.70) = <strong>24.2</strong> है। <strong>WHO वैश्विक बैंड</strong> में
              (सामान्य 18.5–24.9, overweight 25 से, obesity 30 से) 24.2 सामान्य है।{" "}
              <strong>भारतीय/एशियाई बैंड</strong> में (सामान्य 18.5–22.9, overweight 23 से,
              obesity 25 से) वही शरीर overweight है, और 170 cm पर स्वस्थ सीमा लगभग{" "}
              <strong>53.5–66.5 kg</strong> है, WHO की 53.5–72.3 kg नहीं। ज़्यादातर वैश्विक
              कैलकुलेटर सिर्फ़ पहला पैमाना दिखाते हैं; यह दोनों दिखाता है।
            </p>
            <h2 className={h2}>भारतीय कट-ऑफ़ कहाँ से आए</h2>
            <p>
              दक्षिण एशियाई वयस्कों में उसी BMI पर पेट की चर्बी और diabetes/हृदय जोखिम
              ज़्यादा होता है। WHO Asia-Pacific (2000) ने नीचे बैंड सुझाए; एशियाई-भारतीय
              विशेषज्ञ consensus (Misra et al., 2009) ने <strong>overweight ≥23, obesity ≥25</strong>{" "}
              और पेट का मोटापा (abdominal obesity) कमर <strong>पुरुष ≥90 cm, महिला ≥80 cm</strong> अपनाया, और ICMR
              के ICMR-INDIAB सर्वे (1.1 लाख से ज़्यादा वयस्क, 2023) में भी यही चले। ईमानदारी से:
              सभी भारतीय स्रोत मोटापे की रेखा 25 पर नहीं खींचते — ICMR-NIN की{" "}
              <em>Dietary Guidelines for Indians</em> (2024) स्वस्थ सीमा 23 रखकर 23–27.5 को
              overweight और 27.5 से ऊपर मोटापा कहती है, और 2025 की भारतीय विशेषज्ञ परिभाषा
              BMI 23 से ऊपर को चरणों में मोटापा मानती है। जोखिम लगभग 23 से बढ़ता है, इस पर
              सब सहमत हैं; नाम पर मतभेद है।
            </p>
            <h2 className={h2}>कमर वह बताती है जो BMI छोड़ देता है</h2>
            <p>
              एक ही BMI पर चर्बी का बँटवारा बहुत अलग हो सकता है। आसान साथी जाँच है{" "}
              <strong>waist-to-height ratio</strong>: कमर ऊँचाई की आधी से कम (ratio 0.5 से
              नीचे) आम कम-जोखिम मार्गदर्शक है। ऊपर कमर डालकर भारतीय 90/80 cm सीमा के साथ
              देखें। खाने और exercise की योजना हो तो रोज़ का calorie खर्च{" "}
              <a href="/hi/tools/bmr-calculator" className={link}>BMR और TDEE कैलकुलेटर</a> में
              देखें, और जन्मतिथि से सही उम्र{" "}
              <a href="/hi/tools/age-calculator" className={link}>उम्र कैलकुलेटर</a> में।
            </p>
            <h2 className={h2}>सीमाएँ — नंबर पर अमल से पहले पढ़ें</h2>
            <p>
              BMI मांसपेशी और चर्बी अलग नहीं कर सकता, गर्भावस्था, बुज़ुर्गों और कुछ स्थितियों
              में ग़लत नतीजा दे सकता है, और fitness, BP, sugar या lipids कुछ नहीं बताता।{" "}
              <strong>सिर्फ़ वयस्कों के लिए</strong>: 18 साल से कम के लिए growth chart (IAP/WHO)
              चाहिए। यह पेज शैक्षणिक है, चिकित्सा सलाह, निदान या diet plan नहीं — चिंता हो तो
              डॉक्टर या registered dietitian से बात करें। आपकी ऊँचाई, वज़न, उम्र और कमर
              ब्राउज़र से बाहर नहीं जाते और share link में कभी नहीं डाले जाते।
            </p>
            <HinglishQuickAnswers
              id="hinglish-bmi"
              heading="BMI kaise nikale: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={bmiHinglish()}
            />
          </>
        }
      >
        <BmiCalculator labels={HINDI_HEALTH_LABELS} bmrHref="/hi/tools/bmr-calculator" ageHref="/hi/tools/age-calculator" />
      </HindiToolPage>
    </>
  );
}
