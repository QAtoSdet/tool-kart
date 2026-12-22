/**
 * Labels for the white-background photo tool, English + Hindi.
 * Hindi is drafted, NOT native-reviewed — flagged for Vikas (21 Dec 2026).
 * Loanword register on tools per PR #23 (फ़ोटो, ब्रश, डाउनलोड…),
 * with पृष्ठभूमि as the house term where a full word reads better.
 */
import type { BackgroundChoice } from "./white-background";

export interface WhiteBgLabels {
  step1: string;
  dropPrompt: string;
  choose: string;
  takePhoto: string;
  pasteHint: string;
  different: string;
  background: string;
  backgrounds: Record<BackgroundChoice, string>;
  backgroundHint: string;
  sensitivity: string;
  sensitivityHint: string;
  feather: string;
  featherHint: string;
  brush: string;
  brushErase: string;
  brushRestore: string;
  brushOff: string;
  brushSize: string;
  brushHint: string;
  brushKeyboard: string;
  undo: string;
  resetMask: string;
  compare: string;
  before: string;
  after: string;
  working: string;
  qualityWarn: string;
  downloadJpg: string;
  downloadPng: string;
  step2: string;
  step2Hint: string;
  shareSettings: string;
  linkCopied: string;
  copyFailed: string;
  errHeic: string;
  errTooLarge: string;
  errEmpty: string;
  errNotImage: string;
  errProcess: string;
  previewAlt: string;
  tipsHeading: string;
  tips: string[];
}

export const ENGLISH_WHITE_BG_LABELS: WhiteBgLabels = {
  step1: "1. Add your photo",
  dropPrompt: "Drag & drop your photo here, or",
  choose: "Choose photo",
  takePhoto: "Take photo",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac). Nothing uploads — the background is changed on your device.",
  different: "Use a different photo",
  background: "New background",
  backgrounds: {
    white: "White (exam forms)",
    "light-grey": "Light grey",
    "light-blue": "Light blue",
    transparent: "Transparent (PNG)",
  },
  backgroundHint:
    "White is what exam notices ask for. Light grey/blue are for general use — only use them if your notice or studio allows a coloured background.",
  sensitivity: "Background removal strength",
  sensitivityHint: "Higher removes more of the old background. Too high can eat into hair, light clothes or glasses — check the edges.",
  feather: "Edge softness",
  featherHint: "Higher blends the edge into the new background so it looks less cut out.",
  brush: "Fix edges with brush",
  brushErase: "Erase (more background)",
  brushRestore: "Restore (bring back subject)",
  brushOff: "Brush off — compare",
  brushSize: "Brush size",
  brushHint: "Paint on the photo: erase leftover background, or restore hair/clothes the tool removed. Undo steps back.",
  brushKeyboard: "Keyboard: focus the photo, move the brush ring with arrow keys (Shift for fine steps), press Space to paint, + / − for brush size.",
  undo: "Undo",
  resetMask: "Reset removal",
  compare: "Before / after — drag to compare",
  before: "Before",
  after: "After",
  working: "Working…",
  qualityWarn:
    "Very little background was found. The photo may have a busy background, or you may be touching the edges. Try higher strength, stand against a plainer wall, or fix edges with the brush.",
  downloadJpg: "Download JPG (full size)",
  downloadPng: "Download PNG (full size)",
  step2: "2. Crop and resize for your form",
  step2Hint:
    "Pick your exam preset, frame your face with the guide, then make the JPG. The checklist confirms KB size, pixels and format before you upload. The CTET preset is exactly 35 × 45 mm (413 × 531 px) — the passport size; for a print sheet use the passport-size photo maker.",
  shareSettings: "Copy settings link",
  linkCopied: "Settings link copied (settings only — never your photo).",
  copyFailed: "Copy failed — your browser blocked clipboard access.",
  errHeic:
    "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to “Most Compatible” and retake it.",
  errTooLarge: "That file is too large to process safely on a phone. Shrink or re-export it first.",
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy.",
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errProcess: "Could not process the image. Try a different photo.",
  previewAlt: "Your photo with the new background",
  tipsHeading: "For a clean white background",
  tips: [
    "Stand in front of a plain wall or curtain, a step away from it, in even light — this tool works best when the old background is one fairly even colour.",
    "Busy backgrounds, flyaway hair, transparent glasses and white clothes against a white wall are the hard cases: check edges at full size and fix them with the brush, or retake against a plainer background.",
    "Only the background changes — your face is never retouched, reshaped or beautified. Keep it that way: edited faces can be rejected, and live-photo exams compare against your ID.",
    "Check your notice before submitting: most exam notices ask for a plain white background, recent photo, face filling most of the frame — and some (SSC, RRB) capture the photo live instead of accepting an upload.",
  ],
};

// Drafted Hindi, NOT native-reviewed.
export const HINDI_WHITE_BG_LABELS: WhiteBgLabels = {
  step1: "1. अपनी फ़ोटो डालें",
  dropPrompt: "अपनी फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "फ़ोटो चुनें",
  takePhoto: "फ़ोटो लें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से फ़ोटो पेस्ट भी कर सकते हैं। कुछ अपलोड नहीं होता — पृष्ठभूमि आपके डिवाइस पर ही बदलती है।",
  different: "दूसरी फ़ोटो इस्तेमाल करें",
  background: "नई पृष्ठभूमि",
  backgrounds: {
    white: "सफ़ेद (परीक्षा फ़ॉर्म)",
    "light-grey": "हल्का ग्रे",
    "light-blue": "हल्का नीला",
    transparent: "पारदर्शी (PNG)",
  },
  backgroundHint:
    "परीक्षा नोटिस में सफ़ेद पृष्ठभूमि ही माँगी जाती है। हल्का ग्रे/नीला आम इस्तेमाल के लिए है — तभी इस्तेमाल करें जब आपका नोटिस या स्टूडियो रंगीन पृष्ठभूमि की इजाज़त दे।",
  sensitivity: "हटाने की तीव्रता",
  sensitivityHint: "ज़्यादा रखने से पुरानी पृष्ठभूमि ज़्यादा हटती है। बहुत ज़्यादा रखने से बाल, हल्के कपड़े या चश्मा कट सकता है — किनारे जाँच लें।",
  feather: "किनारे की कोमलता",
  featherHint: "ज़्यादा रखने से किनारा नई पृष्ठभूमि में घुल जाता है और कटा हुआ नहीं लगता।",
  brush: "ब्रश से किनारे ठीक करें",
  brushErase: "और पृष्ठभूमि मिटाएँ",
  brushRestore: "वापस लाएँ (व्यक्ति लौटाएँ)",
  brushOff: "ब्रश बंद — तुलना करें",
  brushSize: "ब्रश साइज़",
  brushHint: "फ़ोटो पर पेंट करें: बची हुई पृष्ठभूमि मिटाएँ, या कटे बाल/कपड़े वापस लाएँ। Undo से एक कदम पीछे जाएँ।",
  brushKeyboard: "कीबोर्ड: फ़ोटो पर फ़ोकस करें, तीर कुंजियों से ब्रश घेरा घुमाएँ (छोटे कदम के लिए Shift), पेंट के लिए Space दबाएँ, ब्रश साइज़ के लिए + / −।",
  undo: "Undo (वापस)",
  resetMask: "हटाना रीसेट करें",
  compare: "पहले / बाद — खींचकर तुलना करें",
  before: "पहले",
  after: "बाद",
  working: "काम हो रहा है…",
  qualityWarn:
    "बहुत कम पृष्ठभूमि मिली। फ़ोटो की पृष्ठभूमि व्यस्त हो सकती है, या हो सकता है आप किनारों को छू रहे हों। तीव्रता बढ़ाएँ, सादी दीवार के सामने खड़े हों, या ब्रश से किनारे ठीक करें।",
  downloadJpg: "JPG डाउनलोड करें (पूरी साइज़)",
  downloadPng: "PNG डाउनलोड करें (पूरी साइज़)",
  step2: "2. अपने फ़ॉर्म के लिए क्रॉप और साइज़ बदलें",
  step2Hint:
    "अपनी परीक्षा का प्रीसेट चुनें, गाइड से चेहरा फ्रेम करें, फिर JPG बनाएँ। अपलोड से पहले जाँच-सूची KB साइज़, पिक्सल और फ़ॉर्मेट की पुष्टि करती है। CTET प्रीसेट ठीक 35 × 45 mm (413 × 531 पिक्सल) है — यही पासपोर्ट साइज़ है; प्रिंट शीट के लिए पासपोर्ट साइज़ फ़ोटो मेकर इस्तेमाल करें।",
  shareSettings: "सेटिंग लिंक कॉपी करें",
  linkCopied: "सेटिंग लिंक कॉपी हो गया (सिर्फ़ सेटिंग — आपकी फ़ोटो कभी नहीं)।",
  copyFailed: "कॉपी नहीं हो सका — ब्राउज़र ने क्लिपबोर्ड रोका।",
  errHeic:
    "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge: "यह फ़ाइल फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत बड़ी है। पहले इसे छोटा करें।",
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। दूसरी कॉपी चुनकर देखें।",
  errNotImage: "कृपया कोई फ़ोटो फ़ाइल चुनें (JPG, PNG या WebP)।",
  errProcess: "फ़ोटो प्रोसेस नहीं हो सकी। दूसरी फ़ोटो चुनकर देखें।",
  previewAlt: "नई पृष्ठभूमि के साथ आपकी फ़ोटो",
  tipsHeading: "साफ़ सफ़ेद पृष्ठभूमि के लिए",
  tips: [
    "सादी दीवार या पर्दे के सामने, उससे एक कदम दूर, बराबर रोशनी में खड़े हों — यह टूल तब सबसे अच्छा काम करता है जब पुरानी पृष्ठभूमि एक ही रंग की हो।",
    "व्यस्त पृष्ठभूमि, उड़ते बाल, पारदर्शी चश्मा और सफ़ेद दीवार के सामने सफ़ेद कपड़े मुश्किल मामले हैं: किनारे पूरी साइज़ में जाँचें और ब्रश से ठीक करें, या सादी पृष्ठभूमि के सामने दोबारा फ़ोटो लें।",
    "सिर्फ़ पृष्ठभूमि बदलती है — आपका चेहरा कभी नहीं बदला, सुधारा या सुंदर नहीं बनाया जाता। ऐसा ही रखें: बदला हुआ चेहरा अस्वीकार हो सकता है, और लाइव-फ़ोटो परीक्षाओं में आपकी ID से मिलान होता है।",
    "जमा करने से पहले अपना नोटिस जाँचें: ज़्यादातर परीक्षा नोटिस में सादी सफ़ेद पृष्ठभूमि, हाल की फ़ोटो और फ्रेम में बड़ा चेहरा माँगा जाता है — और कुछ परीक्षाएँ (SSC, RRB) अपलोड की जगह लाइव फ़ोटो लेती हैं।",
  ],
};
