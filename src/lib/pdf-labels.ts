/** Widget labels for the PDF tools. Hindi copy is drafted, NOT native-reviewed. */
export interface PdfLabels {
  modes: Record<"merge" | "split" | "optimize" | "compress" | "images", { label: string; hint: string; action: string }>;
  choosePdfs: string; choosePdf: string; chooseImages: string; addMore: string;
  dropHint: string; pages: string; page: string; remove: string; moveUp: string; moveDown: string;
  rotatePage: string; removePage: string; keepPage: string; removed: string;
  needTwo: string; totalReadout: (files: number, pages: number, size: string) => string;
  splitMethod: string; splitSelect: string; splitRanges: string; splitEvery: string;
  pagesToExtract: string; pagesHint: string; tapPages: string;
  rangesLabel: string; rangesHint: string; everyLabel: string; everyHint: string;
  keepTogether: string; selectAll: string; clearSelection: string; selectedCount: (n: number) => string;
  targetLabel: string; customKb: string; targetHint: string;
  pageSize: string; orientation: string; margin: string;
  sizeA4: string; sizeLetter: string; sizeFit: string;
  orientAuto: string; orientPortrait: string; orientLandscape: string; noMargin: string;
  processing: string; download: string; downloadZip: (n: number) => string;
  genericError: string; notPdf: (name: string) => string;
  notImage: (name: string) => string; heicError: (name: string) => string; emptyFile: (name: string) => string;
  mergedResult: (files: number, pages: number) => string;
  extractedTogether: (pages: number) => string;
  extractedEach: (n: number) => string;
  splitFiles: (n: number) => string;
  optimizedSmaller: (pct: number, before: string, after: string) => string;
  optimizedNoGain: (before: string, after: string) => string;
  compressedMet: (before: string, after: string, targetKb: number) => string;
  compressedMissed: (before: string, after: string, targetKb: number) => string;
  imagesResult: (pages: number, size: string) => string;
  pageChipNote: string;
}

export const ENGLISH_PDF_LABELS: PdfLabels = {
  modes: {
    merge: { label: "Merge PDFs", hint: "Add two or more PDFs, drag or use ↑ ↓ to reorder, tap a page chip to remove or rotate it. Add more files any time — the list is never replaced.", action: "Merge PDFs" },
    split: { label: "Split PDF", hint: "Choose one PDF, then tap pages, type ranges, or split every N pages.", action: "Split PDF" },
    optimize: { label: "Optimize PDF", hint: "Re-saves the PDF more compactly. Best for text PDFs; scanned pages barely shrink.", action: "Optimize PDF" },
    compress: { label: "Compress to KB", hint: "Pick the size limit from your form (a generic limit — check your notice for the exact figure). Scan images are re-encoded smaller; text stays selectable.", action: "Compress PDF" },
    images: { label: "Image to PDF", hint: "Add JPG or PNG photos/scans, reorder them, and get one PDF — one image per page.", action: "Make PDF" },
  },
  choosePdfs: "Choose PDFs", choosePdf: "Choose PDF", chooseImages: "Choose images", addMore: "Add more files",
  dropHint: "or drag files here", pages: "pages", page: "page", remove: "Remove", moveUp: "Move up", moveDown: "Move down",
  rotatePage: "Rotate page", removePage: "Remove page", keepPage: "Keep page", removed: "removed",
  needTwo: "Add at least one more PDF — you can add files one at a time.",
  totalReadout: (f, p, s) => `${f} files · ${p} pages kept · ${s} total`,
  splitMethod: "How to split", splitSelect: "Tap / type pages", splitRanges: "One file per range", splitEvery: "Every N pages",
  pagesToExtract: "Pages to extract", pagesHint: "For example 1-3, 5, 8-10 — or type all. Tapping page chips below updates this box.",
  tapPages: "Tap pages to select or deselect them:",
  rangesLabel: "Ranges, one file each", rangesHint: "Separate ranges with semicolons: 1-3; 4-6; 8 makes three PDFs.",
  everyLabel: "Pages per file", everyHint: "For example 2 splits a 5-page PDF into files of 2, 2 and 1 pages.",
  keepTogether: "Keep the selected pages together in one PDF (instead of one file per page)",
  selectAll: "Select all", clearSelection: "Clear", selectedCount: (n) => `${n} page${n === 1 ? "" : "s"} selected`,
  targetLabel: "Size limit", customKb: "Custom (KB)", targetHint: "Common form limits are shown; always use the exact limit in your notice. 1 KB counts as 1000 bytes here, so the result is under the limit either way a portal counts.",
  pageSize: "Page size", orientation: "Orientation", margin: "Margin",
  sizeA4: "A4", sizeLetter: "Letter", sizeFit: "Fit to image",
  orientAuto: "Auto", orientPortrait: "Portrait", orientLandscape: "Landscape", noMargin: "None",
  processing: "Processing…", download: "Download",
  downloadZip: (n) => `Download all ${n} as ZIP`,
  genericError: "Something went wrong while processing this PDF. Please try a different file.",
  notPdf: (n) => `"${n}" is not a PDF, so it was not added. Add PDF files here; photos go in Image to PDF.`,
  notImage: (n) => `"${n}" is not a JPG, PNG or HEIC photo, so it was not added. Convert WebP first with the image format converter.`,
  heicError: (n) => `"${n}" is a HEIC photo that couldn't be opened on this device, so it was not added. Try converting it to JPG first.`,
  emptyFile: (n) => `"${n}" is empty (0 bytes), so it was not added.`,
  mergedResult: (f, p) => `Merged ${f} files into one ${p}-page PDF.`,
  extractedTogether: (p) => `Extracted ${p} pages into one PDF.`,
  extractedEach: (n) => `Extracted ${n} page${n === 1 ? "" : "s"}, one PDF each.`,
  splitFiles: (n) => `Split into ${n} PDF file${n === 1 ? "" : "s"}.`,
  optimizedSmaller: (pct, b, a) => `Optimized: ${pct}% smaller (${b} → ${a}).`,
  optimizedNoGain: (b, a) => `This PDF couldn't be made noticeably smaller (${b} → ${a}). It's probably scanned pages or already compact, so keep the original.`,
  compressedMet: (b, a, t) => `Compressed: ${b} → ${a}, under your ${t} KB limit.`,
  compressedMissed: (b, a, t) => `Smallest we could make it: ${b} → ${a} — still above your ${t} KB limit. See the note below.`,
  imagesResult: (p, s) => `Made a ${p}-page PDF (${s}) from your images.`,
  pageChipNote: "Page chips show each page's size and shape (portrait/landscape).",
};

// Drafted Hindi — flagged for native review by Vikas on return.
export const HINDI_PDF_LABELS: PdfLabels = {
  modes: {
    merge: { label: "PDF जोड़ें (Merge)", hint: "दो या अधिक PDF जोड़ें, खींचकर या ↑ ↓ से क्रम बदलें, पेज हटाने या घुमाने के लिए पेज पर टैप करें। और फ़ाइलें कभी भी जोड़ सकते हैं — सूची बदली नहीं जाती।", action: "PDF जोड़ें" },
    split: { label: "PDF अलग करें (Split)", hint: "एक PDF चुनें, फिर पेज टैप करें, रेंज लिखें, या हर N पेज पर अलग करें।", action: "PDF अलग करें" },
    optimize: { label: "PDF छोटा करें (Optimize)", hint: "PDF को ज़्यादा compact तरीके से फिर सेव करता है। टेक्स्ट PDF के लिए अच्छा; स्कैन किए पेज मुश्किल से छोटे होते हैं।", action: "Optimize करें" },
    compress: { label: "KB तक छोटा करें", hint: "अपने फ़ॉर्म की साइज़ सीमा चुनें (यह सामान्य सीमा है — सही आंकड़ा अपने नोटिस में देखें)। स्कैन फ़ोटो छोटी की जाती हैं; टेक्स्ट selectable रहता है।", action: "PDF छोटा करें" },
    images: { label: "Image से PDF", hint: "JPG या PNG फ़ोटो/स्कैन जोड़ें, क्रम बदलें, और एक PDF पाएँ — हर पेज पर एक फ़ोटो।", action: "PDF बनाएँ" },
  },
  choosePdfs: "PDF चुनें", choosePdf: "PDF चुनें", chooseImages: "फ़ोटो चुनें", addMore: "और फ़ाइलें जोड़ें",
  dropHint: "या फ़ाइलें यहाँ खींचकर छोड़ें", pages: "पेज", page: "पेज", remove: "हटाएँ", moveUp: "ऊपर ले जाएँ", moveDown: "नीचे ले जाएँ",
  rotatePage: "पेज घुमाएँ", removePage: "पेज हटाएँ", keepPage: "पेज रखें", removed: "हटाया गया",
  needTwo: "कम से कम एक और PDF जोड़ें — फ़ाइलें एक-एक करके भी जोड़ सकते हैं।",
  totalReadout: (f, p, s) => `${f} फ़ाइलें · ${p} पेज रखे गए · कुल ${s}`,
  splitMethod: "कैसे अलग करें", splitSelect: "पेज टैप / लिखें", splitRanges: "हर रेंज की एक फ़ाइल", splitEvery: "हर N पेज",
  pagesToExtract: "निकालने वाले पेज", pagesHint: "उदाहरण 1-3, 5, 8-10 — या all लिखें। नीचे पेज टैप करने से यह बॉक्स बदलता है।",
  tapPages: "पेज चुनने या हटाने के लिए टैप करें:",
  rangesLabel: "रेंज, हर एक की अलग फ़ाइल", rangesHint: "रेंज को सेमीकोलन से अलग करें: 1-3; 4-6; 8 से तीन PDF बनेंगे।",
  everyLabel: "प्रति फ़ाइल पेज", everyHint: "उदाहरण: 2 लिखने से 5-पेज PDF 2, 2 और 1 पेज की फ़ाइलों में बँटेगा।",
  keepTogether: "चुने गए पेज एक ही PDF में रखें (हर पेज की अलग फ़ाइल की जगह)",
  selectAll: "सभी चुनें", clearSelection: "चुनाव हटाएँ", selectedCount: (n) => (n === 1 ? "1 पेज चुना गया" : `${n} पेज चुने गए`),
  targetLabel: "साइज़ सीमा", customKb: "अपनी सीमा (KB)", targetHint: "आम फ़ॉर्म सीमाएँ दिखाई गई हैं; हमेशा अपने नोटिस की सही सीमा इस्तेमाल करें। यहाँ 1 KB = 1000 बाइट माना जाता है, इसलिए नतीजा सीमा के अंदर रहता है।",
  pageSize: "पेज साइज़", orientation: "दिशा (Orientation)", margin: "मार्जिन (Margin)",
  sizeA4: "A4", sizeLetter: "Letter", sizeFit: "फ़ोटो के अनुसार",
  orientAuto: "Auto", orientPortrait: "Portrait (खड़ा)", orientLandscape: "Landscape (आड़ा)", noMargin: "कोई नहीं",
  processing: "प्रोसेस हो रहा है…", download: "डाउनलोड करें",
  downloadZip: (n) => `सभी ${n} ZIP में डाउनलोड करें`,
  genericError: "इस PDF को प्रोसेस करते समय कुछ गड़बड़ हुई। दूसरी फ़ाइल आज़माएँ।",
  notPdf: (n) => `"${n}" PDF नहीं है, इसलिए नहीं जोड़ी गई। यहाँ PDF फ़ाइलें जोड़ें; फ़ोटो के लिए Image से PDF इस्तेमाल करें।`,
  notImage: (n) => `"${n}" JPG, PNG या HEIC फ़ोटो नहीं है, इसलिए नहीं जोड़ी गई। WebP को पहले image format converter से बदलें।`,
  heicError: (n) => `"${n}" HEIC फ़ोटो है जो इस डिवाइस पर नहीं खुल सकी, इसलिए नहीं जोड़ी गई। पहले इसे JPG में बदलकर देखें।`,
  emptyFile: (n) => `"${n}" खाली है (0 बाइट), इसलिए नहीं जोड़ी गई।`,
  mergedResult: (f, p) => `${f} फ़ाइलें जोड़कर एक ${p}-पेज PDF बनाया।`,
  extractedTogether: (p) => `${p} पेज निकालकर एक PDF बनाया।`,
  extractedEach: (n) => `${n} पेज निकाले, हर एक की अलग PDF।`,
  splitFiles: (n) => `${n} PDF फ़ाइलों में अलग किया।`,
  optimizedSmaller: (pct, b, a) => `Optimize हुआ: ${pct}% छोटा (${b} → ${a})।`,
  optimizedNoGain: (b, a) => `यह PDF खास छोटा नहीं हो सका (${b} → ${a})। शायद यह स्कैन किए पेज हैं या पहले से compact है, इसलिए मूल फ़ाइल रखें।`,
  compressedMet: (b, a, t) => `छोटा हुआ: ${b} → ${a}, आपकी ${t} KB सीमा के अंदर।`,
  compressedMissed: (b, a, t) => `सबसे छोटा इतना ही हो सका: ${b} → ${a} — फिर भी आपकी ${t} KB सीमा से ऊपर। नीचे नोट देखें।`,
  imagesResult: (p, s) => `आपकी फ़ोटो से ${p}-पेज PDF (${s}) बनाया।`,
  pageChipNote: "पेज चिप्स हर पेज का साइज़ और आकार (खड़ा/आड़ा) दिखाते हैं।",
};

/**
 * Hindi rendering of coded PDF lib errors/warnings (see PdfToolError.code and
 * PdfResult.warningDetails in pdf-tools.ts). Drafted Hindi — not native-reviewed.
 * Returns undefined for an unknown code so the caller can fall back to English.
 */
export function hindiPdfMessage(
  code: string | undefined,
  params: Record<string, string | number> = {},
): string | undefined {
  const name = String(params.name ?? "");
  switch (code) {
    case "cancelled": return "रद्द किया गया — कुछ डाउनलोड नहीं हुआ।";
    case "pages-empty": return "जो पेज चाहिए वे लिखें, जैसे 1-3, 5 — या all लिखें।";
    case "page-invalid": return `"${params.part}" पेज या रेंज नहीं है। 1-3, 5 या 8-10 जैसे पूरे नंबर लिखें।`;
    case "page-start": return "पेज नंबर 1 से शुरू होते हैं।";
    case "page-missing": return `इस PDF में ${params.totalPages} पेज हैं, इसलिए पेज ${params.page} है ही नहीं।`;
    case "file-empty": return `"${name}" खाली है (0 बाइट), इसलिए प्रोसेस करने को कुछ नहीं है।`;
    case "file-too-large": return `"${name}" 100 MB से बड़ी है। प्रोसेसिंग आपके ब्राउज़र में होती है, इसलिए इतनी बड़ी फ़ाइल फ़ोन पर टैब क्रैश कर सकती है। पहले इसे अलग करें या कम रेज़ोल्यूशन पर स्कैन करें।`;
    case "not-pdf": return `"${name}" असली PDF नहीं है। शायद यह किसी और तरह की फ़ाइल है जिसका नाम बदल दिया गया है। इसे खोलकर PDF के रूप में सेव या एक्सपोर्ट करें, फिर कोशिश करें।`;
    case "file-unreadable": return `"${name}" पढ़ी नहीं जा सकी। फ़ाइल खराब या अधूरी हो सकती है।`;
    case "password-protected": return `"${name}" पासवर्ड से सुरक्षित है। पासवर्ड पता हो तो पहले PDF पर पासवर्ड लगाएँ टूल से उसे हटाएँ, फिर कोशिश करें।`;
    case "need-two-pdfs": return "जोड़ने के लिए कम से कम दो PDF फ़ाइलें चुनें।";
    case "all-pages-removed": return "सारे पेज हटा दिए गए, इसलिए जोड़ने को कुछ नहीं बचा। कम से कम एक पेज रखें।";
    case "split-every-invalid": return "हर कितने पेज पर अलग करें? 1 या उससे बड़ा पूरा नंबर डालें।";
    case "ranges-empty": return "हर फ़ाइल के लिए एक रेंज लिखें, सेमीकोलन से अलग करके — उदाहरण 1-3; 4-6; 8।";
    case "need-image": return "कम से कम एक JPG या PNG फ़ोटो चुनें।";
    case "image-empty": return `"${name}" खाली है (0 बाइट)।`;
    case "not-jpg-png": return `"${name}" JPG या PNG नहीं है। WebP और अन्य फ़ॉर्मेट पहले बदलने होंगे — image format converter इस्तेमाल करें, फिर JPG यहाँ जोड़ें।`;
    case "image-unreadable": return `"${name}" पढ़ी नहीं जा सकी। फ़ोटो खराब हो सकती है — इसे फिर से JPG के रूप में सेव करके देखें।`;
    case "target-range": return "10 KB से 10240 KB (10 MB) के बीच की साइज़ सीमा डालें।";
    case "signed": return `"${name}" पर डिजिटल हस्ताक्षर है। नई फ़ाइल में हस्ताक्षर मान्य नहीं रहेगा, इसलिए जहाँ हस्ताक्षर वाली कॉपी चाहिए वहाँ मूल फ़ाइल रखें।`;
    case "form-fields-merge": return `"${name}" में भरने वाले फ़ॉर्म फ़ील्ड हैं। जुड़ी हुई PDF में वे भरने योग्य नहीं रहेंगे, इसलिए पहले फ़ॉर्म भरें और अपने PDF रीडर के "Print to PDF" से सेव करें।`;
    case "form-fields-extract": return `"${name}" में भरने वाले फ़ॉर्म फ़ील्ड हैं। निकाले गए पेजों में वे भरने योग्य नहीं रहेंगे।`;
    case "file-all-removed": return `"${name}" के सारे पेज हटा दिए गए, इसलिए यह जुड़ी PDF में कुछ नहीं जोड़ती।`;
    case "no-jpeg-scans": return "इस PDF में फिर से compress करने लायक JPEG स्कैन फ़ोटो नहीं हैं (यह ज़्यादातर टेक्स्ट है, या स्कैन किसी और फ़ॉर्मेट में हैं), इसलिए यहाँ सिर्फ़ compact तरीके से फिर सेव करना ही हो सकता है। ऐसी स्कैन PDF को आमतौर पर कम रेज़ोल्यूशन पर फिर स्कैन करना, या पेज JPG के रूप में सेव करके Image से PDF से फिर बनाना पड़ता है।";
    case "recompressed": return "साइज़ सीमा तक पहुँचने के लिए PDF के अंदर की स्कैन फ़ोटो कम क्वालिटी पर फिर बनाई गई हैं, इसलिए पेज थोड़े धुंधले लग सकते हैं। टेक्स्ट selectable रहता है। अपलोड करने से पहले देख लें कि नाम, नंबर और मोहर पढ़े जा सकते हैं।";
    case "not-pdf-file": return `"${name}" PDF नहीं है, इसलिए नहीं जोड़ी गई। फ़ोटो के लिए Image से PDF इस्तेमाल करें।`;
    case "file-too-large-render": return `"${name}" 50 MB से बड़ी है। बदलाव आपके ब्राउज़र में होता है और इतनी बड़ी फ़ाइल फ़ोन पर टैब क्रैश कर सकती है। पहले इसे अलग करें या कम रेज़ोल्यूशन पर स्कैन करें।`;
    case "too-many-pages": return `आपने ${params.selected} पेज चुने हैं, लेकिन एक बार में अधिकतम ${params.max} पेज बदल सकते हैं — ज़्यादा पेज से फ़ोन की मेमोरी खत्म हो सकती है। पहले ${params.max} पेज बदलें, फिर बचे पेज दूसरी बार में।`;
    case "page-too-large": return `पेज ${params.page} बहुत बड़ा है, इसलिए ${params.dpi} DPI पर ${params.width} × ${params.height} पिक्सल की इमेज बनेगी — कई फ़ोन के लिए यह ज़्यादा मेमोरी है। कम DPI चुनें (स्क्रीन और फ़ॉर्म के लिए 150 काफ़ी है) और फिर कोशिश करें।`;
    case "still-above-limit": return `फिर compress करने के बाद भी यह PDF ${params.kb} KB है — आपकी ${params.targetKb} KB सीमा से ऊपर। कम रेज़ोल्यूशन पर फिर स्कैन करें, Split PDF से गैर-ज़रूरी पेज हटाएँ, या JPG से Image to PDF द्वारा फिर बनाएँ।`;
    case "too-many-pages-edit": return `इस PDF में ${params.pageCount} पेज हैं, लेकिन एक बार में अधिकतम ${params.max} पेज हो सकते हैं — ज़्यादा पेज से फ़ोन की मेमोरी खत्म हो सकती है। पहले इसे अलग करें, हर हिस्से पर काम करें, फिर जोड़ लें।`;
    case "rotate-none": return "अभी कोई पेज नहीं घुमाया गया। पहले पेज टैप करें (या सभी पेज घुमाएँ), फिर डाउनलोड करें।";
    case "number-none": return "इन सेटिंग से किसी पेज पर नंबर नहीं लगेगा। पेज रेंज और पहला पेज छोड़ने वाला विकल्प जाँचें।";
    case "watermark-none": return "वॉटरमार्क के लिए कोई पेज नहीं चुना गया। पेज रेंज जाँचें।";
    case "watermark-text-empty": return "पहले वॉटरमार्क टेक्स्ट लिखें — उदाहरण DRAFT, COPY या आपका नाम।";
    case "watermark-text-long": return "वॉटरमार्क टेक्स्ट 60 अक्षर या उससे कम रखें ताकि वह पेज पर आ जाए।";
    case "watermark-text-charset": return "यह वॉटरमार्क फ़ॉन्ट सिर्फ़ English/Latin अक्षरों के लिए है, इसलिए वह टेक्स्ट नहीं बन सकता। English टेक्स्ट इस्तेमाल करें (उदाहरण DRAFT या COPY), या अपने टेक्स्ट वाली लोगो फ़ोटो अपलोड करें।";
    case "watermark-image-large": return `"${name}" 10 MB से बड़ी है। वॉटरमार्क लोगो छोटा होना चाहिए — पहले उसका साइज़ बदलें (कुछ सौ पिक्सल चौड़ाई काफ़ी है)।`;
    case "watermark-image-type": return `"${name}" PNG या JPG नहीं है, इसलिए यहाँ वॉटरमार्क नहीं बन सकती। पहले image format converter से बदलें। पारदर्शी पृष्ठभूमि वाला PNG सबसे अच्छा रहता है।`;
    case "watermark-image-unreadable": return `"${name}" फ़ोटो के रूप में पढ़ी नहीं जा सकी। वह खराब हो सकती है या नाम बदली हुई दूसरी फ़ाइल हो सकती है। उसे PNG या JPG के रूप में फिर सेव करके देखें।`;
    case "crop-none": return "सभी मार्जिन शून्य हैं, इसलिए कुछ भी क्रॉप नहीं होगा। कम से कम एक मार्जिन शून्य से ज़्यादा रखें।";
    case "crop-too-much": return "इन मार्जिन से लगभग पूरा पेज कट जाएगा। मार्जिन कम करें ताकि कम से कम थोड़ा हिस्सा बचे।";
    case "crop-no-pages": return "क्रॉप के लिए कोई पेज नहीं चुना गया। पेज रेंज जाँचें।";
    case "protect-password-short": return "कम से कम 4 अक्षर का पासवर्ड चुनें। लंबा पासवर्ड मज़बूत होता है — याद रहने वाला छोटा वाक्यांश छोटे कोड से बेहतर है।";
    case "protect-password-long": return "यह पासवर्ड 127 अक्षर से लंबा है, जो PDF पासवर्ड में नहीं आ सकता। इसे छोटा करें।";
    case "protect-unreadable": return `"${name}" सुरक्षित करने के लिए नहीं खुल सकी। हो सकता है यह पहले से पासवर्ड से सुरक्षित हो, या खराब हो। पासवर्ड पता हो तो पहले नीचे से हटाएँ।`;
    case "unlock-no-password": return "पासवर्ड हटाने के लिए PDF का मौजूदा पासवर्ड डालें।";
    case "unlock-wrong-password": return "इस पासवर्ड से PDF नहीं खुली। जाँचकर फिर कोशिश करें — यह टूल सिर्फ़ वही पासवर्ड हटा सकता है जो आपको पता हो; अनजान पासवर्ड नहीं तोड़ सकता।";
    case "unlock-not-protected": return `"${name}" पर कोई पासवर्ड नहीं है, इसलिए हटाने को कुछ नहीं है।`;
    default: return undefined;
  }
}
