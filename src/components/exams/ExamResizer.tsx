"use client";

import { useCallback, useRef, useState } from "react";
import { ImageToKb } from "@/components/tools/ImageToKb";
import type { ExamUpload } from "@/lib/exams";
import { cleanSignature, blobToFile } from "@/lib/signature-clean";
import { MAX_IMAGE_BYTES, validateImageFile } from "@/lib/image-compression";
import { prepareImageFile } from "@/lib/heic";

/**
 * Lets the user pick which document they're preparing (photo, signature…) and presets the
 * compress-to-KB tool to that document's official limits. Switching document remounts the tool,
 * since each document is a different file.
 *
 * For signature items, an optional "Clean up background" step whitens the background and darkens
 * the ink before compression — useful for phone photos where a grey/shadowed background prevents
 * the file from reaching the minimum KB floor.
 */
export function ExamResizer({ uploads, examSlug }: { uploads: ExamUpload[]; examSlug?: string }) {
  const items = uploads.filter((u) => u.uploadable && u.maxKb !== undefined);
  const [selectedId, setSelectedId] = useState(items[0]?.id);
  const selected = items.find((u) => u.id === selectedId) ?? items[0];
  // e.g. "ibps-sbi-photo" → download "ibps-sbi-photo-32kb.jpg"
  const downloadBaseName = selected
    ? `${(examSlug ?? "exam").replace(/-photo-signature-size$/, "")}-${selected.id}`
    : undefined;

  // Signature cleaner state.
  const [cleanEnabled, setCleanEnabled] = useState(false);
  const [cleanedFile, setCleanedFile] = useState<File | null>(null);
  const [cleaning, setCleaning] = useState(false);
  const [cleanError, setCleanError] = useState<string | null>(null);
  // Run-id guard: prevents a slow clean finishing after the user switched to a new file.
  const cleanRunRef = useRef(0);

  // A signature item shows the cleaner toggle; photo items don't need it.
  const isSignatureItem = !!selected && (selected.id === "signature" || selected.label.toLowerCase().includes("signature"));

  const handleFileForCleaning = useCallback(
    async (file: File) => {
      if (!cleanEnabled) return;
      const problem = validateImageFile(file);
      if (problem) {
        setCleanError(
          problem === "too-large"
            ? `That file is over ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB, which is too large to process safely on a phone. Shrink or re-export it first.`
            : problem === "empty"
              ? "That file is empty or damaged, so it can't be opened. Try a different copy."
              : "Please choose an image file (JPG, PNG or WebP).",
        );
        return;
      }
      const runId = ++cleanRunRef.current;
      setCleaning(true);
      setCleanError(null);
      setCleanedFile(null);
      try {
        // HEIC signatures are decoded on-device first (lazy decoder chunk).
        const prepared = await prepareImageFile(file);
        const blob = await cleanSignature(prepared);
        if (runId !== cleanRunRef.current) return;
        setCleanedFile(blobToFile(blob, file.name.replace(/\.[^.]+$/, "") + "-cleaned.jpg"));
      } catch (e) {
        if (runId !== cleanRunRef.current) return;
        setCleanError(
          e instanceof Error && e.name === "HeicDecodeError"
            ? "This HEIC/HEIF photo couldn't be opened on this device. Try converting it to JPG first, or change your iPhone camera setting to “Most Compatible” and retake it."
            : "Could not clean the image. Try without cleaning.",
        );
      } finally {
        if (runId === cleanRunRef.current) setCleaning(false);
      }
    },
    [cleanEnabled],
  );

  if (!selected) return null;

  return (
    <div className="space-y-5">
      {/* Document picker */}
      {items.length > 1 ? (
        <div role="group" aria-label="Which document are you preparing?" className="flex flex-wrap gap-2">
          {items.map((u) => (
            <button
              key={u.id}
              type="button"
              aria-pressed={u.id === selected.id}
              onClick={() => setSelectedId(u.id)}
              className={
                "inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                (u.id === selected.id
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800")
              }
            >
              {u.label}
            </button>
          ))}
        </div>
      ) : null}

      {/* Limits reminder */}
      <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
        <strong>{selected.label}:</strong> {selected.minKb ? `${selected.minKb}–` : "up to "}
        {selected.maxKb} KB{selected.format ? `, ${selected.format}` : ""}
        {selected.dimensions ? ` · ${selected.dimensions}` : ""}
      </p>

      {/* Signature cleaner toggle — shown only for signature uploads */}
      {isSignatureItem ? (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={cleanEnabled}
              onChange={(e) => {
                setCleanEnabled(e.target.checked);
                setCleanedFile(null);
                setCleanError(null);
              }}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-slate-900 dark:text-white">
                Clean up background before resizing
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Whitens a grey or shadowed background and darkens the ink. Useful when your signature was photographed
                on a phone — it also helps reach the minimum KB floor that some portals require.
              </span>
            </span>
          </label>

          {cleanEnabled ? (
            <div className="mt-3 pl-7 text-sm">
              <p className="text-slate-600 dark:text-slate-300">
                Choose a file below. The cleaning runs first, then the size is adjusted.
              </p>
              {cleaning ? (
                <p className="mt-2 flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <span
                    aria-hidden
                    className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"
                  />
                  Cleaning…
                </p>
              ) : null}
              {cleanError ? (
                <p role="alert" className="mt-2 text-red-600 dark:text-red-400">
                  {cleanError}
                </p>
              ) : null}
              {cleanedFile && !cleaning ? (
                <p className="mt-2 text-green-700 dark:text-green-400">
                  ✓ Background cleaned — now adjust the size below.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Compress widget — receives the cleaned file when cleaning is on */}
      {cleanEnabled && isSignatureItem ? (
        <SignatureCleanWrapper
          key={selected.id + ":clean"}
          selected={selected}
          downloadBaseName={downloadBaseName}
          onFile={handleFileForCleaning}
          cleaning={cleaning}
          cleanedFile={cleanedFile}
        />
      ) : (
        <ImageToKb
          key={selected.id}
          defaultKb={selected.maxKb}
          minKb={selected.minKb ?? 0}
          presets={[]}
          exactWidth={selected.exactWidth}
          exactHeight={selected.exactHeight}
          downloadBaseName={downloadBaseName}
        />
      )}
    </div>
  );
}

/**
 * Wraps ImageToKb to intercept the file and run the cleaning step before compression.
 * We can't pass a cleaned file directly into ImageToKb (it manages its own file state),
 * so instead we render ImageToKb in "original file" mode until cleaning finishes, then
 * show a second ImageToKb pre-loaded with the cleaned result.
 */
function SignatureCleanWrapper({
  selected,
  downloadBaseName,
  onFile,
  cleaning,
  cleanedFile,
}: {
  selected: ExamUpload;
  downloadBaseName?: string;
  onFile: (f: File) => void;
  cleaning: boolean;
  cleanedFile: File | null;
}) {
  // Phase 1: show the picker so the user can choose a file and trigger cleaning.
  // Phase 2: once the cleaned file exists, show the compress widget with it pre-loaded.
  //
  // Because ImageToKb manages its own state, we use a hidden file input for the cleaning
  // phase and re-mount ImageToKb once we have the cleaned file.

  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) onFile(f);
    },
    [onFile],
  );

  if (cleanedFile) {
    // Show compress widget with cleaned file already in it.
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Cleaned file ready:{" "}
          <strong className="text-slate-900 dark:text-white">{cleanedFile.name}</strong>
        </p>
        <ImageToKb
          key={cleanedFile.name + cleanedFile.size}
          initialFile={cleanedFile}
          defaultKb={selected.maxKb}
          minKb={selected.minKb ?? 0}
          presets={[]}
          exactWidth={selected.exactWidth}
          exactHeight={selected.exactHeight}
          downloadBaseName={downloadBaseName}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="text-sm text-blue-600 underline dark:text-blue-400"
        >
          Use a different photo
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />
      </div>
    );
  }

  // No cleaned file yet — show a simple file picker + spinner.
  return (
    <div className="space-y-3">
      <div
        className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 p-8 text-center dark:border-slate-600"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">Drag & drop a photo here, or</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={cleaning}
          className="mt-3 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        >
          {cleaning ? "Cleaning…" : "Choose image"}
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleChange} />
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          disabled={cleaning}
          className="mt-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
        >
          Take photo
        </button>
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label="Take photo"
          onChange={handleChange}
        />
      </div>
    </div>
  );
}
