"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { Field } from "@/components/ui/Input";
import { validateImageFile, type ImageFileProblem } from "@/lib/image-compression";
import { FORM_PRESETS } from "@/lib/image-presets";
import { prepareImageFile } from "@/lib/heic";
import { copyText, enumParam, numericParam, shareUrl } from "@/lib/share-state";
import {
  applyBrush,
  blurMask,
  composite,
  segmentBackground,
  workingSize,
  type BackgroundChoice,
  type RgbaImage,
} from "@/lib/white-background";
import {
  ENGLISH_WHITE_BG_LABELS,
  HINDI_WHITE_BG_LABELS,
} from "@/lib/white-background-labels";
import dynamic from "next/dynamic";
import { ENGLISH_IMAGE_TO_KB_LABELS, type ImageToKbLabels } from "@/lib/image-to-kb-labels";

// Exact-KB pipeline (crop/checklist/padding) loads only after a photo is
// processed — keeps it out of this page's first-load JS (re-audit fix).
const ImageToKb = dynamic(
  () => import("./ImageToKb").then((m) => m.ImageToKb),
  { ssr: false },
);
import { HINDI_IMAGE_TO_KB_LABELS } from "@/lib/image-to-kb-labels-hi";
import { useImagePaste } from "./useImagePaste";

/**
 * White-background photo tool: classical border flood-fill segmentation +
 * manual erase/restore brush (no AI model — see lib/white-background.ts for
 * the licence/size decision), then handoff to the exact-KB pipeline with
 * photo presets, face-guide crop and checklist. Nothing uploads.
 */

const PHOTO_PRESET_IDS = FORM_PRESETS.filter((p) => p.uploadId === "photo").map((p) => p.id);
const BG_CHOICES: BackgroundChoice[] = ["white", "light-grey", "light-blue", "transparent"];

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  trackToolComplete("download");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function WhiteBackgroundPhoto({ locale = "en" }: { locale?: "en" | "hi" }) {
  const t = locale === "hi" ? HINDI_WHITE_BG_LABELS : ENGLISH_WHITE_BG_LABELS;
  const kbLabels: ImageToKbLabels =
    locale === "hi"
      ? { ...HINDI_IMAGE_TO_KB_LABELS, choose: t.choose, dropPrompt: t.dropPrompt }
      : { ...ENGLISH_IMAGE_TO_KB_LABELS, choose: t.choose, dropPrompt: t.dropPrompt, presetLabel: "Exam photo preset" };

  const [bg, setBg] = useState<BackgroundChoice>("white");
  const [sensitivity, setSensitivity] = useState(50);
  const [feather, setFeather] = useState(30);
  const [brushMode, setBrushMode] = useState<"off" | "erase" | "restore">("off");
  const [brushSize, setBrushSize] = useState(40);
  // Keyboard brush cursor, as fractions of the photo (Batch E a11y).
  const [brushCursor, setBrushCursor] = useState({ x: 0.5, y: 0.5 });
  const [brushFocused, setBrushFocused] = useState(false);
  const [compare, setCompare] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [working, setWorking] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [bgFraction, setBgFraction] = useState<number | null>(null);
  const [resultFile, setResultFile] = useState<File | null>(null);
  const [resultVersion, setResultVersion] = useState(0);
  const [canUndo, setCanUndo] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const beforeRef = useRef<HTMLCanvasElement>(null);
  const afterRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<RgbaImage | null>(null);
  const maskRef = useRef<Uint8ClampedArray | null>(null);
  const undoRef = useRef<Uint8ClampedArray[]>([]);
  const paintingRef = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Settings-only share state (never the photo): read once on mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const b = enumParam(params, "bg", BG_CHOICES);
    if (b) setBg(b);
    const s = numericParam(params, "s");
    if (s !== undefined) setSensitivity(Math.min(100, Math.max(0, Number(s))));
    const f = numericParam(params, "f");
    if (f !== undefined) setFeather(Math.min(100, Math.max(0, Number(f))));
  }, []);

  const renderAfter = useCallback(() => {
    const img = imgRef.current;
    const mask = maskRef.current;
    const canvas = afterRef.current;
    if (!img || !mask || !canvas) return;
    const out = composite(img, mask, bg);
    canvas.width = img.width;
    canvas.height = img.height;
    canvas.getContext("2d")?.putImageData(new ImageData(out.data as Uint8ClampedArray<ArrayBuffer>, img.width, img.height), 0, 0);
  }, [bg]);

  const publishResult = useCallback(async () => {
    const canvas = afterRef.current;
    if (!canvas) return;
    const type = bg === "transparent" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.95));
    if (!blob) return;
    const name = bg === "transparent" ? "photo-transparent.png" : "photo-white-background.jpg";
    setResultFile(new File([blob], name, { type }));
    setResultVersion((v) => v + 1);
  }, [bg]);

  const recompute = useCallback(
    (sens: number, fea: number) => {
      const img = imgRef.current;
      if (!img) return;
      setWorking(true);
      // Let the spinner paint before the synchronous flood fill.
      setTimeout(() => {
        const { mask, backgroundFraction } = segmentBackground(img, { sensitivity: sens, feather: fea });
        maskRef.current = blurMask(mask, img.width, img.height, fea / 25);
        undoRef.current = [];
        setCanUndo(false);
        setBgFraction(backgroundFraction);
        renderAfter();
        void publishResult();
        setWorking(false);
      }, 30);
    },
    [renderAfter, publishResult],
  );

  const scheduleRecompute = useCallback(
    (sens: number, fea: number) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => recompute(sens, fea), 250);
    },
    [recompute],
  );

  useEffect(() => {
    if (hasPhoto && maskRef.current) {
      renderAfter();
      void publishResult();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bg]);

  // New photo: canvases have just mounted — draw "before", then segment.
  useEffect(() => {
    if (!hasPhoto || !imgRef.current) return;
    const img = imgRef.current;
    const before = beforeRef.current;
    if (before) {
      before.width = img.width;
      before.height = img.height;
      before.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(img.data) as Uint8ClampedArray<ArrayBuffer>, img.width, img.height), 0, 0);
    }
    recompute(sensitivity, feather);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPhoto]);

  const problemMessage = useCallback(
    (problem: ImageFileProblem): string =>
      problem === "too-large" ? t.errTooLarge : problem === "empty" ? t.errEmpty : t.errNotImage,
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
      let prepared: File;
      try {
        prepared = await prepareImageFile(file);
      } catch {
        setError(`${file.name}: ${t.errHeic}`);
        return;
      }
      try {
        const bitmap = await createImageBitmap(prepared);
        const size = workingSize(bitmap.width, bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = size.width;
        canvas.height = size.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no 2d context");
        ctx.drawImage(bitmap, 0, 0, size.width, size.height);
        const imageData = ctx.getImageData(0, 0, size.width, size.height);
        imgRef.current = { data: imageData.data, width: size.width, height: size.height };
        setError(null);
        // Canvases mount with hasPhoto; the effect below draws + segments.
        setHasPhoto(false);
        requestAnimationFrame(() => setHasPhoto(true));
      } catch {
        setError(t.errProcess);
      }
    },
    [problemMessage, t],
  );
  useImagePaste(onSelect);

  const paint = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const img = imgRef.current;
      const mask = maskRef.current;
      const canvas = afterRef.current;
      if (!img || !mask || !canvas || brushMode === "off") return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * img.width;
      const y = ((e.clientY - rect.top) / rect.height) * img.height;
      const radius = (brushSize / 200) * Math.max(img.width, img.height);
      applyBrush(mask, img.width, img.height, x, y, radius, brushMode === "erase" ? 0 : 255);
      renderAfter();
    },
    [brushMode, brushSize, renderAfter],
  );

  const paintAt = useCallback(
    (fx: number, fy: number) => {
      const img = imgRef.current;
      const mask = maskRef.current;
      if (!img || !mask || brushMode === "off") return;
      const radius = (brushSize / 200) * Math.max(img.width, img.height);
      applyBrush(mask, img.width, img.height, fx * img.width, fy * img.height, radius, brushMode === "erase" ? 0 : 255);
      renderAfter();
    },
    [brushMode, brushSize, renderAfter],
  );

  const onBrushKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLCanvasElement>) => {
      if (brushMode === "off") return;
      const step = e.shiftKey ? 0.01 : 0.04;
      const move = (dx: number, dy: number) => {
        e.preventDefault();
        setBrushCursor((c) => ({
          x: Math.min(1, Math.max(0, c.x + dx)),
          y: Math.min(1, Math.max(0, c.y + dy)),
        }));
      };
      switch (e.key) {
        case "ArrowLeft": move(-step, 0); break;
        case "ArrowRight": move(step, 0); break;
        case "ArrowUp": move(0, -step); break;
        case "ArrowDown": move(0, step); break;
        case " ":
        case "Enter": {
          e.preventDefault();
          if (!e.repeat && maskRef.current) {
            undoRef.current.push(new Uint8ClampedArray(maskRef.current));
            if (undoRef.current.length > 20) undoRef.current.shift();
            setCanUndo(true);
          }
          paintAt(brushCursor.x, brushCursor.y);
          void publishResult();
          break;
        }
        case "+":
        case "=": e.preventDefault(); setBrushSize((v) => Math.min(100, v + 5)); break;
        case "-":
        case "_": e.preventDefault(); setBrushSize((v) => Math.max(5, v - 5)); break;
        default: break;
      }
    },
    [brushMode, brushCursor, paintAt, publishResult],
  );

  const download = useCallback(
    (format: "jpg" | "png") => {
      const canvas = afterRef.current;
      if (!canvas) return;
      canvas.toBlob(
        (blob) => {
          if (blob) downloadBlob(blob, format === "png" ? "photo-transparent.png" : "photo-white-background.jpg");
        },
        format === "png" ? "image/png" : "image/jpeg",
        0.95,
      );
    },
    [],
  );

  const shareSettings = useCallback(async () => {
    const ok = await copyText(shareUrl({ bg, s: String(sensitivity), f: String(feather) }));
    setNotice(ok ? t.linkCopied : t.copyFailed);
  }, [bg, sensitivity, feather, t]);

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
            void onSelect(Array.from(e.dataTransfer.files ?? []));
          }}
          className={
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors " +
            (dragOver ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30" : "border-slate-300 dark:border-slate-600")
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
          <input ref={inputRef} type="file" accept="image/*" className="hidden" aria-label={t.choose}
            onChange={(e) => void onSelect(Array.from(e.target.files ?? []))} />
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" aria-label={t.takePhoto}
            onChange={(e) => void onSelect(Array.from(e.target.files ?? []))} />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{t.pasteHint}</p>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>
        ) : null}
        {notice ? <p aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">{notice}</p> : null}

        {hasPhoto ? (
          <>
            <div className="relative mx-auto max-w-md overflow-hidden rounded-lg border border-slate-200 bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#fff_0%_50%)] bg-[length:20px_20px] dark:border-slate-700">
              <canvas ref={afterRef} role="img" aria-label={brushMode === "off" ? t.previewAlt : `${t.previewAlt}. ${t.brushKeyboard}`}
                tabIndex={brushMode === "off" ? undefined : 0}
                onKeyDown={onBrushKeyDown}
                onFocus={() => setBrushFocused(true)}
                onBlur={() => setBrushFocused(false)}
                className="block h-auto w-full touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                onPointerDown={(e) => {
                  if (brushMode === "off" || !maskRef.current) return;
                  undoRef.current.push(new Uint8ClampedArray(maskRef.current));
                  if (undoRef.current.length > 20) undoRef.current.shift();
                  setCanUndo(true);
                  paintingRef.current = true;
                  (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
                  paint(e);
                }}
                onPointerMove={(e) => paintingRef.current && paint(e)}
                onPointerUp={() => {
                  paintingRef.current = false;
                  void publishResult();
                }} />
              <canvas ref={beforeRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ clipPath: `inset(0 ${100 - compare}% 0 0)` }} />
              {brushMode !== "off" && brushFocused ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-500 bg-blue-500/20"
                  style={{
                    left: `${brushCursor.x * 100}%`,
                    top: `${brushCursor.y * 100}%`,
                    width: `${brushSize / 2}%`,
                    paddingTop: `${brushSize / 2}%`,
                  }}
                />
              ) : null}
              <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">{t.before}</span>
              <span className="absolute right-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">{t.after}</span>
            </div>
            <Field label={t.compare} htmlFor="wb-compare">
              <input id="wb-compare" type="range" min={0} max={100} value={compare}
                onChange={(e) => setCompare(Number(e.target.value))} className="w-full accent-blue-600" />
            </Field>
            {working ? <p aria-live="polite" className="text-sm text-slate-500">{t.working}</p> : null}
            {bgFraction !== null && bgFraction < 0.08 ? (
              <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">{t.qualityWarn}</p>
            ) : null}

            <Field label={t.background} htmlFor="wb-bg" hint={t.backgroundHint}>
              <div id="wb-bg" className="flex flex-wrap gap-2" role="group" aria-label={t.background}>
                {BG_CHOICES.map((choice) => (
                  <Button key={choice} type="button" variant={bg === choice ? "primary" : "secondary"}
                    aria-pressed={bg === choice} onClick={() => setBg(choice)}>
                    {t.backgrounds[choice]}
                  </Button>
                ))}
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={`${t.sensitivity}: ${sensitivity}`} htmlFor="wb-sens" hint={t.sensitivityHint}>
                <input id="wb-sens" type="range" min={0} max={100} value={sensitivity} className="w-full accent-blue-600"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSensitivity(v);
                    scheduleRecompute(v, feather);
                  }} />
              </Field>
              <Field label={`${t.feather}: ${feather}`} htmlFor="wb-feather" hint={t.featherHint}>
                <input id="wb-feather" type="range" min={0} max={100} value={feather} className="w-full accent-blue-600"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setFeather(v);
                    scheduleRecompute(sensitivity, v);
                  }} />
              </Field>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-900 dark:text-white">{t.brush}</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t.brush}>
                <Button type="button" variant={brushMode === "erase" ? "primary" : "secondary"} aria-pressed={brushMode === "erase"}
                  onClick={() => setBrushMode("erase")}>{t.brushErase}</Button>
                <Button type="button" variant={brushMode === "restore" ? "primary" : "secondary"} aria-pressed={brushMode === "restore"}
                  onClick={() => setBrushMode("restore")}>{t.brushRestore}</Button>
                <Button type="button" variant={brushMode === "off" ? "primary" : "secondary"} aria-pressed={brushMode === "off"}
                  onClick={() => setBrushMode("off")}>{t.brushOff}</Button>
                <Button type="button" variant="secondary" disabled={!canUndo}
                  onClick={() => {
                    const prev = undoRef.current.pop();
                    if (prev) {
                      maskRef.current = prev;
                      setCanUndo(undoRef.current.length > 0);
                      renderAfter();
                      void publishResult();
                    }
                  }}>{t.undo}</Button>
                <Button type="button" variant="secondary" onClick={() => recompute(sensitivity, feather)}>{t.resetMask}</Button>
              </div>
              <Field label={`${t.brushSize}: ${brushSize}`} htmlFor="wb-brush" hint={`${t.brushHint} ${t.brushKeyboard}`}>
                <input id="wb-brush" type="range" min={5} max={100} value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))} className="w-full accent-blue-600" />
              </Field>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => download(bg === "transparent" ? "png" : "jpg")}>
                {bg === "transparent" ? t.downloadPng : t.downloadJpg}
              </Button>
              <ShareFileButton
                fileName={bg === "transparent" ? "photo-transparent.png" : "photo-white-background.jpg"}
                mimeType={bg === "transparent" ? "image/png" : "image/jpeg"}
                getBlob={() =>
                  new Promise<Blob | null>((resolve) => {
                    const canvas = afterRef.current;
                    if (!canvas) return resolve(null);
                    canvas.toBlob(
                      resolve,
                      bg === "transparent" ? "image/png" : "image/jpeg",
                      0.95,
                    );
                  })
                }
              />
              <Button type="button" variant="secondary" onClick={() => void shareSettings()}>{t.shareSettings}</Button>
              <button type="button" onClick={() => inputRef.current?.click()}
                className="text-sm text-blue-600 underline dark:text-blue-400">{t.different}</button>
            </div>

            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t.tipsHeading}</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                {t.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          </>
        ) : null}
      </section>

      {resultFile && bg !== "transparent" ? (
        <section aria-label={t.step2} className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{t.step2}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.step2Hint}</p>
          </div>
          <ImageToKb
            key={resultVersion}
            initialFile={resultFile}
            hidePicker
            labels={kbLabels}
            locale={locale}
            showFormPresets
            presetIds={PHOTO_PRESET_IDS}
            defaultPresetId="ibps-photo"
            presets={[20, 50, 100]}
            cropKind="photo"
            downloadBaseName="photo"
          />
        </section>
      ) : null}
    </div>
  );
}
