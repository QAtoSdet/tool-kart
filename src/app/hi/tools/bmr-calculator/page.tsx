import type { Metadata } from "next";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { bmrHinglish } from "@/lib/hinglish";
import { BmrCalculator, HINDI_HEALTH_LABELS } from "@/components/tools/HealthCalculators";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026);
// not native-reviewed. Mifflin–St Jeor 1990 primary (Frankenfield 2005),
// Harris–Benedict 1984 comparison; gradual targets, caution floors.
const englishPath = "/tools/bmr-calculator";
const path = `/hi${englishPath}`;
const title = "BMR और TDEE कैलकुलेटर";
const metaDescription =
  "BMR (Mifflin–St Jeor) और activity के हिसाब से TDEE — वज़न बनाए रखने, घटाने और बढ़ाने के calorie लक्ष्य का अनुमान और macro बँटवारा। मुफ़्त, निजी।";

export const metadata: Metadata = buildMetadata({
  title: "BMR और TDEE कैलकुलेटर — रोज़ की calorie",
  description: metaDescription,
  path,
  keywords: ["bmr calculator hindi", "tdee calculator hindi", "roz kitni calorie chahiye", "calorie calculator hindi", "maintenance calories hindi"],
});

const faqs: FaqItem[] = [
  {
    question: "BMR और TDEE में क्या फ़र्क़ है?",
    answer:
      "BMR (basal metabolic rate) पूरे आराम पर शरीर का calorie खर्च है — साँस, रक्त संचार, शरीर गर्म रखना। TDEE (total daily energy expenditure) BMR को activity factor से गुणा करके (ज़्यादातर बैठकर काम ×1.2 से बहुत सक्रिय ×1.9) पूरे दिन का खर्च बताता है। TDEE के आस-पास खाने से वज़न बना रहता है। उदाहरण: 30 साल के पुरुष, 70 kg, 170 cm का BMR लगभग 1,618 kcal/दिन; मध्यम activity (×1.55) पर TDEE लगभग 2,507 kcal/दिन।",
  },
  {
    question: "यह कौन-सा BMR फ़ॉर्मूला इस्तेमाल करता है, कितना सही है?",
    answer:
      "Mifflin–St Jeor (1990): पुरुष 10×वज़न(kg) + 6.25×ऊँचाई(cm) − 5×उम्र + 5; महिला वही, अंत में −161। यह 498 वयस्कों के मापे गए आराम-खर्च से बना था, और 2005 की व्यवस्थित समीक्षा (Frankenfield et al.) ने इसे आम फ़ॉर्मूलों में सबसे भरोसेमंद पाया — ज़्यादातर वयस्कों में मापे गए खर्च के 10% के अंदर। तुलना के लिए पुराना Harris–Benedict (1984 संशोधन) भी दिखता है, जो आमतौर पर ऊँचा नतीजा देता है। कोई भी फ़ॉर्मूला किसी एक इंसान में ±10% या ज़्यादा चूक सकता है — नतीजे को शुरुआती अनुमान मानें और 2–3 हफ़्ते के असली वज़न बदलाव से मिलाएँ।",
  },
  {
    question: "वज़न घटाने के लिए रोज़ कितनी calorie कम की जाती है?",
    answer:
      "धीरे-धीरे घटाना ही सुरक्षित तरीका है: TDEE से रोज़ लगभग 275 kcal कम पर लगभग 0.25 kg/हफ़्ता, 550 kcal कम पर लगभग 0.5 kg/हफ़्ता (मोटा हिसाब 7,700 kcal ≈ 1 kg; असली बदलाव अलग होता है और धीमा पड़ता है)। Crash diet से बचें। आम बताई गई सावधानी सीमाएँ महिलाओं के लिए 1,200 और पुरुषों के लिए 1,500 kcal/दिन हैं — इससे नीचे बिना डॉक्टर/dietitian की निगरानी खाना बहुत कम करना ठीक नहीं माना जाता, और कैलकुलेटर चेतावनी देता है। यह शिक्षा है, diet plan नहीं।",
  },
  {
    question: "कौन-सा activity level चुनूँ?",
    answer:
      "ईमानदारी से चुनें — ज़्यादातर लोग ज़्यादा आँकते हैं। ज़्यादातर बैठकर काम (×1.2) desk job और बहुत कम exercise; हल्का (×1.375) हफ़्ते में 1–3 दिन exercise; मध्यम (×1.55) 3–5 दिन; सक्रिय (×1.725) 6–7 दिन; बहुत सक्रिय (×1.9) शारीरिक काम या दिन में दो बार training। अगर किसी तय खाने पर आपका वज़न स्थिर है, तो वही आपका असली TDEE है, फ़ॉर्मूला कुछ भी कहे।",
  },
  {
    question: "Macro बँटवारे का मतलब क्या है?",
    answer:
      "यह maintenance calorie को protein, carbohydrate और fat के gram में बाँटता है (protein/carbs 4 kcal/g, fat 9 kcal/g) तीन उदाहरण अनुपातों पर: संतुलित 30/40/30, ज़्यादा protein 40/30/30, ज़्यादा carb 20/55/25। ये शैक्षणिक उदाहरण हैं, prescription नहीं — सही बँटवारा सेहत, training, खाने की पसंद और चिकित्सा स्थितियों पर निर्भर है।",
  },
  {
    question: "क्या यह चिकित्सा सलाह है? मेरी जानकारी सेव होती है?",
    answer:
      "दोनों नहीं। अनुमान आपके ब्राउज़र में चलता है; ऊँचाई, वज़न और उम्र कभी upload, सेव या share link में नहीं जाते। फ़ॉर्मूले वयस्कों के लिए हैं और गर्भावस्था, बीमारी, thyroid व बहुत ज़्यादा/कम मांसपेशी में ग़लत नतीजा दे सकते हैं। व्यक्तिगत मार्गदर्शन के लिए डॉक्टर या registered dietitian से बात करें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiBmrPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="आराम पर कितनी calorie खर्च होती है (BMR, Mifflin–St Jeor) और पूरे दिन में कितनी (TDEE) — धीरे-धीरे वज़न बनाए रखने, घटाने और बढ़ाने के लक्ष्य व उदाहरण macro बँटवारे के साथ।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "हेल्थ कैलकुलेटर", href: "/health-calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>BMR आराम है; TDEE आपका दिन</h2>
            <p>
              <strong>BMR</strong> पूरे आराम पर शरीर का ऊर्जा खर्च है। <strong>TDEE</strong>{" "}
              BMR को activity factor से गुणा करता है — ज़्यादातर बैठकर काम के लिए 1.2 से शारीरिक काम या
              दिन में दो बार training के लिए 1.9 तक — ताकि पूरे दिन के खर्च का अनुमान लगे।
              TDEE के आस-पास खाने से वज़न लगभग स्थिर रहता है। ऊपर के उदाहरण में: 30 साल के
              पुरुष, 70 kg, 170 cm का BMR लगभग <strong>1,618 kcal/दिन</strong> और मध्यम
              activity (×1.55) पर TDEE लगभग <strong>2,507 kcal/दिन</strong>। ऊँचाई के हिसाब
              से वज़न का अंदाज़ा के लिए साथ में{" "}
              <a href="/hi/tools/bmi-calculator" className={link}>BMI कैलकुलेटर</a> (WHO और
              भारतीय कट-ऑफ़) देखें।
            </p>
            <h2 className={h2}>Mifflin–St Jeor क्यों, और कितना भरोसा करें</h2>
            <p>
              Mifflin, St Jeor और साथियों ने यह फ़ॉर्मूला 1990 में 498 वयस्कों के मापे गए
              आराम-खर्च से प्रकाशित किया: पुरुष <strong>10×kg + 6.25×cm − 5×उम्र + 5</strong>,
              महिला वही अंत में <strong>−161</strong> के साथ। 2005 की व्यवस्थित समीक्षा
              (Frankenfield et al.) ने इसे आम फ़ॉर्मूलों में सबसे भरोसेमंद पाया; पुराना
              Harris–Benedict (ऊपर 1984 संशोधन में दिखता है) आमतौर पर ऊँचा नतीजा देता है — उसी
              उदाहरण पर लगभग 1,672 kcal/दिन। किसी एक इंसान में ±10% या ज़्यादा का फ़र्क़ आम
              है: मांसपेशी, बीमारी, thyroid और शरीर की बनावट असली खर्च बदलता है, इसलिए कुछ
              हफ़्तों के असली वज़न रुझान से मिलाकर चलें।
            </p>
            <h2 className={h2}>लक्ष्य: धीरे-धीरे, कभी crash नहीं</h2>
            <p>
              घटाने/बढ़ाने की पंक्तियाँ रोज़ लगभग <strong>275 या 550 kcal</strong> बदलती हैं —
              7,700 kcal प्रति kg के शैक्षणिक मोटे हिसाब से लगभग 0.25 या 0.5 kg प्रति हफ़्ता
              (असली बदलाव अलग होता है और धीमा पड़ता है)। तेज़ बेहतर नहीं: आम सावधानी सीमाएँ{" "}
              <strong>महिलाओं के लिए 1,200 और पुरुषों के लिए 1,500 kcal/दिन</strong> हैं, और
              लक्ष्य इससे नीचे जाए तो कैलकुलेटर चेतावनी देता है। Macro बँटवारा maintenance
              calorie को protein/carbohydrate/fat gram में उदाहरण अनुपातों पर बाँटता है —
              शुरुआती अंदाज़ा, diet plan नहीं। सिर्फ़ वयस्कों के लिए; गर्भावस्था, eating
              disorder, diabetes व अन्य स्थितियों में डॉक्टर या registered dietitian चाहिए,
              web फ़ॉर्मूला नहीं। आप जो डालते हैं वह upload नहीं होता और share link में नहीं
              जाता।
            </p>
            <HinglishQuickAnswers
              id="hinglish-bmr"
              heading="Roz kitni calorie chahiye: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke calculator se mel khaata hai."
              items={bmrHinglish()}
            />
          </>
        }
      >
        <BmrCalculator labels={HINDI_HEALTH_LABELS} bmiHref="/hi/tools/bmi-calculator" ageHref="/hi/tools/age-calculator" />
      </HindiToolPage>
    </>
  );
}
