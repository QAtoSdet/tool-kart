import type { Metadata } from "next";
import Link from "next/link";
import { HindiToolPage } from "@/components/hi/HindiToolPage";
import { HinglishQuickAnswers } from "@/components/hi/HinglishQuickAnswers";
import { qrHinglish } from "@/lib/hinglish";
import { QrCodeGenerator, type QrLabels } from "@/components/tools/QrCodeGenerator";
import type { FaqItem } from "@/components/tools/ToolPage";
import { ToolJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/components/seo/metadata";

// Hindi copy drafted by Muse under Vikas's standing approval (20 Dec 2026); not native-reviewed.
const englishPath = "/tools/qr-code-generator";
const path = `/hi${englishPath}`;
const title = "QR कोड बनाएँ — UPI, Wi-Fi, लिंक";
const metaDescription =
  "मुफ़्त QR कोड जनरेटर हिंदी में: दुकान के लिए UPI पेमेंट QR (UPI ID, रकम, नोट), Wi-Fi, संपर्क कार्ड, लिंक, ईमेल और SMS के QR बनाएँ। PNG/SVG डाउनलोड करें।";

export const metadata: Metadata = buildMetadata({
  title: "QR कोड बनाएँ — UPI QR Code Generator हिंदी में",
  description: metaDescription,
  path,
  keywords: ["upi qr code kaise banaye", "qr code generator hindi", "dukaan ke liye upi qr", "wifi qr code banaye"],
});

const labels: QrLabels = {
  kinds: {
    upi: "UPI पेमेंट", url: "URL / लिंक", wifi: "Wi-Fi", vcard: "संपर्क कार्ड",
    email: "ईमेल", sms: "SMS", phone: "फ़ोन", text: "सादा टेक्स्ट",
  },
  upiId: "पैसे पाने वाले की UPI ID (VPA)",
  upiName: "पैसे पाने वाले का नाम",
  upiAmount: "रकम (₹, वैकल्पिक)",
  upiNote: "नोट (वैकल्पिक)",
  upiWarning:
    "यह सिर्फ़ मानक upi://pay कोड बनाता है — यहाँ कोई पेमेंट नहीं होता और कुछ भी सेव नहीं होता। पैसे देने से पहले अपने UPI ऐप में दिखने वाला नाम ज़रूर जाँचें कि वही व्यक्ति/दुकान है जिसे आप पैसे देना चाहते हैं। दुकान के काउंटर के लिए है तो पहले ₹1 से टेस्ट करें।",
  url: "URL",
  wifiSsid: "Wi-Fi नेटवर्क का नाम (SSID)",
  wifiPassword: "Wi-Fi पासवर्ड",
  wifiSecurity: "सुरक्षा (Security)",
  wifiHidden: "छिपा हुआ नेटवर्क",
  wifiWarning:
    "यह कोड स्कैन करने पर कोई भी आपके Wi-Fi से जुड़ सकेगा — पासवर्ड कोड के अंदर ही होता है। यह आपके डिवाइस पर ही बनता है और कहीं भेजा नहीं जाता, फिर भी छपा कोड सिर्फ़ भरोसेमंद लोगों के साथ शेयर करें।",
  wifiOpen: "पासवर्ड नहीं (open)",
  contactName: "पूरा नाम", contactPhone: "फ़ोन", contactEmail: "ईमेल",
  contactOrg: "संस्था (वैकल्पिक)", contactUrl: "वेबसाइट (वैकल्पिक)",
  emailTo: "ईमेल पता", emailSubject: "विषय (वैकल्पिक)", emailBody: "संदेश (वैकल्पिक)",
  phone: "फ़ोन नंबर", smsMessage: "संदेश (वैकल्पिक)",
  text: "टेक्स्ट या URL",
  size: "साइज़", errorCorrection: "त्रुटि सुधार (Error correction)",
  foreground: "आगे का रंग", background: "पीछे का रंग",
  downloadPng: "PNG डाउनलोड करें", downloadSvg: "SVG डाउनलोड करें",
  copyImage: "फ़ोटो कॉपी करें", copied: "कॉपी हो गया!",
  copyFailed: "इस ब्राउज़र में फ़ोटो कॉपी नहीं होती — PNG डाउनलोड कर लें।",
  generatedAlt: "बना हुआ QR कोड",
  emptyHint: "QR कोड बनाने के लिए जानकारी भरें।",
  encodes: "इस कोड में है:",
  tooLong: "टेक्स्ट बहुत लंबा है (अधिकतम 2000 अक्षर)।",
  generateFailed: "इस जानकारी से QR कोड नहीं बन सका।",
  optional: "वैकल्पिक",
  errors: {
    upiIdMissing: "पैसे पाने वाले की UPI ID (VPA) डालें, जैसे name@okhdfcbank।",
    upiIdInvalid: "यह UPI ID सही नहीं लग रही। यह name@bank जैसी होनी चाहिए — खाली जगह (space) तो नहीं है या @ के बाद का हैंडल तो नहीं छूटा, जाँच लें। कोड बनाने से पहले ID दोबारा मिलाएँ।",
    upiAmountInvalid: "रकम धनात्मक संख्या होनी चाहिए और दशमलव के बाद ज़्यादा से ज़्यादा 2 अंक हों, जैसे 250 या 250.50।",
    upiAmountNotPositive: "रकम ₹0 से ज़्यादा होनी चाहिए। पैसे देने वाले को खुद रकम डालनी हो तो यह खाना खाली छोड़ दें।",
    urlMissing: "URL डालें, जैसे https://example.com।",
    urlIncomplete: "यह URL पूरा नहीं लग रहा — डोमेन नाम जाँच लें।",
    urlInvalid: "यह सही URL नहीं लग रहा।",
    wifiSsidMissing: "Wi-Fi नेटवर्क का नाम (SSID) डालें।",
    wifiPasswordMissing: "Wi-Fi पासवर्ड डालें, या खुले नेटवर्क के लिए “पासवर्ड नहीं (open)” चुनें।",
    contactNameMissing: "संपर्क का नाम डालें।",
    contactEmailInvalid: "यह ईमेल पता सही नहीं लग रहा।",
    emailInvalid: "सही ईमेल पता डालें।",
    phoneInvalid: "सही फ़ोन नंबर डालें, ज़रूरत हो तो देश कोड समेत (जैसे +91…)।",
    textMissing: "कोड में डालने के लिए कुछ टेक्स्ट लिखें।",
  },
  lowContrast:
    "रंगों का अंतर (contrast) बहुत कम है ({ratio}:1) — कई स्कैनर इसे पढ़ नहीं पाएँगे। हल्की पृष्ठभूमि पर बहुत गहरा आगे का रंग चुनें।",
};

const faqs: FaqItem[] = [
  {
    question: "दुकान के लिए UPI QR कोड कैसे बनाएँ?",
    answer:
      "“UPI पेमेंट” चुनें, अपनी UPI ID (जैसे dukaan@okhdfcbank) और नाम डालें। रकम खाली छोड़ेंगे तो ग्राहक खुद रकम डालेंगे; रकम डालेंगे तो वही तय हो जाएगी। PNG डाउनलोड करके छापें और काउंटर पर लगाने से पहले दूसरे फ़ोन से ₹1 का टेस्ट पेमेंट करें।",
  },
  {
    question: "क्या यह साइट पेमेंट करती है?",
    answer:
      "नहीं। कोड में सिर्फ़ मानक upi://pay लिंक होता है; पैसे देने वाले का अपना UPI ऐप (GPay, PhonePe, Paytm, BHIM…) उसे खोलता है और पुष्टि वहीं होती है। आप जो डालते हैं वह किसी सर्वर पर नहीं जाता। पैसे देते समय PIN डालने से पहले ऐप में दिखने वाला नाम हमेशा जाँचें।",
  },
  {
    question: "Wi-Fi QR कोड कैसे काम करता है?",
    answer:
      "यह नेटवर्क का नाम और पासवर्ड मानक WIFI: प्रारूप में कोड में डाल देता है, जिससे फ़ोन कैमरा बिना टाइप किए जुड़ जाता है। पासवर्ड कोड के अंदर होता है, इसलिए स्कैन करने पर कोई भी जुड़ सकेगा — सिर्फ़ भरोसेमंद लोगों को दें।",
  },
  {
    question: "क्या QR कोड की समय-सीमा होती है?",
    answer:
      "नहीं। कोड स्थिर (static) है और जानकारी सीधे उसी में होती है, इसलिए यह कभी समाप्त नहीं होता। UPI ID या Wi-Fi पासवर्ड बदले तो नया कोड बनाएँ।",
  },
];

const h2 = "text-xl font-semibold text-slate-900 dark:text-white";
const link = "text-blue-600 underline dark:text-blue-400";

export default function HindiQrPage() {
  return (
    <>
      <ToolJsonLd name={title} description={metaDescription} path={path} faqs={faqs} inLanguage="hi" />
      <HindiToolPage
        title={title}
        description="UPI पेमेंट, Wi-Fi, संपर्क, लिंक और टेक्स्ट के QR कोड — आपके ब्राउज़र में ही, निजी तौर पर।"
        path={path}
        englishPath={englishPath}
        hub={{ name: "जनरेटर", href: "/generators" }}
        faqs={faqs}
        explainer={
          <>
            <HinglishQuickAnswers
              id="hinglish-qr"
              heading="UPI QR code kaise banaye: Hinglish mein jawab"
              intro="Roman script mein likhe aasaan jawab. Har jawab upar ke generator se mel khaata hai."
              items={qrHinglish()}
            />
            <h2 className={h2}>पहले जाँचें, फिर लगाएँ</h2>
            <p>
              इस टूल से यह जाँच नहीं होती कि UPI ID सही है या आपकी ही है — यह जानकारी सिर्फ़ आपके बैंक ऐप में
              मिलेगी। छपा कोड खुद स्कैन करके देखें कि UPI ऐप में आपका ही नाम दिख रहा है, हो सके तो
              ₹1 का टेस्ट पेमेंट करके। यही जाँच पैसे देने वाले की भी रक्षा करती है: नाम मेल न खाए तो
              PIN बिल्कुल न डालें।
            </p>
            <p>
              दुकान के बिल के लिए{" "}
              <Link href="/hi/tools/gst-calculator" className={link}>GST कैलकुलेटर हिंदी में</Link>{" "}
              और खाते की सुरक्षा के लिए{" "}
              <Link href="/hi/tools/password-generator" className={link}>पासवर्ड जनरेटर</Link> भी देखें।
            </p>
          </>
        }
      >
        <QrCodeGenerator labels={labels} />
      </HindiToolPage>
    </>
  );
}
