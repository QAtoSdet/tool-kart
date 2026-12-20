/**
 * One-tap form presets for the compress-to-KB tool: the size range (and, where the
 * notice states one, the exact pixel size) for common Indian exam uploads.
 *
 * EVERY figure here is copied from `src/lib/exams.ts`, where each exam's rules are
 * sourced from the conducting body's own notice with the date checked. Do not add a
 * preset from memory or from coaching sites, and do not add Aadhaar/PAN/passport-seva
 * presets until an official upload spec is sourced the same way (Aadhaar has none:
 * UIDAI captures the photo as a biometric at an enrolment centre).
 * `image-presets.test.ts` asserts each preset still matches its exams.ts entry, so
 * the two cannot silently drift apart.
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
  examSlug: string;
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
    noteHi: "30 KB न्यूनतम साइज़ काफ़ी बड़ा है: बड़ी और साफ़ फ़ोटो या स्कैन (कम से कम 140 × 60 पिक्सल) से शुरू करें, पहले छोटा न करें।",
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
];

export function getFormPreset(id: string): FormPreset | undefined {
  return FORM_PRESETS.find((p) => p.id === id);
}
