"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Input";
import {
  validateImageFile,
  type ImageFileProblem,
} from "@/lib/image-compression";
import { SIGNATURE_PRESETS } from "@/lib/image-presets";
import {
  DEFAULT_BG_THRESHOLD,
  DEFAULT_FG_BOOST,
  blobToFile,
  cleanSignature,
} from "@/lib/signature-clean";
import dynamic from "next/dynamic";
import { ENGLISH_IMAGE_TO_KB_LABELS, type ImageToKbLabels } from "@/lib/image-to-kb-labels";

// Exact-KB pipeline loads only after a signature is cleaned (re-audit fix).
const ImageToKb = dynamic(
  () => import("./ImageToKb").then((m) => m.ImageToKb),
  { ssr: false },
);
import { HINDI_IMAGE_TO_KB_LABELS } from "@/lib/image-to-kb-labels-hi";
import { useImagePaste } from "./useImagePaste";
import { prepareImageFile } from "@/lib/heic";

/**
 * Standalone signature cleaner: clean a photographed signature (whiten the
 * background, darken the ink, trim the margins), then hand the cleaned file to
 * the exact-KB pipeline with signature-only exam presets, manual crop with the
 * strip guide, pass/fail checklist and disclosed min-KB padding.
 * Everything runs in the browser; the signature is never uploaded.
 */

export interface SignatureCleanerLabels {
  step1: string;
  dropPrompt: string;
  choose: string;
  takePhoto: string;
  pasteHint: string;
  whitening: string;
  whiteningHint: string;
  ink: string;
  inkHint: string;
  trim: string;
  trimHint: string;
  cleaning: string;
  original: string;
  cleaned: string;
  step2: string;
  step2Hint: string;
  different: string;
  errHeic: string;
  errTooLarge: string;
  errEmpty: string;
  errNotImage: string;
  errClean: string;
}

export const ENGLISH_SIGNATURE_LABELS: SignatureCleanerLabels = {
  step1: "1. Add your signature photo",
  dropPrompt: "Drag & drop your signature photo here, or",
  choose: "Choose signature",
  takePhoto: "Take photo",
  pasteHint: "You can also paste an image with Ctrl+V (Cmd+V on a Mac).",
  whitening: "Background whitening",
  whiteningHint: "Higher removes more grey and shadow. Too high can eat faint strokes.",
  ink: "Ink darkness",
  inkHint: "Higher makes the ink blacker. Blue ink becomes dark grey/black, as portals expect.",
  trim: "Trim empty margins",
  trimHint: "Crop to the signature so it fills the box the form expects.",
  cleaning: "Cleaning…",
  original: "Original",
  cleaned: "Cleaned",
  step2: "2. Resize to your exam's limits",
  step2Hint:
    "Pick your exam preset, frame the signature if needed, then make the JPG. The checklist confirms size, dimensions and format before you upload.",
  different: "Use a different photo",
  errHeic: "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to \u201CMost Compatible\u201D and retake it.",
  errTooLarge: "That file is too large to process safely on a phone. Shrink or re-export it first.",
  errEmpty: "That file is empty or damaged, so it can't be opened. Try a different copy.",
  errNotImage: "Please choose an image file (JPG, PNG or WebP).",
  errClean: "Could not clean the image. Try a different photo.",
};

// Drafted Hindi — needs native review before merge.
export const HINDI_SIGNATURE_LABELS: SignatureCleanerLabels = {
  step1: "1. हस्ताक्षर की फ़ोटो डालें",
  dropPrompt: "हस्ताक्षर की फ़ोटो यहाँ खींचकर छोड़ें, या",
  choose: "हस्ताक्षर चुनें",
  takePhoto: "फ़ोटो लें",
  pasteHint: "आप Ctrl+V (Mac पर Cmd+V) से फ़ोटो पेस्ट भी कर सकते हैं।",
  whitening: "पृष्ठभूमि सफ़ेद करना",
  whiteningHint: "ज़्यादा रखने से ग्रे रंग और परछाई ज़्यादा हटती है। बहुत ज़्यादा रखने से हल्की रेखाएँ मिट सकती हैं।",
  ink: "स्याही का गाढ़ापन",
  inkHint: "ज़्यादा रखने से स्याही ज़्यादा काली होती है। नीली स्याही गहरी ग्रे/काली हो जाती है, जैसा पोर्टल चाहते हैं।",
  trim: "खाली किनारे काटें",
  trimHint: "हस्ताक्षर तक क्रॉप करें ताकि वह फ़ॉर्म के बॉक्स में ठीक बैठे।",
  cleaning: "साफ़ हो रहा है…",
  original: "मूल फ़ोटो",
  cleaned: "साफ़ किया गया",
  step2: "2. अपनी परीक्षा की सीमा के हिसाब से साइज़ बदलें",
  step2Hint:
    "अपनी परीक्षा का प्रीसेट चुनें, ज़रूरत हो तो हस्ताक्षर फ्रेम करें, फिर JPG बनाएँ। अपलोड से पहले जाँच-सूची साइज़, पिक्सल और फ़ॉर्मेट की पुष्टि करती है।",
  different: "दूसरी फ़ोटो इस्तेमाल करें",
  errHeic: "यह HEIC/HEIF फ़ोटो इस डिवाइस पर नहीं खुल सकी। पहले इसे JPG में बदलकर देखें, या iPhone कैमरा सेटिंग में “Most Compatible” चुनकर दोबारा फ़ोटो लें।",
  errTooLarge: "यह फ़ाइल फ़ोन पर सुरक्षित रूप से प्रोसेस करने के लिए बहुत बड़ी है। पहले इसे छोटा करें।",
  errEmpty: "यह फ़ाइल खाली या खराब है, इसलिए नहीं खुल सकती। दूसरी कॉपी चुनकर देखें।",
  errNotImage: "कृपया कोई फ़ोटो फ़ाइल चुनें (JPG, PNG या WebP)।",
  errClean: "फ़ोटो साफ़ नहीं हो सकी। दूसरी फ़ोटो चुनकर देखें।",
};

export function SignatureCleanerTool({ locale = "en" }: { locale?: "en" | "hi" }) {
  const t = locale === "hi" ? HINDI_SIGNATURE_LABELS : ENGLISH_SIGNATURE_LABELS;
  const kbLabels: ImageToKbLabels =
    locale === "hi"
      ? { ...HINDI_IMAGE_TO_KB_LABELS, choose: t.choose, dropPrompt: t.dropPrompt }
      : {
          ...ENGLISH_IMAGE_TO_KB_LABELS,
          choose: t.choose,
          dropPrompt: t.dropPrompt,
          presetLabel: "Exam signature preset",
        };

  const [original, setOriginal] = useState<File | null>(null);
  const [cleaned, setCleaned] = useState<File | null>(null);
  const [cleanVersion, setCleanVersion] = useState(0);
  const [cleaning, setCleaning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [bgThreshold, setBgThreshold] = useState(DEFAULT_BG_THRESHOLD);
  const [ink, setInk] = useState(Math.round(DEFAULT_FG_BOOST * 100));
  const [trim, setTrim] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const runRef = useRef(0);

  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [cleanedUrl, setCleanedUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!original) return setOriginalUrl(null);
    const url = URL.createObjectURL(original);
    setOriginalUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [original]);
  useEffect(() => {
    if (!cleaned) return setCleanedUrl(null);
    const url = URL.createObjectURL(cleaned);
    setCleanedUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [cleaned]);

  const problemMessage = useCallback(
    (problem: ImageFileProblem): string =>
      problem === "too-large"
        ? t.errTooLarge
        : problem === "empty"
          ? t.errEmpty
          : t.errNotImage,
    [t],
  );

  const onSelect = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      const problem = validateImageFile(file);
      if (problem) {
        setError(`${file.name}: ${problemMessage(problem)}`);
        return;
      }
      // HEIC signatures are decoded to JPG on the device (lazy decoder).
      let prepared: File;
      try {
        prepared = await prepareImageFile(file);
      } catch {
        setError(`${file.name}: ${t.errHeic}`);
        return;
      }
      setError(null);
      setCleaned(null);
      setOriginal(prepared);
    },
    [problemMessage, t],
  );
  useImagePaste(onSelect);

  // (Re)clean whenever the file or a control changes, debounced so slider
  // drags don't queue a canvas pass per pixel of movement.
  useEffect(() => {
    if (!original) return;
    const runId = ++runRef.current;
    setCleaning(true);
    const timer = setTimeout(async () => {
      try {
        const blob = await cleanSignature(original, {
          bgThreshold,
          fgBoost: ink / 100,
          trimMargins: trim,
        });
        if (runId !== runRef.current) return;
        setCleaned(
          blobToFile(blob, original.name.replace(/\.[^.]+$/, "") + "-cleaned.jpg"),
        );
        setCleanVersion((v) => v + 1);
        setError(null);
      } catch {
        if (runId === runRef.current) setError(t.errClean);
      } finally {
        if (runId === runRef.current) setCleaning(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [original, bgThreshold, ink, trim, t]);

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
            capture="environment"
            className="hidden"
            aria-label={t.takePhoto}
            onChange={(e) => onSelect(Array.from(e.target.files ?? []))}
          />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t.pasteHint}</p>
          {original ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{original.name}</p>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        ) : null}

        {original ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`${t.whitening}: ${bgThreshold}`} htmlFor="sig-whitening" hint={t.whiteningHint}>
                <input
                  id="sig-whitening"
                  type="range"
                  min={120}
                  max={235}
                  value={bgThreshold}
                  onChange={(e) => setBgThreshold(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </Field>
              <Field label={`${t.ink}: ${ink}%`} htmlFor="sig-ink" hint={t.inkHint}>
                <input
                  id="sig-ink"
                  type="range"
                  min={0}
                  max={100}
                  value={ink}
                  onChange={(e) => setInk(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
              </Field>
            </div>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={trim}
                onChange={(e) => setTrim(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium text-slate-900 dark:text-white">{t.trim}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{t.trimHint}</span>
              </span>
            </label>

            <div className="grid gap-4 sm:grid-cols-2" aria-live="polite">
              {originalUrl ? (
                <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={originalUrl} alt={t.original} className="mx-auto max-h-48 w-auto" />
                  <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                    {t.original}
                  </figcaption>
                </figure>
              ) : null}
              <figure className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                {cleanedUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cleanedUrl} alt={t.cleaned} className="mx-auto max-h-48 w-auto" />
                ) : (
                  <div className="flex h-32 items-center justify-center text-sm text-slate-500">
                    {cleaning ? t.cleaning : "…"}
                  </div>
                )}
                <figcaption className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  {cleaning ? t.cleaning : t.cleaned}
                </figcaption>
              </figure>
            </div>
          </>
        ) : null}
      </section>

      {cleaned ? (
        <section aria-label={t.step2} className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t.step2}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.step2Hint}</p>
          </div>
          <ImageToKb
            // Remount when cleaning settings produce a new file, so the KB
            // pipeline (crop, checklist, padding) runs on the latest clean.
            key={cleanVersion}
            initialFile={cleaned}
            hidePicker
            labels={kbLabels}
            locale={locale}
            showFormPresets
            presetIds={SIGNATURE_PRESETS.map((p) => p.id)}
            defaultPresetId="ssc-signature"
            presets={[20, 50, 100]}
            cropKind="signature"
            downloadBaseName="signature"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-sm text-blue-600 underline dark:text-blue-400"
          >
            {t.different}
          </button>
        </section>
      ) : null}
    </div>
  );
}
