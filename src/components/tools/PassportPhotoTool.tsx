"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field, Input, Select } from "@/components/ui/Input";
import {
  compressImage,
  compressToTargetSize,
  formatBytes,
  validateImageFile,
  type CropSelection,
  type ImageFileProblem,
} from "@/lib/image-compression";
import { prepareImageFile } from "@/lib/heic";
import {
  PHOTO_SIZE_PRESETS,
  PRINT_DPI,
  SHEET_SIZES,
  adjustPhotoPixels,
  getPhotoSizePreset,
  getSheetSize,
  passportChecklist,
  photoPixels,
  sheetLayout,
  validateCustomMm,
  withPrintDpi,
  type SheetLayout,
  type SheetOrientation,
} from "@/lib/passport-photo";
import { copyText, enumParam, shareUrl } from "@/lib/share-state";
import { ImageCropper, ENGLISH_CROP_LABELS, type CropLabels } from "./ImageCropper";
import { HINDI_IMAGE_TO_KB_LABELS } from "@/lib/image-to-kb-labels-hi";
import { useImagePaste } from "./useImagePaste";

/**
 * Passport-size photo maker + print sheet. Upload/camera/paste/drag-drop,
 * face-guide crop with the aspect locked to the chosen print size, a single
 * 300 DPI JPG at exact pixels, and a 4 × 6 inch / A4 sheet of copies with
 * cut lines (JPG/PNG, also 300 DPI in the file header).
 *
 * Honesty: 35 × 45 mm is labelled a print size, not a Passport Seva upload
 * spec (PSK captures live). Background help is a near-white threshold
 * flatten only — no AI removal. Everything runs in the browser.
 * Hindi labels are drafted, not native-reviewed.
 */

export interface PassportPhotoLabels {
  step1: string;
  dropPrompt: string;
  choose: string;
  takePhoto: string;
  pasteHint: string;
  sizePreset: string;
  custom: string;
  customWidth: string;
  customHeight: string;
  customHint: string;
  exactPixels: (w: number, h: number) => string;
  lowRes: string;
  adjustTitle: string;
  whiten: string;
  whitenHint: string;
  whitenStrength: string;
  brightness: string;
  contrast: string;
  kbToggle: string;
  kbHint: string;
  kbLabel: string;
  sheetTitle: string;
  sheetSize: string;
  orientation: string;
  orientations: Record<SheetOrientation, string>;
  copies: string;
  copiesHint: (max: number) => string;
  cutLines: string;
  sheetFormat: string;
  layoutSummary: (copies: number, cols: number, rows: number, w: number, h: number) => string;
  doesNotFit: string;
  generate: string;
  generating: string;
  needPhoto: string;
  singleTitle: string;
  sheetResultTitle: string;
  downloadSingle: string;
  downloadSheet: string;
  checklist: string;
  checkDimensions: (w: number, h: number) => string;
  checkDpi: string;
  checkFormat: string;
  checkSize: (kb: number) => string;
  pass: string;
  fail: string;
  printHint: string;
  shareSettings: string;
  shareHint: string;
  copied: string;
  different: string;
  errHeic: string;
  errTooLarge: string;
  errEmpty: string;
  errNotImage: string;
  errCustom: string;
  errKb: string;
  errGeneric: string;
  crop: CropLabels;
}

export const ENGLISH_PASSPORT_LABELS: PassportPhotoLabels = {
  step1: "1. Add your photo",
  dropPrompt: "Drag & drop your photo here, or",
  choose: "Choose photo",
  takePhoto: "Take photo",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac). Shoot against a plain light wall, face the camera, and leave space above your head.",
  sizePreset: "Photo print size",
  custom: "Custom size (mm)",
  customWidth: "Width (mm)",
  customHeight: "Height (mm)",
  customHint: "Between 10 and 150 mm each side. The crop frame locks to this shape.",
  exactPixels: (w, h) => `Single photo: ${w} × ${h} pixels at ${PRINT_DPI} DPI (JPG).`,
  lowRes:
    "Your photo is smaller than the print size at 300 DPI, so it will be enlarged and may look soft in print. A larger, sharper photo prints better.",
  adjustTitle: "Light and background (optional)",
  whiten: "Whiten a near-white background",
  whitenHint:
    "Flattens a plain light wall or paper toward white. This is a simple threshold, not AI background removal — it cannot remove a coloured or busy background.",
  whitenStrength: "Whitening strength",
  brightness: "Brightness",
  contrast: "Contrast",
  kbToggle: "Also fit the single photo under a KB limit",
  kbHint:
    "For a form upload. Only JPG quality changes — the pixel size stays exact. For an exam's own limits, the compress-to-KB presets are the safer route.",
  kbLabel: "Maximum size (KB)",
  sheetTitle: "2. Print sheet",
  sheetSize: "Sheet",
  orientation: "Orientation",
  orientations: { auto: "Auto (most copies)", portrait: "Portrait", landscape: "Landscape" },
  copies: "Copies",
  copiesHint: (max) => `Up to ${max} fit on this sheet at this photo size.`,
  cutLines: "Cut lines around each copy",
  sheetFormat: "Sheet format",
  layoutSummary: (copies, cols, rows, w, h) =>
    `${copies} ${copies === 1 ? "copy" : "copies"} · ${cols} × ${rows} grid · sheet ${w} × ${h} pixels at ${PRINT_DPI} DPI.`,
  doesNotFit:
    "One photo at this size does not fit on the chosen sheet. Pick a smaller photo size or the A4 sheet.",
  generate: "Make photo + print sheet",
  generating: "Making…",
  needPhoto: "Add a photo first, then make the photo and sheet.",
  singleTitle: "Single photo",
  sheetResultTitle: "Print sheet",
  downloadSingle: "Download single photo (JPG)",
  downloadSheet: "Download print sheet",
  checklist: "Checklist",
  checkDimensions: (w, h) => `Dimensions exactly ${w} × ${h} px`,
  checkDpi: `${PRINT_DPI} DPI written into the file`,
  checkFormat: "JPG format",
  checkSize: (kb) => `Under ${kb} KB`,
  pass: "Pass",
  fail: "Fail",
  printHint:
    "Print at 100% / actual size (not “fit to page”) so each copy measures exactly the size you chose. On a home printer, A4 with cut lines is easiest to trim with scissors.",
  shareSettings: "Copy link with these settings",
  shareHint: "Shares only the size and sheet settings — never your photo.",
  copied: "Copied!",
  different: "Use a different photo",
  errHeic:
    "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to “Most Compatible” and retake it.",
  errTooLarge: "That file is too large to process safely on a phone. Shrink or re-export it first.",
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy.",
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errCustom: "Enter a custom width and height between 10 and 150 mm.",
  errKb:
    "That KB limit can't be met at this exact pixel size without ruining the photo. Try a larger limit, or use Compress Image to KB, which can also shrink the pixels.",
  errGeneric: "Could not make the photo. Try a different photo.",
  crop: {
    ...ENGLISH_CROP_LABELS,
    title: "Frame your face",
    hint: "Keep your face inside the oval guide, eyes roughly on the upper third. Drag to move, pinch or use the slider to zoom. Skip this and the centre is used.",
  },
};

// Drafted Hindi — not native-reviewed. Terminology per PR #23.
export const HINDI_PASSPORT_LABELS: PassportPhotoLabels = {
  step1: "1. अपनी फ़ोटो डालें",
  dropPrompt: "अपनी फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "फ़ोटो चुनें",
  takePhoto: "फ़ोटो लें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से फ़ोटो पेस्ट भी कर सकते हैं। सादी हल्की दीवार के सामने, कैमरे की ओर चेहरा रखकर फ़ोटो लें और सिर के ऊपर जगह छोड़ें।",
  sizePreset: "फ़ोटो प्रिंट साइज़",
  custom: "कस्टम साइज़ (mm)",
  customWidth: "चौड़ाई (mm)",
  customHeight: "ऊँचाई (mm)",
  customHint: "हर तरफ़ 10 से 150 mm के बीच। क्रॉप फ्रेम इसी साइज़ में बंद रहेगा।",
  exactPixels: (w, h) => `एक फ़ोटो: ${PRINT_DPI} DPI पर ${w} × ${h} पिक्सल (JPG)।`,
  lowRes:
    "आपकी फ़ोटो 300 DPI पर प्रिंट साइज़ से छोटी है, इसलिए वह बड़ी की जाएगी और प्रिंट में हल्की धुंधली लग सकती है। बड़ी और साफ़ फ़ोटो बेहतर छपती है।",
  adjustTitle: "रोशनी और पृष्ठभूमि (वैकल्पिक)",
  whiten: "लगभग सफ़ेद पृष्ठभूमि को सफ़ेद करें",
  whitenHint:
    "सादी हल्की दीवार या कागज़ वाली पृष्ठभूमि को एकसार सफ़ेद कर देता है। यह साधारण थ्रेशोल्ड है, AI से पृष्ठभूमि हटाना नहीं — रंगीन या भरी हुई पृष्ठभूमि इससे नहीं हटेगी।",
  whitenStrength: "सफ़ेद करने की तीव्रता",
  brightness: "चमक (Brightness)",
  contrast: "कॉन्ट्रास्ट (Contrast)",
  kbToggle: "एक फ़ोटो को KB सीमा से नीचे भी रखें",
  kbHint:
    "फ़ॉर्म अपलोड के लिए। सिर्फ़ JPG क्वालिटी बदलेगी — पिक्सल साइज़ ठीक वही रहेगा। परीक्षा की अपनी सीमा के लिए KB वाले टूल के प्रीसेट ज़्यादा सुरक्षित रास्ता हैं।",
  kbLabel: "ज़्यादा से ज़्यादा साइज़ (KB)",
  sheetTitle: "2. प्रिंट शीट",
  sheetSize: "शीट",
  orientation: "दिशा (Orientation)",
  orientations: { auto: "ऑटो (सबसे ज़्यादा प्रतियाँ)", portrait: "खड़ी (Portrait)", landscape: "आड़ी (Landscape)" },
  copies: "प्रतियाँ",
  copiesHint: (max) => `इस शीट पर इस फ़ोटो साइज़ की ज़्यादा से ज़्यादा ${max} प्रतियाँ आएँगी।`,
  cutLines: "हर प्रति के चारों ओर काटने की रेखाएँ",
  sheetFormat: "शीट फ़ॉर्मेट",
  layoutSummary: (copies, cols, rows, w, h) =>
    `${copies} प्रतियाँ · ${cols} × ${rows} ग्रिड · शीट ${PRINT_DPI} DPI पर ${w} × ${h} पिक्सल।`,
  doesNotFit:
    "इस साइज़ की एक फ़ोटो चुनी हुई शीट पर नहीं आती। छोटा फ़ोटो साइज़ चुनें या A4 शीट चुनें।",
  generate: "फ़ोटो + प्रिंट शीट बनाएँ",
  generating: "बन रहा है…",
  needPhoto: "पहले फ़ोटो डालें, फिर फ़ोटो और शीट बनाएँ।",
  singleTitle: "एक फ़ोटो",
  sheetResultTitle: "प्रिंट शीट",
  downloadSingle: "एक फ़ोटो डाउनलोड करें (JPG)",
  downloadSheet: "प्रिंट शीट डाउनलोड करें",
  checklist: "जाँच-सूची",
  checkDimensions: (w, h) => `साइज़ ठीक ${w} × ${h} पिक्सल`,
  checkDpi: `फ़ाइल में ${PRINT_DPI} DPI लिखा है`,
  checkFormat: "JPG फ़ॉर्मेट",
  checkSize: (kb) => `${kb} KB से नीचे`,
  pass: "पास",
  fail: "फ़ेल",
  printHint:
    "100% / असली साइज़ पर छापें (“fit to page” नहीं), ताकि हर प्रति ठीक चुने हुए साइज़ की हो। घर के प्रिंटर पर काटने की रेखाओं वाली A4 शीट कैंची से काटने में सबसे आसान रहती है।",
  shareSettings: "इन सेटिंग के साथ लिंक कॉपी करें",
  shareHint: "सिर्फ़ साइज़ और शीट सेटिंग शेयर होती है — आपकी फ़ोटो कभी नहीं।",
  copied: "कॉपी हो गया!",
  different: "दूसरी फ़ोटो इस्तेमाल करें",
  errHeic:
    "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge: "यह फ़ाइल फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत बड़ी है। पहले इसे छोटा करें।",
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। दूसरी कॉपी चुनकर देखें।",
  errNotImage: "कृपया कोई फ़ोटो फ़ाइल चुनें (JPG, PNG या WebP)।",
  errCustom: "10 से 150 mm के बीच कस्टम चौड़ाई और ऊँचाई डालें।",
  errKb:
    "इस ठीक पिक्सल साइज़ पर वह KB सीमा फ़ोटो बिगाड़े बिना पूरी नहीं हो सकती। बड़ी सीमा आज़माएँ, या KB वाला टूल इस्तेमाल करें जो पिक्सल भी छोटा कर सकता है।",
  errGeneric: "फ़ोटो नहीं बन सकी। दूसरी फ़ोटो चुनकर देखें।",
  crop: {
    ...HINDI_IMAGE_TO_KB_LABELS.crop,
    title: "अपना चेहरा फ्रेम करें",
    hint: "चेहरा अंडाकार गाइड के अंदर रखें, आँखें ऊपर के तीसरे हिस्से के आसपास। खींचकर हिलाएँ, दो उँगलियों से या स्लाइडर से ज़ूम करें। फ्रेम न करें तो बीच का हिस्सा इस्तेमाल होगा।",
  },
};

interface Result {
  singleUrl: string;
  singleBlob: Blob;
  width: number;
  height: number;
  sheetUrl: string;
  sheetBlob: Blob;
  sheetFormat: "image/jpeg" | "image/png";
  layout: SheetLayout;
  maxKb?: number;
}

/** Apply brightness/contrast/whitening at full resolution (crop coords stay valid). */
async function applyAdjustments(
  file: File,
  opts: { brightness: number; contrast: number; whiten: boolean; threshold: number },
): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close?.();
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  adjustPhotoPixels(imageData.data, canvas.width, canvas.height, {
    brightness: opts.brightness,
    contrast: opts.contrast,
    whitenBackground: opts.whiten,
    whitenThreshold: opts.threshold,
  });
  ctx.putImageData(imageData, 0, 0);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("encode failed"))),
      "image/jpeg",
      0.95,
    ),
  );
  return new File([blob], file.name, { type: "image/jpeg" });
}

async function renderSheet(
  single: Blob,
  layout: SheetLayout,
  cutLines: boolean,
  format: "image/jpeg" | "image/png",
): Promise<Blob> {
  const bitmap = await createImageBitmap(single);
  const canvas = document.createElement("canvas");
  canvas.width = layout.sheetPx.width;
  canvas.height = layout.sheetPx.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const pos of layout.positions) {
    ctx.drawImage(bitmap, pos.x, pos.y, layout.photoPx.width, layout.photoPx.height);
  }
  bitmap.close?.();
  if (cutLines) {
    ctx.strokeStyle = "rgba(100,116,139,0.85)";
    ctx.lineWidth = Math.max(1, Math.round(PRINT_DPI / 150));
    ctx.setLineDash([PRINT_DPI / 25, PRINT_DPI / 50]);
    for (const pos of layout.positions) {
      ctx.strokeRect(pos.x, pos.y, layout.photoPx.width, layout.photoPx.height);
    }
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("encode failed"))),
      format,
      format === "image/png" ? undefined : 0.92,
    ),
  );
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  trackToolComplete("download");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function PassportPhotoTool({ locale = "en" }: { locale?: "en" | "hi" }) {
  const t = locale === "hi" ? HINDI_PASSPORT_LABELS : ENGLISH_PASSPORT_LABELS;
  const [file, setFile] = useState<File | null>(null);
  const [fileDims, setFileDims] = useState<{ width: number; height: number } | null>(null);
  const [presetId, setPresetId] = useState("indian-passport-size");
  const [customW, setCustomW] = useState("35");
  const [customH, setCustomH] = useState("45");
  const [crop, setCrop] = useState<CropSelection | null>(null);
  const [whiten, setWhiten] = useState(false);
  const [whitenStrength, setWhitenStrength] = useState(50);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [kbEnabled, setKbEnabled] = useState(false);
  const [kb, setKb] = useState("50");
  const [sheetId, setSheetId] = useState("4x6");
  const [orientation, setOrientation] = useState<SheetOrientation>("auto");
  const [copies, setCopies] = useState("");
  const [cutLines, setCutLines] = useState(true);
  const [sheetFormat, setSheetFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  // Shareable settings (size/sheet only — never the photo, which stays local).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const size = enumParam(params, "size", [
      ...PHOTO_SIZE_PRESETS.map((p) => p.id),
      "custom",
    ]);
    if (size) setPresetId(size);
    const sheet = enumParam(params, "sheet", SHEET_SIZES.map((s) => s.id));
    if (sheet) setSheetId(sheet);
    const orient = enumParam(params, "orientation", ["auto", "portrait", "landscape"] as const);
    if (orient) setOrientation(orient);
    const format = enumParam(params, "format", ["jpg", "png"] as const);
    if (format) setSheetFormat(format === "png" ? "image/png" : "image/jpeg");
  }, []);

  const isCustom = presetId === "custom";
  const preset = getPhotoSizePreset(presetId);
  const widthMm = isCustom ? Number(customW) : (preset?.widthMm ?? 35);
  const heightMm = isCustom ? Number(customH) : (preset?.heightMm ?? 45);
  const customProblem = isCustom ? validateCustomMm(widthMm, heightMm) : null;
  const targetPx = useMemo(
    () => (customProblem ? { width: 0, height: 0 } : photoPixels(widthMm, heightMm)),
    [widthMm, heightMm, customProblem],
  );
  const sheet = getSheetSize(sheetId) ?? SHEET_SIZES[0];
  const layout = useMemo(
    () =>
      customProblem
        ? null
        : sheetLayout({
            photoWidthMm: widthMm,
            photoHeightMm: heightMm,
            sheet,
            orientation,
            copies: copies.trim() === "" ? undefined : Number(copies),
          }),
    [widthMm, heightMm, sheet, orientation, copies, customProblem],
  );
  const lowRes =
    fileDims !== null &&
    targetPx.width > 0 &&
    (fileDims.width < targetPx.width || fileDims.height < targetPx.height);

  useEffect(() => {
    if (!file) return setFileDims(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setFileDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(
    () => () => {
      if (result) {
        URL.revokeObjectURL(result.singleUrl);
        URL.revokeObjectURL(result.sheetUrl);
      }
    },
    [result],
  );

  const problemMessage = useCallback(
    (problem: ImageFileProblem): string =>
      problem === "too-large" ? t.errTooLarge : problem === "empty" ? t.errEmpty : t.errNotImage,
    [t],
  );

  const onSelect = useCallback(
    async (files: File[]) => {
      const picked = files[0];
      if (!picked) return;
      const problem = validateImageFile(picked);
      if (problem) {
        setError(`${picked.name}: ${problemMessage(problem)}`);
        return;
      }
      try {
        const prepared = await prepareImageFile(picked);
        setError(null);
        setResult(null);
        setCrop(null);
        setFile(prepared);
      } catch {
        setError(`${picked.name}: ${t.errHeic}`);
      }
    },
    [problemMessage, t],
  );
  useImagePaste(onSelect);

  const generate = async () => {
    if (!file) {
      setError(t.needPhoto);
      return;
    }
    if (customProblem || !layout || layout.maxCopies === 0) {
      setError(customProblem ? t.errCustom : t.doesNotFit);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const adjusted =
        whiten || brightness !== 0 || contrast !== 0
          ? await applyAdjustments(file, {
              brightness,
              contrast,
              whiten,
              // Slider 0..100 maps to threshold 235..150 (stronger = lower).
              threshold: Math.round(235 - whitenStrength * 0.85),
            })
          : file;
      const maxKb = kbEnabled ? Number(kb) : undefined;
      let single: { blob: Blob; width: number; height: number };
      if (maxKb && maxKb > 0) {
        const sized = await compressToTargetSize(adjusted, maxKb, undefined, 0, {
          exactWidth: targetPx.width,
          exactHeight: targetPx.height,
          crop: crop ?? undefined,
        });
        if (!sized) {
          setError(t.errKb);
          return;
        }
        single = sized;
      } else {
        single = await compressImage(adjusted, {
          exactWidth: targetPx.width,
          exactHeight: targetPx.height,
          crop: crop ?? undefined,
          quality: 0.92,
          format: "image/jpeg",
        });
      }
      const [singleBlob, sheetBlob] = await Promise.all([
        withPrintDpi(single.blob),
        renderSheet(single.blob, layout, cutLines, sheetFormat).then((b) => withPrintDpi(b)),
      ]);
      setResult({
        singleUrl: URL.createObjectURL(singleBlob),
        singleBlob,
        width: single.width,
        height: single.height,
        sheetUrl: URL.createObjectURL(sheetBlob),
        sheetBlob,
        sheetFormat,
        layout,
        maxKb: maxKb && maxKb > 0 ? maxKb : undefined,
      });
    } catch {
      setError(t.errGeneric);
    } finally {
      setBusy(false);
    }
  };

  const shareSettings = async () => {
    const ok = await copyText(
      shareUrl({
        size: presetId,
        sheet: sheetId,
        orientation,
        format: sheetFormat === "image/png" ? "png" : "jpg",
      }),
    );
    setCopied(ok);
    if (ok) setTimeout(() => setCopied(false), 2500);
  };

  const checks = result
    ? passportChecklist(
        { expected: targetPx, dpi: PRINT_DPI, maxKb: result.maxKb },
        {
          width: result.width,
          height: result.height,
          format: result.singleBlob.type,
          sizeBytes: result.singleBlob.size,
        },
      )
    : [];
  const checkLabel = (id: string) =>
    id === "dimensions"
      ? t.checkDimensions(targetPx.width, targetPx.height)
      : id === "dpi"
        ? t.checkDpi
        : id === "format"
          ? t.checkFormat
          : t.checkSize(result?.maxKb ?? 0);

  return (
    <div className="space-y-8">
      <section aria-label={t.step1} className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t.step1}</h2>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            onSelect(Array.from(e.dataTransfer.files ?? []));
          }}
          className={
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors " +
            (dragOver
              ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
              : "border-slate-300 dark:border-slate-600")
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.dropPrompt}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
              {t.choose}
            </Button>
            <Button type="button" variant="secondary" onClick={() => cameraRef.current?.click()}>
              {t.takePhoto}
            </Button>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label={t.choose}
            onChange={(e) => onSelect(Array.from(e.target.files ?? []))}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            aria-label={t.takePhoto}
            onChange={(e) => onSelect(Array.from(e.target.files ?? []))}
          />
          <p className="mt-3 max-w-md text-xs text-slate-500 dark:text-slate-400">{t.pasteHint}</p>
          {file ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {file.name}
              {fileDims ? ` · ${fileDims.width} × ${fileDims.height}px` : ""}
            </p>
          ) : null}
        </div>

        <Field label={t.sizePreset} htmlFor="passport-size-preset">
          <Select
            id="passport-size-preset"
            value={presetId}
            onChange={(e) => setPresetId(e.target.value)}
          >
            {PHOTO_SIZE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {locale === "hi" ? p.labelHi : p.label}
              </option>
            ))}
            <option value="custom">{t.custom}</option>
          </Select>
        </Field>
        {preset ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {locale === "hi" ? preset.noteHi : preset.note}
          </p>
        ) : null}
        {isCustom ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.customWidth} htmlFor="passport-custom-w" hint={t.customHint}>
              <Input
                id="passport-custom-w"
                type="number"
                min={10}
                max={150}
                value={customW}
                onChange={(e) => setCustomW(e.target.value)}
              />
            </Field>
            <Field label={t.customHeight} htmlFor="passport-custom-h">
              <Input
                id="passport-custom-h"
                type="number"
                min={10}
                max={150}
                value={customH}
                onChange={(e) => setCustomH(e.target.value)}
              />
            </Field>
          </div>
        ) : null}
        {customProblem ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {t.errCustom}
          </p>
        ) : (
          <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
            {t.exactPixels(targetPx.width, targetPx.height)}
          </p>
        )}
        {lowRes ? (
          <p className="text-sm text-amber-700 dark:text-amber-300">{t.lowRes}</p>
        ) : null}

        {file && !customProblem ? (
          <ImageCropper
            key={`${file.name}-${file.size}-${presetId}-${widthMm}x${heightMm}`}
            file={file}
            aspect={widthMm / heightMm}
            kind="photo"
            labels={t.crop}
            onChange={setCrop}
          />
        ) : null}

        <fieldset className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700">
          <legend className="px-1 text-sm font-medium text-slate-800 dark:text-slate-100">
            {t.adjustTitle}
          </legend>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={whiten}
              onChange={(e) => setWhiten(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-900 dark:text-white">
                {t.whiten}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {t.whitenHint}
              </span>
            </span>
          </label>
          {whiten ? (
            <Field label={`${t.whitenStrength}: ${whitenStrength}%`} htmlFor="passport-whiten">
              <input
                id="passport-whiten"
                type="range"
                min={0}
                max={100}
                value={whitenStrength}
                onChange={(e) => setWhitenStrength(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </Field>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`${t.brightness}: ${brightness}`} htmlFor="passport-brightness">
              <input
                id="passport-brightness"
                type="range"
                min={-50}
                max={50}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </Field>
            <Field label={`${t.contrast}: ${contrast}`} htmlFor="passport-contrast">
              <input
                id="passport-contrast"
                type="range"
                min={-50}
                max={50}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </Field>
          </div>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={kbEnabled}
              onChange={(e) => setKbEnabled(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-900 dark:text-white">
                {t.kbToggle}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">{t.kbHint}</span>
            </span>
          </label>
          {kbEnabled ? (
            <Field label={t.kbLabel} htmlFor="passport-kb">
              <Input
                id="passport-kb"
                type="number"
                min={5}
                value={kb}
                onChange={(e) => setKb(e.target.value)}
                className="max-w-40"
              />
            </Field>
          ) : null}
        </fieldset>
      </section>

      <section aria-label={t.sheetTitle} className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t.sheetTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.sheetSize} htmlFor="passport-sheet">
            <Select id="passport-sheet" value={sheetId} onChange={(e) => setSheetId(e.target.value)}>
              {SHEET_SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {locale === "hi" ? s.labelHi : s.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t.orientation} htmlFor="passport-orientation">
            <Select
              id="passport-orientation"
              value={orientation}
              onChange={(e) => setOrientation(e.target.value as SheetOrientation)}
            >
              {(Object.keys(t.orientations) as SheetOrientation[]).map((o) => (
                <option key={o} value={o}>
                  {t.orientations[o]}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t.copies}
            htmlFor="passport-copies"
            hint={layout ? t.copiesHint(layout.maxCopies) : undefined}
          >
            <Input
              id="passport-copies"
              type="number"
              min={1}
              max={layout?.maxCopies}
              placeholder={layout ? String(layout.maxCopies) : undefined}
              value={copies}
              onChange={(e) => setCopies(e.target.value)}
            />
          </Field>
          <Field label={t.sheetFormat} htmlFor="passport-sheet-format">
            <Select
              id="passport-sheet-format"
              value={sheetFormat}
              onChange={(e) => setSheetFormat(e.target.value as "image/jpeg" | "image/png")}
            >
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
            </Select>
          </Field>
        </div>
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={cutLines}
            onChange={(e) => setCutLines(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-medium text-slate-900 dark:text-white">{t.cutLines}</span>
        </label>
        {layout && layout.maxCopies > 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300" aria-live="polite">
            {t.layoutSummary(
              layout.copies,
              layout.cols,
              layout.rows,
              layout.sheetPx.width,
              layout.sheetPx.height,
            )}
          </p>
        ) : layout ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {t.doesNotFit}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={generate} disabled={busy}>
            {busy ? t.generating : t.generate}
          </Button>
          <Button type="button" variant="secondary" onClick={shareSettings}>
            {copied ? t.copied : t.shareSettings}
          </Button>
          <span className="text-xs text-slate-500 dark:text-slate-400">{t.shareHint}</span>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}
      </section>

      {result ? (
        <section aria-label={t.checklist} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={result.singleUrl} alt={t.singleTitle} className="mx-auto max-h-64 w-auto" />
              <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                {t.singleTitle} · {result.width} × {result.height}px · {formatBytes(result.singleBlob.size)}
              </figcaption>
              <div className="mt-3 text-center">
                <Button
                  type="button"
                  onClick={() =>
                    download(
                      result.singleBlob,
                      `passport-size-photo-${result.width}x${result.height}.jpg`,
                    )
                  }
                >
                  {t.downloadSingle}
                </Button>{" "}
                <ShareFileButton
                  fileName={`passport-size-photo-${result.width}x${result.height}.jpg`}
                  mimeType="image/jpeg"
                  getBlob={() => result.singleBlob}
                />
              </div>
            </figure>
            <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={result.sheetUrl} alt={t.sheetResultTitle} className="mx-auto max-h-64 w-auto" />
              <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                {t.sheetResultTitle} · {result.layout.copies} × · {result.layout.sheetPx.width} ×{" "}
                {result.layout.sheetPx.height}px · {formatBytes(result.sheetBlob.size)}
              </figcaption>
              <div className="mt-3 text-center">
                <Button
                  type="button"
                  onClick={() =>
                    download(
                      result.sheetBlob,
                      `passport-photo-sheet-${result.layout.copies}-copies.${result.sheetFormat === "image/png" ? "png" : "jpg"}`,
                    )
                  }
                >
                  {t.downloadSheet}
                </Button>{" "}
                <ShareFileButton
                  fileName={`passport-photo-sheet-${result.layout.copies}-copies.${result.sheetFormat === "image/png" ? "png" : "jpg"}`}
                  mimeType={result.sheetFormat}
                  getBlob={() => result.sheetBlob}
                />
              </div>
            </figure>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t.checklist}</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {checks.map((row) => (
                <li key={row.id} className="flex items-center justify-between gap-3">
                  <span className="text-slate-700 dark:text-slate-200">{checkLabel(row.id)}</span>
                  <span
                    className={
                      row.pass
                        ? "font-medium text-green-700 dark:text-green-300"
                        : "font-medium text-red-600 dark:text-red-400"
                    }
                  >
                    {row.pass ? `✓ ${t.pass}` : `✗ ${t.fail}`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t.printHint}</p>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-sm text-blue-600 underline dark:text-blue-400"
          >
            {t.different}
          </button>
        </section>
      ) : null}

      <p className="text-sm text-slate-600 dark:text-slate-300">
        {locale === "hi" ? (
          <>
            परीक्षा फ़ॉर्म के लिए ठीक KB सीमा चाहिए तो{" "}
            <Link href="/hi/tools/compress-image-to-kb" className="text-blue-600 underline">
              फ़ोटो का साइज़ KB में कम करें
            </Link>{" "}
            और हस्ताक्षर के लिए{" "}
            <Link href="/hi/tools/signature-cleaner" className="text-blue-600 underline">
              हस्ताक्षर साफ़ करें
            </Link>{" "}
            टूल इस्तेमाल करें।
          </>
        ) : (
          <>
            Need an exact KB limit for an exam form? Use{" "}
            <Link href="/tools/compress-image-to-kb" className="text-blue-600 underline">
              compress image to KB
            </Link>
            , and for the signature use the{" "}
            <Link href="/tools/signature-cleaner" className="text-blue-600 underline">
              signature cleaner
            </Link>
            .
          </>
        )}
      </p>
    </div>
  );
}
