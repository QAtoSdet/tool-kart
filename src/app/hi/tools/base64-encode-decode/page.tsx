import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { base64Hinglish } from "@/lib/hinglish";
import { Base64Tool } from "@/components/tools/DevTools";
import { HI_DEV_LABELS } from "@/lib/dev-labels-hi";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (21 Dec 2026); not native-reviewed.
const englishPath = "/tools/base64-encode-decode";
const path = `/hi${englishPath}`;
const title = "Base64 Encode / Decode हिंदी में";
const metaDescription =
  "मुफ़्त Base64 encode/decode हिंदी में: text और फ़ाइल Base64 में बदलें और वापस लाएँ। हिंदी और emoji सही रहते हैं (UTF-8), कुछ upload नहीं होता।";

export const metadata: Metadata = buildMetadata({
  title: "Base64 Encode Decode हिंदी में — फ़ाइल भी",
  description: metaDescription,
  path,
  keywords: ["base64 encode", "base64 decode hindi", "file to base64", "base64 kya hai"],
});

const faqs: FaqItem[] = [
  {
    question: "क्या हिंदी या emoji text सही encode होगा?",
    answer:
      "हाँ। पहले text को UTF-8 bytes में बदला जाता है, फिर Base64 — यही कदम छोड़ने से दूसरे टूल देवनागरी बिगाड़ देते हैं। Decode पर असली text बिल्कुल वैसा ही वापस मिलता है, और bytes सही UTF-8 न हों तो बताया जाता है कि यह शायद फ़ाइल है।",
  },
  {
    question: "क्या Base64 encryption है? Password छिपा सकते हैं?",
    answer:
      "नहीं। Base64 सिर्फ़ एक encoding है जिसे कोई भी तुरंत वापस बदल सकता है। Password, token या आधार नंबर को Base64 करके सुरक्षित बिल्कुल न समझें।",
  },
  {
    question: "URL-safe Base64 क्या है?",
    answer:
      "आम Base64 में + और / आते हैं जिनका URL में खास मतलब है। URL-safe रूप (JWT में इस्तेमाल होता है) इनकी जगह - और _ लाता है और = padding हटा देता है। यह टूल दोनों रूप decode कर देता है।",
  },
  {
    question: "फ़ाइल को Base64 और Base64 को फ़ाइल बना सकते हैं?",
    answer:
      "हाँ, 10 MB तक। फ़ाइल चुनने पर उसका Base64 और data URI मिलता है; Base64 paste करके फ़ाइल वापस बनती है। फ़ाइल का प्रकार शुरुआती bytes से अनुमान लगाया जाता है और अनुमान ही बताया जाता है — खोलने से पहले जाँच लें।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiBase64Page() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="Text और फ़ाइल Base64 में बदलें और वापस लाएँ — हिंदी और emoji सही, सब आपके ब्राउज़र में।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "Developer Tools", href: "/developer-tools" }}
        privacyText="Encode और decode आपके ब्राउज़र में होता है। Text, token या फ़ाइल कहीं upload नहीं होती, और किसी share link में भी नहीं जाती।"
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-base64"
              heading="Base64 encode decode kaise karein: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke tool se mel khaata hai."
              items={base64Hinglish()}
            />
            <h2 className={h2}>UTF-8 पहले, वरना हिंदी बिगड़ती है</h2>
            <p>
              Base64 bytes पर काम करता है, अक्षरों पर नहीं। जो टूल text को सीधे encode कर देते
              हैं, वे देवनागरी और emoji पर या तो error देते हैं या अक्षर बिगाड़ देते हैं। यहाँ
              पहले UTF-8 bytes बनते हैं, इसलिए “नमस्ते 🙏” बिल्कुल सही वापस मिलता है।
            </p>
            <h2 className={h2}>फ़ाइल, data URI और JWT</h2>
            <p>
              10 MB तक की फ़ाइल Base64 में बदलें या data URI copy करके HTML/CSS में image लगाएँ।
              Base64 से फ़ाइल वापस बनती है, प्रकार का अनुमान शुरुआती bytes से लगता है। URL-safe
              विकल्प JWT वाला - और _ रूप देता है। Token जाँच रहे हैं तो payload के लिए{" "}
              <Link href="/hi/tools/json-formatter" className={link}>JSON formatter</Link> इस्तेमाल
              करें, और असली secret किसी server वाले decoder में कभी paste न करें।
            </p>
          </>
        }
      >
        <Base64Tool labels={HI_DEV_LABELS} />
      </HindiToolPage>
    </>
  );
}
