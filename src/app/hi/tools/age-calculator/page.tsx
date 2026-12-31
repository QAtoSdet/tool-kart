import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ageHinglish } from "@/lib/hinglish";
import { AgeCalculator, type AgeLabels } from "@/components/tools/AgeCalculator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

const englishPath = "/tools/age-calculator";
const path = `/hi${englishPath}`;
const title = "उम्र कैलकुलेटर";
const metaDescription =
  "मुफ़्त उम्र कैलकुलेटर हिंदी में: जन्म तिथि डालकर सही उम्र साल, महीने, दिन में जानें। सरकारी फ़ॉर्म/भर्ती कट-ऑफ़ तारीख़ पर उम्र भी — बिना साइन-अप।";

export const metadata: Metadata = buildMetadata({
  title: "उम्र कैलकुलेटर — जन्म तिथि से सही उम्र, मुफ़्त",
  description: metaDescription,
  path,
  keywords: [
    "उम्र कैलकुलेटर",
    "जन्म तिथि से उम्र",
    "उम्र कैसे निकाले",
    "आयु गणना",
    "age calculator in hindi",
  ],
});

// Drafted Hindi for the Batch 2 strings — flagged for native review (see docs/STATUS.md).
const labels: AgeLabels = {
  dob: "जन्म तिथि",
  dobTyped: "जन्म तिथि (लिखें)",
  dobTypedHint: "DD/MM/YYYY — जैसे 15/08/2001। या कैलेंडर से चुनें।",
  asOf: "इस तारीख़ को उम्र",
  asOfHint: "अपने-आप आज की तारीख़ रहती है। फ़ॉर्म के लिए नोटिस की कट-ऑफ़ तारीख़ डालें।",
  errorDob: "कृपया सही जन्म तिथि DD/MM/YYYY में डालें — जैसे 15/08/2001। 31/04 या लीप वर्ष न हो तो 29/02 जैसी तारीख़ होती ही नहीं।",
  errorRef: "कृपया सही तारीख़ डालें।",
  errorOrder: "जन्म तिथि चुनी गई तारीख़ के बाद की नहीं हो सकती। दोनों तारीख़ें जाँचें।",
  errorNumber: "कृपया साल, महीने, हफ़्ते और दिन में पूरे नंबर (0 या ज़्यादा) डालें।",
  agePrefix: "आपकी उम्र",
  ageSuffix: "है।",
  years: "साल",
  months: "महीने",
  days: "दिन",
  weeks: "हफ़्ते",
  and: "और",
  totalDays: "कुल दिन",
  totalMonths: "कुल महीने",
  totalWeeks: "कुल हफ़्ते",
  completedYears: "पूरे हुए साल",
  daysToBirthday: "अगले जन्मदिन में दिन",
  nextBirthday: "अगला जन्मदिन",
  turns: "उम्र पूरी होगी",
  bornOn: "जन्म का दिन",
  weekdays: {
    Sunday: "रविवार", Monday: "सोमवार", Tuesday: "मंगलवार", Wednesday: "बुधवार",
    Thursday: "गुरुवार", Friday: "शुक्रवार", Saturday: "शनिवार",
  },
  monthNames: ["जनवरी","फ़रवरी","मार्च","अप्रैल","मई","जून","जुलाई","अगस्त","सितंबर","अक्टूबर","नवंबर","दिसंबर"],
  copyResult: "नतीजा कॉपी करें",
  copyLink: "शेयर लिंक कॉपी करें",
  copied: "कॉपी हो गया!",
  eligHeading: "पात्रता जाँच: कट-ऑफ़ तारीख़ पर उम्र",
  eligIntro: "भर्ती और परीक्षा के नोटिस में उम्र किसी तय कट-ऑफ़ तारीख़ पर गिनी जाती है, आज की तारीख़ पर नहीं। वही तारीख़ और नोटिस में दी उम्र सीमा डालें — यह पूरे हुए साल गिनता है, जैसे नोटिस गिनता है।",
  cutoff: "कट-ऑफ़ तारीख़",
  cutoffHint: "नोटिस में लिखी “इस तारीख़ को उम्र” वाली तारीख़।",
  minAge: "न्यूनतम उम्र (साल)",
  maxAge: "अधिकतम उम्र (साल)",
  optional: "वैकल्पिक",
  commonMinimums: "आम न्यूनतम उम्र:",
  ageOnPrefix: "इस तारीख़ को उम्र —",
  completedYearsSuffix: "पूरे हुए साल",
  verdictYes: "आपकी उम्र आपके द्वारा डाली गई उम्र-सीमा के अंदर है।",
  verdictNo: "आपकी उम्र आपके द्वारा डाली गई उम्र-सीमा के बाहर है।",
  verdictNoLimits: "फ़ैसला देखने के लिए न्यूनतम और/या अधिकतम उम्र डालें।",
  minLabel: "न्यूनतम",
  maxLabel: "अधिकतम",
  met: "पूरी होती है",
  notMet: "पूरी नहीं होती",
  turnsAgeOn: "आपके {age} साल {date} को पूरे होंगे।",
  eligNote: "सीमा कैसे गिनी जाती है: कट-ऑफ़ तारीख़ को ही न्यूनतम उम्र पूरी हो जाए तो वह पूरी मानी जाती है। अधिकतम उम्र के मामले में, जब तक आपके पूरे हुए साल अधिकतम उम्र के बराबर या उससे कम हैं, आप सीमा के अंदर माने जाएँगे — यानी अधिकतम उम्र से एक साल ज़्यादा पूरे होने से एक दिन पहले तक। अगर आपके नोटिस में “इन तारीख़ों के बीच जन्म” या श्रेणी के लिए छूट दी है, तो वही नियम लागू होगा — नोटिस ज़रूर जाँचें। किसी परीक्षा की सीमा इसमें पहले से नहीं डाली गई है; ऊपर की सीमा वही है जो आपने लिखी।",
  errorCutoffOrder: "जन्म तिथि कट-ऑफ़ तारीख़ के बाद की नहीं हो सकती। दोनों तारीख़ें जाँचें।",
  errorLimitOrder: "न्यूनतम उम्र अधिकतम उम्र से ज़्यादा नहीं हो सकती।",
  addHeading: "साल, महीने, हफ़्ते, दिन जोड़ें या घटाएँ",
  addIntro: "किसी तारीख़ से तय समय बाद या पहले की तारीख़ निकालें — आख़िरी तारीख़, नोटिस अवधि, या कट-ऑफ़ से 18 साल पहले की तारीख़।",
  baseDate: "इस तारीख़ से",
  add: "जोड़ें",
  subtract: "घटाएँ",
  resultDate: "नतीजा",
  monthEndNote: "महीने के अंत का नियम: 31 जनवरी में एक महीना जोड़ने पर 28/29 फ़रवरी आता है (छोटे महीने का आख़िरी दिन), और 29 फ़रवरी में एक साल जोड़ने पर 28 फ़रवरी आता है।",
  diffHeading: "दो तारीख़ों के बीच कितने दिन",
  start: "शुरू की तारीख़",
  end: "आख़िरी तारीख़",
  diffPrefix: "इन दोनों तारीख़ों के बीच",
  diffSuffix: "का अंतर है।",
  day: "दिन",
  dayPlural: "दिन",
  diffYmdLabel: "यानी",
  inclusiveLabel: "दोनों सिरों की तारीख़ गिनकर",
  businessDaysLabel: "बीच के कामकाजी दिन (सोम–शुक्र)",
  businessDaysNote: "सिर्फ़ सप्ताहांत छोड़ा गया है — सरकारी छुट्टियाँ राज्य और दफ़्तर के हिसाब से अलग होती हैं, इसलिए वे नहीं घटाई गईं।",
  errorDiff: "कृपया दोनों तारीख़ें सही कैलेंडर तारीख़ों में डालें।",
};

const faqs: FaqItem[] = [
  {
    question: "जन्म तिथि से उम्र कैसे निकालें?",
    answer:
      "आज की तारीख़ में से जन्म तिथि घटाएँ: पहले दिन, फिर महीने, फिर साल। दिन कम पड़ें तो पिछले महीने के दिन (जैसे 31) उधार लें, और महीने कम पड़ें तो एक साल (12 महीने) उधार लें। ऊपर का कैलकुलेटर यह अपने-आप करता है।",
  },
  {
    question: "सरकारी नौकरी के फ़ॉर्म में किस तारीख़ की उम्र देखनी होती है?",
    answer:
      "आज की नहीं, बल्कि नोटिस में दी गई तारीख़ की, जैसे “1 जनवरी 2027 को उम्र”। “इस तारीख़ को उम्र” वाले बॉक्स में वही तारीख़ डालें। उम्र सीमा और छूट हमेशा अपने नोटिस से ही जाँचें।",
  },
  {
    question: "29 फ़रवरी को जन्म हो तो उम्र कैसे गिनी जाती है?",
    answer:
      "जिन सालों में 29 फ़रवरी नहीं आती, उनमें यह कैलकुलेटर 28 फ़रवरी को साल पूरा मानता है। अगले जन्मदिन की गिनती भी इसी नियम से होती है।",
  },
  {
    question: "कट-ऑफ़ तारीख़ को ही 18 साल पूरे हों तो न्यूनतम उम्र पूरी मानी जाएगी?",
    answer:
      "इस कैलकुलेटर में हाँ: कट-ऑफ़ तारीख़ को या उससे पहले न्यूनतम उम्र पूरी हो जाए तो वह पूरी मानी जाती है, क्योंकि नोटिस पूरे हुए साल गिनता है। अधिकतम उम्र के मामले में, जब तक आपके पूरे हुए साल अधिकतम उम्र के बराबर या उससे कम हैं, आप सीमा के अंदर माने जाएँगे — यानी अधिकतम उम्र से एक साल ज़्यादा पूरे होने से एक दिन पहले तक। नोटिस में “इन तारीख़ों के बीच जन्म” दिया हो तो वही तारीख़ें मानें।",
  },
  {
    question: "क्या तारीख़ में दिन, महीने या साल जोड़-घटा सकते हैं?",
    answer:
      "हाँ। नीचे वाले हिस्से में किसी तारीख़ में साल, महीने, हफ़्ते और दिन जोड़कर या घटाकर नई तारीख़ निकाल सकते हैं। 31 जनवरी में एक महीना जोड़ने पर 28/29 फ़रवरी आता है।",
  },
  {
    question: "क्या मेरी जन्म तिथि कहीं सेव होती है?",
    answer: "नहीं। हिसाब आपके ब्राउज़र में ही होता है और आपकी डाली कोई जानकारी हमारे सर्वर पर नहीं भेजी जाती।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const cell = "border border-slate-200 px-3 py-1.5 dark:border-slate-700";

export default function HindiAgeCalculatorPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="जन्म तिथि डालें और अपनी सही उम्र साल, महीने और दिन में देखें, साथ में अगले जन्मदिन तक के दिन।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "कैलकुलेटर", href: "/calculators" }}
        faqs={faqs}
        explainer={
          <>
            <h2 className={h2}>कैसे इस्तेमाल करें</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>अपनी जन्म तिथि DD/MM/YYYY में लिखें (जैसे 15/08/2001) या कैलेंडर से चुनें।</li>
              <li>
                किसी तय तारीख़ की उम्र चाहिए (जैसे किसी परीक्षा की कट-ऑफ़ तारीख़), तो &ldquo;इस तारीख़ को
                उम्र&rdquo; बदलें। नहीं तो आज की तारीख़ रहने दें।
              </li>
              <li>उम्र, पूरे हुए साल, कुल महीने, कुल हफ़्ते, कुल दिन और अगले जन्मदिन तक के दिन देखें। नतीजा या शेयर लिंक कॉपी भी कर सकते हैं।</li>
            </ol>

            <h2 className={h2}>हाथ से उम्र कैसे निकालें (उदाहरण)</h2>
            <p>
              मान लीजिए जन्म तिथि 15 अगस्त 2001 है और 1 जनवरी 2027 को उम्र चाहिए। दोनों तारीख़ों के साल, महीना और दिन
              अलग-अलग लिखें, फिर दाएँ से (दिन से) घटाना शुरू करें:
            </p>
            <div tabIndex={0} className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
              <table className="text-sm">
                <thead>
                  <tr>
                    <th className={cell}></th>
                    <th className={cell}>साल</th>
                    <th className={cell}>महीना</th>
                    <th className={cell}>दिन</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" className={cell}>तय तारीख़</th>
                    <td className={cell}>2027</td>
                    <td className={cell}>1</td>
                    <td className={cell}>1</td>
                  </tr>
                  <tr>
                    <th scope="row" className={cell}>जन्म तिथि</th>
                    <td className={cell}>2001</td>
                    <td className={cell}>8</td>
                    <td className={cell}>15</td>
                  </tr>
                  <tr>
                    <th scope="row" className={cell}>उम्र</th>
                    <td className={cell}>25</td>
                    <td className={cell}>4</td>
                    <td className={cell}>17</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>दिन:</strong> 1 में से 15 नहीं घटता, इसलिए पिछले महीने (दिसंबर) के 31 दिन उधार लें: 1 + 31 =
                32, और 32 − 15 = 17 दिन। महीना 1 से घटकर 0 रह गया।
              </li>
              <li>
                <strong>महीने:</strong> 0 में से 8 नहीं घटता, इसलिए एक साल (12 महीने) उधार लें: 12 − 8 = 4 महीने।
                साल 2027 से घटकर 2026 रह गया।
              </li>
              <li>
                <strong>साल:</strong> 2026 − 2001 = 25 साल।
              </li>
            </ul>
            <p>
              यानी उम्र <strong>25 साल, 4 महीने और 17 दिन</strong>। ऊपर कैलकुलेटर में यही दोनों तारीख़ें डालकर जाँच
              सकते हैं।
            </p>

            <h3 className={h3}>परीक्षा और नौकरी के फ़ॉर्म के लिए</h3>
            <p>
              भर्ती नोटिस में उम्र सीमा किसी तय तारीख़ पर गिनी जाती है, आज की तारीख़ पर नहीं। वही तारीख़ ऊपर डालें।
              फ़ॉर्म में फ़ोटो और हस्ताक्षर का साइज़ भी चाहिए, तो{" "}
              <Link href="/exams" className="text-blue-600 underline dark:text-blue-400">
                परीक्षा के फ़ोटो और हस्ताक्षर साइज़ पेज
              </Link>{" "}
              (अंग्रेज़ी में) देखें।
            </p>
            <p>
              पात्रता जाँच वाले हिस्से में नोटिस की कट-ऑफ़ तारीख़ और उम्र सीमा डालने से साफ़ नतीजा मिलता है कि
              आप सीमा के अंदर हैं या बाहर, और न्यूनतम व अधिकतम उम्र किस तारीख़ को पूरी होगी। किसी परीक्षा की
              सीमा इसमें पहले से नहीं डाली गई है — अपने नोटिस की सीमा ही डालें, श्रेणी की छूट समेत नोटिस से
              जाँचकर।
            </p>
            <p>
              आधार कार्ड की फ़ोटो बदलनी है? ऑनलाइन फ़ोटो अपलोड होता ही नहीं —{" "}
              <Link href="/hi/guides/aadhaar-photo-update" className="text-blue-600 underline dark:text-blue-400">
                आधार फ़ोटो अपडेट की सही जानकारी
              </Link>{" "}
              पढ़ें।
            </p>

            <HinglishQuickAnswers
              id="age-hinglish"
              heading="Hinglish mein: umar kaise nikale"
              intro="Roman script mein search karne walon ke liye seedhe jawab:"
              items={ageHinglish()}
            />
          </>
        }
      >
        <AgeCalculator labels={labels} />
      </HindiToolPage>
    </>
  );
}
