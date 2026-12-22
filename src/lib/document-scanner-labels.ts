/**
 * Labels for the document scanner, English + Hindi.
 * Hindi is drafted, NOT native-reviewed — flagged for Vikas (21 Dec 2026).
 * Loanword register on tools per PR #23 (स्कैनर, कैमरा, पेज, कॉर्नर, PDF…).
 */

export interface ScannerLabels {
  addPages: string;
  useCamera: string;
  takePhoto: string;
  capture: string;
  closeCamera: string;
  cameraError: string;
  dropHint: string;
  pagesHeading: (n: number) => string;
  pageN: (n: number) => string;
  detected: string;
  manualCorners: string;
  editPage: string;
  moveUp: string;
  moveDown: string;
  deletePage: string;
  replacePage: string;
  rotatePage: string;
  dragCorners: string;
  resetCorners: string;
  autoDetect: string;
  cornerLabel: (name: string) => string;
  cornerNames: [string, string, string, string];
  modeHeading: string;
  modes: Record<"colour" | "grey" | "bw" | "magic", string>;
  brightness: string;
  contrast: string;
  applyToAll: string;
  outputHeading: string;
  pageSize: string;
  pageSizes: Record<"a4" | "letter" | "original", string>;
  dpi: string;
  margin: string;
  targetKb: string;
  noTarget: string;
  makePdf: string;
  working: string;
  downloadPdf: string;
  downloadJpgsZip: string;
  downloadJpg: (n: number) => string;
  pdfReady: (pages: number, kb: number) => string;
  targetMet: (kb: number, target: number) => string;
  targetMissed: (kb: number, target: number) => string;
  qualityHintBlur: string;
  qualityHintGlare: string;
  qualityHintDark: string;
  tipsHeading: string;
  tips: string[];
  shareSettings: string;
  linkCopied: string;
  copyFailed: string;
  tooManyPages: (max: number) => string;
  fileTooBig: (name: string) => string;
  notImage: (name: string) => string;
  heicError: (name: string) => string;
  genericError: string;
  previewAlt: (n: number) => string;
  sourceAlt: (n: number) => string;
}

export const ENGLISH_SCANNER_LABELS: ScannerLabels = {
  addPages: "Add pages (photos)",
  useCamera: "Use camera",
  takePhoto: "Take photo",
  capture: "Capture page",
  closeCamera: "Close camera",
  cameraError:
    "Camera could not start here (permission or browser support). Use “Take photo” or add photos instead.",
  dropHint: "Drop document photos here, or paste (Ctrl+V) — JPG, PNG, HEIC. Nothing uploads.",
  pagesHeading: (n) => `Pages (${n})`,
  pageN: (n) => `Page ${n}`,
  detected: "Corners found automatically — check them",
  manualCorners: "Corners not found — drag them onto the paper edges",
  editPage: "Edit",
  moveUp: "Move page up",
  moveDown: "Move page down",
  deletePage: "Delete page",
  replacePage: "Retake / replace",
  rotatePage: "Rotate 90°",
  dragCorners: "Drag the four corners onto the paper edges. The magnifier shows where you are.",
  resetCorners: "Reset corners",
  autoDetect: "Auto-detect again",
  cornerLabel: (name) => `${name} corner — arrow keys move it`,
  cornerNames: ["Top-left", "Top-right", "Bottom-right", "Bottom-left"],
  modeHeading: "Enhance",
  modes: {
    colour: "Colour",
    grey: "Greyscale",
    bw: "Black & white",
    magic: "Magic (whiten)",
  },
  brightness: "Brightness",
  contrast: "Contrast",
  applyToAll: "Apply this enhance to all pages",
  outputHeading: "Output",
  pageSize: "PDF page size",
  pageSizes: { a4: "A4", letter: "Letter", original: "Original ratio" },
  dpi: "Resolution",
  margin: "Margin (mm)",
  targetKb: "PDF size target",
  noTarget: "Best quality",
  makePdf: "Make PDF",
  working: "Working…",
  downloadPdf: "Download PDF",
  downloadJpgsZip: "Download JPGs (ZIP)",
  downloadJpg: (n) => `JPG page ${n}`,
  pdfReady: (pages, kb) => `PDF ready — ${pages} page${pages === 1 ? "" : "s"}, ${kb} KB.`,
  targetMet: (kb, target) => `Under your ${target} KB target (${kb} KB).`,
  targetMissed: (kb, target) =>
    `Could not get under ${target} KB without destroying readability — smallest result is ${kb} KB. Try black & white mode, fewer pages per file, or a lower resolution.`,
  qualityHintBlur: "This page looks blurry — hold steady, tap to focus, and retake if text is soft.",
  qualityHintGlare: "Bright glare spots detected — tilt the paper or move away from direct light.",
  qualityHintDark: "This page looks dark — add light; shadows hurt readability and file size.",
  tipsHeading: "For a clean scan",
  tips: [
    "Put the paper on a darker table or cloth — corners are found automatically when paper and surface contrast.",
    "Fill the frame, keep the phone parallel to the paper, and avoid your own shadow.",
    "Black & white mode gives the smallest, crispest files for printed text; use Colour for stamps, photos and ID cards.",
    "This scanner straightens and cleans the image only — it does not read text (no OCR).",
  ],
  shareSettings: "Copy settings link",
  linkCopied: "Settings link copied (settings only — never your pages).",
  copyFailed: "Copy failed — your browser blocked clipboard access.",
  tooManyPages: (max) => `At most ${max} pages per scan — extra pages were skipped.`,
  fileTooBig: (name) => `“${name}” is over 25 MB and was skipped.`,
  notImage: (name) => `“${name}” is not an image and was skipped.`,
  heicError: (name) => `“${name}” (HEIC) could not be decoded on this device and was skipped.`,
  genericError: "Something went wrong while scanning. Try a smaller photo.",
  previewAlt: (n) => `Scanned preview of page ${n}`,
  sourceAlt: (n) => `Original photo of page ${n} with corner handles`,
};

// Drafted Hindi, NOT native-reviewed.
export const HINDI_SCANNER_LABELS: ScannerLabels = {
  addPages: "पेज जोड़ें (फ़ोटो)",
  useCamera: "कैमरा इस्तेमाल करें",
  takePhoto: "फ़ोटो लें",
  capture: "पेज कैप्चर करें",
  closeCamera: "कैमरा बंद करें",
  cameraError:
    "यहाँ कैमरा शुरू नहीं हो सका (परमिशन या ब्राउज़र सपोर्ट)। “फ़ोटो लें” इस्तेमाल करें या फ़ोटो जोड़ें।",
  dropHint: "दस्तावेज़ की फ़ोटो यहाँ छोड़ें, या पेस्ट करें (Ctrl+V) — JPG, PNG, HEIC। कुछ अपलोड नहीं होता।",
  pagesHeading: (n) => `पेज (${n})`,
  pageN: (n) => `पेज ${n}`,
  detected: "कॉर्नर अपने-आप मिल गए — जाँच लें",
  manualCorners: "कॉर्नर नहीं मिले — उन्हें काग़ज़ के किनारों पर खींचें",
  editPage: "बदलें",
  moveUp: "पेज ऊपर ले जाएँ",
  moveDown: "पेज नीचे ले जाएँ",
  deletePage: "पेज हटाएँ",
  replacePage: "फिर से लें / बदलकर रखें",
  rotatePage: "90° घुमाएँ",
  dragCorners: "चारों कॉर्नर काग़ज़ के किनारों पर खींचें। मैग्निफ़ायर दिखाता है कि आप कहाँ हैं।",
  resetCorners: "कॉर्नर रीसेट करें",
  autoDetect: "फिर से ऑटो-डिटेक्ट करें",
  cornerLabel: (name) => `${name} कॉर्नर — तीर वाली कुंजियों से हिलाएँ`,
  cornerNames: ["ऊपर-बायाँ", "ऊपर-दायाँ", "नीचे-दायाँ", "नीचे-बायाँ"],
  modeHeading: "बेहतर बनाएँ (Enhance)",
  modes: {
    colour: "कलर",
    grey: "ग्रे",
    bw: "ब्लैक एंड व्हाइट",
    magic: "मैजिक (सफ़ेद करें, रंग रखें)",
  },
  brightness: "ब्राइटनेस",
  contrast: "कॉन्ट्रास्ट",
  applyToAll: "सभी पेजों को इसी तरह बेहतर बनाएँ",
  outputHeading: "आउटपुट",
  pageSize: "PDF पेज साइज़",
  pageSizes: { a4: "A4", letter: "Letter", original: "असली अनुपात" },
  dpi: "रेज़ोल्यूशन",
  margin: "मार्जिन (mm)",
  targetKb: "PDF साइज़ टारगेट",
  noTarget: "सबसे अच्छी क्वालिटी",
  makePdf: "PDF बनाएँ",
  working: "काम हो रहा है…",
  downloadPdf: "PDF डाउनलोड करें",
  downloadJpgsZip: "JPG डाउनलोड करें (ZIP)",
  downloadJpg: (n) => `JPG पेज ${n}`,
  pdfReady: (pages, kb) => `PDF तैयार है — ${pages} पेज, ${kb} KB।`,
  targetMet: (kb, target) => `आपके ${target} KB टारगेट से नीचे है (${kb} KB)।`,
  targetMissed: (kb, target) =>
    `पढ़ने लायक रखते हुए ${target} KB से नीचे नहीं हो सका — सबसे छोटा नतीजा ${kb} KB है। ब्लैक एंड व्हाइट मोड, कम पेज, या कम रेज़ोल्यूशन आज़माएँ।`,
  qualityHintBlur: "यह पेज धुंधला लग रहा है — फ़ोन स्थिर रखें, फ़ोकस के लिए टैप करें, ज़रूरत हो तो फिर से लें।",
  qualityHintGlare: "तेज़ चमक दिख रही है — काग़ज़ थोड़ा तिरछा करें या सीधी रोशनी से हटें।",
  qualityHintDark: "यह पेज गहरा लग रहा है — रोशनी बढ़ाएँ; परछाई से पढ़ना मुश्किल होता है।",
  tipsHeading: "साफ़ स्कैन के लिए",
  tips: [
    "काग़ज़ गहरे रंग की मेज़ या कपड़े पर रखें — काग़ज़ और सतह में फ़र्क़ हो तो कॉर्नर अपने-आप मिल जाते हैं।",
    "काग़ज़ फ्रेम में भरें, फ़ोन काग़ज़ के समानांतर रखें और अपनी परछाई से बचें।",
    "छपे टेक्स्ट के लिए ब्लैक एंड व्हाइट मोड सबसे छोटी और साफ़ फ़ाइल देता है; मोहर, फ़ोटो और ID कार्ड के लिए कलर इस्तेमाल करें।",
    "यह स्कैनर सिर्फ़ इमेज सीधी और साफ़ करता है — टेक्स्ट नहीं पढ़ता (OCR नहीं है)।",
  ],
  shareSettings: "सेटिंग लिंक कॉपी करें",
  linkCopied: "सेटिंग लिंक कॉपी हो गया (सिर्फ़ सेटिंग — आपके पेज कभी नहीं)।",
  copyFailed: "कॉपी नहीं हो सका — ब्राउज़र ने क्लिपबोर्ड रोका।",
  tooManyPages: (max) => `एक स्कैन में ज़्यादा से ज़्यादा ${max} पेज — बाकी पेज छोड़ दिए गए।`,
  fileTooBig: (name) => `“${name}” 25 MB से बड़ी है, छोड़ दी गई।`,
  notImage: (name) => `“${name}” इमेज नहीं है, छोड़ दी गई।`,
  heicError: (name) => `“${name}” (HEIC) इस डिवाइस पर नहीं खुल सकी, छोड़ दी गई।`,
  genericError: "स्कैन करते समय कुछ गड़बड़ हुई। छोटी फ़ोटो आज़माएँ।",
  previewAlt: (n) => `पेज ${n} का स्कैन प्रीव्यू`,
  sourceAlt: (n) => `पेज ${n} की असली फ़ोटो, कॉर्नर हैंडल के साथ`,
};
