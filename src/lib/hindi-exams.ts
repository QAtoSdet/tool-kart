/**
 * Hindi copy for exam photo/signature pages. Every figure (KB limits, pixel
 * sizes, sources, checked dates) is read from src/lib/exams.ts at render time —
 * this file only carries translated prose, so the Hindi pages can never drift
 * from the sourced English figures. Drafted Hindi under Vikas's standing
 * approval (20 Dec 2026); NOT native-reviewed.
 */
export interface HindiExamCopy {
  slug: string;
  title: string;
  /** Shorter <title> (≤48 chars before suffix); defaults to title. */
  metaTitle?: string;
  description: string;
  keywords: string[];
  summary: string;
  /** Hindi dimension wording per upload id (figures identical to exams.ts). */
  dimsHi: Record<string, string>;
  notesHi: string[];
  cycleHi?: string;
  extraFaqs?: { question: string; answer: string }[];
}

export const HINDI_EXAMS: HindiExamCopy[] = [
  {
    slug: "ssc-cgl-photo-signature-size",
    title: "SSC CGL 2026 फ़ोटो और हस्ताक्षर साइज़ (हस्ताक्षर 10–20 KB)",
    metaTitle: "SSC CGL हस्ताक्षर साइज़ 10–20 KB",
    description:
      "SSC CGL 2026 के आधिकारिक नियम हिंदी में: फ़ोटो लाइव ली जाती है और हस्ताक्षर 10–20 KB JPG चाहिए। हस्ताक्षर मुफ़्त में, बिना अपलोड किए छोटा करें।",
    keywords: ["ssc cgl signature size hindi", "ssc cgl photo size", "ssc signature 20 kb me kaise kare"],
    summary:
      "CGL 2026 के लिए अब पासपोर्ट फ़ोटो अपलोड नहीं होती। पोर्टल वेबकैम या मोबाइल ऐप से लाइव फ़ोटो लेता है। अपलोड सिर्फ़ हस्ताक्षर होता है, जो 10 KB से 20 KB के बीच की JPG फ़ाइल होना चाहिए।",
    dimsHi: {
      signature: "लगभग 6.0 cm × 2.0 cm (पैरा 9.6) — आवेदन-विधि वाले अनुलग्नक में लगभग 4.0 cm × 2.0 cm लिखा है",
    },
    notesHi: [
      "नोटिस में हस्ताक्षर के आकार पर अंतर है: पैरा 9.6 में लगभग 6.0 × 2.0 cm, जबकि आवेदन-विधि वाले अनुलग्नक में लगभग 4.0 × 2.0 cm। दोनों जगह JPG और 10–20 KB पर सहमति है। हस्ताक्षर चौड़ा रखें, ऊँचा नहीं, और पोर्टल जो स्वीकार करे वही मानें।",
      "पुराने लेखों में 12 KB सीमा लिखी है — वह पुरानी है: 2026 के नोटिस में 10–20 KB है।",
      "नोटिस के अनुसार, Aadhaar-आधारित प्रमाणीकरण से आवेदन करने वालों का आवेदन इन फ़ोटो-हस्ताक्षर कारणों से अस्वीकार नहीं होगा।",
      "SSC के अन्य 2026 नोटिसों (CHSL, JE, Sub-Inspector/CAPF और Stenographer) में भी यही नियम है: लाइव फ़ोटो और 10–20 KB JPG हस्ताक्षर। फिर भी हर परीक्षा का अपना नोटिस होता है, इसलिए अपना नोटिस ज़रूर देखें।",
    ],
    extraFaqs: [
      {
        question: "क्या SSC CGL 2026 में फ़ोटो अपलोड करनी होती है?",
        answer:
          "नहीं। फ़ोटो आवेदन के दौरान वेबकैम या मोबाइल ऐप से लाइव ली जाती है। अपलोड सिर्फ़ हस्ताक्षर की फ़ाइल होती है। टोपी, मास्क या चश्मा न पहनें और चेहरा कैमरे के तय हिस्से के अंदर पूरा दिखना चाहिए।",
      },
    ],
  },
  {
    slug: "rrb-ntpc-photo-signature-size",
    title: "RRB NTPC 2026 फ़ोटो और हस्ताक्षर साइज़ (हस्ताक्षर 30–49 KB)",
    metaTitle: "RRB NTPC हस्ताक्षर साइज़ 30–49 KB",
    description:
      "RRB NTPC 2026 के आधिकारिक नियम हिंदी में: फ़ोटो लाइव ली जाती है और हस्ताक्षर 30–49 KB JPG चाहिए। हस्ताक्षर मुफ़्त में, बिना अपलोड किए सही साइज़ में करें।",
    keywords: ["rrb ntpc signature size hindi", "railway signature size 30 kb", "ntpc photo signature size"],
    summary:
      "2026 के RRB NTPC आवेदनों (Graduate CEN 06/2026 और Under Graduate CEN 07/2026) में फ़ोटो अपलोड नहीं होती: पोर्टल लाइव फ़ोटो लेता है। अपलोड सिर्फ़ हस्ताक्षर होता है, जो 30 KB से 49 KB के बीच की JPG फ़ाइल होना चाहिए।",
    dimsHi: {
      signature: "कम से कम 140 × 60 पिक्सल, 100 DPI या उससे ज़्यादा पर स्कैन; 35 mm × 20 mm के बॉक्स के बीच में",
    },
    notesHi: [
      "NTPC की हस्ताक्षर सीमा (30–49 KB) SSC (10–20 KB) और RRB Group D से अलग है — किसी दूसरी परीक्षा के लिए बनाई फ़ाइल यहाँ इस्तेमाल न करें, पहले साइज़ जाँच लें।",
      "फ़ाइल 30 KB से छोटी भी अस्वीकार होगी, सिर्फ़ बड़ी नहीं। बहुत छोटी या धुंधली स्कैन से शुरू करने पर फ़ाइल न्यूनतम सीमा से नीचे जा सकती है; साफ़, बड़ी स्कैन लेकर दोबारा कोशिश करें।",
    ],
    cycleHi:
      "NTPC Graduate और Under Graduate के आवेदन नवंबर 2026 में बंद हो गए थे, इसलिए ये उसी चक्र के नियम हैं। आवेदन से पहले अगला RRB नोटिस ज़रूर देखें।",
    extraFaqs: [
      {
        question: "क्या RRB NTPC में फ़ोटो अपलोड करनी होती है?",
        answer:
          "2026 के आवेदनों में नहीं — पोर्टल लाइव फ़ोटो लेता है। अपलोड सिर्फ़ हस्ताक्षर होता है, 30–49 KB की JPG फ़ाइल में।",
      },
    ],
  },
  {
    slug: "rrb-group-d-photo-signature-size",
    title: "RRB Group D फ़ोटो और हस्ताक्षर साइज़ (फ़ोटो 50–100 KB)",
    metaTitle: "RRB Group D फ़ोटो साइज़ 50–100 KB",
    description:
      "RRB Group D (Level 1) के आधिकारिक नियम हिंदी में: रंगीन फ़ोटो 50–100 KB और हस्ताक्षर 30–50 KB, दोनों JPEG। फ़ोटो मुफ़्त में, बिना अपलोड किए सही साइज़ में करें।",
    keywords: ["rrb group d photo size hindi", "railway group d signature size", "group d photo 50 kb"],
    summary:
      "CEN 08/2024 के तहत Group D (Level 1) आवेदन में 50–100 KB की रंगीन फ़ोटो और 30–50 KB का हस्ताक्षर माँगा गया था, दोनों JPEG में। Group D की सीमाएँ RRB NTPC से अलग हैं, इसलिए NTPC के लिए बनाई फ़ाइलें यहाँ इस्तेमाल न करें।",
    dimsHi: {
      photo: "35 mm × 45 mm या 320 × 240 पिक्सल",
      signature: "50 mm × 20 mm या 140 × 60 पिक्सल (पसंदीदा)",
    },
    notesHi: [
      "यहाँ फ़ोटो भी अपलोड होती है और उसकी न्यूनतम सीमा 50 KB है — बहुत छोटी फ़ाइल भी अस्वीकार होगी। साफ़, बड़ी फ़ोटो से शुरू करें ताकि compress करने के बाद भी फ़ाइल 50 KB से ऊपर रहे।",
      "हस्ताक्षर की सीमा 30–50 KB है, जो NTPC की 30–49 KB से थोड़ी अलग है। हर भर्ती का अपना नोटिस होता है।",
    ],
    cycleHi:
      "ये नियम CEN 08/2024 के हैं, जिसका आवेदन 22 फ़रवरी 2025 को बंद हो गया था। नए CEN का अपना नोटिस होगा — आवेदन से पहले उसकी सीमाएँ ज़रूर देखें।",
  },
  {
    slug: "ibps-sbi-photo-signature-size",
    title: "IBPS और SBI बैंक परीक्षा फ़ोटो-हस्ताक्षर साइज़",
    description:
      "IBPS/SBI बैंक नियम हिंदी में: फ़ोटो 20–50 KB, हस्ताक्षर 10–20 KB, अँगूठा 20–50 KB, घोषणा 50–100 KB। मुफ़्त, बिना अपलोड।",
    keywords: ["ibps photo signature size hindi", "bank exam photo size", "sbi clerk photo size kb"],
    summary:
      "IBPS बैंक आवेदनों और SBI Junior Associates 2026 के फ़ॉर्म (उसी IBPS-होस्टेड पोर्टल पर) में चार स्कैन की हुई तस्वीरें माँगी जाती हैं: फ़ोटो, हस्ताक्षर, बाएँ अँगूठे का निशान और हस्तलिखित घोषणा। लाइव फ़ोटो भी ली जाती है। जब तक हर फ़ाइल सही साइज़ में न हो, पोर्टल आगे नहीं बढ़ने देता।",
    dimsHi: {
      photo: "200 × 230 पिक्सल (पसंदीदा), 4.5 cm × 3.5 cm",
      signature: "140 × 60 पिक्सल (पसंदीदा)",
      thumb: "200 DPI पर 240 × 240 पिक्सल (3 cm × 3 cm)",
      declaration: "200 DPI पर 800 × 400 पिक्सल (10 cm × 5 cm)",
    },
    notesHi: [
      "पिक्सल साइज़ “पसंदीदा” हैं; पोर्टल KB सीमाएँ जाँचता है। ठीक पिक्सल साइज़ करने से फ़ाइल न्यूनतम सीमा से नीचे चली जाए तो उसे बड़ा ही रखें।",
      "हस्तलिखित घोषणा अंग्रेज़ी में, अपनी लिखावट में, सफ़ेद काग़ज़ पर काली स्याही से लिखें और शब्द अपने नोटिस से ठीक-ठीक उतारें — बड़े अक्षरों (capital) में नहीं।",
    ],
    extraFaqs: [
      {
        question: "बैंक फ़ॉर्म में कुल कितनी तस्वीरें अपलोड होती हैं?",
        answer:
          "चार: फ़ोटो (20–50 KB), हस्ताक्षर (10–20 KB), बाएँ अँगूठे का निशान (20–50 KB) और हस्तलिखित घोषणा (50–100 KB), सभी JPG/JPEG। इसके अलावा लाइव फ़ोटो भी ली जाती है।",
      },
    ],
  },
  {
    slug: "upsc-photo-signature-size",
    title: "UPSC फ़ोटो और हस्ताक्षर साइज़ (फ़ोटो 20–200 KB)",
    description:
      "UPSC नियम हिंदी में: फ़ोटो 20–200 KB, लाइव फ़ोटो पोर्टल में, तिहरा हस्ताक्षर 20–100 KB। मुफ़्त, बिना अपलोड।",
    keywords: ["upsc photo size hindi", "upsc signature size kb", "upsc triple signature"],
    summary:
      "UPSC आवेदन में पासपोर्ट साइज़ फ़ोटो, पोर्टल में ली जाने वाली लाइव फ़ोटो, और तिहरा हस्ताक्षर चाहिए: आपका हस्ताक्षर तीन बार, एक के नीचे एक, एक ही तस्वीर में स्कैन किया हुआ।",
    dimsHi: {
      signature: "350–500 पिक्सल (निर्देशों में जैसा लिखा है)",
    },
    notesHi: [
      "फ़ाइलों के नाम भी तय हैं: फ़ोटो की फ़ाइल का नाम “photo” और हस्ताक्षर की फ़ाइल का नाम “signature” रखें, जैसा निर्देशों में लिखा है।",
      "तिहरा हस्ताक्षर मतलब एक ही हस्ताक्षर तीन बार, एक के नीचे एक लिखकर एक तस्वीर में स्कैन करना — तीन अलग फ़ाइलें नहीं।",
      "पुराने लेखों में UPSC फ़ोटो की पुरानी सीमा मिलती है; यहाँ के आँकड़े आधिकारिक निर्देशों से जाँचे गए हैं। फिर भी अपना नोटिस/निर्देश ज़रूर देखें।",
    ],
    extraFaqs: [
      {
        question: "UPSC में तिहरा हस्ताक्षर क्या होता है?",
        answer:
          "अपना हस्ताक्षर तीन बार लिखें, एक के नीचे एक, और तीनों को एक ही तस्वीर में स्कैन करके 20–100 KB की JPG फ़ाइल बनाएँ। फ़ाइल का नाम “signature” रखें।",
      },
    ],
  },
  {
    slug: "ctet-photo-signature-size",
    title: "CTET फ़ोटो और हस्ताक्षर साइज़ (फ़ोटो 10–100 KB)",
    description:
      "CTET के आधिकारिक नियम हिंदी में: ताज़ा फ़ोटो 10–100 KB और हस्ताक्षर 3–30 KB, दोनों JPG और दोनों ज़रूरी। फ़ोटो मुफ़्त में, बिना अपलोड किए सही साइज़ में करें।",
    keywords: ["ctet photo signature size hindi", "ctet photo size kb", "ctet signature size"],
    summary:
      "CTET में दो स्कैन की हुई तस्वीरें माँगी जाती हैं, दोनों ज़रूरी और दोनों JPG: आपकी ताज़ा फ़ोटो (10–100 KB) और हस्ताक्षर (3–30 KB)। लाइव फ़ोटो नहीं ली जाती।",
    dimsHi: {
      photo: "3.5 cm (चौड़ाई) × 4.5 cm (ऊँचाई)",
      signature: "3.5 cm (लंबाई) × 1.5 cm (ऊँचाई)",
    },
    notesHi: [
      "हस्ताक्षर की न्यूनतम सीमा सिर्फ़ 3 KB है और अधिकतम 30 KB — ज़्यादातर परीक्षाओं से अलग। फ़ाइल 30 KB से बड़ी न हो, यह ख़ास तौर पर जाँच लें।",
      "फ़ोटो और हस्ताक्षर दोनों अपलोड होते हैं; लाइव फ़ोटो का कोई चरण नहीं है।",
    ],
    cycleHi:
      "ये नियम CTET सितंबर 2026 बुलेटिन के हैं, जिसके आवेदन बंद हो चुके हैं। CBSE हर संस्करण के लिए नया बुलेटिन निकालता है — अगला बुलेटिन आने पर उसे ज़रूर देखें।",
  },
];

export const getHindiExamCopy = (slug: string) => HINDI_EXAMS.find((e) => e.slug === slug);
