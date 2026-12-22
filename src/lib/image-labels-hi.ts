/**
 * Hindi widget labels for the image compressor and format converter.
 * Drafted Hindi under Vikas's standing approval (20 Dec 2026) — NOT native-reviewed.
 */
import type { CompressorLabels } from "@/components/tools/ImageCompressor";
import type { ConverterLabels } from "@/components/tools/ImageFormatConverter";
import { HINDI_IMAGE_TO_KB_LABELS } from "@/lib/image-to-kb-labels-hi";

export const HINDI_COMPRESSOR_LABELS: CompressorLabels = {
  dropPrompt: "फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "फ़ोटो चुनें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से फ़ोटो पेस्ट भी कर सकते हैं।",
  errHeic: "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge: (mb) =>
    `यह फ़ाइल ${mb} MB से बड़ी है, जो फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत ज़्यादा है। पहले इसे छोटा करें या दोबारा एक्सपोर्ट करें, फिर कोशिश करें।`,
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। फ़ोटो की कोई दूसरी कॉपी चुनकर देखें।",
  errNotImage: "कृपया कोई फ़ोटो फ़ाइल चुनें (JPG, PNG या WebP)।",
  errOpen: "यह फ़ोटो खुल नहीं सकी। शायद यह खराब है — कोई दूसरी कॉपी चुनकर देखें।",
  outputFormat: "आउटपुट फ़ॉर्मेट",
  quality: (pct) => `क्वालिटी: ${pct}%`,
  pngLossless: "PNG lossless होता है; क्वालिटी लागू नहीं होती।",
  resizeBy: "साइज़ कैसे बदलें",
  resizeModes: {
    "max-width": "ज़्यादा से ज़्यादा चौड़ाई (अनुपात वही रहेगा)",
    exact: "ठीक पिक्सल में",
    percent: "प्रतिशत (%) में",
    physical: "सेंटीमीटर / मिलीमीटर में",
  },
  maxWidth: "ज़्यादा से ज़्यादा चौड़ाई (px)",
  maxWidthHint: "मूल साइज़ रखना हो तो खाली छोड़ें।",
  maxWidthPlaceholder: "जैसे 1280",
  widthPx: "चौड़ाई (px)",
  heightPx: "ऊँचाई (px)",
  keepAspect: "चौड़ाई-ऊँचाई अनुपात बनाए रखें",
  exactNote:
    "अगर तय चौड़ाई × ऊँचाई का अनुपात आपकी फ़ोटो से अलग है, तो नीचे फ्रेम करें या बीच का हिस्सा इस्तेमाल होगा — खींचकर बिगाड़ा किसी हाल में नहीं जाएगा।",
  percentLabel: "नई साइज़ (मूल का %)",
  percentHint: (w, h) => `इससे यह ${w} × ${h} px हो जाएगी।`,
  width: "चौड़ाई",
  height: "ऊँचाई",
  unit: "इकाई",
  inches: "इंच",
  dpi: "रेज़ोल्यूशन (DPI)",
  physicalHint: (w, h) => `यह ${w} × ${h} पिक्सल होगा। नीचे फ्रेम करें या बीच का हिस्सा इस्तेमाल होगा, खींचकर नहीं बिगाड़ा जाएगा।`,
  physicalPrompt: "पिक्सल साइज़ देखने के लिए चौड़ाई, ऊँचाई और DPI डालें।",
  dpiNote: "सेंटीमीटर माँगने वाले ज़्यादातर फ़ॉर्म 200–300 DPI स्वीकार करते हैं।",
  cropShape: "क्रॉप साइज़ (वैकल्पिक)",
  cropShapeHint: "नीचे फ्रेम का साइज़ तय कर देता है। जब फ़ॉर्म में पासपोर्ट या चौकोर आकार चाहिए हो तब उपयोगी।",
  cropShapes: {
    none: "कोई क्रॉप नहीं — पूरी फ़ोटो रखें",
    passport: "पासपोर्ट फ़ोटो (3.5 × 4.5 cm साइज़)",
    square: "चौकोर (1:1)",
    wide: "चौड़ा (16:9)",
    signature: "हस्ताक्षर पट्टी (चौड़ी और छोटी)",
  },
  invalidSize: "छोटा करने से पहले ऊपर सही साइज़ डालें।",
  compressing: "छोटा हो रहा है…",
  compress: "फ़ोटो छोटा करें",
  original: "मूल फ़ोटो",
  compressed: "छोटी की गई फ़ोटो",
  reducedBefore: "साइज़ घटा",
  reducedAfter: (from, to) => ` — ${from} से ${to}।`,
  notSmaller: (size) =>
    `आउटपुट (${size}) छोटा नहीं हुआ। कम क्वालिटी, छोटी साइज़ या दूसरा फ़ॉर्मेट आज़माएँ।`,
  download: "डाउनलोड करें",
  crop: HINDI_IMAGE_TO_KB_LABELS.crop,
};

export const HINDI_CONVERTER_LABELS: ConverterLabels = {
  dropPrompt: "JPG, PNG, WebP या HEIC फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "फ़ोटो चुनें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से फ़ोटो पेस्ट भी कर सकते हैं।",
  errHeic: "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge: (mb) =>
    `यह फ़ाइल ${mb} MB से बड़ी है, जो फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत ज़्यादा है। पहले इसे छोटा करें या दोबारा एक्सपोर्ट करें, फिर कोशिश करें।`,
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। फ़ोटो की कोई दूसरी कॉपी चुनकर देखें।",
  errNotImage: "कृपया JPG, PNG, WebP या HEIC फ़ोटो चुनें।",
  errOpen: "यह फ़ोटो खुल नहीं सकी। शायद यह खराब है — कोई दूसरी कॉपी चुनकर देखें।",
  convertTo: "किस फ़ॉर्मेट में बदलें",
  sameAsOriginal: " (मूल जैसा ही)",
  quality: (pct) => `क्वालिटी: ${pct}%`,
  pngLossless: "PNG lossless होता है; क्वालिटी लागू नहीं होती।",
  qualityHint: "कम क्वालिटी से फ़ाइल छोटी होती है। 85–92% पर आमतौर पर फ़र्क दिखता नहीं।",
  converting: "बदल रहा है…",
  convert: "फ़ोटो बदलें",
  original: "मूल फ़ोटो",
  convertedTo: (f) => `${f} में बदली गई फ़ोटो`,
  convertedNote: (f, pct) =>
    `फ़ोटो के पिक्सल साइज़ बदले बिना ${f} में बदल दिया गया${pct !== null ? `, ${pct}% क्वालिटी पर` : ""}।`,
  sameSize: (size) => `नई फ़ाइल का साइज़ मूल फ़ाइल के लगभग बराबर है (${size})।`,
  smallerBefore: "नई फ़ाइल",
  smallerWord: "छोटी",
  smallerAfter: (from, to) => ` है (${from} → ${to})।`,
  largerNote: (from, to) =>
    `नई फ़ाइल मूल से बड़ी है (${from} → ${to})। कुछ बदलावों में यह सामान्य है, जैसे screenshot को JPG या फ़ोटो को PNG बनाना। छोटा करने के लिए WebP या`,
  compressorLink: "इमेज compressor",
  largerEnd: " आज़माएँ।",
  download: "बदली हुई फ़ोटो डाउनलोड करें",
  compressorHref: "/hi/tools/image-compressor",
};
