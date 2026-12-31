import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { ArticleJsonLd } from "@/components/seo/ArticleJsonLd";
import { buildMetadata } from "@/components/seo/metadata";
import type { FaqItem } from "@/components/tools/ToolPage";
import { GST_ITEM_SOURCE } from "@/lib/gst-items";
import { gstItemsHiAtRate, type GstItemRateHi } from "@/lib/gst-items-hi";
import { getGuideBySlug } from "@/lib/guides";
import { formatDisplayDate } from "@/lib/display-date";

const englishPath = "/guides/gst-rates-list-by-item";
const path = `/hi${englishPath}`;
const guide = getGuideBySlug("gst-rates-list-by-item")!;
const title = "GST दर सूची 0%, 5%, 18%, 40%: किस चीज़ पर कितना";
const metaDescription =
  "किस चीज़ पर कितना GST है? 22 सितंबर 2025 से लागू दरों की हिंदी सूची: रोटी-पनीर पर 0%, सीमेंट और छोटी कार पर 18%, तंबाकू पर 40%। स्रोत PIB।";

export const metadata: Metadata = buildMetadata({
  title,
  description: metaDescription,
  path,
  keywords: [
    "gst दर सूची",
    "किस चीज़ पर कितना gst",
    "gst rate list in hindi",
    "18 percent gst items list",
    "5 percent gst items",
    "gst kaise nikale",
  ],
});

const faqs: FaqItem[] = [
  {
    question: "रोटी, पराठे और पनीर पर कितना GST है?",
    answer:
      "शून्य (0%)। PIB की 20 सितंबर 2025 की फ़ैक्टशीट के अनुसार चपाती/रोटी और पहले से पैक, लेबल वाला पनीर 5% से घटकर शून्य हुआ, और पराठा व परोटा 18% से घटकर शून्य हुए।",
  },
  {
    question: "स्कूल की स्टेशनरी पर कितना GST है?",
    answer:
      "पेंसिल, शार्पनर, क्रेयॉन, कॉपी, ग्राफ़ कॉपी, नक्शे और चार्ट पर शून्य (पहले 12%), और रबर पर भी शून्य (पहले 5%), 22 सितंबर 2025 से।",
  },
  {
    question: "बाइक और छोटी कार पर कितना GST है?",
    answer:
      "18%। 350cc तक के दोपहिया वाहन और छोटी कारें 28% से घटकर 18% हुईं। बड़ी कारों पर सीधा 40% लगता है, कोई उपकर नहीं।",
  },
  {
    question: "40% GST किन चीज़ों पर है?",
    answer:
      "तंबाकू उत्पाद (28% से बढ़कर) और बड़ी कारें इस स्लैब में हैं। GST काउंसिल ने पान मसाला, गैस वाले पेय और अन्य लग्ज़री सामान भी इसी स्लैब में रखे हैं; सही सूची के लिए सरकारी अधिसूचना देखें।",
  },
  {
    question: "क्या यह सूची पूरी है?",
    answer:
      "नहीं। इसमें सिर्फ़ वे चीज़ें हैं जिनकी दर आधिकारिक स्रोतों में नाम के साथ दी गई है। किसी उत्पाद की GST दर उसके HSN वर्गीकरण पर निर्भर करती है, इसलिए जो चीज़ यहाँ न मिले, उसकी दर सरकारी अधिसूचना या अपने बिल में देखें।",
  },
];

// The 3% section renders only when the data contains 3% rows (PR #1's expanded
// dataset), so this page is correct whether PR #4 merges before or after PR #1.
const SECTIONS: { rate: GstItemRateHi; id: string; heading: string; note: string }[] = [
  { rate: 0, id: "nil-gst-items", heading: "0% (शून्य) GST वाली चीज़ें", note: "इन पर कोई GST नहीं लगता।" },
  {
    rate: 3,
    id: "gst-3-percent-items",
    heading: "3% GST वाली चीज़ें",
    note: "सोने-चाँदी और आभूषणों पर विशेष दर।",
  },
  {
    rate: 5,
    id: "gst-5-percent-items",
    heading: "5% GST वाली चीज़ें",
    note: "12% वाली ज़्यादातर चीज़ें यहीं आईं, साथ में 18% से घटी कई खाने की चीज़ें भी।",
  },
  {
    rate: 18,
    id: "gst-18-percent-items",
    heading: "18% GST वाली चीज़ें",
    // Neutral wording, accurate in both datasets (not every 18% row fell from 28%).
    note: "मानक दर — सीमेंट और छोटी कारों समेत कई चीज़ों पर यही दर है।",
  },
  { rate: 40, id: "gst-40-percent-items", heading: "40% GST वाली चीज़ें", note: "तंबाकू और लग्ज़री सामान का नया स्लैब।" },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

function RateTable({ rate }: { rate: GstItemRateHi }) {
  const rows = gstItemsHiAtRate(rate);
  return (
    <div tabIndex={0} className="my-4 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-left dark:bg-slate-800">
          <tr>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              चीज़
            </th>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              पहले की दर
            </th>
            <th scope="col" className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
              22 सितंबर 2025 से
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.map((r) => (
            <tr key={r.item}>
              <th scope="row" className="px-3 py-1.5 text-left font-normal text-slate-800 dark:text-slate-100">
                {r.nameHi}
              </th>
              <td className="px-3 py-1.5 text-slate-700 dark:text-slate-200">
                {r.from === null ? "—" : `${r.from}%`}
              </td>
              <td className="px-3 py-1.5 font-medium text-slate-900 dark:text-white">
                {r.to === 0 ? "शून्य" : `${r.to}%`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function HindiGstRatesListPage() {
  return (
    <>
      <ArticleJsonLd
        title={title}
        description={metaDescription}
        path={path}
        datePublished="2026-12-20"
        dateModified="2026-12-20"
        faqs={faqs}
        inLanguage="hi"
      />
      <HindiToolPage
        title={title}
        description="22 सितंबर 2025 से किस आम चीज़ पर कितना GST है, पहले की दर के साथ। दरें अंग्रेज़ी सूची के आधिकारिक स्रोतों से ली गई हैं।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "गाइड", href: "/guides" }}
        faqs={faqs}
        privacyText="यह पेज सिर्फ़ जानकारी के लिए है; इसमें कुछ भी डाला या सेव नहीं होता।"
        explainer={
          <>
            <p>
              जहाँ &ldquo;—&rdquo; लिखा है, वहाँ स्रोत में पहले की दर नहीं दी गई है। स्लैब और CGST/SGST के
              बँटवारे को समझने के लिए{" "}
              <Link href="/guides/gst-rates-in-india-explained" className={link}>
                GST दरें समझें
              </Link>{" "}
              (अंग्रेज़ी में) देखें, और किसी रकम पर GST जोड़ना या घटाना हो तो{" "}
              <Link href="/hi/tools/gst-calculator" className={link}>
                हिंदी GST कैलकुलेटर
              </Link>{" "}
              इस्तेमाल करें।
            </p>

            {SECTIONS.filter((s) => gstItemsHiAtRate(s.rate).length > 0).map((s) => (
              <section key={s.id}>
                <h2 id={s.id} className={h2}>
                  {s.heading}
                </h2>
                <p>{s.note}</p>
                <RateTable rate={s.rate} />
              </section>
            ))}

            <h2 className={h2}>और छूट या कमी वाली सेवाएँ</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>व्यक्तिगत स्वास्थ्य बीमा पर GST से छूट है।</li>
              <li>स्कूल और यूनिवर्सिटी की औपचारिक शिक्षा पर छूट बनी हुई है।</li>
              <li>डॉक्टरों, अस्पतालों और जाँच केंद्रों की स्वास्थ्य सेवाओं पर छूट बनी हुई है।</li>
              <li>दवाइयाँ 12% से घटकर 5% या शून्य हुईं, दवाई के हिसाब से।</li>
            </ul>

            <h2 className={h2}>स्रोत और यह जानकारी कितनी ताज़ा है</h2>
            <p>
              मुख्य स्रोत:{" "}
              <a href={GST_ITEM_SOURCE.url} rel="noopener noreferrer" target="_blank" className={link}>
                PIB फ़ैक्टशीट: GST Reforms for a New Generation (20 सितंबर 2025)
              </a>
              । अंग्रेज़ी सूची के आधिकारिक स्रोत वहाँ दिए गए हैं (गाइड की तारीख़: {formatDisplayDate(guide.lastModified, "hi")})। GST
              काउंसिल की बाद की अधिसूचनाएँ भी आ सकती हैं, इसलिए किसी ख़ास उत्पाद की दर पर भरोसा करने से पहले
              सरकारी अधिसूचना या अपने बिल में पुष्टि कर लें।
            </p>

            <HinglishQuickAnswers
              id="hinglish-gst-list"
              heading="GST rate list: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab."
              items={[
                {
                  question: "Kis cheez par kitna GST hai?",
                  answer:
                    "22 September 2025 se roti, paratha aur paneer par 0% GST hai, zyadatar roz-marra ki cheezon par 5%, cement, chhoti car aur 350cc tak ki bike par 18%, aur tambaku aur badi car par 40%. Upar ki table mein har cheez ki dar di gayi hai.",
                },
                {
                  question: "GST kaise nikale?",
                  answer:
                    "Pehle upar ki list mein apni cheez ki dar dekhein, phir GST = rakam × dar ÷ 100. Hindi GST calculator se rakam daalkar seedha jawab bhi dekh sakte hain.",
                },
              ]}
            />
          </>
        }
      >
        <div className="space-y-3">
          <p className="font-medium text-slate-900 dark:text-white">
            संक्षेप में: रोटी-पराठा-पनीर 0% · रोज़मर्रा की चीज़ें ज़्यादातर 5% · सीमेंट, छोटी कार, 350cc तक की बाइक 18% ·
            तंबाकू और बड़ी कार 40%।
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            किसी रकम पर GST जोड़ना या घटाना है?{" "}
            <Link href="/hi/tools/gst-calculator" className={link}>
              हिंदी GST कैलकुलेटर खोलें
            </Link>
            ।
          </p>
        </div>
      </HindiToolPage>
    </>
  );
}
