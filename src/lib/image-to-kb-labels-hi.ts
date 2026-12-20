/**
 * Hindi strings for the ImageToKb widget, shared by the Hindi compress-to-KB
 * page and the Hindi signature cleaner. Drafted Hindi — new copy needs native
 * review before merge, like any Hindi copy on this site.
 */
import type { ImageToKbLabels } from "@/components/tools/ImageToKb";

// NOTE: labels added for batch/paste/presets and Batch 1b (checklist, padding,
// camera) are drafted Hindi and need native review before merge.
export const HINDI_IMAGE_TO_KB_LABELS: ImageToKbLabels = {
  errNotImage: "कृपया कोई इमेज फ़ाइल चुनें (JPG, PNG या WebP)।",
  errHeic: "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge:
    "यह फ़ाइल {mb} MB से बड़ी है, जो फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत ज़्यादा है। पहले इसे छोटा करें या दोबारा एक्सपोर्ट करें, फिर कोशिश करें।",
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। इमेज की कोई दूसरी कॉपी चुनकर देखें।",
  errTooBig: "इस फ़ोटो को बहुत छोटा किए बिना {kb} KB से कम नहीं किया जा सका। थोड़ी बड़ी साइज़ सीमा चुनकर देखें।",
  errGeneric: "कुछ गड़बड़ हो गई। कोई दूसरी फ़ोटो चुनकर देखें।",
  dropPrompt: "फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "फ़ोटो चुनें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से इमेज पेस्ट भी कर सकते हैं।",
  batchHint: "एक साथ {max} इमेज तक चुन सकते हैं — वे आपके डिवाइस पर एक-एक करके प्रोसेस होती हैं।",
  errTooMany: "सिर्फ़ पहली {max} इमेज रखी गई हैं। बाकी को दूसरे बैच में प्रोसेस करें।",
  filesSelected: "{n} इमेज चुनी गईं",
  presetLabel: "फ़ॉर्म प्रीसेट (ज़रूरी नहीं)",
  presetNone: "कोई प्रीसेट नहीं — साइज़ मैं खुद तय करूँगा/करूँगी",
  presetRules: "आधिकारिक नियम",
  maxSize: "ज़्यादा से ज़्यादा फ़ाइल साइज़",
  customSize: "अपना साइज़ KB में",
  errRange: "5 से 5000 KB के बीच का साइज़ डालें।",
  maxWidth: "ज़्यादा से ज़्यादा चौड़ाई, पिक्सल में (ज़रूरी नहीं)",
  maxWidthHint: "सिर्फ़ तब भरें जब फ़ॉर्म में पिक्सल साइज़ भी तय हो।",
  maxWidthPlaceholder: "जैसे 600",
  working: "काम चल रहा है…",
  makeUnder: "{kb} KB से कम करें",
  makeUnderAll: "सभी {n} को {kb} KB से कम करें",
  resultAlt: "छोटी की गई फ़ोटो",
  originalAlt: "आपकी मूल इमेज",
  belowMinBefore: "⚠ यह फ़ाइल",
  belowMinAfter:
    " की है, जो {min} KB की न्यूनतम सीमा से कम है, इसलिए पोर्टल इसे अस्वीकार कर सकता है। फ़ोटो इतनी छोटी है कि इसे बढ़ाया नहीं जा सकता: बड़ी फ़ोटो लें या ज़्यादा रेज़ोल्यूशन (कम से कम 200 dpi) पर स्कैन करें, फिर दोबारा कोशिश करें।",
  belowMinShort: "⚠ {min} KB की न्यूनतम सीमा से कम — पोर्टल इसे अस्वीकार कर सकता है। बड़ी इमेज से शुरू करें।",
  done: "हो गया:",
  allowed: "(सीमा {min}–{max} KB)",
  limit: "(सीमा {max} KB)",
  dims: "{w} × {h} पिक्सल · JPG क्वालिटी {q}%",
  original: "मूल फ़ाइल: {size}",
  alreadyUnder: " — यह पहले से ही सीमा के अंदर थी।",
  download: "JPG डाउनलोड करें",
  downloadZip: "सभी {n} ZIP में डाउनलोड करें",
  footnote:
    "नतीजा हमेशा JPG फ़ाइल होता है, जिसे लगभग हर फ़ॉर्म स्वीकार करता है। साइज़ में 1 KB = 1,000 बाइट गिना जाता है, ताकि फ़ाइल उन पोर्टल पर भी सीमा के अंदर रहे जो 1 KB = 1,024 बाइट मानते हैं। ब्राउज़र में दोबारा बनने से EXIF और लोकेशन जानकारी भी हट जाती है।",
  // Batch 1b labels below are drafted Hindi — native review needed before merge.
  takePhoto: "फ़ोटो लें",
  checklistTitle: "फ़ॉर्म के नियमों से जाँच",
  checkSize: "फ़ाइल साइज़ {size} (सीमा {min}–{max} KB)",
  checkSizeNoMin: "फ़ाइल साइज़ {size} ({max} KB तक)",
  checkDimensions: "साइज़ {w} × {h} पिक्सल (ज़रूरी {ew} × {eh} पिक्सल)",
  checkFormat: "फ़ॉर्मेट JPG",
  pass: "सही",
  fail: "गलत",
  padButton: "फ़ाइल को {min} KB न्यूनतम तक बढ़ाएँ (पैडिंग)",
  padDisclosure:
    "पैडिंग JPG के अंदर खाली डेटा जोड़ती है ताकि पोर्टल साइज़ स्वीकार कर ले। असली इमेज — पिक्सल, साइज़ और क्वालिटी — बिल्कुल नहीं बदलती। यह आपकी पसंद है और सिर्फ़ बटन दबाने पर होता है।",
  paddedNote: "आपके कहने पर पैडिंग जोड़ी गई; इमेज नहीं बदली।",
  exactNote:
    "इस फ़ॉर्म में ठीक {w} × {h} पिक्सल चाहिए। नीचे इमेज को अपने हिसाब से फ्रेम करें, या फ्रेम किए बिना बीच का हिस्सा इस्तेमाल होगा — खींचकर बिगाड़ा किसी हाल में नहीं जाएगा।",
  // Manual-crop labels below are drafted Hindi — native review needed before merge.
  crop: {
    title: "इमेज फ्रेम करें (ज़रूरी नहीं)",
    hint: "खींचकर हिलाएँ, दो उँगलियों से या स्लाइडर से ज़ूम करें। फ्रेम न करें तो बीच का हिस्सा इस्तेमाल होगा, पहले की तरह।",
    zoom: "ज़ूम",
    rotateLeft: "बाएँ घुमाएँ",
    rotateRight: "दाएँ घुमाएँ",
    reset: "फ्रेम फिर से सेट करें",
    frameLabel: "क्रॉप फ्रेम। खींचकर हिलाएँ, तीर वाली कुंजियों से थोड़ा-थोड़ा हिलाएँ, प्लस-माइनस से ज़ूम करें।",
  },
};
