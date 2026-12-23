"use client";

/**
 * Developer tools (21 Dec 2026): JSON formatter, Base64, URL encode/decode.
 * Labels prop carries Hindi UI copy (drafted, not native-reviewed); code
 * terms (JSON, Base64, URL) stay in English as developers write them.
 * Pasted content never leaves the device and is never put in share links —
 * only settings (indent/mode) are shareable.
 */
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { trackToolComplete } from "@/lib/analytics";
import {
  BASE64_MAX_FILE_BYTES,
  URL_REFERENCE,
  base64ToBytes,
  base64ToText,
  buildQuery,
  bytesToBase64,
  formatJson,
  jsonPathLookup,
  jsonStats,
  minifyJson,
  parseJson,
  parseQuery,
  sniffFileType,
  textToBase64,
  urlDecode,
  urlEncode,
  wrapBase64,
  type JsonIndent,
  type QueryParam,
  type UrlMode,
} from "@/lib/dev-tools";

const area =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";
const labelCls = "block text-sm font-medium text-slate-700 dark:text-slate-200";
const hintCls = "text-xs text-slate-500 dark:text-slate-400";
const errorCls =
  "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200";
const okCls =
  "rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-900 dark:border-green-900/50 dark:bg-green-950/40 dark:text-green-200";
const selectCls =
  "rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  trackToolComplete("download");
}

export interface DevLabels {
  lang: "en" | "hi";
  input: string;
  output: string;
  copy: string;
  copied: string;
  download: string;
  clear: string;
  sample: string;
  // JSON
  jsonPlaceholder: string;
  indent: string;
  sortKeys: string;
  format: string;
  minify: string;
  valid: string;
  invalidAt: string; // "Invalid JSON — line {line}, column {column}: {message}"
  tree: string;
  pathLabel: string;
  pathHint: string;
  pathNotFound: string;
  stats: string; // "{chars} chars · {bytes} bytes · {keys} keys · depth {depth}"
  openFile: string;
  // Base64
  encode: string;
  decode: string;
  urlSafe: string;
  wrap: string;
  dataUri: string;
  fileToBase64: string;
  decodeToFile: string;
  detected: string; // "Detected: {label} ({bytes} bytes) — a guess from the first bytes"
  b64Placeholder: string;
  textPlaceholder: string;
  // URL
  componentMode: string;
  fullMode: string;
  plusAsSpace: string;
  queryTable: string;
  addParam: string;
  remove: string;
  rebuilt: string;
  reference: string;
  key: string;
  value: string;
}

export const EN_DEV_LABELS: DevLabels = {
  lang: "en",
  input: "Input",
  output: "Output",
  copy: "Copy",
  copied: "Copied!",
  download: "Download",
  clear: "Clear",
  sample: "Load sample",
  jsonPlaceholder: 'Paste JSON here, e.g. {"name":"Asha","marks":[90,85]}',
  indent: "Indent",
  sortKeys: "Sort keys A–Z",
  format: "Format / Beautify",
  minify: "Minify",
  valid: "Valid JSON ✓",
  invalidAt: "Invalid JSON — line {line}, column {column}: {message}",
  tree: "Tree view (tap ▸ to expand)",
  pathLabel: "Find a value (JSONPath)",
  pathHint: "e.g. $.user.name or items[0].id",
  pathNotFound: "Path not found in this JSON.",
  stats: "{chars} chars · {bytes} bytes · {keys} keys · {objects} objects · {arrays} arrays · depth {depth}",
  openFile: "Open .json file",
  encode: "Encode →",
  decode: "← Decode",
  urlSafe: "URL-safe (- and _, no padding)",
  wrap: "Wrap at 76 characters (MIME)",
  dataUri: "Copy as data URI",
  fileToBase64: "File → Base64",
  decodeToFile: "Decode to file",
  detected: "Detected: {label} ({bytes} bytes) — guessed from the first bytes, check before opening",
  b64Placeholder: "Base64 text…",
  textPlaceholder: "Text to encode (Hindi and emoji work — UTF-8)…",
  componentMode: "Component (encodeURIComponent) — for one value",
  fullMode: "Full URL (encodeURI) — keeps : / ? & =",
  plusAsSpace: "Treat + as space (form query strings)",
  queryTable: "Query parameters (edit, then copy the rebuilt URL)",
  addParam: "Add parameter",
  remove: "Remove",
  rebuilt: "Rebuilt URL",
  reference: "Percent-encoding reference",
  key: "Key",
  value: "Value",
};

/* ---------------- JSON tree ---------------- */

function JsonNode({ name, value, depth }: { name: string; value: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  if (value === null || typeof value !== "object") {
    const shown = typeof value === "string" ? `"${value}"` : String(value);
    const colour =
      typeof value === "string"
        ? "text-green-700 dark:text-green-300"
        : typeof value === "number"
          ? "text-blue-700 dark:text-blue-300"
          : "text-purple-700 dark:text-purple-300";
    return (
      <div className="py-0.5" style={{ paddingLeft: depth * 16 }}>
        <span className="text-slate-600 dark:text-slate-300">{name}: </span>
        <span className={colour}>{shown}</span>
      </div>
    );
  }
  const entries = Array.isArray(value)
    ? value.map((v, i) => [String(i), v] as const)
    : Object.entries(value as Record<string, unknown>);
  return (
    <div style={{ paddingLeft: depth * 16 }}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="min-h-11 py-0.5 text-left text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-100"
      >
        <span aria-hidden>{open ? "▾" : "▸"}</span> {name}{" "}
        <span className={hintCls}>
          {Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}
        </span>
      </button>
      {open &&
        entries.slice(0, 200).map(([k, v]) => <JsonNode key={k} name={k} value={v} depth={depth + 1} />)}
      {open && entries.length > 200 && (
        <p className={hintCls} style={{ paddingLeft: 16 }}>
          …and {entries.length - 200} more (tree shows first 200 per level)
        </p>
      )}
    </div>
  );
}

/* ---------------- JSON formatter ---------------- */

const JSON_SAMPLE = '{"name":"Asha Verma","city":"Pune","marks":{"maths":92,"science":88},"subjects":["Maths","Science","Hindi"],"passed":true}';

export function JsonFormatter({ labels = EN_DEV_LABELS }: { labels?: DevLabels }) {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<JsonIndent>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [mode, setMode] = useState<"format" | "minify">("format");
  const [path, setPath] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => (input.trim() ? parseJson(input) : null), [input]);
  const output = useMemo(() => {
    if (!parsed?.ok) return "";
    return mode === "format" ? formatJson(parsed.value, indent, sortKeys) : minifyJson(parsed.value, sortKeys);
  }, [parsed, mode, indent, sortKeys]);
  const stats = useMemo(
    () => (parsed?.ok ? jsonStats(parsed.value, output) : null),
    [parsed, output],
  );
  const pathResult = useMemo(() => {
    if (!parsed?.ok || !path.trim()) return null;
    try {
      const v = jsonPathLookup(parsed.value, path);
      return v === undefined ? { found: false as const } : { found: true as const, text: JSON.stringify(v, null, 2) ?? String(v) };
    } catch (e) {
      return { found: false as const, message: e instanceof Error ? e.message : "" };
    }
  }, [parsed, path]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="json-input" className={labelCls}>{labels.input} (JSON)</label>
        <textarea
          id="json-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={labels.jsonPlaceholder}
          rows={8}
          spellCheck={false}
          className={area}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setInput(JSON_SAMPLE)}>{labels.sample}</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>{labels.openFile}</Button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json,text/plain"
            className="hidden"
            aria-label={labels.openFile}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setInput(await f.text());
              e.target.value = "";
            }}
          />
          <Button type="button" variant="secondary" size="sm" onClick={() => setInput("")}>{labels.clear}</Button>
        </div>
      </div>

      {parsed && !parsed.ok && (
        <p role="alert" className={errorCls}>
          {parsed.error.line !== null
            ? labels.invalidAt
                .replace("{line}", String(parsed.error.line))
                .replace("{column}", String(parsed.error.column))
                .replace("{message}", parsed.error.message)
            : parsed.error.message}
        </p>
      )}
      {parsed?.ok && stats && (
        <p className={okCls}>
          {labels.valid}{" "}
          <span className={hintCls}>
            {labels.stats
              .replace("{chars}", stats.chars.toLocaleString("en-IN"))
              .replace("{bytes}", stats.bytes.toLocaleString("en-IN"))
              .replace("{keys}", String(stats.keys))
              .replace("{objects}", String(stats.objects))
              .replace("{arrays}", String(stats.arrays))
              .replace("{depth}", String(stats.maxDepth))}
          </span>
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="json-indent" className={labelCls}>{labels.indent}</label>
          <select
            id="json-indent"
            value={String(indent)}
            onChange={(e) => setIndent(e.target.value === "tab" ? "tab" : (Number(e.target.value) as 2 | 4))}
            className={selectCls}
          >
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} className="h-5 w-5" />
          {labels.sortKeys}
        </label>
        <div role="group" aria-label={labels.format} className="flex gap-2">
          <Button type="button" size="sm" variant={mode === "format" ? "primary" : "secondary"} onClick={() => setMode("format")}>{labels.format}</Button>
          <Button type="button" size="sm" variant={mode === "minify" ? "primary" : "secondary"} onClick={() => setMode("minify")}>{labels.minify}</Button>
        </div>
      </div>

      <div>
        <label htmlFor="json-output" className={labelCls}>{labels.output}</label>
        <textarea id="json-output" value={output} readOnly rows={10} spellCheck={false} className={area} />
        <div className="mt-2 flex flex-wrap gap-2">
          <CopyButton value={output} label={labels.copy} copiedLabel={labels.copied} />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!output}
            onClick={() => downloadBlob(new Blob([output], { type: "application/json" }), "formatted.json")}
          >
            {labels.download} .json
          </Button>
        </div>
      </div>

      {parsed?.ok && (
        <>
          <div>
            <label htmlFor="json-path" className={labelCls}>{labels.pathLabel}</label>
            <input
              id="json-path"
              value={path}
              onChange={(e) => setPath(e.target.value)}
              placeholder={labels.pathHint}
              spellCheck={false}
              className={area}
            />
            {pathResult && !pathResult.found && <p className={`mt-2 ${hintCls}`}>{pathResult.message || labels.pathNotFound}</p>}
            {pathResult?.found && (
              <pre className={`mt-2 overflow-x-auto whitespace-pre-wrap ${area}`}>{pathResult.text}</pre>
            )}
          </div>
          <div>
            <h3 className={labelCls}>{labels.tree}</h3>
            <div tabIndex={0} className="mt-1 overflow-x-auto rounded-lg border border-slate-200 p-3 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700">
              <JsonNode name="$" value={parsed.value} depth={0} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- Base64 ---------------- */

export function Base64Tool({ labels = EN_DEV_LABELS }: { labels?: DevLabels }) {
  const [text, setText] = useState("");
  const [b64, setB64] = useState("");
  const [urlSafe, setUrlSafe] = useState(false);
  const [wrap, setWrap] = useState(false);
  const [error, setError] = useState("");
  const [fileInfo, setFileInfo] = useState<{ name: string; mime: string; bytes: number } | null>(null);
  const [detected, setDetected] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const encode = () => {
    setError("");
    setDetected("");
    setB64(wrapBase64(textToBase64(text, urlSafe), wrap));
  };
  const decode = () => {
    const r = base64ToText(b64);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    setError("");
    setDetected("");
    setText(r.text);
  };
  const decodeToFile = () => {
    const r = base64ToBytes(b64);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    setError("");
    const type = sniffFileType(r.bytes);
    setDetected(
      labels.detected.replace("{label}", type.label).replace("{bytes}", r.bytes.length.toLocaleString("en-IN")),
    );
    downloadBlob(new Blob([r.bytes.buffer as ArrayBuffer], { type: type.mime }), `decoded.${type.ext}`);
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="b64-text" className={labelCls}>{labels.input} (text)</label>
        <textarea id="b64-text" value={text} onChange={(e) => setText(e.target.value)} placeholder={labels.textPlaceholder} rows={4} spellCheck={false} className={area} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" size="sm" onClick={encode}>{labels.encode}</Button>
        <Button type="button" size="sm" variant="secondary" onClick={decode}>{labels.decode}</Button>
        <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} className="h-5 w-5" />
          {labels.urlSafe}
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} className="h-5 w-5" />
          {labels.wrap}
        </label>
      </div>
      <div>
        <label htmlFor="b64-output" className={labelCls}>Base64</label>
        <textarea id="b64-output" value={b64} onChange={(e) => setB64(e.target.value)} placeholder={labels.b64Placeholder} rows={5} spellCheck={false} className={area} />
        <div className="mt-2 flex flex-wrap gap-2">
          <CopyButton value={b64} label={labels.copy} copiedLabel={labels.copied} />
          <CopyButton
            value={b64 ? `data:${fileInfo?.mime ?? "text/plain"};base64,${b64.replace(/\s+/g, "")}` : ""}
            label={labels.dataUri}
            copiedLabel={labels.copied}
          />
          <Button type="button" variant="secondary" size="sm" disabled={!b64} onClick={decodeToFile}>{labels.decodeToFile}</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>{labels.fileToBase64}</Button>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            aria-label={labels.fileToBase64}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              if (f.size > BASE64_MAX_FILE_BYTES) {
                setError(`That file is ${(f.size / 1024 / 1024).toFixed(1)} MB — the limit here is 10 MB so the page stays responsive.`);
                return;
              }
              const bytes = new Uint8Array(await f.arrayBuffer());
              setError("");
              setDetected("");
              setFileInfo({ name: f.name, mime: f.type || "application/octet-stream", bytes: f.size });
              setB64(wrapBase64(bytesToBase64(bytes, urlSafe), wrap));
            }}
          />
          <Button type="button" variant="secondary" size="sm" onClick={() => { setText(""); setB64(""); setError(""); setDetected(""); setFileInfo(null); }}>{labels.clear}</Button>
        </div>
        {fileInfo && (
          <p className={`mt-2 ${hintCls}`}>
            {fileInfo.name} · {fileInfo.bytes.toLocaleString("en-IN")} bytes → {b64.replace(/\s+/g, "").length.toLocaleString("en-IN")} Base64 chars
          </p>
        )}
        {detected && <p className={`mt-2 ${okCls}`}>{detected}</p>}
        {error && <p role="alert" className={`mt-2 ${errorCls}`}>{error}</p>}
      </div>
    </div>
  );
}

/* ---------------- URL encode/decode ---------------- */

export function UrlTool({ labels = EN_DEV_LABELS }: { labels?: DevLabels }) {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<UrlMode>("component");
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useState<QueryParam[]>([]);
  const [base, setBase] = useState("");
  const [fragment, setFragment] = useState("");

  const encoded = useMemo(() => (input ? urlEncode(input, mode) : ""), [input, mode]);
  const rebuilt = useMemo(() => buildQuery(base, params, fragment), [base, params, fragment]);

  const decodeInput = () => {
    const r = urlDecode(input, mode, plusAsSpace);
    if (!r.ok) {
      setError(r.message);
      return;
    }
    setError("");
    setInput(r.text);
  };
  const parseIntoTable = () => {
    const parsed = parseQuery(input);
    setBase(parsed.base);
    setParams(parsed.params.length ? parsed.params : [{ key: "", value: "" }]);
    setFragment(parsed.fragment);
    setError("");
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="url-input" className={labelCls}>{labels.input} (URL / text)</label>
        <textarea id="url-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="https://example.com/search?q=हिंदी गाने&lang=hi" rows={3} spellCheck={false} className={area} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <label htmlFor="url-mode" className={labelCls}>Mode</label>
          <select id="url-mode" value={mode} onChange={(e) => setMode(e.target.value as UrlMode)} className={selectCls}>
            <option value="component">{labels.componentMode}</option>
            <option value="full">{labels.fullMode}</option>
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
          <input type="checkbox" checked={plusAsSpace} onChange={(e) => setPlusAsSpace(e.target.checked)} className="h-5 w-5" />
          {labels.plusAsSpace}
        </label>
        <Button type="button" size="sm" variant="secondary" onClick={decodeInput}>{labels.decode}</Button>
        <Button type="button" size="sm" variant="secondary" onClick={parseIntoTable}>{labels.queryTable.split("(")[0]}</Button>
      </div>
      {error && <p role="alert" className={errorCls}>{error}</p>}
      <div>
        <label htmlFor="url-output" className={labelCls}>{labels.output} (encoded)</label>
        <textarea id="url-output" value={encoded} readOnly rows={3} spellCheck={false} className={area} />
        <div className="mt-2 flex flex-wrap gap-2">
          <CopyButton value={encoded} label={labels.copy} copiedLabel={labels.copied} />
          <Button type="button" variant="secondary" size="sm" onClick={() => { setInput(""); setError(""); setParams([]); setBase(""); setFragment(""); }}>{labels.clear}</Button>
        </div>
      </div>

      {params.length > 0 && (
        <div>
          <h3 className={labelCls}>{labels.queryTable}</h3>
          <div className="mt-2 space-y-2">
            {params.map((p, i) => (
              <div key={i} className="flex gap-2">
                <input
                  aria-label={`${labels.key} ${i + 1}`}
                  value={p.key}
                  onChange={(e) => setParams(params.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))}
                  placeholder={labels.key}
                  spellCheck={false}
                  className={area}
                />
                <input
                  aria-label={`${labels.value} ${i + 1}`}
                  value={p.value}
                  onChange={(e) => setParams(params.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                  placeholder={labels.value}
                  spellCheck={false}
                  className={area}
                />
                <Button type="button" variant="secondary" size="sm" aria-label={`${labels.remove} ${i + 1}`} onClick={() => setParams(params.filter((_, j) => j !== i))}>
                  ✕
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="secondary" size="sm" className="mt-2" onClick={() => setParams([...params, { key: "", value: "" }])}>
            {labels.addParam}
          </Button>
          <div className="mt-3">
            <label htmlFor="url-rebuilt" className={labelCls}>{labels.rebuilt}</label>
            <textarea id="url-rebuilt" value={rebuilt} readOnly rows={2} spellCheck={false} className={area} />
            <div className="mt-2">
              <CopyButton value={rebuilt} label={labels.copy} copiedLabel={labels.copied} />
            </div>
          </div>
        </div>
      )}

      <details className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
        <summary className="min-h-11 cursor-pointer text-sm font-medium text-slate-800 dark:text-slate-100">{labels.reference}</summary>
        <table className="mt-2 w-full text-left font-mono text-xs">
          <thead>
            <tr className="text-slate-500 dark:text-slate-400">
              <th className="py-1 pr-3">Char</th>
              <th className="py-1 pr-3">Encoded</th>
              <th className="py-1">Note</th>
            </tr>
          </thead>
          <tbody>
            {URL_REFERENCE.map((r) => (
              <tr key={r.char} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-1 pr-3">{r.char}</td>
                <td className="py-1 pr-3">{r.encoded}</td>
                <td className="py-1 font-sans text-slate-500 dark:text-slate-400">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
