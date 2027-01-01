/**
 * Official photo / signature upload rules for exam application forms.
 *
 * EVERY figure here must come from the exam body's own notice or instructions — never from
 * coaching or calculator sites, which are often out of date (several still quote UPSC's old
 * 300 KB photo limit, NEET's old 4–30 KB signature limit, and a NEET postcard-photo upload that
 * 2026 doesn't require). Record the source and the date it was checked; re-check every exam
 * cycle, because these rules change. Where a notice contradicts itself, say so on the page
 * rather than silently picking one figure.
 */

export interface ExamUpload {
  /** Short id, unique within the exam, e.g. "photo". */
  id: string;
  label: string;
  /** File size limits in KB. When `uploadable` is false these are omitted. */
  minKb?: number;
  maxKb?: number;
  /** Dimensions as the notice words them, e.g. "200 × 230 pixels (preferred)". */
  dimensions?: string;
  /**
   * Exact pixel size to produce, only where the notice states one unambiguously
   * (or a physical size converted at a stated/documented DPI, e.g. CTET cm at
   * 300 DPI). The exam-page resizer centre-crops to this size, never stretches.
   * Omit where the notice says "about", gives a range/minimum, or conflicts.
   */
  exactWidth?: number;
  exactHeight?: number;
  format?: string;
  /** False for things captured live in the portal (nothing to resize). */
  uploadable: boolean;
  /** Plain-language rules from the notice. */
  rules: string[];
}

export interface ExamSource {
  title: string;
  url: string;
}

export interface Exam {
  /** URL slug: /exams/<slug>. */
  slug: string;
  /** Short name for cards and breadcrumbs, e.g. "SSC CGL 2026". */
  name: string;
  /** Full page title (H1). */
  title: string;
  /** Shorter title for the <title> tag and search results (≤ 48 characters; see seo-metadata.test.ts). */
  metaTitle?: string;
  /** Meta description. */
  description: string;
  conductingBody: string;
  /** Hub grouping, e.g. "SSC & Railways". */
  group: string;
  /** Curated sibling exam slugs for internal linking (not every other exam). */
  related: string[];
  /** Cycle status restated from the cited notice (closed cycle, next window), if known. */
  cycleNote?: string;
  /** ISO date the page content last changed; may be newer than lastChecked. */
  lastModified?: string;
  /** One-paragraph summary shown under the H1. */
  summary: string;
  uploads: ExamUpload[];
  /** Important points that aren't tied to one upload (live photo, inconsistencies, cycle). */
  notes: string[];
  faqs: { question: string; answer: string }[];
  sources: ExamSource[];
  /** ISO date the figures were last checked against the sources. */
  lastChecked: string;
  /**
   * ISO date by which the figures should be re-checked against the official
   * notice (next cycle or one month after lastChecked, whichever is sooner).
   * Set for pages whose lastChecked is ageing; never bump lastChecked itself
   * without actually re-reading the official source.
   */
  recheckDue?: string;
  keywords: string[];
}

export const EXAMS: Exam[] = [
  {
    slug: "ssc-cgl-photo-signature-size",
    name: "SSC CGL 2026",
    title: "SSC CGL 2026 Photo and Signature Size (10–20 KB Signature)",
    metaTitle: "SSC CGL 2026 Signature Size 10–20 KB, Live Photo",
    description:
      "Official SSC CGL (Combined Graduate Level) 2026 rules: photo is captured live; signature must be a 10–20 KB JPG. Resize it free, privately, in your browser.",
    conductingBody: "Staff Selection Commission (SSC)",
    group: "SSC & Railways",
    related: ["ssc-chsl-photo-signature-size", "rrb-ntpc-photo-signature-size", "upsc-photo-signature-size"],
    lastModified: "2026-12-31",
    summary:
      "For CGL 2026 you no longer upload a passport photo. The portal captures a live photo through your webcam or the mobile app. The only image you upload is your signature, which must be a JPG between 10 KB and 20 KB.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        uploadable: false,
        rules: [
          "Captured live during the application through a webcam or the mobile app. You can't upload an existing photo.",
          "No cap, mask or spectacles. Your face must be fully inside the area marked by the camera, neither too close nor too far.",
          "Applications that capture an existing photo instead of a live one are rejected.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        format: "JPEG/JPG",
        dimensions: "About 6.0 cm × 2.0 cm (para 9.6) — the how-to-apply annexure says about 4.0 cm × 2.0 cm",
        uploadable: true,
        rules: [
          "Blurred or miniature (very small) signatures are rejected summarily.",
          "PwD (VH) candidates may use a thumb impression.",
        ],
      },
    ],
    notes: [
      "The notice is inconsistent on the signature's shape: paragraph 9.6 says about 6.0 × 2.0 cm, while the how-to-apply annexure says about 4.0 × 2.0 cm. Both agree on JPG and 10–20 KB. Sign wide rather than tall, and follow what the portal accepts.",
      "Older articles quote a 12 KB limit. That's out of date: the 2026 notice allows 10–20 KB.",
      "The notice says applications submitted through Aadhaar-based authentication won't be rejected on these photo and signature grounds.",
      "SSC's other 2026 notices (CHSL, JE, Sub-Inspector/CAPF and Stenographer) use the same rule: live photo, signature JPG of 10–20 KB. Each exam still publishes its own notice, so check yours.",
    ],
    faqs: [
      {
        question: "Do I need to upload a photo for SSC CGL 2026?",
        answer:
          "No. The photo is captured live during the application through your webcam or the mobile app. Only the signature is uploaded as a file.",
      },
      {
        question: "What is the SSC CGL photo size (passport photo size)?",
        answer:
          "There is no photo file size to meet. For CGL 2026 you don't upload a passport photo: the photograph is captured live through your webcam or the mobile app. The only image you upload is your signature, a JPG of 10–20 KB.",
      },
      {
        question: "What is the SSC CGL 2026 signature size?",
        answer:
          "A JPG or JPEG between 10 KB and 20 KB. The notice describes it as about 6.0 cm wide and 2.0 cm high (one annexure says 4.0 × 2.0 cm).",
      },
      {
        question: "Why was my signature rejected?",
        answer:
          "The most common reasons are a file outside 10–20 KB, or a signature that is blurred or very small within the image. Crop close to the signature, sign in dark ink, and resize to just under 20 KB.",
      },
    ],
    sources: [
      {
        title: "SSC notice: Combined Graduate Level Examination, 2026 (published on ssc.gov.in, 21 May 2026), para 9.5–9.6 and how-to-apply annexure",
        url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: ["ssc cgl signature size", "ssc cgl photo size 2026", "ssc signature 10 to 20 kb", "ssc cgl signature resize"],
  },
  {
    slug: "ssc-chsl-photo-signature-size",
    name: "SSC CHSL 2026",
    title: "SSC CHSL 2026 Photo and Signature Size (10–20 KB Signature)",
    metaTitle: "SSC CHSL 2026 Signature 10–20 KB, Live Photo",
    description:
      "Official SSC CHSL (Combined Higher Secondary Level) 2026 rules: photo is captured live; signature is a 10–20 KB JPG. Resize it free and private.",
    conductingBody: "Staff Selection Commission (SSC)",
    group: "SSC & Railways",
    related: ["ssc-cgl-photo-signature-size", "rrb-ntpc-photo-signature-size", "ctet-photo-signature-size"],
    cycleNote: "Applications for CHSL 2026 closed on 7 October 2026, so these are the closed cycle's rules. Check the next CHSL notice when it is published \u2014 the limits may change.",
    lastModified: "2026-12-31",
    summary:
      "For CHSL 2026 you don't upload a photo. The portal captures a live photo through your webcam or the SSC mobile app. The only image you upload is your signature, a JPG between 10 KB and 20 KB.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        uploadable: false,
        rules: [
          "Captured live during the application through a webcam, or through the SSC Android app (QR code on the upload page) if your computer has no camera.",
          "Good light and a plain background, camera at eye level, looking straight ahead. Your face must be fully inside the area marked by the camera.",
          "No cap, mask or spectacles. If the capture isn't right, recapture it.",
          "Applications that capture an existing photo instead of a live one are rejected.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        format: "JPEG/JPG",
        dimensions: "About 6.0 cm × 2.0 cm (para 9.6) — the how-to-apply annexure says about 4.0 cm × 2.0 cm",
        uploadable: true,
        rules: [
          "Blurred, illegible or miniature (very small) signatures are rejected summarily.",
          "Your appearance at the exam should match the photo captured in the application.",
        ],
      },
    ],
    notes: [
      "Like the CGL notice, the CHSL 2026 notice gives two signature shapes: about 6.0 × 2.0 cm in paragraph 9.6 and about 4.0 × 2.0 cm in the how-to-apply annexure. Both say JPG and 10–20 KB. Sign wide rather than tall.",
      "Candidates who complete Aadhaar-based authentication won't have their application rejected on these photo and signature grounds, the notice says.",
      "Applications for CHSL 2026 closed on 7 October 2026 and the correction window ran 14–16 October 2026. The next CHSL notice may change these rules, so check it when it comes out.",
      "SSC's other 2026 notices (CGL, JE, Sub-Inspector/CAPF and Stenographer) use the same live photo and 10–20 KB signature rule.",
    ],
    faqs: [
      {
        question: "Do I need to upload a photo for SSC CHSL 2026?",
        answer:
          "No. The photo is captured live during the application through your webcam or the SSC mobile app. Only the signature is uploaded as a file.",
      },
      {
        question: "What is the SSC CHSL photo size (passport photo size)?",
        answer:
          "There is no photo file size to meet. For CHSL 2026 you don't upload a passport photo: the photograph is captured live through your webcam or the SSC mobile app. The only image you upload is your signature, a JPG of 10–20 KB.",
      },
      {
        question: "How do I resize my SSC signature to 10–20 KB?",
        answer:
          "Sign wide rather than tall in dark ink, crop close to the signature, and use the resizer on this page to land inside 10–20 KB — below 10 KB is rejected just as surely as above 20 KB. A blurred or very small signature is also rejected, whatever the file size.",
      },
      {
        question: "What is the SSC CHSL signature size?",
        answer:
          "A JPG or JPEG between 10 KB and 20 KB, about 6.0 cm wide and 2.0 cm high (one annexure in the notice says 4.0 × 2.0 cm).",
      },
      {
        question: "Are the CHSL and CGL photo and signature rules the same?",
        answer:
          "Yes, for 2026. Both notices use a live photo and a 10–20 KB JPG signature, and both contain the same 6 cm vs 4 cm wording difference.",
      },
    ],
    sources: [
      {
        title: "SSC notice: Combined Higher Secondary (10+2) Level Examination, 2026 (ssc.gov.in, 7 September 2026), para 9.4–9.6 and Annexure-IV",
        url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsle_2026.pdf",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: ["ssc chsl signature size", "ssc chsl photo size", "chsl signature 10 to 20 kb", "ssc chsl 2026 photo signature"],
  },
  {
    slug: "rrb-ntpc-photo-signature-size",
    name: "RRB NTPC 2026",
    title: "RRB NTPC 2026 Photo and Signature Size (30–49 KB Signature)",
    metaTitle: "RRB NTPC 2026 Signature 30–49 KB, Live Photo",
    description:
      "Official RRB NTPC 2026 rules: live photo, and a 30–49 KB JPG signature of at least 140 × 60 pixels. Resize it free and private in your browser.",
    conductingBody: "Railway Recruitment Boards (RRBs), Ministry of Railways",
    group: "SSC & Railways",
    related: ["rrb-group-d-photo-signature-size", "ssc-cgl-photo-signature-size", "ssc-chsl-photo-signature-size"],
    cycleNote: "NTPC Graduate and Under Graduate applications closed in November 2026, so these are that cycle's rules. Check the next RRB notice before applying.",
    lastModified: "2026-12-31",
    summary:
      "For the 2026 RRB NTPC applications (Graduate CEN 06/2026 and Under Graduate CEN 07/2026) you don't upload a photo: the portal captures a live one. The signature is the only image you upload, and it must be a JPG between 30 KB and 49 KB.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        uploadable: false,
        rules: [
          "Captured live in the application through a computer webcam or your phone's front camera. You can't upload an existing photo, and photographing a printed or on-screen photo gets the application rejected.",
          "Plain white background. Wear non-white clothes, preferably plain and dark, that cover your shoulders and chest.",
          "Camera at eye level, face centred and straight ahead with a neutral expression. Your head should fill at least 50% of the photo; nothing below the chest or elbows should show.",
          "No cap, mask or glasses. Eyes fully open, face not covered by hair or cloth, no shadow or glare. You can retake it until you submit.",
          "The live photo is matched with your photo ID. If it doesn't match, you download Annexure VIII from the application, get it signed by a Gazetted Officer and upload it.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 30,
        maxKb: 49,
        format: "JPG/JPEG only",
        dimensions: "At least 140 × 60 pixels, scanned at 100 DPI or more; centred in a 35 mm × 20 mm box",
        uploadable: true,
        rules: [
          "Sign yourself with a black ink pen on white paper.",
          "Running (joined-up) handwriting. Signatures in BLOCK or CAPITAL letters, or disjointed letters, are rejected.",
          "Also rejected: a non-white background, non-black ink, a blurred or partly cut-off signature, a blank image, a thumb impression, or someone else's signature.",
          "It must match the signature you give at the exam, document verification, medical exam and appointment.",
          "PwBD candidates who can't sign may upload a fingerprint instead (left thumb first, then right thumb, then another finger).",
        ],
      },
    ],
    notes: [
      "Some sites still say RRB wants a 20–50 KB photo and a 10–20 KB signature. The 2026 RRB notices have no photo upload, and the signature limit is 30–49 KB.",
      "30 KB is a high minimum for a signature. A small or tightly cropped image can stay under 30 KB even at full quality, and resizing can't add detail. Start from a large, sharp scan or phone photo of the signature, and don't shrink it first. In our tests, a clean signature on pure white needed to be about 800 pixels wide to reach 30 KB.",
      "The same signature rule appears in all of RRB's current notices: CEN 06/2026 (NTPC Graduate), 07/2026 (NTPC Under Graduate), 08/2026 (Station Master, where the box is 50 mm × 20 mm) and 09/2026 (Isolated Categories).",
      "Key dates: NTPC Graduate applications closed on 6 November 2026 (modification window 9–18 November). NTPC Under Graduate closed on 13 November 2026, with fee payment until 15 November and a modification window from 16 to 25 November.",
      "SC/ST candidates asking for a free train travel pass also upload their SC/ST certificate as a PDF under 400 KB.",
      "Bring a colour passport photo no older than two months to the CBT, document verification and medical exam. Before document verification you also upload a scanned photo and signature on oirms-ir.gov.in/rrbdv.",
    ],
    faqs: [
      {
        question: "What is the RRB NTPC 2026 signature size?",
        answer:
          "A JPG or JPEG between 30 KB and 49 KB, at least 140 × 60 pixels, scanned at 100 DPI or more. Sign in running handwriting with black ink on white paper.",
      },
      {
        question: "What is the RRB NTPC 2026 photo size?",
        answer:
          "There is no photo file size to meet: the 2026 notices have no photo upload. The photo is captured live through your webcam or phone's front camera against a plain white background, with your head filling at least 50% of the photo. The signature (30–49 KB JPG) is the only file you upload.",
      },
      {
        question: "Do I need to upload a photo for RRB NTPC 2026?",
        answer:
          "No. The application captures a live photo through your webcam or phone's front camera, against a plain white background. Only the signature is uploaded.",
      },
      {
        question: "My RRB signature is under 30 KB. What do I do?",
        answer:
          "Use a bigger original: rescan the signature at a higher DPI or take a sharp, close phone photo, and don't crop it to a tiny size. The tool here raises quality to reach 30 KB where it can, and warns you if the image is too small to get there.",
      },
      {
        question: "What is the RRB Station Master signature size, and is it the same for Isolated Categories?",
        answer:
          "A JPG of 30–49 KB, at least 140 × 60 pixels. It is the same for Isolated Categories: CEN 08/2026 (Station Master) and CEN 09/2026 (Isolated Categories) both ask for it. The Station Master notice uses a wider 50 mm × 20 mm box.",
      },
    ],
    sources: [
      {
        title: "RRB CEN No. 07/2026, NTPC (Under Graduate), detailed notice of 14 October 2026, para 14.4–14.5 (rrb.indianrailways.gov.in)",
        url: "https://rrb.indianrailways.gov.in/-/image/1791999622770Final_CEN_07-2026_14.10.2026_English.pdf/examsDocuments",
      },
      {
        title: "RRB CEN No. 06/2026, NTPC (Graduate), detailed notice of 7 October 2026, para 14.4–14.5 (rrb.indianrailways.gov.in)",
        url: "https://rrb.indianrailways.gov.in/-/image/1791375679144CEN_06_2026_NTPC_G.pdf/examsDocuments",
      },
      {
        title: "RRB CEN No. 08/2026 (Station Master), detailed notice (rrb.indianrailways.gov.in)",
        url: "https://rrb.indianrailways.gov.in/-/image/1793016771817CEN_08_2026_StationMaster.pdf/examsDocuments",
      },
      {
        title: "RRB CEN No. 09/2026 (Isolated Categories), detailed notice of 5 November 2026 (rrb.indianrailways.gov.in)",
        url: "https://rrb.indianrailways.gov.in/-/image/1793953984257Detailed_CEN_09-2026_English_Version.pdf/examsDocuments",
      },
    ],
    lastChecked: "2026-11-14",
    recheckDue: "2027-01-14",
    keywords: [
      "rrb ntpc signature size",
      "rrb ntpc photo size 2026",
      "rrb signature 30 to 49 kb",
      "railway signature size kb",
      "rrb station master signature size",
    ],
  },
  {
    slug: "upsc-photo-signature-size",
    name: "UPSC",
    title: "UPSC Photo and Signature Size (Photo 20–200 KB, Triple Signature 20–100 KB)",
    metaTitle: "UPSC Photo & Signature Size (20–200 KB)",
    description:
      "Official UPSC rules: uploaded photo JPG 20–200 KB (face covering 75%) plus live photo, and triple signature JPG 20–100 KB. Resize free and private.",
    conductingBody: "Union Public Service Commission (UPSC)",
    group: "Civil services & teaching",
    related: ["tnpsc-group-4-photo-signature-size", "ibps-sbi-photo-signature-size", "ssc-cgl-photo-signature-size"],
    lastModified: "2026-12-31",
    summary:
      "UPSC applications need a passport-size photo, a live photo captured in the portal, and a triple signature: your signature written three times, one below the other, scanned as a single image.",
    uploads: [
      {
        id: "photo",
        label: "Passport-size photograph",
        minKb: 20,
        maxKb: 200,
        format: "JPG, file name “photo”",
        uploadable: true,
        rules: [
          "Your face must cover at least 75% (three-quarters) of the photo.",
          "Plain white background. Full face from the front, head in the centre, both ears visible, eyes open.",
          "Natural expression. No dark glasses, no uniform, no shadows on the face or background, hair not covering the eyes.",
          "Don't sign the photo.",
        ],
      },
      {
        id: "live-photo",
        label: "Live photograph",
        uploadable: false,
        rules: [
          "Mandatory. Captured in the portal through your device's webcam or by scanning a QR code with your phone.",
          "Matched against your uploaded passport photo. If they don't match, you can't continue the application.",
        ],
      },
      {
        id: "signature",
        label: "Triple signature",
        minKb: 20,
        maxKb: 100,
        format: "JPG, file name “signature”",
        dimensions: "350–500 pixels (as stated in the instructions)",
        uploadable: true,
        rules: [
          "Sign three times, one below the other, on plain white paper in black ink, with space between each.",
          "Scan all three in a single image: clear, sharp, well lit, upright, with no lines or colours on the paper.",
          "Signature files that don't meet the specification are rejected.",
        ],
      },
    ],
    notes: [
      "Some sites still quote a 20–300 KB photo limit. UPSC's current instructions say 20–200 KB.",
      "UPSC uses the same portal and instructions across its exams (Civil Services, NDA, CDS and others).",
    ],
    faqs: [
      {
        question: "What is the UPSC photo size?",
        answer:
          "A JPG between 20 KB and 200 KB named “photo”, with your face covering at least 75% of the image against a plain white background.",
      },
      {
        question: "What is the UPSC signature size in KB?",
        answer:
          "A JPG between 20 KB and 100 KB named “signature”. It is a triple signature: your signature written three times, one below the other, scanned as a single image.",
      },
      {
        question: "What is a triple signature for UPSC?",
        answer:
          "Your normal signature written three times, one below the other, on white paper in black ink, scanned as one JPG of 20–100 KB named “signature”.",
      },
      {
        question: "Why does UPSC need a live photo as well?",
        answer:
          "The live photo taken in the portal is matched against your uploaded passport photo. If they don't match, the application can't go ahead, so use a recent photo that looks like you now.",
      },
    ],
    sources: [
      {
        title: "UPSC: Instructions for uploading the photo & signature (upsconline.nic.in)",
        url: "https://upsconline.nic.in/candidate/resources/bzh30/login/upsc-candidates-portal/dist/assets/instruction-photo-signature-upload-upsc-CCLCIgId.pdf",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: ["upsc photo size", "upsc signature size", "upsc triple signature", "upsc photo 20 to 200 kb"],
  },
  {
    slug: "ibps-sbi-photo-signature-size",
    name: "IBPS & SBI bank exams",
    title: "IBPS & SBI Photo, Signature, Thumb Impression and Declaration Size",
    metaTitle: "IBPS & SBI Photo 20–50 KB, Signature & Thumb",
    description:
      "Official IBPS and SBI upload rules: photo 20–50 KB, signature 10–20 KB, left thumb 20–50 KB, declaration 50–100 KB. Resize each, free and private.",
    conductingBody: "Institute of Banking Personnel Selection (IBPS); SBI's 2026 recruitment form uses the same IBPS-hosted portal",
    group: "Banking & insurance",
    related: ["nicl-ao-photo-signature-size", "upsc-photo-signature-size", "tnpsc-group-4-photo-signature-size"],
    lastModified: "2026-12-31",
    summary:
      "IBPS bank applications and SBI's Junior Associates 2026 form (on the same IBPS-hosted portal) ask for four scanned images: photo, signature, left thumb impression and a handwritten declaration. You also capture a live photo. The portal won't let you continue until every file meets its size.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 20,
        maxKb: 50,
        format: "JPG/JPEG",
        dimensions: "200 × 230 pixels (preferred), 4.5 cm × 3.5 cm",
        exactWidth: 200,
        exactHeight: 230,
        uploadable: true,
        rules: [
          "Recent passport-style colour photo against a light, preferably white, background.",
          "Look straight at the camera with a relaxed face. No harsh shadows, squinting or red-eye.",
          "Caps, hats and dark glasses aren't allowed. Religious headwear is allowed if it doesn't cover the face.",
          "A live photo is also captured in the portal by webcam or phone.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        format: "JPG/JPEG",
        dimensions: "140 × 60 pixels (preferred)",
        exactWidth: 140,
        exactHeight: 60,
        uploadable: true,
        rules: ["Sign on white paper with a black ink pen.", "Not in CAPITAL LETTERS."],
      },
      {
        id: "thumb",
        label: "Left thumb impression",
        minKb: 20,
        maxKb: 50,
        format: "JPG/JPEG",
        dimensions: "240 × 240 pixels at 200 DPI (3 cm × 3 cm)",
        exactWidth: 240,
        exactHeight: 240,
        uploadable: true,
        rules: [
          "On white paper with black or blue ink.",
          "No left thumb? Use the right thumb (the notice lists further alternatives and says to state which finger was used).",
        ],
      },
      {
        id: "declaration",
        label: "Handwritten declaration",
        minKb: 50,
        maxKb: 100,
        format: "JPG/JPEG",
        dimensions: "800 × 400 pixels at 200 DPI (10 cm × 5 cm)",
        exactWidth: 800,
        exactHeight: 400,
        uploadable: true,
        rules: [
          "Written in English, in your own handwriting, on white paper with black ink. Not in CAPITAL LETTERS.",
          "Copy the exact wording from your notice. The IBPS Clerk 2026 text reads: “I, _______ (Name of the candidate), hereby declare that all the information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required.”",
          "The SBI 2026 version also asks for your date of birth and adds: “The signature, photograph and left thumb impression is of mine.”",
        ],
      },
    ],
    notes: [
      "The pixel sizes are “preferred”; the KB limits are what the portal checks. If forcing the exact pixel size makes a file fall below its minimum, keep it larger.",
      "Small images are the usual problem here: a tightly cropped signature can be under 10 KB even at top quality. Scan at 200 DPI as the notice suggests, and don't shrink it to tiny dimensions first.",
      "If your signature on the exam-day attendance sheet doesn't match the uploaded one, you can be disqualified.",
    ],
    faqs: [
      {
        question: "What is the IBPS photo and signature size?",
        answer:
          "Photo: JPG, 20–50 KB, 200 × 230 pixels preferred. Signature: JPG, 10–20 KB, 140 × 60 pixels preferred, black ink, not in capitals.",
      },
      {
        question: "What size is the left thumb impression and handwritten declaration?",
        answer:
          "Left thumb impression: JPG, 20–50 KB, 240 × 240 pixels at 200 DPI. Handwritten declaration: JPG, 50–100 KB, 800 × 400 pixels at 200 DPI, in English and not in capitals.",
      },
      {
        question: "What is the IBPS handwritten declaration size?",
        answer:
          "A JPG between 50 KB and 100 KB, 800 × 400 pixels at 200 DPI. Write it in English, in your own handwriting, in black ink on white paper, copying the exact wording from your notice — not in capital letters.",
      },
      {
        question: "What is the IBPS left thumb impression size?",
        answer:
          "A JPG between 20 KB and 50 KB, 240 × 240 pixels at 200 DPI, on white paper in black or blue ink. If you have no left thumb, the notice allows the right thumb and lists further alternatives.",
      },
      {
        question: "My signature is under 10 KB. What do I do?",
        answer:
          "Rescan it at 200 DPI or take a sharper, larger photo of it, and don't crop it to a tiny size. The tool on this page raises quality to reach the minimum where it can, and warns you if the image is simply too small.",
      },
    ],
    sources: [
      {
        title: "IBPS Clerk (CRP CSA-XVI) 2026 notification, Annexure IV: Guidelines for scanning and upload of documents (ibpsreg.ibps.in)",
        url: "https://ibpsreg.ibps.in/csaxvijul26/uploads/loadpdf.php?file=k7m5p%20fQ15erzczr19LP39WYoJS%20pdGTpaeV6Kqlcg%3D%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D",
      },
      {
        title: "SBI Junior Associates 2026, Annexure II: Guidelines for scanning and upload (ibpsreg.ibps.in)",
        url: "https://ibpsreg.ibps.in/sbijajul26/uploads/loadpdf.php?file=k7m5p%20fQ15e7vNTdwtPa1pucmdWyp5rXppSo3aRx&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: [
      "ibps photo signature size",
      "ibps thumb impression size",
      "ibps handwritten declaration size",
      "sbi clerk photo signature size",
    ],
  },
  {
    slug: "jee-main-photo-signature-size",
    name: "JEE Main 2027",
    title: "JEE Main 2027 Photo and Signature Size (Photo 10–200 KB, Signature 10–100 KB)",
    metaTitle: "JEE Main 2027 Photo & Signature Size (10–200 KB)",
    description:
      "Official JEE Main 2027 rules (NTA bulletin): photo JPG 10–200 KB, signature JPG 10–100 KB, plus a live photo. Resize both free and private.",
    conductingBody: "National Testing Agency (NTA)",
    group: "Entrance exams",
    related: ["neet-ug-photo-signature-size", "cuet-pg-photo-signature-size", "ctet-photo-signature-size"],
    cycleNote:
      "Session 1 applications have closed — City Intimation Slip on 30 December 2026, admit cards from 13 January 2027, exam on 20, 21, 22, 23, 24 and 28 January 2027. Session 2 applications run 5 January to 3 February 2027 (fee by 3 February), with a ₹500 late-fee window from 4 to 7 February and corrections from 8 to 10 February 2027, per the bulletin. The Session 2 window will also be notified separately through a Public Notice — check that notice for any change before applying.",
    lastModified: "2026-12-27",
    summary:
      "The JEE Main 2027 application asks for a live photo captured in the form, plus two uploaded images: a recent passport-size photo and your signature, both as JPG files. Your Class 10 certificate is uploaded as a PDF.",
    uploads: [
      {
        id: "photo",
        label: "Passport-size photograph",
        minKb: 10,
        maxKb: 200,
        format: "JPG/JPEG",
        uploadable: true,
        rules: [
          "Recent, in colour, against a white background.",
          "Your face, including the ears and without a mask, should fill 80% of the photo.",
          "Must be clearly legible.",
        ],
      },
      {
        id: "live-photo",
        label: "Live photograph",
        uploadable: false,
        rules: [
          "Captured in the form by switching on your camera or webcam. If your device has no webcam, scan the QR code with a phone or tablet.",
          "White background, good lighting, 80% face visible including the ears, no mask.",
          "You can retake it as many times as needed (NTA FAQ, question 48).",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 100,
        format: "JPG/JPEG",
        uploadable: true,
        rules: ["Must be clearly legible.", "Upload your own signature. Using someone else's is treated as unfair means."],
      },
    ],
    notes: [
      "Your Class 10 (or equivalent) certificate or mark sheet is uploaded as a PDF of 50–300 KB. Disability/UDID certificates, the certificate of physical limitation to write, and a non-Indian passport (for foreign nationals) use the same 50–300 KB PDF limit.",
      "Session 1 dates (bulletin): applications ran 24 October to 22 November 2026, late fee 23 to 26 November, corrections 27 to 29 November 2026. The City Intimation Slip is on 30 December 2026, admit cards from 13 January 2027, and the exam is on 20, 21, 22, 23, 24 and 28 January 2027.",
      "Session 2 dates (bulletin): online applications 5 January to 3 February 2027 (up to 11:50 PM), fee last date 3 February 2027, ₹500 late-fee window 4 to 7 February 2027, corrections 8 to 10 February 2027, City Intimation Slip 12 March 2027, admit cards 25 March 2027, exam on 2, 3, 4, 5, 6 and 7 April 2027. The Session 2 window will also be notified separately through a Public Notice — check that notice before applying.",
      "NTA has allowed a fresh application for Session 1 (public notice of 30 October 2026). If you start a new form, you must upload the photo, signature and documents again.",
      "NTA doesn't allow corrections to these uploads after the correction window closes, so check them before you submit.",
      "The rules match NTA's NEET (UG) 2026 bulletin: photo 10–200 KB, signature 10–100 KB.",
    ],
    faqs: [
      {
        question: "What is the JEE Main 2027 photo size?",
        answer:
          "A recent colour JPG between 10 KB and 200 KB, against a white background, with your face including the ears filling 80% of the photo.",
      },
      {
        question: "What is the JEE Main signature size?",
        answer: "A clearly legible JPG or JPEG between 10 KB and 100 KB, according to the JEE (Main) 2027 bulletin.",
      },
      {
        question: "Do I still need to upload a photo if JEE Main captures a live photo?",
        answer:
          "Yes. The bulletin asks for both: a live photo captured in the form and a scanned passport-size photo uploaded as a JPG.",
      },
      {
        question: "What size should the Class 10 certificate be?",
        answer:
          "A clearly legible PDF between 50 KB and 300 KB. The same 50–300 KB PDF limit applies to the disability/UDID certificate if you need one.",
      },
    ],
    sources: [
      {
        title: "NTA: Information Bulletin, JEE (Main) 2027, Step 2: Application Form (jeemain.nta.nic.in, 24 October 2026)",
        url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf",
      },
      {
        title: "NTA public notice: fresh application form for JEE (Main) 2027 Session 1 (30 October 2026)",
        url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610302102025182.pdf",
      },
      {
        title: "NTA: FAQs for JEE (Main) 2027 (13 November 2026)",
        url: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/11/202611131752745450.pdf",
      },
    ],
    lastChecked: "2026-12-27",
    keywords: ["jee main photo size", "jee main signature size", "jee main 2027 photo size", "jee mains photo 10 to 200 kb"],
  },
  {
    slug: "neet-ug-photo-signature-size",
    name: "NEET UG 2026",
    title: "NEET UG 2026 Photo, Signature and Thumb Impression Size",
    metaTitle: "NEET UG 2026 Photo Size 10–200 KB & Thumb",
    description:
      "Official NEET UG 2026 rules from the NTA bulletin: photo 10–200 KB, signature 10–100 KB, thumb and finger impressions. Resize them free and private.",
    conductingBody: "National Testing Agency (NTA)",
    group: "Entrance exams",
    related: ["jee-main-photo-signature-size", "cuet-pg-photo-signature-size", "ctet-photo-signature-size"],
    cycleNote: "The NEET UG 2026 cycle has finished, so the figures below are from the 2026 bulletin. NTA publishes a new bulletin each year (usually around February) \u2014 check the NEET 2027 bulletin before applying.",
    lastModified: "2026-12-31",
    summary:
      "The NEET UG 2026 application needed a live photo, a recent passport-size photo, a signature, and left and right hand finger and thumb impressions, all as JPG files.",
    uploads: [
      {
        id: "photo",
        label: "Passport-size photograph",
        minKb: 10,
        maxKb: 200,
        format: "JPG/JPEG",
        uploadable: true,
        rules: [
          "Taken after 1 January 2026.",
          "Colour or black and white. Your face (without a mask), including the ears, should fill 80% of the image, against a white background.",
          "A live photo is also captured during the form through your webcam or a QR code on your phone.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 100,
        format: "JPG/JPEG",
        uploadable: true,
        rules: ["Must be clearly legible."],
      },
      {
        id: "fingers",
        label: "Left and right hand finger and thumb impressions",
        minKb: 50,
        maxKb: 200,
        format: "JPG/JPEG",
        uploadable: true,
        rules: [
          "Unclear impressions are rejected.",
          "The bulletin gives two ranges in different sections (10–200 KB and 50–300 KB). The preset here aims for 50–200 KB, which satisfies both.",
        ],
      },
    ],
    notes: [
      "Many sites say the NEET signature must be 4–30 KB. The NEET (UG) 2026 bulletin says 10–100 KB.",
      "A postcard-size photo was not uploaded in 2026: the bulletin only asks you to keep 6–8 printed passport-size and 4–6 postcard-size (4×6 inch) colour photos.",
      "NTA doesn't allow correction of these uploads later, so check them before submitting.",
      "The 2026 cycle has finished. NTA publishes a new bulletin each year (usually around February), so check the NEET 2027 bulletin before applying.",
    ],
    faqs: [
      {
        question: "What is the NEET photo size?",
        answer:
          "A JPG between 10 KB and 200 KB, taken after 1 January 2026, with your face including ears filling 80% of the image against a white background.",
      },
      {
        question: "What is the NEET signature size?",
        answer: "A clearly legible JPG between 10 KB and 100 KB, according to the NEET (UG) 2026 bulletin.",
      },
      {
        question: "What is the NEET thumb impression size?",
        answer:
          "Left and right hand finger and thumb impressions are one JPG upload. The 2026 bulletin gives two ranges in different sections — 10–200 KB and 50–300 KB — so aim for 50–200 KB, which satisfies both. Unclear impressions are rejected.",
      },
      {
        question: "Do I need to upload a postcard-size photo for NEET?",
        answer:
          "Not for 2026. The bulletin asks you to upload a passport-size photo and capture a live photo, and to keep printed passport- and postcard-size copies for later.",
      },
    ],
    sources: [
      {
        title: "NTA: Information Bulletin NEET (UG)-2026 (neet.nta.nic.in)",
        url: "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: ["neet photo size", "neet signature size", "neet thumb impression size", "neet ug 2026 photo size"],
  },
  {
    slug: "ctet-photo-signature-size",
    name: "CTET",
    title: "CTET Photo and Signature Size (Photo 10–100 KB, Signature 3–30 KB)",
    metaTitle: "CTET Photo & Signature Size (10–100 KB)",
    description:
      "Official CTET rules from the CBSE bulletin: photo JPG 10–100 KB (3.5 × 4.5 cm), signature JPG 3–30 KB (3.5 × 1.5 cm). Resize both free and private.",
    conductingBody: "Central Board of Secondary Education (CBSE)",
    group: "Civil services & teaching",
    related: ["tnpsc-group-4-photo-signature-size", "neet-ug-photo-signature-size", "keam-photo-signature-size"],
    cycleNote: "These rules are from the CTET September 2026 bulletin, whose application windows have closed. CBSE publishes a new bulletin for each edition \u2014 check the next one when it is out.",
    lastModified: "2026-12-21",
    summary:
      "CTET asks for two scanned images, both mandatory and both JPG: your latest photo (10–100 KB) and your signature (3–30 KB). There's no live photo capture.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 10,
        maxKb: 100,
        format: "JPG/JPEG",
        dimensions: "3.5 cm (width) × 4.5 cm (height)",
        exactWidth: 413,
        exactHeight: 531,
        uploadable: true,
        rules: [
          "Use your latest photo. It is matched against you at the exam centre.",
          "If the photo or signature on your e-admit card differs from your confirmation page, contact the CTET Unit straight away.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 3,
        maxKb: 30,
        format: "JPG/JPEG",
        dimensions: "3.5 cm (length) × 1.5 cm (height)",
        exactWidth: 413,
        exactHeight: 177,
        uploadable: true,
        rules: ["Scan your own signature.", "Keep it within the 3.5 × 1.5 cm shape: wide and short."],
      },
    ],
    notes: [
      "These rules are from the bulletin for CTET September 2026 (the 22nd edition), whose application windows have closed. CBSE publishes a new bulletin for each edition, so check the next one when it's out.",
      "CTET's limits are smaller than most exams: the signature can't be over 30 KB, and the photo can't be over 100 KB.",
      "Print the confirmation page after paying the fee and keep it. CBSE offers one online correction window per edition for details such as name and category, and no changes are accepted after it closes.",
    ],
    faqs: [
      {
        question: "What is the CTET photo size?",
        answer: "A JPG or JPEG between 10 KB and 100 KB, with dimensions of 3.5 cm wide by 4.5 cm high.",
      },
      {
        question: "What is the CTET signature size?",
        answer: "A JPG or JPEG between 3 KB and 30 KB, with dimensions of 3.5 cm long by 1.5 cm high.",
      },
      {
        question: "Does CTET capture a live photo?",
        answer:
          "Not according to the September 2026 bulletin. You upload a scanned photo and signature, and the photo is matched against you at the exam centre.",
      },
    ],
    sources: [
      {
        title: "CBSE: Information Bulletin, CTET September 2026, section 2(c) “Online Uploading of Scanned Images” (ctet.nic.in)",
        url: "https://cdnbbsr.s3waas.gov.in/s3443dec3062d0286986e21dc0631734c9/uploads/2026/05/202605111250310617.pdf",
      },
    ],
    lastChecked: "2026-12-21",
    keywords: ["ctet photo size", "ctet signature size", "ctet photo 10 to 100 kb", "ctet signature 3 to 30 kb"],
  },
  {
    slug: "keam-photo-signature-size",
    name: "KEAM 2026",
    title: "KEAM 2026 Photo and Signature Size (150 × 200 px, 1–100 KB)",
    metaTitle: "KEAM 2026 Photo & Signature Size (1–100 KB)",
    description:
      "Official KEAM 2026 rules from CEE Kerala: photo 150 × 200 pixels and signature 150 × 100 pixels, both JPG of 1–100 KB. Reduce the file size free and private.",
    conductingBody: "Commissioner for Entrance Examinations (CEE), Kerala",
    group: "Entrance exams",
    related: ["jee-main-photo-signature-size", "neet-ug-photo-signature-size", "tnpsc-group-4-photo-signature-size"],
    cycleNote: "The KEAM 2026 application cycle has ended. CEE Kerala publishes new guidelines for each year \u2014 check the next prospectus before applying.",
    lastModified: "2026-12-20",
    summary:
      "The KEAM 2026 application asked for two JPG images, a photograph and a signature, each between 1 KB and 100 KB and each at an exact pixel size. Certificates are uploaded separately as PDFs.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 1,
        maxKb: 100,
        format: "JPG/JPEG",
        dimensions: "150 pixels wide × 200 pixels high",
        exactWidth: 150,
        exactHeight: 200,
        uploadable: true,
        rules: [
          "In colour, against a light background (white is preferred).",
          "Passport-size format showing the front view of the full face and shoulders, with the face straight and in the centre.",
          "The guidelines say it must be taken in a professional studio and that a photo taken with a mobile phone or tablet is not accepted.",
          "A photo with a mask, cap or dark glasses is rejected.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 1,
        maxKb: 100,
        format: "JPG/JPEG",
        dimensions: "150 pixels wide × 100 pixels high",
        exactWidth: 150,
        exactHeight: 100,
        uploadable: true,
        rules: [
          "Sign on a plain white sheet with black or blue ink, clearly.",
          "Scan it and crop around the signature. Do not upload the full sheet.",
        ],
      },
    ],
    notes: [
      "The tool on this page makes the exact pixel sizes (150 × 200 photo, 150 × 100 signature) and the KB size together, centre-cropping to the right shape.",
      "Certificates (nationality, Class X, nativity, date of birth, and any claim proofs) are uploaded as PDF files, each under 500 KB.",
      "Once you finish the upload step, the images can't be changed, so check them on screen first.",
      "These rules are from the KEAM 2026 upload guidelines. The 2026 application cycle has ended (profile checks closed on 21 March 2026). CEE Kerala publishes new guidelines for each year, so check the next prospectus before applying.",
    ],
    faqs: [
      {
        question: "What is the KEAM photo size?",
        answer:
          "A JPG of 150 pixels wide by 200 pixels high, with a file size between 1 KB and 100 KB, per the KEAM 2026 upload guidelines.",
      },
      {
        question: "What is the KEAM signature size?",
        answer:
          "A JPG of 150 pixels wide by 100 pixels high, between 1 KB and 100 KB. Sign in black or blue ink on plain white paper and crop around the signature.",
      },
      {
        question: "Is a mobile phone photo accepted for KEAM?",
        answer:
          "The 2026 guidelines say the photograph must be taken in a professional studio and that a photo taken with a mobile phone or tablet is not accepted.",
      },
      {
        question: "What size should KEAM certificates be?",
        answer: "Certificates are uploaded as PDFs, in colour, and each file must be under 500 KB.",
      },
    ],
    sources: [
      {
        title: "CEE Kerala: KEAM 2026 guidelines for uploading photograph, signature and certificates (cee.kerala.gov.in)",
        url: "https://cee.kerala.gov.in/keamonline2026/pdf/howtoupload.pdf",
      },
    ],
    lastChecked: "2026-12-13",
    keywords: ["keam photo size", "keam signature size", "keam 2026 photo size", "keam photo 150x200"],
  },
  {
    slug: "rrb-group-d-photo-signature-size",
    name: "RRB Group D",
    title: "RRB Group D Photo and Signature Size (Photo 50–100 KB, Signature 30–50 KB)",
    metaTitle: "RRB Group D Photo & Signature Size (50–100 KB)",
    description:
      "Official RRB Group D Level 1 rules: photo JPEG 50–100 KB, 320 × 240 px; signature 30–50 KB, 140 × 60 px. Resize both free, privately, in your browser.",
    conductingBody: "Railway Recruitment Boards (RRBs)",
    group: "SSC & Railways",
    related: ["rrb-ntpc-photo-signature-size", "ssc-chsl-photo-signature-size", "ssc-cgl-photo-signature-size"],
    cycleNote: "These rules are from CEN 08/2024, whose application window closed on 22 February 2025. A new CEN will have its own notice \u2014 check its limits before applying.",
    lastModified: "2026-12-31",
    summary:
      "The Group D (Level 1) application under CEN 08/2024 asked for a colour photograph of 50–100 KB and a signature of 30–50 KB, both as JPEG. Group D limits differ from RRB NTPC, so don't reuse files made for NTPC.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 50,
        maxKb: 100,
        format: "JPEG, minimum 100 DPI",
        dimensions: "35 mm × 45 mm or 320 × 240 pixels",
        uploadable: true,
        rules: [
          "Colour passport photo against a white or light background, in a non-white dress (dark preferred).",
          "Taken in a professional studio, no more than two months before the last date to apply. Mobile photos and selfies may lead to rejection.",
          "Front view without cap, hat, sunglasses or dark glasses. If you wear glasses, there must be no glare and your eyes must be clearly visible.",
          "The face should fill at least 50% of the photo. The photo must be free of signature, name, date or other marks.",
          "PwBD candidates upload a passport photo under the same rules, not the full-body photo from the disability certificate.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 30,
        maxKb: 50,
        format: "JPEG, minimum 100 DPI",
        dimensions: "50 mm × 20 mm or 140 × 60 pixels (preferred)",
        exactWidth: 140,
        exactHeight: 60,
        uploadable: true,
        rules: [
          "Sign on white paper with a black ink pen only.",
          "Running handwriting, not block or capital letters.",
          "The whole signature must be visible in the centre of its box in the online form.",
        ],
      },
    ],
    notes: [
      "The notice also asks for an SC/ST certificate as a PDF of up to 500 KB, only from candidates requesting a free train travel pass.",
      "Keep at least 12 copies of the photograph you uploaded. They are needed for document verification and the medical test.",
      "The signature at the exam and document verification must match the one in the application. A mismatch can cancel candidature.",
      "These rules come from CEN 08/2024, whose application window closed on 22 February 2025. A new CEN will have its own notice, so check its limits before applying.",
      "The tool on this page changes file size in KB. Set the pixel sizes separately in an image editor.",
    ],
    faqs: [
      {
        question: "What is the RRB Group D photo size?",
        answer:
          "A colour JPEG between 50 KB and 100 KB, 35 mm × 45 mm or 320 × 240 pixels, at a minimum of 100 DPI, according to CEN 08/2024.",
      },
      {
        question: "What is the RRB Group D signature size?",
        answer:
          "A JPEG between 30 KB and 50 KB, 50 mm × 20 mm or 140 × 60 pixels (preferred), signed in black ink in running handwriting.",
      },
      {
        question: "Can I use my RRB NTPC photo and signature for Group D?",
        answer:
          "Check the file sizes first. The Group D notice asks for a 50–100 KB photo and a 30–50 KB signature, so files made to another exam's limits may be rejected.",
      },
      {
        question: "Is a selfie accepted for RRB Group D?",
        answer:
          "The notice says the photo must be taken in a professional studio and that mobile photos and self-composed portraits may result in rejection.",
      },
    ],
    sources: [
      {
        title: "Indian Railways: Detailed CEN No. 08/2024, para on mandatory scanned documents (RRB official site)",
        url: "https://cdnbbsr.s3waas.gov.in/s33837a451cd0abc5ce4069304c5442c87/uploads/2025/02/20250228877559478.pdf",
      },
    ],
    lastChecked: "2026-12-13",
    recheckDue: "2027-01-13",
    keywords: ["rrb group d photo size", "rrb group d signature size", "rrb group d photo 50 to 100 kb", "group d signature 30 to 50 kb"],
  },
  {
    slug: "nicl-ao-photo-signature-size",
    name: "NICL AO 2026",
    title: "NICL AO 2026 Photo, Signature, Thumb and Declaration Size",
    metaTitle: "NICL AO 2026 Photo & Signature Size (20–50 KB)",
    description:
      "Official NICL AO 2026-27 rules: photo 20–50 KB, signature 10–20 KB, left thumb 20–50 KB, handwritten declaration 50–100 KB. Resize free and private.",
    conductingBody: "National Insurance Company Limited (NICL)",
    group: "Banking & insurance",
    related: ["ibps-sbi-photo-signature-size", "upsc-photo-signature-size", "tnpsc-group-4-photo-signature-size"],
    cycleNote: "Registration for NICL AO 2026-27 closed on 28 October 2026. NICL publishes a new advertisement for each recruitment \u2014 check the next one.",
    lastModified: "2026-12-20",
    summary:
      "The NICL Administrative Officer (Scale I) application needed four JPG images: a photograph, a signature, a left thumb impression and a handwritten declaration. A live photo is also captured during the form.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 20,
        maxKb: 50,
        format: "JPG/JPEG",
        dimensions: "200 × 230 pixels (preferred), 4.5 cm × 3.5 cm",
        exactWidth: 200,
        exactHeight: 230,
        uploadable: true,
        rules: [
          "A recent passport-style colour picture against a light background, white preferred.",
          "Look straight at the camera. No caps, hats or dark glasses. Religious headwear is allowed if it does not cover the face.",
          "If you wear glasses, there must be no reflections and your eyes must be clearly visible.",
          "A live photo is also captured through a webcam or by scanning a QR code with your phone.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        format: "JPG/JPEG",
        dimensions: "140 × 60 pixels (preferred)",
        exactWidth: 140,
        exactHeight: 60,
        uploadable: true,
        rules: ["Sign on white paper with a black ink pen.", "Capital letters are not accepted."],
      },
      {
        id: "thumb",
        label: "Left thumb impression",
        minKb: 20,
        maxKb: 50,
        format: "JPG/JPEG",
        dimensions: "240 × 240 pixels at 200 DPI (3 cm × 3 cm)",
        exactWidth: 240,
        exactHeight: 240,
        uploadable: true,
        rules: [
          "On white paper with black or blue ink. It must be properly scanned and not smudged.",
          "If you have no left thumb, use the right thumb.",
        ],
      },
      {
        id: "declaration",
        label: "Handwritten declaration",
        minKb: 50,
        maxKb: 100,
        format: "JPG/JPEG",
        dimensions: "800 × 400 pixels at 200 DPI (10 cm × 5 cm)",
        exactWidth: 800,
        exactHeight: 400,
        uploadable: true,
        rules: [
          "Written by you, in English, in black ink on white paper, and not in capital letters.",
          "Text: “I, ___ (Name of the candidate), hereby declare that all information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required.”",
          "A declaration written by someone else, or in another language, makes the application invalid.",
        ],
      },
    ],
    notes: [
      "If your signature at the exam or on the call letter doesn't match the uploaded one, you can be disqualified.",
      "Your application is not registered until the left thumb impression and handwritten declaration are uploaded as specified.",
      "These rules are from the detailed advertisement for 321 Administrative Officers (2026-27). Registration ran from 8 to 28 October 2026 and the Phase I exam was on 17 November 2026. NICL publishes a new advertisement for each recruitment, so check the next one.",
      "The tool on this page changes file size in KB. Set the pixel sizes separately in an image editor.",
    ],
    faqs: [
      {
        question: "What is the NICL AO photo size?",
        answer:
          "A JPG between 20 KB and 50 KB, 200 × 230 pixels (preferred), according to the 2026-27 advertisement.",
      },
      {
        question: "What is the NICL AO signature size?",
        answer: "A JPG between 10 KB and 20 KB, 140 × 60 pixels (preferred), signed in black ink and not in capital letters.",
      },
      {
        question: "What size is the NICL left thumb impression and declaration?",
        answer:
          "The left thumb impression is a JPG of 20–50 KB (240 × 240 pixels at 200 DPI). The handwritten declaration is a JPG of 50–100 KB (800 × 400 pixels at 200 DPI).",
      },
      {
        question: "Is a live photo needed for NICL AO?",
        answer:
          "Yes. Besides the uploaded photo, you capture a live photo with a webcam or by scanning a QR code with your mobile phone.",
      },
    ],
    sources: [
      {
        title: "NICL: Detailed advertisement, Recruitment of 321 Administrative Officers (Scale I) 2026-27, section C (nationalinsurance.nic.co.in)",
        url: "https://nationalinsurance.nic.co.in/sites/default/files/2026-10/NICL%20AO%20Recruitment%20Advertisment%202026-27_0.pdf",
      },
    ],
    lastChecked: "2026-12-13",
    recheckDue: "2027-01-13",
    keywords: ["nicl ao photo size", "nicl ao signature size", "nicl ao 2026 photo size", "nicl ao declaration size"],
  },
  {
    slug: "tnpsc-group-4-photo-signature-size",
    name: "TNPSC Group 4",
    title: "TNPSC Group 4 Photo and Signature Size (Photo 20–50 KB, Signature 10–20 KB)",
    metaTitle: "TNPSC Group 4 Photo & Signature Size (20–50 KB)",
    description:
      "Official TNPSC Group 4 rules (Notification 11/2026): photo 130 × 170 px, 20–50 KB with name and date strip; signature 10–20 KB. Resize free and private.",
    conductingBody: "Tamil Nadu Public Service Commission (TNPSC)",
    group: "State exams",
    related: ["upsc-photo-signature-size", "ctet-photo-signature-size", "keam-photo-signature-size"],
    cycleNote: "Applications under Notification 11/2026 closed on 5 November 2026 and the exam is on 10 January 2027. Confirm the limits in the next TNPSC notification.",
    lastModified: "2026-12-20",
    summary:
      "TNPSC Group IV (Combined Civil Services Examination IV) needs a studio photo with your name and date printed under it (20–50 KB) and a signature in a 6 × 2 cm box (10–20 KB), both saved as JPG at 200 DPI.",
    uploads: [
      {
        id: "photo",
        label: "Photograph",
        minKb: 20,
        maxKb: 50,
        format: "JPG, saved as Photograph.jpg, 200 DPI",
        dimensions: "3.5 cm × 4.5 cm (130 × 170 pixels), including a 1.5 cm (55 pixel) strip for name and date",
        exactWidth: 130,
        exactHeight: 170,
        uploadable: true,
        rules: [
          "Colour, passport size, white background, taken in a photo studio on or after the date of the notification.",
          "Frontal view showing both ears and part of the neck.",
          "Your name and the date of photography must be printed at the bottom. Of the 4.5 cm height, the face takes 3.0 cm (115 pixels) and the name and date strip 1.5 cm (55 pixels).",
          "Cellphone photos, selfies, photocopies, and photos taken at functions, tourist places or against plants or buildings must not be uploaded.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 20,
        format: "JPG, saved as Signature.jpg, 200 DPI",
        dimensions: "6.0 cm × 2.0 cm box (230 × 75 pixels)",
        exactWidth: 230,
        exactHeight: 75,
        uploadable: true,
        rules: [
          "Draw a 6.0 × 2.0 cm box on white paper and sign inside it with a blue or black ink pen.",
          "Scan at 200 DPI and crop to show only the box with the signature.",
        ],
      },
    ],
    notes: [
      "The notice says the photo must have been taken within the last 3 months for the one-time registration, and on or after the notification date for each application.",
      "Unclear images, or ones in the wrong size, dimensions or format, can lead to rejection of the application after due process.",
      "If you want to change the photo or signature in an application, use the edit option to upload them again and save before you submit.",
      "These rules are from Notification No. 11/2026 dated 6 October 2026. The application window closed on 5 November 2026 and the exam is on 10 January 2027. TNPSC publishes a separate notice for each recruitment, so confirm the limits in the next one.",
      "The tool on this page changes file size in KB. Set the pixel sizes separately in an image editor.",
    ],
    faqs: [
      {
        question: "What is the TNPSC Group 4 photo size?",
        answer:
          "A JPG between 20 KB and 50 KB, 3.5 cm × 4.5 cm (130 × 170 pixels) at 200 DPI, with your name and the date of photography printed in a 1.5 cm strip at the bottom.",
      },
      {
        question: "What is the TNPSC Group 4 signature size?",
        answer:
          "A JPG between 10 KB and 20 KB, cropped from a 6.0 × 2.0 cm box (230 × 75 pixels) and scanned at 200 DPI.",
      },
      {
        question: "Does the TNPSC photo need a name and date?",
        answer:
          "Yes. The notice says the candidate's name and the date of photography must be printed at the bottom of the photograph.",
      },
      {
        question: "Can I upload a selfie to TNPSC?",
        answer:
          "No. The notice says photographs taken using cellular phones, selfies and photocopies should not be uploaded.",
      },
    ],
    sources: [
      {
        title: "TNPSC: Notification No. 11/2026, Combined Civil Services Examination IV, sections 2.2 and 3.3 to 3.5",
        url: "https://d1cmkr5tdoeyjk.cloudfront.net/tnpsc/PIY0000001/notification/CCSE+_Group_IV_English_2026.pdf",
      },
    ],
    lastChecked: "2026-12-13",
    recheckDue: "2027-01-13",
    keywords: ["tnpsc group 4 photo size", "tnpsc signature size", "tnpsc photo 20 to 50 kb", "tnpsc group 4 signature 10 to 20 kb"],
  },
  {
    slug: "cuet-pg-photo-signature-size",
    name: "CUET PG 2027",
    title: "CUET PG 2027 Photo and Signature Size (Photo 10–200 KB, Signature 10–50 KB)",
    metaTitle: "CUET PG 2027 Photo & Signature Size (10–200 KB)",
    description:
      "Official CUET PG 2027 rules (NTA bulletin): photo JPG 10–200 KB, signature JPG 10–50 KB, plus a live photo. Resize both free and private.",
    conductingBody: "National Testing Agency (NTA)",
    group: "Entrance exams",
    related: ["jee-main-photo-signature-size", "neet-ug-photo-signature-size", "ctet-photo-signature-size"],
    cycleNote:
      "Applications are open: online registration runs 21 December 2026 to 11 January 2027 (up to 11:50 PM), with a ₹500 late-fee window from 12 to 15 January 2027 and corrections from 16 to 18 January 2027. Exam city intimation is on 10 February 2027, admit cards from 23 February 2027, and the exam starts on 2 March 2027. NTA labels these dates tentative — check the CUET (PG) page on nta.gov.in before applying.",
    lastModified: "2026-12-29",
    summary:
      "The CUET (PG) 2027 application asks for a live photo captured in the form, plus two uploaded images: a recent passport-size photo and your signature, both as JPG files. Disability/UDID certificates, where applicable, are uploaded as PDFs.",
    uploads: [
      {
        id: "photo",
        label: "Passport-size photograph",
        minKb: 10,
        maxKb: 200,
        format: "JPG/JPEG",
        uploadable: true,
        rules: [
          "Recent, in colour, against a white background.",
          "Your face, including the ears and without a mask, should fill 80% of the photo.",
          "Must be clearly legible.",
        ],
      },
      {
        id: "live-photo",
        label: "Live photograph",
        uploadable: false,
        rules: [
          "Captured in the form by switching on your camera or webcam. If your device has no webcam, scan the QR code with a phone or tablet.",
          "White background, proper lighting, 80% face visible including the ears, no mask.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 10,
        maxKb: 50,
        format: "JPG/JPEG",
        uploadable: true,
        rules: [
          "Must be clearly legible.",
          "Upload your own signature. Using someone else's is treated as unfair means.",
        ],
      },
    ],
    notes: [
      "Dates (NTA public notice of 21 December 2026, all tentative): registration 21 December 2026 to 11 January 2027 (up to 11:50 PM), fee last date 11 January 2027, ₹500 late-fee window 12 to 15 January 2027, corrections 16 to 18 January 2027, exam city intimation 10 February 2027, admit cards 23 February 2027, exam from 2 March 2027 (90 minutes per paper).",
      "The disability/UDID certificate, where applicable, is a clearly legible PDF of 50–300 KB. The certificate of physical limitation to write, if applicable, uses the same 50–300 KB PDF limit.",
      "Some guides quote a signature size of 4–30 KB. The CUET (PG) 2027 bulletin (Step 2) says 10–50 KB, so a file under 10 KB is below the bulletin minimum. Aiming for 10–30 KB satisfies the bulletin and the older quoted range too.",
      "The bulletin states no pixel dimensions for the photo or signature — file size, format and the 80% face framing are the rules. Pixel figures on other websites are their own presets, not NTA's.",
      "Corrections are allowed only in the fields NTA enables during the correction window, and no correction facility is given after it closes, so check your uploads before you submit.",
    ],
    faqs: [
      {
        question: "What is the CUET PG 2027 photo size?",
        answer:
          "A recent colour JPG between 10 KB and 200 KB, against a white background, with your face including the ears filling 80% of the photo. A live photo is also captured in the form.",
      },
      {
        question: "What is the CUET PG 2027 signature size?",
        answer:
          "A clearly legible JPG or JPEG between 10 KB and 50 KB, according to the CUET (PG) 2027 bulletin. Aiming for 10–30 KB also satisfies the 4–30 KB range some older guides quote.",
      },
      {
        question: "Do I still need to upload a photo if CUET PG captures a live photo?",
        answer:
          "Yes. The bulletin asks for both: a live photo captured in the form and a scanned passport-size photo uploaded as a JPG.",
      },
      {
        question: "What pixel size does CUET PG require?",
        answer:
          "The bulletin does not state pixel dimensions. Keep the JPG between 10 KB and 200 KB with your face, including ears, filling 80% of the frame against a white background.",
      },
      {
        question: "When does CUET PG 2027 registration close?",
        answer:
          "11 January 2027 at 11:50 PM, with a ₹500 late-fee window from 12 to 15 January 2027 and corrections from 16 to 18 January 2027. NTA calls these dates tentative.",
      },
    ],
    sources: [
      {
        title: "NTA public notice: Inviting Online Application Forms for CUET (PG) 2027 (21 December 2026)",
        url: "https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf",
      },
      {
        title: "NTA: Information Bulletin, CUET (PG) 2027, Important Information and Dates at a Glance and Step 2 (nta.gov.in)",
        url: "https://nta.gov.in/uploads/CUET_PG_Information_Bulletin_db3ff863f3.pdf",
      },
    ],
    lastChecked: "2026-12-29",
    recheckDue: "2027-01-11",
    keywords: ["cuet pg photo size", "cuet pg signature size", "cuet pg 2027 photo size", "cuet photo 10 to 200 kb"],
  },
  {
    slug: "up-police-constable-photo-signature-size",
    name: "UP Police Constable 2026",
    title: "UP Police Constable 2026 Photo and Signature Size (Signature 30–50 KB)",
    metaTitle: "UP Police Signature Size 30–50 KB, Live Photo",
    description:
      "Official UP Police Constable 2026 rules: photo is captured live; signature must be 140 × 60 px, JPG 30–50 KB. Resize it free, privately, in your browser.",
    conductingBody: "Uttar Pradesh Police Recruitment and Promotion Board (UPPRPB)",
    group: "State exams",
    related: ["ssc-cgl-photo-signature-size", "rrb-ntpc-photo-signature-size", "tnpsc-group-4-photo-signature-size"],
    cycleNote: "Applications are open: online application and fee payment run 11 December 2026 to 10 January 2027, fee adjustment until 13 January 2027. One Time Registration (OTR) is mandatory before applying.",
    lastModified: "2027-01-01",
    summary:
      "For UP Police Constable (Civil Police and equivalent posts) direct recruitment 2026 you do not upload a photo: a real-time (live) photograph is taken in the application form. The only image you upload is your signature, a JPG/JPEG of 140 × 60 pixels (signed in a 50 mm × 20 mm box) between 30 KB and 50 KB.",
    uploads: [
      {
        id: "photo",
        label: "Photograph (live)",
        uploadable: false,
        rules: [
          "Taken in real time in the application form through a web camera or another device that can capture it while you fill the form. You cannot upload an existing photo.",
          "No cap. Your face must not be covered by anything — mask, hair, cloth, shadow or jewellery.",
          "If you wear glasses, there must be no reflection or glare on them; your eyes must be clearly visible.",
          "The live photo must not be blurred or over-bright, and you must not wear any uniform while it is taken — an application with a uniform photo is not accepted.",
          "If your live photo does not match your Aadhaar photograph, you must fill the declaration about it in the online application form.",
        ],
      },
      {
        id: "signature",
        label: "Signature",
        minKb: 30,
        maxKb: 50,
        format: "JPG/JPEG",
        dimensions: "50 mm × 20 mm box, or 140 × 60 pixels",
        exactWidth: 140,
        exactHeight: 60,
        uploadable: true,
        rules: [
          "Sign with a black ink pen on white paper, inside a box of 50 mm × 20 mm.",
          "Running letters only — not block letters.",
          "The signature must be your own, nobody else's.",
        ],
      },
    ],
    notes: [
      "30 KB is a high minimum for a 140 × 60 pixel signature: a clean, tightly cropped signature saved as a normal JPG is often far smaller, so it gets rejected for being too light, not too heavy. Start from a large, sharp scan or phone photo and do not shrink it first; aim for the middle of the 30–50 KB band.",
      "Do not wear a uniform at any stage of the recruitment process, including the written exam — the notice says a candidate in uniform will not be allowed to take part.",
      "One Time Registration (OTR) is mandatory before applying. Educational, reservation and other certificates are uploaded through DigiLocker.",
      "These rules are from notice No. PRPB-B (Constable Cadre)-18/2026 dated 10 December 2026 (2,060 Civil Police and 894 Special Security Force posts), paras 5.7–5.8. Check any corrigendum on uppbpb.gov.in before submitting.",
    ],
    faqs: [
      {
        question: "What is the UP Police Constable 2026 signature size?",
        answer:
          "A JPG or JPEG between 30 KB and 50 KB, 140 × 60 pixels (signed in a 50 mm × 20 mm box on white paper with a black ink pen, in running letters), per para 5.8 of the 10 December 2026 notice.",
      },
      {
        question: "Do I need to upload a photo for UP Police Constable 2026?",
        answer:
          "No. Para 5.7 of the notice says a real-time (live) photograph is taken in the application form through a web camera or another device. Only the signature is uploaded as a file.",
      },
      {
        question: "My UP Police signature is under 30 KB. What do I do?",
        answer:
          "Use a bigger original: scan the signature at a higher resolution or take a sharp, close phone photo, and do not crop it to a tiny size first. The tool on this page raises quality to reach 30 KB where it can, and warns you if the image is too small to get there.",
      },
      {
        question: "Can I wear a uniform in the UP Police live photo?",
        answer:
          "No. The notice says you must not wear any uniform while the live photo is taken, and an application with a uniform photo is not accepted. No uniform at the written exam either.",
      },
      {
        question: "What is the last date to apply for UP Police Constable 2026?",
        answer:
          "Online applications and fee payment run from 11 December 2026 to 10 January 2027, with fee adjustment until 13 January 2027. One Time Registration (OTR) is mandatory before applying.",
      },
    ],
    sources: [
      {
        title: "UPPRPB notice No. PRPB-B (Constable Cadre)-18/2026, Constable Civil Police and equivalent posts direct recruitment 2026, 10 December 2026, paras 2, 5.7–5.8 (uppbpb.gov.in)",
        url: "https://uppbpb.gov.in/FilesUploaded/Notice/Notice_Constable_2026eb1b9005-fc79-4111-bc25-4b935dc60727.pdf",
      },
    ],
    lastChecked: "2027-01-01",
    recheckDue: "2027-01-10",
    keywords: ["up police signature size", "up police constable photo signature size", "up police signature 30 to 50 kb", "upprpb signature size"],
  },
];

export function getAvailableExams(): Exam[] {
  return EXAMS;
}

export function getExamBySlug(slug: string): Exam | undefined {
  return EXAMS.find((e) => e.slug === slug);
}

export function getExamRoutes(): string[] {
  return EXAMS.map((e) => `/exams/${e.slug}`);
}

/** "10–20 KB" for an upload with limits, else null. */
export function sizeRange(u: ExamUpload): string | null {
  if (u.maxKb === undefined) return null;
  return u.minKb ? `${u.minKb}–${u.maxKb} KB` : `up to ${u.maxKb} KB`;
}

/** Hub groups in display order, each with its exams in registry order. */
export const EXAM_GROUPS: { name: string; blurb: string }[] = [
  {
    name: "SSC & Railways",
    blurb: "SSC and RRB now capture your photo live in the form; the signature file is the part candidates get wrong, especially the minimum KB.",
  },
  {
    name: "Banking & insurance",
    blurb: "Bank and insurance forms ask for four scans — photo, signature, left thumb impression and a handwritten declaration — and the portal checks every file size.",
  },
  {
    name: "Entrance exams",
    blurb: "NTA and state entrance forms combine an uploaded passport photo with a live capture; check which cycle's bulletin your figures come from.",
  },
  {
    name: "Civil services & teaching",
    blurb: "UPSC's triple signature and CTET's unusually small limits catch candidates out; both are spelled out from the official instructions.",
  },
  {
    name: "State exams",
    blurb: "State commissions set their own rules, including details like a name-and-date strip on the photo.",
  },
];

export function getExamsByGroup(): { name: string; blurb: string; exams: Exam[] }[] {
  return EXAM_GROUPS.map((g) => ({ ...g, exams: EXAMS.filter((e) => e.group === g.name) })).filter(
    (g) => g.exams.length > 0,
  );
}

/** Curated sibling exams for internal linking, in the order listed on the exam. */
export function getRelatedExams(exam: Exam): Exam[] {
  return exam.related
    .map((slug) => getExamBySlug(slug))
    .filter((e): e is Exam => e !== undefined && e.slug !== exam.slug);
}
