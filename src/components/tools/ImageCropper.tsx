"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { drawCroppedImage, type CropSelection, type Dimensions } from "@/lib/image-compression";
import {
  DEFAULT_CROP_STATE,
  MAX_CROP_ZOOM,
  MIN_CROP_ZOOM,
  clampZoom,
  cropRectFor,
  cropSelectionFor,
  dragToOffset,
  isDefaultCrop,
  nextRotation,
  rotatedDimensions,
  type CropState,
} from "@/lib/image-crop";

/** Every visible string, so the Hindi page can reuse the cropper. */
export interface CropLabels {
  title: string;
  hint: string;
  zoom: string;
  rotateLeft: string;
  rotateRight: string;
  reset: string;
  frameLabel: string;
}

export const ENGLISH_CROP_LABELS: CropLabels = {
  title: "Frame your image (optional)",
  hint: "Drag to move, pinch or use the slider to zoom. Skip this and the centre is used, as before.",
  zoom: "Zoom",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  reset: "Reset framing",
  frameLabel: "Crop frame. Drag to move, arrow keys nudge, plus and minus zoom.",
};

/**
 * Manual crop framing: drag / pinch / slider zoom / quarter-turn rotate,
 * with the aspect locked to the selected preset or exam spec (free framing
 * keeps the image's own aspect). The preview is a downscaled canvas; the
 * actual crop is applied at full resolution by the compression pipeline.
 *
 * Skipping it (default state) reports null, so the pipeline centre-crops
 * exactly as before — no forced extra step.
 */
export function ImageCropper({
  file,
  aspect,
  kind = "photo",
  labels: t = ENGLISH_CROP_LABELS,
  onChange,
}: {
  file: File;
  /** Crop window aspect (width/height); null = free framing (image aspect). */
  aspect: number | null;
  kind?: "photo" | "signature" | "free";
  labels?: CropLabels;
  onChange: (selection: CropSelection | null) => void;
}) {
  const [state, setState] = useState<CropState>(DEFAULT_CROP_STATE);
  const [dims, setDims] = useState<Dimensions | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<number | null>(null);

  // Load the image once per file; preview draws from this element.
  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const frameAspect = aspect ?? (dims ? rotatedDimensions(dims, state.rotation).width / rotatedDimensions(dims, state.rotation).height : 4 / 3);

  // Report the selection (null while untouched = centre-crop as before).
  useEffect(() => {
    if (!dims) return;
    onChange(isDefaultCrop(state) ? null : cropSelectionFor(dims, aspect, state));
    // onChange is a stable setState in parents; state/dims/aspect drive this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims, aspect, state]);

  // Draw the downscaled preview whenever framing changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !dims) return;
    const rect = cropRectFor(dims, aspect, state);
    const previewW = 640;
    const previewH = Math.max(1, Math.round(previewW / frameAspect));
    canvas.width = previewW;
    canvas.height = previewH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, previewW, previewH);
    drawCroppedImage(
      ctx,
      img as CanvasImageSource & Dimensions,
      rect,
      state.rotation,
      { width: previewW, height: previewH },
    );
  }, [dims, aspect, state, frameAspect]);

  const frameSize = useCallback((): Dimensions => {
    const el = frameRef.current;
    return el ? { width: el.clientWidth, height: el.clientHeight } : { width: 0, height: 0 };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      pinchRef.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev || !dims) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2 && pinchRef.current) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist > 0) {
        setState((s) => ({ ...s, zoom: clampZoom(s.zoom * (dist / pinchRef.current!)) }));
        pinchRef.current = dist;
      }
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    if (dx === 0 && dy === 0) return;
    setState((s) =>
      dragToOffset(
        s,
        dx,
        dy,
        frameSize(),
        rotatedDimensions(dims, s.rotation),
        cropRectFor(dims, aspect, s),
      ),
    );
  };

  const endPointer = (e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    setState((s) => ({ ...s, zoom: clampZoom(s.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)) }));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.2 : 0.05;
    const move = (dx: number, dy: number) =>
      setState((s) => ({
        ...s,
        offsetX: Math.min(1, Math.max(-1, s.offsetX + dx)),
        offsetY: Math.min(1, Math.max(-1, s.offsetY + dy)),
      }));
    switch (e.key) {
      case "ArrowLeft":
        move(-step, 0);
        break;
      case "ArrowRight":
        move(step, 0);
        break;
      case "ArrowUp":
        move(0, -step);
        break;
      case "ArrowDown":
        move(0, step);
        break;
      case "+":
      case "=":
        setState((s) => ({ ...s, zoom: clampZoom(s.zoom * 1.1) }));
        break;
      case "-":
      case "_":
        setState((s) => ({ ...s, zoom: clampZoom(s.zoom / 1.1) }));
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  return (
    <div className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-700">
      <div>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{t.title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{t.hint}</p>
      </div>

      <div
        ref={frameRef}
        role="application"
        aria-label={t.frameLabel}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        className="relative mx-auto cursor-grab touch-none overflow-hidden rounded-md bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing dark:bg-slate-800"
        style={{
          aspectRatio: String(frameAspect),
          width: `min(100%, ${Math.round(420 * frameAspect)}px)`,
          maxHeight: 420,
        }}
      >
        <canvas ref={canvasRef} className="h-full w-full" aria-hidden />
        {/* Guide overlay: face oval for photos, inset strip for signatures. */}
        {kind === "photo" ? (
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[6%] h-[72%] w-[62%] -translate-x-1/2 rounded-[50%] border-2 border-dashed border-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
          />
        ) : kind === "signature" ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-[4%] inset-y-[18%] rounded border-2 border-dashed border-white/80 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          {t.zoom}
          <input
            type="range"
            min={MIN_CROP_ZOOM}
            max={MAX_CROP_ZOOM}
            step={0.01}
            value={state.zoom}
            aria-label={t.zoom}
            onChange={(e) => setState((s) => ({ ...s, zoom: clampZoom(Number(e.target.value)) }))}
            className="w-36 accent-blue-600"
          />
          <span className="tabular-nums text-slate-500 dark:text-slate-400">{state.zoom.toFixed(2)}×</span>
        </label>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setState((s) => ({ ...s, rotation: nextRotation(s.rotation, -1) }))}
        >
          ⟲ {t.rotateLeft}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => setState((s) => ({ ...s, rotation: nextRotation(s.rotation, 1) }))}
        >
          ⟳ {t.rotateRight}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setState(DEFAULT_CROP_STATE)}>
          {t.reset}
        </Button>
      </div>
    </div>
  );
}
