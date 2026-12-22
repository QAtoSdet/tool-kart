"use client";

/**
 * Document scanner (EN+Hindi). Client-side only: photos are decoded,
 * corner-detected, perspective-warped and enhanced on the device; the PDF
 * is assembled with a lazily-imported pdf-lib. Nothing uploads — the key
 * trust point versus scanner apps. No OCR (stated on-page).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { trackToolComplete } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { ShareFileButton } from "@/components/retention/ShareFileButton";
import { formatBytes } from "@/lib/image-compression";
import { isHeicFile, prepareImageFile } from "@/lib/heic";
import { createZipBlob } from "@/lib/zip";
import { copyText, enumParam, numericParam, shareUrl } from "@/lib/share-state";
import { OperationProgress } from "@/components/ui/OperationProgress";
import { PROGRESS_LABELS, type ProgressInfo } from "@/lib/progress-labels";
import {
  MAX_SCAN_FILE_BYTES,
  MAX_SCAN_PAGES,
  MAX_SOURCE_EDGE,
  detectCorners,
  enhancePixels,
  insetCorners,
  isUsableQuad,
  kbTargetLadder,
  outputDimensions,
  qualityHints,
  scaleQuad,
  warpPixels,
  type Quad,
  type QualityHints,
  type ScanMode,
  type ScanPageSize,
} from "@/lib/document-scanner";
import {
  ENGLISH_SCANNER_LABELS,
  HINDI_SCANNER_LABELS,
} from "@/lib/document-scanner-labels";

interface ScanPage {
  id: number;
  name: string;
  /** Decoded source photo (long edge capped), kept for warp + loupe. */
  source: HTMLCanvasElement;
  thumbUrl: string;
  displayUrl: string;
  corners: Quad;
  detected: boolean;
  mode: ScanMode;
  brightness: number;
  contrast: number;
  hints: QualityHints;
}

interface ScanResult {
  pdfBlob: Blob;
  jpgBlobs: Blob[];
  targetKb: number | null;
  targetMet: boolean | null;
}

let nextId = 1;
const MODES: ScanMode[] = ["colour", "grey", "bw", "magic"];
const TARGETS = [100, 200, 500];

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("encode failed"))),
      "image/jpeg",
      quality,
    ),
  );
}

/** Render one page: warp + enhance into a fresh canvas at output size. */
function renderPage(
  page: ScanPage,
  pageSize: ScanPageSize,
  dpi: number,
  scale: number,
): HTMLCanvasElement {
  const srcCtx = page.source.getContext("2d", { willReadFrequently: true })!;
  const srcData = srcCtx.getImageData(0, 0, page.source.width, page.source.height);
  const dims = outputDimensions(page.corners, pageSize, dpi, scale);
  const warped = warpPixels(
    srcData.data,
    page.source.width,
    page.source.height,
    page.corners,
    dims.width,
    dims.height,
  );
  enhancePixels(warped, dims.width, dims.height, {
    mode: page.mode,
    brightness: page.brightness,
    contrast: page.contrast,
  });
  const canvas = document.createElement("canvas");
  canvas.width = dims.width;
  canvas.height = dims.height;
  canvas
    .getContext("2d")!
    .putImageData(new ImageData(warped as Uint8ClampedArray<ArrayBuffer>, dims.width, dims.height), 0, 0);
  return canvas;
}

export function DocumentScanner({ lang = "en" }: { lang?: "en" | "hi" }) {
  const labels = lang === "hi" ? HINDI_SCANNER_LABELS : ENGLISH_SCANNER_LABELS;
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pageSize, setPageSize] = useState<ScanPageSize>("a4");
  const [dpi, setDpi] = useState(200);
  const [marginMm, setMarginMm] = useState(10);
  const [targetKb, setTargetKb] = useState<number | null>(null);
  const [customKb, setCustomKb] = useState("");
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<ProgressInfo | null>(null);
  const [adding, setAdding] = useState<ProgressInfo | null>(null);
  const cancelRef = useRef({ cancelled: false });
  const [cameraOn, setCameraOn] = useState(false);
  const [dragCorner, setDragCorner] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceIdRef = useRef<number | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const dragIdRef = useRef<number | null>(null);

  const selected = pages.find((p) => p.id === selectedId) ?? pages[0] ?? null;
  const effectiveTarget = customKb.trim() ? Number(customKb) : targetKb;

  // Settings-only share state (never pages): read once on mount.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const size = enumParam(params, "size", ["a4", "letter", "original"] as const);
    if (size) setPageSize(size);
    const dpiParam = numericParam(params, "dpi");
    if (dpiParam && [150, 200, 300].includes(Number(dpiParam))) setDpi(Number(dpiParam));
    const target = numericParam(params, "target");
    if (target && Number(target) > 0) setTargetKb(Number(target));
    const margin = numericParam(params, "margin");
    if (margin) setMarginMm(Math.max(0, Math.min(30, Number(margin))));
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOn(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setError(labels.cameraError);
    }
  }, [labels.cameraError]);

  /** Decode a file/blob into a ScanPage (detect corners + quality hints). */
  const decodePage = useCallback(
    async (file: File): Promise<ScanPage> => {
      let prepared = file;
      if (isHeicFile(file)) prepared = await prepareImageFile(file);
      const bitmap = await createImageBitmap(prepared, {
        imageOrientation: "from-image",
      }).catch(() => createImageBitmap(prepared));
      const scale = Math.min(1, MAX_SOURCE_EDGE / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const source = document.createElement("canvas");
      source.width = w;
      source.height = h;
      const ctx = source.getContext("2d", { willReadFrequently: true })!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(bitmap, 0, 0, w, h);
      bitmap.close?.();

      // Detection + hints on a ~360px downscale.
      const dScale = Math.min(1, 360 / Math.max(w, h));
      const dw = Math.max(1, Math.round(w * dScale));
      const dh = Math.max(1, Math.round(h * dScale));
      const small = document.createElement("canvas");
      small.width = dw;
      small.height = dh;
      const sctx = small.getContext("2d", { willReadFrequently: true })!;
      sctx.drawImage(source, 0, 0, dw, dh);
      const smallData = sctx.getImageData(0, 0, dw, dh);
      const detection = detectCorners(smallData.data, dw, dh);
      const corners = scaleQuad(detection.quad, w / dw, h / dh);
      const thumb = document.createElement("canvas");
      const tScale = Math.min(1, 220 / Math.max(w, h));
      thumb.width = Math.max(1, Math.round(w * tScale));
      thumb.height = Math.max(1, Math.round(h * tScale));
      thumb.getContext("2d")!.drawImage(source, 0, 0, thumb.width, thumb.height);
      const display = document.createElement("canvas");
      const dispScale = Math.min(1, 1100 / Math.max(w, h));
      display.width = Math.max(1, Math.round(w * dispScale));
      display.height = Math.max(1, Math.round(h * dispScale));
      display.getContext("2d")!.drawImage(source, 0, 0, display.width, display.height);
      return {
        id: nextId++,
        name: file.name,
        source,
        thumbUrl: thumb.toDataURL("image/jpeg", 0.7),
        displayUrl: display.toDataURL("image/jpeg", 0.85),
        corners,
        detected: detection.detected,
        mode: "magic",
        brightness: 0,
        contrast: 0,
        hints: qualityHints(smallData.data, dw, dh),
      };
    },
    [],
  );

  const addFiles = useCallback(
    async (incoming: File[], replaceId?: number) => {
      setError(null);
      setResult(null);
      const errors: string[] = [];
      const accepted: ScanPage[] = [];
      cancelRef.current = { cancelled: false };
      setAdding({ done: 0, total: incoming.length });
      let processed = 0;
      for (const file of incoming) {
        if (cancelRef.current.cancelled) break;
        if (file.size > MAX_SCAN_FILE_BYTES) {
          errors.push(labels.fileTooBig(file.name));
          setAdding({ done: ++processed, total: incoming.length });
          continue;
        }
        if (!file.type.startsWith("image/") && !isHeicFile(file)) {
          errors.push(labels.notImage(file.name));
          setAdding({ done: ++processed, total: incoming.length });
          continue;
        }
        try {
          accepted.push(await decodePage(file));
        } catch {
          errors.push(isHeicFile(file) ? labels.heicError(file.name) : labels.genericError);
        }
        setAdding({ done: ++processed, total: incoming.length });
      }
      setAdding(null);
      if (errors.length) setError(errors.join(" "));
      if (!accepted.length) return;
      if (replaceId != null) {
        setPages((prev) =>
          prev.map((p) => (p.id === replaceId ? { ...accepted[0], id: p.id } : p)),
        );
        setSelectedId(replaceId);
        return;
      }
      setPages((prev) => {
        const room = MAX_SCAN_PAGES - prev.length;
        if (accepted.length > room) setError(labels.tooManyPages(MAX_SCAN_PAGES));
        const next = [...prev, ...accepted.slice(0, Math.max(0, room))];
        if (next.length && selectedId == null) setSelectedId(next[0].id);
        return next;
      });
    },
    [decodePage, labels, selectedId],
  );

  const captureFromCamera = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const blob = await canvasToBlob(canvas, 0.92);
    await addFiles([new File([blob], `scan-${pages.length + 1}.jpg`, { type: "image/jpeg" })]);
  }, [addFiles, pages.length]);

  // Paste anywhere on the tool.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length) void addFiles(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [addFiles]);

  const updatePage = useCallback((id: number, patch: Partial<ScanPage>) => {
    setResult(null);
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const rotatePage = useCallback(
    (page: ScanPage) => {
      const rotated = document.createElement("canvas");
      rotated.width = page.source.height;
      rotated.height = page.source.width;
      const ctx = rotated.getContext("2d", { willReadFrequently: true })!;
      ctx.translate(rotated.width / 2, rotated.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(page.source, -page.source.width / 2, -page.source.height / 2);
      const h = page.source.height;
      const corners = page.corners.map((p) => ({ x: h - p.y, y: p.x })) as Quad;
      // Rotation moves TL->TR etc.; re-order by rotating the list.
      const reordered: Quad = [corners[3], corners[0], corners[1], corners[2]];
      const thumb = document.createElement("canvas");
      const tScale = Math.min(1, 220 / Math.max(rotated.width, rotated.height));
      thumb.width = Math.max(1, Math.round(rotated.width * tScale));
      thumb.height = Math.max(1, Math.round(rotated.height * tScale));
      thumb.getContext("2d")!.drawImage(rotated, 0, 0, thumb.width, thumb.height);
      const display = document.createElement("canvas");
      const dispScale = Math.min(1, 1100 / Math.max(rotated.width, rotated.height));
      display.width = Math.max(1, Math.round(rotated.width * dispScale));
      display.height = Math.max(1, Math.round(rotated.height * dispScale));
      display.getContext("2d")!.drawImage(rotated, 0, 0, display.width, display.height);
      updatePage(page.id, {
        source: rotated,
        corners: reordered,
        thumbUrl: thumb.toDataURL("image/jpeg", 0.7),
        displayUrl: display.toDataURL("image/jpeg", 0.85),
      });
    },
    [updatePage],
  );

  // Live warped preview of the selected page (capped resolution).
  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas || !selected) return;
    const timer = setTimeout(() => {
      try {
        const previewScale = Math.min(1, 700 / Math.max(selected.source.width, selected.source.height));
        const rendered = renderPage(selected, pageSize, dpi, Math.max(0.15, previewScale));
        canvas.width = rendered.width;
        canvas.height = rendered.height;
        canvas.getContext("2d")!.drawImage(rendered, 0, 0);
      } catch {
        /* preview is best-effort */
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [selected, pageSize, dpi]);

  // Loupe: zoomed view around the corner being dragged.
  useEffect(() => {
    const loupe = loupeRef.current;
    if (!loupe || !selected || dragCorner == null) return;
    const ctx = loupe.getContext("2d")!;
    const corner = selected.corners[dragCorner];
    const view = Math.min(selected.source.width, selected.source.height) / 4;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, loupe.width, loupe.height);
    ctx.drawImage(
      selected.source,
      corner.x - view / 2,
      corner.y - view / 2,
      view,
      view,
      0,
      0,
      loupe.width,
      loupe.height,
    );
    ctx.strokeStyle = "#0f766e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(loupe.width / 2, 0);
    ctx.lineTo(loupe.width / 2, loupe.height);
    ctx.moveTo(0, loupe.height / 2);
    ctx.lineTo(loupe.width, loupe.height / 2);
    ctx.stroke();
  }, [selected, dragCorner]);

  const moveCorner = useCallback(
    (page: ScanPage, index: number, x: number, y: number) => {
      const corners = page.corners.map((p, i) =>
        i === index
          ? {
              x: Math.max(0, Math.min(page.source.width, x)),
              y: Math.max(0, Math.min(page.source.height, y)),
            }
          : p,
      ) as Quad;
      updatePage(page.id, { corners });
    },
    [updatePage],
  );

  const cornerFromPointer = (e: React.PointerEvent) => {
    const rect = editorRef.current!.getBoundingClientRect();
    if (!selected) return null;
    return {
      x: ((e.clientX - rect.left) / rect.width) * selected.source.width,
      y: ((e.clientY - rect.top) / rect.height) * selected.source.height,
    };
  };

  const makePdf = useCallback(async () => {
    if (!pages.length) return;
    cancelRef.current = { cancelled: false };
    setProgress(null);
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const { buildScanPdf } = await import("@/lib/document-scanner-pdf");
      const target =
        effectiveTarget != null && Number.isFinite(effectiveTarget) && effectiveTarget > 0
          ? effectiveTarget
          : null;
      const attempts = target ? kbTargetLadder() : [{ scale: 1, quality: 0.88 }];
      let best: ScanResult | null = null;
      let unitsDone = 0;
      const totalUnits = attempts.length * pages.length;
      setProgress({ done: 0, total: totalUnits });
      for (const attempt of attempts) {
        if (cancelRef.current.cancelled) break;
        const jpgBlobs: Blob[] = [];
        const pdfPages = [];
        for (const page of pages) {
          if (cancelRef.current.cancelled) break;
          const canvas = renderPage(page, pageSize, dpi, attempt.scale);
          const blob = await canvasToBlob(canvas, attempt.quality);
          jpgBlobs.push(blob);
          pdfPages.push({
            jpegBytes: new Uint8Array(await blob.arrayBuffer()),
            width: canvas.width,
            height: canvas.height,
          });
          setProgress({ done: ++unitsDone, total: totalUnits });
        }
        if (cancelRef.current.cancelled) break;
        const pdfBytes = await buildScanPdf(pdfPages, pageSize, marginMm);
        const pdfBlob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
        const met = target ? pdfBlob.size <= target * 1000 : null;
        best = { pdfBlob, jpgBlobs, targetKb: target, targetMet: met };
        if (!target || met) break;
      }
      if (cancelRef.current.cancelled) setError(PROGRESS_LABELS[lang].cancelled);
      else setResult(best);
    } catch {
      setError(labels.genericError);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }, [pages, pageSize, dpi, marginMm, effectiveTarget, labels.genericError, lang]);

  const download = useCallback((blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    trackToolComplete("download");
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }, []);

  const shareSettings = useCallback(async () => {
    const params: Record<string, string> = {
      size: pageSize,
      dpi: String(dpi),
      margin: String(marginMm),
    };
    if (effectiveTarget) params.target = String(effectiveTarget);
    setNotice((await copyText(shareUrl(params))) ? labels.linkCopied : labels.copyFailed);
  }, [pageSize, dpi, marginMm, effectiveTarget, labels]);

  const chip = (active: boolean) =>
    "rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
    (active
      ? "border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-400 dark:bg-blue-950/50 dark:text-blue-200"
      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700");

  return (
    <div className="space-y-6">
      {adding ? (
        <OperationProgress
          label={labels.working}
          lang={lang}
          done={adding.done}
          total={adding.total}
          onCancel={() => { cancelRef.current.cancelled = true; }}
          cancelLabel={PROGRESS_LABELS[lang].cancelRemaining}
        />
      ) : null}
      <div
        className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-600"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void addFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">{labels.dropHint}</p>
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*"
          multiple
          className="hidden"
          aria-label={labels.addPages}
          onChange={(e) => {
            void addFiles(e.target.files ? Array.from(e.target.files) : []);
            e.target.value = "";
          }}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label={labels.takePhoto}
          onChange={(e) => {
            void addFiles(e.target.files ? Array.from(e.target.files) : []);
            e.target.value = "";
          }}
        />
        <input
          ref={replaceRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/*"
          capture="environment"
          className="hidden"
          aria-label={labels.replacePage}
          onChange={(e) => {
            const files = e.target.files ? Array.from(e.target.files) : [];
            if (files.length && replaceIdRef.current != null) {
              void addFiles(files.slice(0, 1), replaceIdRef.current);
            }
            e.target.value = "";
          }}
        />
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button type="button" onClick={() => inputRef.current?.click()}>
            {labels.addPages}
          </Button>
          <Button type="button" variant="secondary" onClick={() => void startCamera()}>
            {labels.useCamera}
          </Button>
          <Button type="button" variant="secondary" onClick={() => cameraInputRef.current?.click()}>
            {labels.takePhoto}
          </Button>
        </div>
      </div>

      {cameraOn ? (
        <div className="space-y-3">
          <video ref={videoRef} playsInline muted className="w-full rounded-xl bg-black" />
          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={() => void captureFromCamera()}>
              {labels.capture}
            </Button>
            <Button type="button" variant="secondary" onClick={stopCamera}>
              {labels.closeCamera}
            </Button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800 dark:bg-green-950/40 dark:text-green-300">
          {notice}
        </p>
      ) : null}

      {pages.length > 0 ? (
        <section aria-label={labels.pagesHeading(pages.length)}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {labels.pagesHeading(pages.length)}
          </h2>
          <ol className="mt-3 space-y-2">
            {pages.map((page, idx) => (
              <li
                key={page.id}
                draggable
                onDragStart={() => { dragIdRef.current = page.id; }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const fromId = dragIdRef.current;
                  if (fromId == null || fromId === page.id) return;
                  setResult(null);
                  setPages((prev) => {
                    const from = prev.findIndex((p) => p.id === fromId);
                    const to = prev.findIndex((p) => p.id === page.id);
                    const next = [...prev];
                    const [moved] = next.splice(from, 1);
                    next.splice(to, 0, moved);
                    return next;
                  });
                }}
                className={
                  "flex items-center gap-3 rounded-lg border bg-white p-3 dark:bg-slate-900 " +
                  (selected?.id === page.id
                    ? "border-blue-500 dark:border-blue-400"
                    : "border-slate-200 dark:border-slate-700")
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={page.thumbUrl} alt="" className="h-14 w-11 shrink-0 rounded object-cover" />
                <span className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">{labels.pageN(idx + 1)}</span>{" "}
                  <span className="break-all text-xs text-slate-500 dark:text-slate-400">{page.name}</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {page.detected ? labels.detected : labels.manualCorners}
                  </span>
                </span>
                <button type="button" className={chip(selected?.id === page.id)} onClick={() => setSelectedId(page.id)}>
                  {labels.editPage}
                </button>
                <button
                  type="button"
                  aria-label={`${labels.moveUp}: ${labels.pageN(idx + 1)}`}
                  disabled={idx === 0}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm disabled:opacity-30"
                  onClick={() => {
                    setResult(null);
                    setPages((prev) => {
                      const next = [...prev];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      return next;
                    });
                  }}
                >↑</button>
                <button
                  type="button"
                  aria-label={`${labels.moveDown}: ${labels.pageN(idx + 1)}`}
                  disabled={idx === pages.length - 1}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm disabled:opacity-30"
                  onClick={() => {
                    setResult(null);
                    setPages((prev) => {
                      const next = [...prev];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      return next;
                    });
                  }}
                >↓</button>
                <button
                  type="button"
                  aria-label={`${labels.replacePage}: ${labels.pageN(idx + 1)}`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm"
                  onClick={() => {
                    replaceIdRef.current = page.id;
                    replaceRef.current?.click();
                  }}
                >↺</button>
                <button
                  type="button"
                  aria-label={`${labels.deletePage}: ${labels.pageN(idx + 1)}`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded px-2 py-1 text-sm text-red-600 dark:text-red-400"
                  onClick={() => {
                    setResult(null);
                    setPages((prev) => prev.filter((p) => p.id !== page.id));
                  }}
                >✕</button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {selected ? (
        <section className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">{labels.dragCorners}</p>
          {selected.hints.blurry ? <p className="text-sm text-amber-700 dark:text-amber-400">{labels.qualityHintBlur}</p> : null}
          {selected.hints.glare ? <p className="text-sm text-amber-700 dark:text-amber-400">{labels.qualityHintGlare}</p> : null}
          {selected.hints.dark ? <p className="text-sm text-amber-700 dark:text-amber-400">{labels.qualityHintDark}</p> : null}
          <div className="relative">
            <div
              ref={editorRef}
              className="relative touch-none select-none overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
              style={{ aspectRatio: `${selected.source.width} / ${selected.source.height}` }}
              onPointerMove={(e) => {
                if (dragCorner == null) return;
                const pos = cornerFromPointer(e);
                if (pos) moveCorner(selected, dragCorner, pos.x, pos.y);
              }}
              onPointerUp={() => setDragCorner(null)}
              onPointerCancel={() => setDragCorner(null)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.displayUrl}
                alt={labels.sourceAlt(pages.findIndex((p) => p.id === selected.id) + 1)}
                className="absolute inset-0 h-full w-full object-fill"
                draggable={false}
              />
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox={`0 0 ${selected.source.width} ${selected.source.height}`}
                preserveAspectRatio="none"
                aria-hidden
              >
                <polygon
                  points={selected.corners.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill="rgba(37,99,235,0.12)"
                  stroke="#0f766e"
                  strokeWidth={Math.max(selected.source.width, selected.source.height) / 220}
                />
              </svg>
              {selected.corners.map((corner, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={labels.cornerLabel(labels.cornerNames[i])}
                  className="absolute h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full after:absolute after:-inset-1.5 after:content-[''] border-2 border-white bg-blue-600 shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  style={{
                    left: `${(corner.x / selected.source.width) * 100}%`,
                    top: `${(corner.y / selected.source.height) * 100}%`,
                  }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
                    setDragCorner(i);
                  }}
                  onPointerMove={(e) => {
                    if (dragCorner !== i) return;
                    const pos = cornerFromPointer(e);
                    if (pos) moveCorner(selected, i, pos.x, pos.y);
                  }}
                  onPointerUp={() => setDragCorner(null)}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 25 : 5;
                    const moves: Record<string, [number, number]> = {
                      ArrowLeft: [-step, 0],
                      ArrowRight: [step, 0],
                      ArrowUp: [0, -step],
                      ArrowDown: [0, step],
                    };
                    const move = moves[e.key];
                    if (move) {
                      e.preventDefault();
                      moveCorner(selected, i, corner.x + move[0], corner.y + move[1]);
                    }
                  }}
                />
              ))}
            </div>
            {dragCorner != null ? (
              <canvas
                ref={loupeRef}
                width={140}
                height={140}
                aria-hidden
                className="absolute right-3 top-3 rounded-full border-2 border-blue-600 bg-white shadow-lg"
              />
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => rotatePage(selected)}>
              {labels.rotatePage}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                updatePage(selected.id, {
                  corners: insetCorners(selected.source.width, selected.source.height),
                  detected: false,
                })
              }
            >
              {labels.resetCorners}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                const w = selected.source.width;
                const h = selected.source.height;
                const dScale = Math.min(1, 360 / Math.max(w, h));
                const dw = Math.max(1, Math.round(w * dScale));
                const dh = Math.max(1, Math.round(h * dScale));
                const small = document.createElement("canvas");
                small.width = dw;
                small.height = dh;
                const sctx = small.getContext("2d", { willReadFrequently: true })!;
                sctx.drawImage(selected.source, 0, 0, dw, dh);
                const detection = detectCorners(sctx.getImageData(0, 0, dw, dh).data, dw, dh);
                updatePage(selected.id, {
                  corners: scaleQuad(detection.quad, w / dw, h / dh),
                  detected: detection.detected,
                });
              }}
            >
              {labels.autoDetect}
            </Button>
          </div>
          {!isUsableQuad(selected.corners, selected.source.width, selected.source.height) ? (
            <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">
              {labels.manualCorners}
            </p>
          ) : null}

          <fieldset>
            <legend className="text-base font-semibold text-slate-900 dark:text-white">
              {labels.modeHeading}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={labels.modeHeading}>
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={selected.mode === m}
                  className={chip(selected.mode === m)}
                  onClick={() => updatePage(selected.id, { mode: m })}
                >
                  {labels.modes[m]}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-700 dark:text-slate-200">
                {labels.brightness}: {selected.brightness}
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={selected.brightness}
                  className="mt-1 w-full"
                  onChange={(e) => updatePage(selected.id, { brightness: Number(e.target.value) })}
                />
              </label>
              <label className="text-sm text-slate-700 dark:text-slate-200">
                {labels.contrast}: {selected.contrast}
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={selected.contrast}
                  className="mt-1 w-full"
                  onChange={(e) => updatePage(selected.id, { contrast: Number(e.target.value) })}
                />
              </label>
            </div>
            {pages.length > 1 ? (
              <Button
                type="button"
                variant="secondary"
                className="mt-3"
                onClick={() => {
                  setResult(null);
                  setPages((prev) =>
                    prev.map((p) => ({
                      ...p,
                      mode: selected.mode,
                      brightness: selected.brightness,
                      contrast: selected.contrast,
                    })),
                  );
                }}
              >
                {labels.applyToAll}
              </Button>
            ) : null}
          </fieldset>

          <canvas
            ref={previewRef}
            role="img"
            aria-label={labels.previewAlt(pages.findIndex((p) => p.id === selected.id) + 1)}
            className="w-full rounded-xl border border-slate-200 bg-white dark:border-slate-700"
          />
        </section>
      ) : null}

      <fieldset>
        <legend className="text-base font-semibold text-slate-900 dark:text-white">
          {labels.outputHeading}
        </legend>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{labels.pageSize}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={labels.pageSize}>
              {(["a4", "letter", "original"] as ScanPageSize[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={pageSize === s}
                  className={chip(pageSize === s)}
                  onClick={() => { setPageSize(s); setResult(null); }}
                >
                  {labels.pageSizes[s]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{labels.dpi}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={labels.dpi}>
              {[150, 200, 300].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={dpi === d}
                  className={chip(dpi === d)}
                  onClick={() => { setDpi(d); setResult(null); }}
                >
                  {d} DPI
                </button>
              ))}
            </div>
          </div>
          <label className="text-sm text-slate-700 dark:text-slate-200">
            {labels.margin}: {marginMm}
            <input
              type="range"
              min={0}
              max={30}
              value={marginMm}
              className="mt-1 w-full"
              onChange={(e) => { setMarginMm(Number(e.target.value)); setResult(null); }}
            />
          </label>
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{labels.targetKb}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label={labels.targetKb}>
              <button
                type="button"
                aria-pressed={targetKb == null && !customKb}
                className={chip(targetKb == null && !customKb)}
                onClick={() => { setTargetKb(null); setCustomKb(""); setResult(null); }}
              >
                {labels.noTarget}
              </button>
              {TARGETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={targetKb === t && !customKb}
                  className={chip(targetKb === t && !customKb)}
                  onClick={() => { setTargetKb(t); setCustomKb(""); setResult(null); }}
                >
                  ≤ {t} KB
                </button>
              ))}
              <input
                type="number"
                min={20}
                inputMode="numeric"
                value={customKb}
                placeholder="KB"
                aria-label={labels.targetKb}
                className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
                onChange={(e) => { setCustomKb(e.target.value); setResult(null); }}
              />
            </div>
          </div>
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <Button type="button" disabled={!pages.length || busy} onClick={() => void makePdf()}>
          {busy ? labels.working : labels.makePdf}
        </Button>
        <Button type="button" variant="secondary" onClick={() => void shareSettings()}>
          {labels.shareSettings}
        </Button>
      </div>
      {busy ? (
        <OperationProgress
          label={labels.working}
          lang={lang}
          done={progress?.done}
          total={progress?.total}
          onCancel={() => { cancelRef.current.cancelled = true; }}
          cancelLabel={PROGRESS_LABELS[lang].cancelRemaining}
        />
      ) : null}

      {result ? (
        <section className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-950/30">
          <p role="status" className="text-sm font-medium text-green-900 dark:text-green-200">
            {labels.pdfReady(pages.length, Math.round(result.pdfBlob.size / 1000))}{" "}
            ({formatBytes(result.pdfBlob.size)})
          </p>
          {result.targetKb != null ? (
            <p className="text-sm text-green-900 dark:text-green-200">
              {result.targetMet
                ? labels.targetMet(Math.round(result.pdfBlob.size / 1000), result.targetKb)
                : labels.targetMissed(Math.round(result.pdfBlob.size / 1000), result.targetKb)}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button type="button" onClick={() => download(result.pdfBlob, "scanned-document.pdf")}>
              {labels.downloadPdf}
            </Button>
            <ShareFileButton fileName="scanned-document.pdf" mimeType="application/pdf" getBlob={() => result.pdfBlob} />
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                void createZipBlob(
                  result.jpgBlobs.map((blob, i) => ({ name: `scan-page-${i + 1}.jpg`, blob })),
                ).then((zip) => download(zip, "scanned-pages.zip"))
              }
            >
              {labels.downloadJpgsZip}
            </Button>
            {result.jpgBlobs.map((blob, i) => (
              <Button
                key={i}
                type="button"
                variant="secondary"
                onClick={() => download(blob, `scan-page-${i + 1}.jpg`)}
              >
                {labels.downloadJpg(i + 1)}
              </Button>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">{labels.tipsHeading}</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
          {labels.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
