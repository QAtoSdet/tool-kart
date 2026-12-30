import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { getExamBySlug, type ExamUpload } from "@/lib/exams";
import { findHindiPage } from "@/lib/hindi";
import { getHindiExamCopy } from "@/lib/hindi-exams";
import { formatDisplayDate } from "@/lib/display-date";

/**
 * Hindi exam photo/signature page, driven by exams.ts: every figure, source and
 * checked date comes from the sourced English data; only prose is translated
 * (src/lib/hindi-exams.ts, drafted Hindi — not native-reviewed).
 */

const UPLOAD_LABELS_HI: Record<string, string> = {
  photo: "फ़ोटो",
  "live-photo": "लाइव फ़ोटो",
  signature: "हस्ताक्षर",
  thumb: "बाएँ अँगूठे का निशान",
  declaration: "हस्तलिखित घोषणा",
  fingers: "उँगलियों और अँगूठों के निशान",
};

const labelHi = (u: ExamUpload) =>
  u.id === "signature" && u.label.toLowerCase().includes("triple")
    ? "तिहरा हस्ताक्षर"
    : (UPLOAD_LABELS_HI[u.id] ?? u.label);

const sizeText = (u: ExamUpload) =>
  u.uploadable && u.minKb !== undefined && u.maxKb !== undefined
    ? `${u.minKb}–${u.maxKb} KB`
    : "अपलोड नहीं होती — लाइव ली जाती है";

export function hindiExamMetadata(slug: string): Metadata {
  const copy = getHindiExamCopy(slug)!;
  return buildMetadata({
    title: copy.metaTitle ?? copy.title,
    description: copy.description,
    path: `/hi/exams/${slug}`,
    keywords: copy.keywords,
  });
}

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const h3 = "text-lg font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export function HindiExamPage({ slug }: { slug: string }) {
  const exam = getExamBySlug(slug)!;
  const copy = getHindiExamCopy(slug)!;
  const englishPath = `/exams/${slug}`;
  const path = `/hi${englishPath}`;
  const uploadable = exam.uploads.filter((u) => u.uploadable);
  const live = exam.uploads.filter((u) => !u.uploadable);
  // Some exams need BOTH an uploaded passport photo and a live photo
  // (UPSC, JEE Main, CUET PG); others are live-only (SSC, RRB NTPC) or
  // upload-only. The Hinglish answer below must match which case applies.
  const uploadedPhoto = exam.uploads.find((u) => u.id === "photo" && u.uploadable);
  const livePhoto = live.find((u) => u.id === "live-photo" || u.id === "photo");
  const mainUpload = uploadable.find((u) => u.id === "signature") ?? uploadable[0];

  const faqs: FaqItem[] = [
    ...(copy.extraFaqs ?? []),
    {
      question: `${exam.name} में फ़ोटो और हस्ताक्षर का साइज़ कितनी होनी चाहिए?`,
      answer: exam.uploads.map((u) => `${labelHi(u)}: ${sizeText(u)}${u.format ? `, ${u.format}` : ""}`).join("। ") + "।",
    },
    {
      question: `${labelHi(mainUpload)} की फ़ाइल ${mainUpload.maxKb} KB के अंदर कैसे करूँ?`,
      answer: `सफ़ेद काग़ज़ पर काली स्याही के पेन से लिखें या साफ़ फ़ोटो लें, खाली हिस्सा क्रॉप करें, फिर हमारे फ़ोटो साइज़ टूल में ${mainUpload.maxKb} KB सीमा चुनकर JPG डाउनलोड करें। फ़ाइल ${mainUpload.minKb} KB से छोटी भी न हो, यह भी देख लें — न्यूनतम सीमा से छोटी फ़ाइल भी अस्वीकार होती है।`,
    },
    {
      question: "क्या मेरी फ़ोटो अपलोड होती है?",
      answer:
        "नहीं। साइज़ बदलना आपके ब्राउज़र में होता है। आपकी फ़ोटो या हस्ताक्षर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।",
    },
  ];

  return (
    <>
      <ArticleJsonLd
        title={copy.title}
        description={copy.description}
        path={path}
        datePublished="2026-12-20"
        dateModified="2026-12-20"
        faqs={faqs}
        inLanguage="hi"
      />
      <HindiToolPage
        shareHeading="इस पेज को शेयर करें"
        title={copy.title}
        description={copy.summary}
        path={path}
        englishPath={englishPath}
        hub={{ name: "परीक्षा फ़ोटो और हस्ताक्षर साइज़", href: "/exams" }}
        faqs={faqs}
        privacyText="फ़ोटो और हस्ताक्षर का साइज़ आपके ब्राउज़र में ही बदला जाता है। आपकी फ़ोटो या हस्ताक्षर हमारे सर्वर पर न भेजे जाते हैं, न सेव होते हैं।"
        explainer={
          <>
            <h2 className={h2}>आधिकारिक नियम ({exam.name})</h2>
            <ul className="list-disc space-y-1 pl-5">
              {exam.uploads.map((u) => (
                <li key={u.id}>
                  <strong>{labelHi(u)}:</strong> {sizeText(u)}
                  {u.format ? `, ${u.format}` : ""}
                  {copy.dimsHi[u.id] ? `। साइज़: ${copy.dimsHi[u.id]}` : ""}
                  {u.exactWidth && u.exactHeight ? `। ठीक पिक्सल साइज़: ${u.exactWidth} × ${u.exactHeight} पिक्सल` : ""}।
                </li>
              ))}
            </ul>
            {exam.uploads.map((u) => (
              <div key={u.id}>
                <h3 className={h3}>{labelHi(u)} के नियम</h3>
                <ul className="list-disc space-y-1 pl-5">
                  {(copy.rulesHi[u.id] ?? []).map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ))}
            {copy.notesHi.map((n) => (
              <p key={n}>{n}</p>
            ))}
            {copy.cycleHi ? <p>{copy.cycleHi}</p> : null}

            <h2 className={h2}>फ़ाइल का साइज़ कैसे बदलें</h2>
            <ol className="list-decimal space-y-1 pl-5">
              <li>सफ़ेद काग़ज़ पर काली स्याही के पेन से साफ़ लिखें, या दिन की रोशनी में साफ़ फ़ोटो लें।</li>
              <li>खाली हिस्सा क्रॉप करें ताकि फ़ोटो या हस्ताक्षर फ़ोटो में बड़ा और साफ़ दिखे।</li>
              <li>
                <Link href="/hi/tools/compress-image-to-kb" className={link}>
                  फ़ोटो का साइज़ KB में कम करें
                </Link>{" "}
                टूल में अपनी सीमा चुनें (जैसे {labelHi(mainUpload)} के लिए {mainUpload.maxKb} KB) और JPG डाउनलोड करें।
              </li>
              <li>
                डाउनलोड की गई फ़ाइल देखें: वह न्यूनतम सीमा से छोटी भी नहीं होनी चाहिए। बहुत छोटी फ़ोटो से शुरू करने पर
                फ़ाइल न्यूनतम सीमा से नीचे जा सकती है; ऐसी स्थिति में बड़ी, साफ़ फ़ोटो लेकर दोबारा कोशिश करें।
              </li>
            </ol>

            <HinglishQuickAnswers
              id={`hinglish-${slug}`}
              heading={`${exam.name} photo signature size: Hinglish mein jawab`}
              intro="Roman script mein likhe aasaan jawab."
              items={[
                ...uploadable.map((u) => ({
                  question: `${exam.name} ${labelHi(u) === "फ़ोटो" ? "photo" : u.id} size kitna hona chahiye?`,
                  answer: `${u.minKb} KB se ${u.maxKb} KB ke beech${u.format ? `, ${u.format}` : ""}. File ${u.maxKb} KB se badi bhi na ho aur ${u.minKb} KB se chhoti bhi nahi — dono haal mein portal reject kar deta hai.`,
                })),
                ...(livePhoto && uploadedPhoto
                  ? [
                      {
                        question: `${exam.name} mein photo upload karni hoti hai kya?`,
                        answer: `Haan, dono chahiye. Ek passport-size photo upload karni hoti hai (${uploadedPhoto.minKb} KB se ${uploadedPhoto.maxKb} KB ke beech${uploadedPhoto.format ? `, ${uploadedPhoto.format.split(/[\/,]/)[0].trim()}` : ""}), aur ek live photo bhi portal mein li jaati hai. Sirf live photo se kaam nahi chalega — uploaded photo bhi zaroori hai.`,
                      },
                    ]
                  : livePhoto
                    ? [
                        {
                          question: `${exam.name} mein photo upload karni hoti hai kya?`,
                          answer:
                            "Photo portal mein live li jaati hai; pehle se li gayi photo upload nahi kar sakte. Upar diye gaye niyam dekhein ki kya upload hota hai aur kya live hota hai.",
                        },
                      ]
                    : []),
              ]}
            />

            <h2 className={h2}>स्रोत</h2>
            <ul className="list-disc space-y-1 pl-5">
              {exam.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener noreferrer" target="_blank" className={link}>
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
            <p>
              ये आँकड़े अंग्रेज़ी पेज पर {formatDisplayDate(exam.lastChecked, "hi")} को आधिकारिक नोटिस से जाँचे गए थे। अगर आपके नोटिस में कुछ अलग
              लिखा हो, तो नोटिस की बात ही सही मानी जाएगी।
            </p>
            {exam.related.length ? (
              <p>
                संबंधित परीक्षाएँ:{" "}
                {exam.related.map((rel, i) => {
                  const relExam = getExamBySlug(rel);
                  const hasHindi = !!findHindiPage(`/exams/${rel}`);
                  return (
                    <span key={rel}>
                      {i > 0 ? " · " : ""}
                      <Link href={hasHindi ? `/hi/exams/${rel}` : `/exams/${rel}`} className={link}>
                        {relExam?.name ?? rel}
                        {hasHindi ? " (हिंदी में)" : " (अंग्रेज़ी में)"}
                      </Link>
                    </span>
                  );
                })}
              </p>
            ) : null}
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-medium text-slate-900 dark:text-white">
            सीधा जवाब: {exam.uploads.map((u) => `${labelHi(u)} ${sizeText(u)}`).join("; ")}।
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <Link href="/hi/tools/compress-image-to-kb" className={link}>
              फ़ोटो या हस्ताक्षर को सीमा के अंदर करें
            </Link>{" "}
            — मुफ़्त, और फ़ोटो अपलोड नहीं होती।
          </p>
        </div>
      </HindiToolPage>
    </>
  );
}
