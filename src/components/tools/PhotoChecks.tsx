"use client";

/**
 * Advisory exam-photo checks (Batch E, 21 Dec 2026): background, blur,
 * brightness, contrast + face where the browser supports it. Warnings with
 * fixes, never a portal-acceptance promise. Hindi drafted, not reviewed.
 */
import { useEffect, useState } from "react";
import {
  detectFace,
  judgeFaceBox,
  photoChecks,
  photoMetrics,
  pixelsFromImage,
  type FaceCheckResult,
  type PhotoCheck,
} from "@/lib/photo-validation";

const STR = {
  en: {
    title: "Photo checks (advisory)",
    intro: "Quick checks on your original photo for the reasons portals commonly reject photos. These run on your device and are only guidance — the portal makes the final decision, and your notice's rules win over anything here.",
    checking: "Checking photo…",
    ok: "Looks OK",
    warn: "Check this",
    background: {
      ok: "Background looks plain and light.",
      warn: "Background may not be plain white/light — portals often reject coloured or busy backgrounds. Retake against a plain white/light wall, or use the white-background photo tool.",
    },
    blur: {
      ok: "Photo looks sharp enough.",
      warn: "Photo looks blurry or very soft. Retake holding the phone still, tap to focus on the face, and avoid digital zoom.",
    },
    brightness: {
      ok: "Brightness looks fine.",
      warn: "Photo looks too dark or too bright. Face a window or bright light (not behind you) and retake without harsh shadows.",
    },
    contrast: {
      ok: "Contrast looks fine.",
      warn: "Photo looks washed out or flat. Better light usually fixes this; avoid filters and beauty mode.",
    },
    faceNone: "No face was detected. Make sure your face is clearly visible, uncovered and facing the camera — some portals reject photos where the face is not detected.",
    faceMultiple: "More than one face was detected. Exam photos must show only you — retake alone.",
    faceSmall: "Your face looks small in the frame. Move closer so your head and shoulders fill most of the photo, as your notice requires.",
    faceOffCentre: "Your face looks off-centre. Centre it in the frame before cropping.",
    faceOk: "One face detected, centred and a reasonable size.",
    faceManual: "Face check isn't available in this browser, so check manually: face the camera straight on, head and shoulders filling most of the frame, eyes open, no cap/sunglasses, and follow your notice for spectacles and head-covering rules.",
  },
  hi: {
    title: "फ़ोटो जाँच (सलाह के लिए)",
    intro: "आपकी मूल फ़ोटो की तेज़ जाँच — उन कारणों के लिए जिनसे पोर्टल आमतौर पर फ़ोटो रिजेक्ट करते हैं। यह आपके डिवाइस पर होता है और सिर्फ़ मार्गदर्शन है — अंतिम फ़ैसला पोर्टल का है, और आपके नोटिस के नियम यहाँ की किसी भी बात से ऊपर हैं।",
    checking: "फ़ोटो जाँची जा रही है…",
    ok: "ठीक लग रहा है",
    warn: "यह जाँचें",
    background: {
      ok: "पृष्ठभूमि सादी और हल्की लग रही है।",
      warn: "पृष्ठभूमि सादी सफ़ेद/हल्की नहीं लग रही — पोर्टल रंगीन या भरी पृष्ठभूमि अक्सर रिजेक्ट करते हैं। सादी सफ़ेद/हल्की दीवार के सामने फिर लें, या सफ़ेद पृष्ठभूमि वाला टूल इस्तेमाल करें।",
    },
    blur: {
      ok: "फ़ोटो पर्याप्त साफ़ लग रही है।",
      warn: "फ़ोटो धुंधली या बहुत नरम लग रही है। फ़ोन स्थिर रखकर फिर लें, चेहरे पर टैप करके फ़ोकस करें, डिजिटल ज़ूम न करें।",
    },
    brightness: {
      ok: "चमक ठीक लग रही है।",
      warn: "फ़ोटो बहुत अंधेरी या बहुत चमकीली लग रही है। खिड़की या तेज़ रोशनी की ओर मुँह करें (रोशनी पीछे न हो) और तेज़ परछाई के बिना फिर लें।",
    },
    contrast: {
      ok: "कंट्रास्ट ठीक लग रहा है।",
      warn: "फ़ोटो फीकी लग रही है। बेहतर रोशनी से आमतौर पर ठीक हो जाता है; फ़िल्टर और ब्यूटी मोड न इस्तेमाल करें।",
    },
    faceNone: "कोई चेहरा नहीं मिला। सुनिश्चित करें कि चेहरा साफ़ दिखे, ढका न हो और कैमरे की ओर हो — कुछ पोर्टल चेहरा न मिलने पर फ़ोटो रिजेक्ट करते हैं।",
    faceMultiple: "एक से ज़्यादा चेहरे मिले। परीक्षा फ़ोटो में सिर्फ़ आप होने चाहिए — अकेले फिर लें।",
    faceSmall: "फ़्रेम में चेहरा छोटा लग रहा है। पास आएँ ताकि सिर और कंधे फ़ोटो का ज़्यादातर हिस्सा लें, जैसा नोटिस कहता है।",
    faceOffCentre: "चेहरा बीच से हटा लग रहा है। क्रॉप से पहले उसे फ़्रेम के बीच में रखें।",
    faceOk: "एक चेहरा मिला, बीच में और ठीक आकार का।",
    faceManual: "इस ब्राउज़र में चेहरा जाँच उपलब्ध नहीं है, इसलिए खुद जाँचें: कैमरे की ओर सीधे देखें, सिर और कंधे फ़्रेम का ज़्यादातर हिस्सा लें, आँखें खुली, टोपी/धूप का चश्मा नहीं, और चश्मे व सिर ढकने के नियम नोटिस से देखें।",
  },
} as const;

export function PhotoChecks({ file, lang = "en" }: { file: File; lang?: "en" | "hi" }) {
  const t = STR[lang];
  const [checks, setChecks] = useState<PhotoCheck[] | null>(null);
  const [face, setFace] = useState<FaceCheckResult | null>(null);
  const [faceSize, setFaceSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setChecks(null);
    setFace(null);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      const got = pixelsFromImage(img);
      if (!got || cancelled) return;
      setChecks(photoChecks(photoMetrics(got.pixels)));
      setFaceSize({ width: got.pixels.width, height: got.pixels.height });
      const result = await detectFace(got.canvas, got.pixels.width, got.pixels.height);
      if (!cancelled) setFace(result);
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const faceRow = (): { level: "ok" | "warn" | "info"; text: string } | null => {
    if (!face) return null;
    switch (face.status) {
      case "unsupported":
        return { level: "info", text: t.faceManual };
      case "none":
        return { level: "warn", text: t.faceNone };
      case "multiple":
        return { level: "warn", text: t.faceMultiple };
      case "one": {
        if (!faceSize) return null;
        const judged = judgeFaceBox(
          {
            x: faceSize.width * (0.5 + face.centreOffsetRatio) - (face.widthRatio * faceSize.width) / 2,
            y: 0,
            width: face.widthRatio * faceSize.width,
            height: face.heightRatio * faceSize.height,
          },
          faceSize.width,
          faceSize.height,
        );
        if (!judged.sizeOk) return { level: "warn", text: t.faceSmall };
        if (!judged.centredOk) return { level: "warn", text: t.faceOffCentre };
        return { level: "ok", text: t.faceOk };
      }
    }
  };
  const faceInfo = faceRow();

  return (
    <section aria-label={t.title} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <p className="font-medium text-slate-900 dark:text-white">{t.title}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{t.intro}</p>
      {!checks ? (
        <p aria-live="polite" className="text-sm text-slate-500 dark:text-slate-400">{t.checking}</p>
      ) : (
        <ul className="space-y-1.5 text-sm">
          {checks.map((check) => (
            <li key={check.id} className="flex flex-wrap items-baseline gap-x-2">
              <span aria-hidden>{check.level === "ok" ? "✓" : "⚠"}</span>
              <span className={check.level === "ok" ? "font-medium text-green-700 dark:text-green-400" : "font-medium text-amber-700 dark:text-amber-300"}>
                {check.level === "ok" ? t.ok : t.warn}
              </span>
              <span className="text-slate-700 dark:text-slate-200">{t[check.id][check.level]}</span>
            </li>
          ))}
          {faceInfo ? (
            <li className="flex flex-wrap items-baseline gap-x-2">
              <span aria-hidden>{faceInfo.level === "ok" ? "✓" : faceInfo.level === "warn" ? "⚠" : "ℹ"}</span>
              {faceInfo.level !== "info" ? (
                <span className={faceInfo.level === "ok" ? "font-medium text-green-700 dark:text-green-400" : "font-medium text-amber-700 dark:text-amber-300"}>
                  {faceInfo.level === "ok" ? t.ok : t.warn}
                </span>
              ) : null}
              <span className="text-slate-700 dark:text-slate-200">{faceInfo.text}</span>
            </li>
          ) : null}
        </ul>
      )}
    </section>
  );
}
