/**
 * One-tap form presets for the compress-to-KB tool: the size range (and, where the
 * notice states one, the exact pixel size) for common Indian exam uploads.
 *
 * Exam figures are copied from `src/lib/exams.ts`, where each exam's rules are
 * sourced from the conducting body's own notice with the date checked;
 * `image-presets.test.ts` asserts they cannot drift apart. The PAN presets are
 * sourced the same way from Protean's official guidelines (checked
 * 20 December 2026, sourceUrl on each preset). Do not add a preset from memory
 * or coaching sites. No Aadhaar preset (UIDAI captures the photo as a biometric
 * at a centre; no upload exists) and no passport-seva preset (Passport Seva
 * captures the photo live at the PSK/POPSK; passportindia.gov.in publishes no
 * online photo-upload KB/pixel spec — only a 4.5 × 3.5 cm printed photo for
 * minors below 4 and manual/other-centre applications). The driving-licence
 * (Sarathi) presets are from Sarathi's official "Photo and Signature Scan &
 * Upload Process" PDF (sarathi.parivahan.gov.in, read 21 December 2026).
 * No voter ID preset: ECI's Form 6 guidelines state the printed photo size
 * (4.5 × 3.5 cm, white background) but publish no KB/pixel upload limit we
 * could verify on an official page (checked 21 December 2026), so inventing
 * a KB range would be exactly the made-up spec this file refuses — see the
 * voter-id-photo-size guide.
 *
 * `labelHi`/`noteHi` are drafted Hindi for the /hi page and need native review
 * before merge, like any new Hindi copy.
 */

export interface FormPreset {
  id: string;
  label: string;
  labelHi: string;
  /** Size range in KB, exactly as in exams.ts. */
  minKb: number;
  maxKb: number;
  /**
   * Exact pixel size where the notice states one. The photo is centre-cropped to
   * this aspect ratio (never stretched) and only JPG quality is searched.
   */
  exactWidth?: number;
  exactHeight?: number;
  /** Exam page that documents the rule, for the "official rules" link. */
  examSlug?: string;
  /** Official source page for non-exam presets (e.g. Protean PAN guidelines). */
  sourceUrl?: string;
  /** Upload id within that exam in exams.ts (used by the drift test). */
  uploadId: string;
  note: string;
  noteHi: string;
}

export const FORM_PRESETS: FormPreset[] = [
  {
    id: "ssc-signature",
    label: "SSC signature — 10–20 KB",
    labelHi: "SSC हस्ताक्षर — 10–20 KB",
    minKb: 10,
    maxKb: 20,
    examSlug: "ssc-chsl-photo-signature-size",
    uploadId: "signature",
    note: "SSC CGL/CHSL 2026 capture the photo live; only the signature is uploaded, as a 10–20 KB JPG.",
    noteHi: "SSC CGL/CHSL 2026 में फ़ोटो लाइव ली जाती है; सिर्फ़ हस्ताक्षर 10–20 KB की JPG में अपलोड होता है।",
  },
  {
    id: "rrb-signature",
    label: "RRB signature — 30–49 KB",
    labelHi: "RRB हस्ताक्षर — 30–49 KB",
    minKb: 30,
    maxKb: 49,
    examSlug: "rrb-ntpc-photo-signature-size",
    uploadId: "signature",
    note: "30 KB is a high minimum: start from a large, sharp photo or scan (at least 140 × 60 px) and don't shrink it first.",
    noteHi: "30 KB न्यूनतम साइज़ काफ़ी बड़ी है: बड़ी और साफ़ फ़ोटो या स्कैन (कम से कम 140 × 60 पिक्सल) से शुरू करें, पहले छोटा न करें।",
  },
  {
    id: "ibps-photo",
    label: "IBPS / SBI photo — 20–50 KB, 200 × 230 px",
    labelHi: "IBPS / SBI फ़ोटो — 20–50 KB, 200 × 230 पिक्सल",
    minKb: 20,
    maxKb: 50,
    exactWidth: 200,
    exactHeight: 230,
    examSlug: "ibps-sbi-photo-signature-size",
    uploadId: "photo",
    note: "Passport-style photo, made at the preferred 200 × 230 px. Frame your face below, or skip framing and the centre is used.",
    noteHi: "पासपोर्ट साइज़ फ़ोटो (4.5 cm ऊँची × 3.5 cm चौड़ी), 200 × 230 पिक्सल। नीचे चेहरा फ्रेम करें, या फ्रेम न करें तो बीच का हिस्सा इस्तेमाल होगा।",
  },
  {
    id: "ibps-signature",
    label: "IBPS / SBI signature — 10–20 KB, 140 × 60 px",
    labelHi: "IBPS / SBI हस्ताक्षर — 10–20 KB, 140 × 60 पिक्सल",
    minKb: 10,
    maxKb: 20,
    exactWidth: 140,
    exactHeight: 60,
    examSlug: "ibps-sbi-photo-signature-size",
    uploadId: "signature",
    note: "Sign wide rather than tall; the image is made at the preferred 140 × 60 px. Frame the signature below, or skip framing and the centre is used.",
    noteHi: "हस्ताक्षर चौड़ा करें, ऊँचा नहीं; इमेज 140 × 60 पिक्सल बनेगी। नीचे हस्ताक्षर फ्रेम करें, या फ्रेम न करें तो बीच का हिस्सा इस्तेमाल होगा।",
  },
  {
    id: "upsc-photo",
    label: "UPSC photo — 20–200 KB",
    labelHi: "UPSC फ़ोटो — 20–200 KB",
    minKb: 20,
    maxKb: 200,
    examSlug: "upsc-photo-signature-size",
    uploadId: "photo",
    note: "Passport-size photograph. UPSC also captures a live photo in the portal and asks for a triple signature — see the exam page.",
    noteHi: "पासपोर्ट साइज़ फ़ोटो। UPSC पोर्टल में लाइव फ़ोटो भी लेता है और तिहरा हस्ताक्षर माँगता है — परीक्षा पेज देखें।",
  },
  {
    id: "jee-photo",
    label: "JEE Main photo — 10–200 KB",
    labelHi: "JEE Main फ़ोटो — 10–200 KB",
    minKb: 10,
    maxKb: 200,
    examSlug: "jee-main-photo-signature-size",
    uploadId: "photo",
    note: "Recent passport-size photo as a JPG. JEE Main also captures a live photo in the form.",
    noteHi: "हाल की पासपोर्ट साइज़ फ़ोटो, JPG में। JEE Main फ़ॉर्म में लाइव फ़ोटो भी लेता है।",
  },
  {
    id: "jee-signature",
    label: "JEE Main signature — 10–100 KB",
    labelHi: "JEE Main हस्ताक्षर — 10–100 KB",
    minKb: 10,
    maxKb: 100,
    examSlug: "jee-main-photo-signature-size",
    uploadId: "signature",
    note: "Signature as a JPG, 10–100 KB.",
    noteHi: "हस्ताक्षर JPG में, 10–100 KB।",
  },
  {
    id: "neet-photo",
    label: "NEET UG photo — 10–200 KB",
    labelHi: "NEET UG फ़ोटो — 10–200 KB",
    minKb: 10,
    maxKb: 200,
    examSlug: "neet-ug-photo-signature-size",
    uploadId: "photo",
    note: "Recent passport-size photo as a JPG. NEET also captures a live photo in the form.",
    noteHi: "हाल की पासपोर्ट साइज़ फ़ोटो, JPG में। NEET फ़ॉर्म में लाइव फ़ोटो भी लेता है।",
  },
  {
    id: "neet-signature",
    label: "NEET UG signature — 10–100 KB",
    labelHi: "NEET UG हस्ताक्षर — 10–100 KB",
    minKb: 10,
    maxKb: 100,
    examSlug: "neet-ug-photo-signature-size",
    uploadId: "signature",
    note: "Signature as a JPG, 10–100 KB.",
    noteHi: "हस्ताक्षर JPG में, 10–100 KB।",
  },
  {
    id: "cuet-pg-photo",
    label: "CUET PG photo — 10–200 KB",
    labelHi: "CUET PG फ़ोटो — 10–200 KB",
    minKb: 10,
    maxKb: 200,
    examSlug: "cuet-pg-photo-signature-size",
    uploadId: "photo",
    note: "Recent passport-size photo as a JPG. CUET PG also captures a live photo in the form.",
    noteHi: "हाल की पासपोर्ट साइज़ फ़ोटो, JPG में। CUET PG फ़ॉर्म में लाइव फ़ोटो भी लेता है।",
  },
  {
    id: "cuet-pg-signature",
    label: "CUET PG signature — 10–50 KB",
    labelHi: "CUET PG हस्ताक्षर — 10–50 KB",
    minKb: 10,
    maxKb: 50,
    examSlug: "cuet-pg-photo-signature-size",
    uploadId: "signature",
    note: "Signature as a JPG, 10–50 KB per the CUET (PG) 2027 bulletin. Aim for 10–30 KB and it also satisfies the older 4–30 KB range some guides quote.",
    noteHi: "हस्ताक्षर JPG में, CUET (PG) 2027 बुलेटिन के अनुसार 10–50 KB। 10–30 KB रखें तो पुरानी 4–30 KB सीमा भी पूरी होगी।",
  },
  {
    id: "ctet-photo",
    label: "CTET photo — 10–100 KB, 3.5 × 4.5 cm",
    labelHi: "CTET फ़ोटो — 10–100 KB, 3.5 × 4.5 cm",
    minKb: 10,
    maxKb: 100,
    // 3.5 cm wide × 4.5 cm tall (the CTET bulletin wording) at 300 DPI = 413 × 531 px.
    exactWidth: 413,
    exactHeight: 531,
    examSlug: "ctet-photo-signature-size",
    uploadId: "photo",
    note: "3.5 cm wide × 4.5 cm tall, made at 300 DPI (413 × 531 px). Frame your face below, or skip framing and the centre is used.",
    noteHi: "3.5 cm चौड़ी × 4.5 cm ऊँची फ़ोटो, 300 DPI पर (413 × 531 पिक्सल)। नीचे चेहरा फ्रेम करें, या फ्रेम न करें तो बीच का हिस्सा इस्तेमाल होगा।",
  },
  {
    id: "upsc-signature",
    label: "UPSC triple signature — 20–100 KB",
    labelHi: "UPSC तिहरा हस्ताक्षर — 20–100 KB",
    minKb: 20,
    maxKb: 100,
    examSlug: "upsc-photo-signature-size",
    uploadId: "signature",
    note: "Sign three times, one below the other, in black ink on plain white paper; scan all three as one image.",
    noteHi: "सादे सफ़ेद कागज़ पर काली स्याही से तीन बार हस्ताक्षर करें, एक के नीचे एक; तीनों को एक ही इमेज में स्कैन करें।",
  },
  {
    id: "ctet-signature",
    label: "CTET signature — 3–30 KB, 3.5 × 1.5 cm",
    labelHi: "CTET हस्ताक्षर — 3–30 KB, 3.5 × 1.5 cm",
    minKb: 3,
    maxKb: 30,
    exactWidth: 413,
    exactHeight: 177,
    examSlug: "ctet-photo-signature-size",
    uploadId: "signature",
    note: "3.5 cm long × 1.5 cm high, made at 300 DPI (413 × 177 px). Wide and short.",
    noteHi: "3.5 cm लंबा × 1.5 cm ऊँचा, 300 DPI पर (413 × 177 पिक्सल)। चौड़ा और छोटा रखें।",
  },
  {
    id: "keam-signature",
    label: "KEAM signature — 1–100 KB, 150 × 100 px",
    labelHi: "KEAM हस्ताक्षर — 1–100 KB, 150 × 100 पिक्सल",
    minKb: 1,
    maxKb: 100,
    exactWidth: 150,
    exactHeight: 100,
    examSlug: "keam-photo-signature-size",
    uploadId: "signature",
    note: "Sign on plain white paper with black or blue ink; crop around the signature, not the full sheet.",
    noteHi: "सादे सफ़ेद कागज़ पर काली या नीली स्याही से हस्ताक्षर करें; पूरे पन्ने की नहीं, हस्ताक्षर के आसपास की क्रॉप करें।",
  },
  {
    id: "rrb-group-d-signature",
    label: "RRB Group D signature — 30–50 KB, 140 × 60 px",
    labelHi: "RRB Group D हस्ताक्षर — 30–50 KB, 140 × 60 पिक्सल",
    minKb: 30,
    maxKb: 50,
    exactWidth: 140,
    exactHeight: 60,
    examSlug: "rrb-group-d-photo-signature-size",
    uploadId: "signature",
    note: "Black ink pen only, running handwriting. Group D limits differ from RRB NTPC — don't reuse an NTPC file. The 30 KB minimum needs a large, sharp scan.",
    noteHi: "Group D की सीमा RRB NTPC से अलग है — NTPC वाली फ़ाइल दोबारा न इस्तेमाल करें। 30 KB न्यूनतम के लिए बड़ी, साफ़ स्कैन चाहिए।",
  },
  {
    id: "nicl-signature",
    label: "NICL AO signature — 10–20 KB, 140 × 60 px",
    labelHi: "NICL AO हस्ताक्षर — 10–20 KB, 140 × 60 पिक्सल",
    minKb: 10,
    maxKb: 20,
    exactWidth: 140,
    exactHeight: 60,
    examSlug: "nicl-ao-photo-signature-size",
    uploadId: "signature",
    note: "Sign on white paper with a black ink pen; capital letters are not accepted.",
    noteHi: "सफ़ेद कागज़ पर काली स्याही के पेन से हस्ताक्षर करें; बड़े अक्षरों (capital letters) में हस्ताक्षर स्वीकार नहीं होता।",
  },
  {
    id: "tnpsc-signature",
    label: "TNPSC Group 4 signature — 10–20 KB, 230 × 75 px",
    labelHi: "TNPSC Group 4 हस्ताक्षर — 10–20 KB, 230 × 75 पिक्सल",
    minKb: 10,
    maxKb: 20,
    exactWidth: 230,
    exactHeight: 75,
    examSlug: "tnpsc-group-4-photo-signature-size",
    uploadId: "signature",
    note: "Draw a 6.0 × 2.0 cm box on white paper, sign inside it with blue or black ink, scan at 200 DPI and crop to the box.",
    noteHi: "सफ़ेद कागज़ पर 6.0 × 2.0 cm का बॉक्स बनाएँ, उसके अंदर नीली या काली स्याही से हस्ताक्षर करें, 200 DPI पर स्कैन करके बॉक्स तक क्रॉप करें।",
  },
  {
    id: "pan-protean-photo",
    label: "PAN card (Protean/NSDL) photo — up to 20 KB, 197 × 276 px",
    labelHi: "PAN कार्ड (Protean/NSDL) फ़ोटो — 20 KB तक, 197 × 276 पिक्सल",
    minKb: 0,
    maxKb: 20,
    // Protean spec is 2.5 cm wide × 3.5 cm high at 200 DPI = 197 × 276 px.
    exactWidth: 197,
    exactHeight: 276,
    uploadId: "photo",
    sourceUrl: "https://tin.tin.proteantech.in/pan/form49Adsc.html",
    note: "Protean's scanned-upload spec: colour JPEG, 2.5 × 3.5 cm at 200 DPI, max 20 KB (its e-Sign guide allows 50 KB, so 20 KB passes both). The Aadhaar e-KYC route needs no photo upload. UTIITSL publishes no equivalent upload spec we could verify — check its upload screen.",
    noteHi: "Protean का स्कैन-अपलोड नियम: रंगीन JPEG, 200 DPI पर 2.5 × 3.5 cm, ज़्यादा से ज़्यादा 20 KB (e-Sign गाइड में 50 KB तक है, इसलिए 20 KB दोनों में चलेगा)। Aadhaar e-KYC तरीके में फ़ोटो अपलोड नहीं होती। UTIITSL का समकक्ष अपलोड नियम हमें सत्यापित रूप से नहीं मिला — उसकी अपलोड स्क्रीन देखें।",
  },
  {
    id: "pan-protean-signature",
    label: "PAN card (Protean/NSDL) signature — up to 10 KB, 354 × 157 px",
    labelHi: "PAN कार्ड (Protean/NSDL) हस्ताक्षर — 10 KB तक, 354 × 157 पिक्सल",
    minKb: 0,
    maxKb: 10,
    // Protean spec is 4.5 cm wide × 2 cm high at 200 DPI = 354 × 157 px.
    exactWidth: 354,
    exactHeight: 157,
    uploadId: "signature",
    sourceUrl: "https://tin.tin.proteantech.in/pan/form49Adsc.html",
    note: "Protean's scanned-upload spec: colour JPEG, 4.5 × 2 cm at 200 DPI, max 10 KB (its e-Sign guide allows 50 KB, so 10 KB passes both). Sign on white paper; the Aadhaar e-KYC route needs no signature upload. UTIITSL publishes no equivalent upload spec we could verify — check its upload screen.",
    noteHi: "Protean का स्कैन-अपलोड नियम: रंगीन JPEG, 200 DPI पर 4.5 × 2 cm, ज़्यादा से ज़्यादा 10 KB (e-Sign गाइड में 50 KB तक है, इसलिए 10 KB दोनों में चलेगा)। सफ़ेद कागज़ पर हस्ताक्षर करें; Aadhaar e-KYC तरीके में हस्ताक्षर अपलोड नहीं होता। UTIITSL का समकक्ष अपलोड नियम हमें सत्यापित रूप से नहीं मिला — उसकी अपलोड स्क्रीन देखें।",
  },
  {
    id: "sarathi-dl-photo",
    label: "Driving licence (Sarathi) photo — 10–20 KB, 420 × 525 px",
    labelHi: "ड्राइविंग लाइसेंस (Sarathi) फ़ोटो — 10–20 KB, 420 × 525 पिक्सल",
    minKb: 10,
    maxKb: 20,
    exactWidth: 420,
    exactHeight: 525,
    uploadId: "photo",
    sourceUrl: "https://sarathi.parivahan.gov.in/sarathiservice/pdf/PhotoSign.pdf",
    note: "Sarathi's official upload spec (checked 21 Dec 2026): recent colour photo, light/white background, 35 × 45 mm — 420 × 525 px preferred — JPG between 10 and 20 KB. Some states take the photo at the RTO or show different limits; your upload screen prevails. Full guide: /guides/driving-licence-photo-size.",
    noteHi: "Sarathi का आधिकारिक अपलोड नियम (21 दिसंबर 2026 को जाँचा गया): हाल की रंगीन फ़ोटो, हल्की/सफ़ेद पृष्ठभूमि, 35 × 45 mm — 420 × 525 पिक्सल पसंदीदा — JPG 10 से 20 KB के बीच। कुछ राज्यों में फ़ोटो RTO पर ली जाती है या सीमा अलग दिखती है; आपकी अपलोड स्क्रीन ही अंतिम है। पूरी गाइड: /hi/guides/driving-licence-photo-size।",
  },
  {
    id: "sarathi-dl-signature",
    label: "Driving licence (Sarathi) signature — 10–20 KB, 256 × 64 px",
    labelHi: "ड्राइविंग लाइसेंस (Sarathi) हस्ताक्षर — 10–20 KB, 256 × 64 पिक्सल",
    minKb: 10,
    maxKb: 20,
    exactWidth: 256,
    exactHeight: 64,
    uploadId: "signature",
    sourceUrl: "https://sarathi.parivahan.gov.in/sarathiservice/pdf/PhotoSign.pdf",
    note: "Sarathi's official upload spec (checked 21 Dec 2026): sign on white paper with a black pen, 256 × 64 px preferred, JPG between 10 and 20 KB. Thumb impression instead if you cannot sign (right thumb for women, left for men, per the same guideline). Your state upload screen prevails if it differs.",
    noteHi: "Sarathi का आधिकारिक अपलोड नियम (21 दिसंबर 2026 को जाँचा गया): सफ़ेद कागज़ पर काले पेन से हस्ताक्षर, 256 × 64 पिक्सल पसंदीदा, JPG 10 से 20 KB के बीच। हस्ताक्षर न कर सकें तो अँगूठे का निशान (उसी दिशानिर्देश के अनुसार महिलाओं का दायाँ, पुरुषों का बायाँ)। आपकी अपलोड स्क्रीन ही अंतिम है, राज्य की स्क्रीन अलग हो तो वही मानें।",
  },
];

/** Signature-only presets, for the standalone signature cleaner. */
export const SIGNATURE_PRESETS: FormPreset[] = FORM_PRESETS.filter(
  (p) => p.uploadId === "signature",
);

export function getFormPreset(id: string): FormPreset | undefined {
  return FORM_PRESETS.find((p) => p.id === id);
}
