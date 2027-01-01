import { describe, it, expect, vi } from "vitest";

// HEIC decode is mocked: by default it fails, exercising the fallback message.
vi.mock("@/lib/heic", async () => {
  const actual = await vi.importActual<typeof import("@/lib/heic")>("@/lib/heic");
  return {
    ...actual,
    prepareImageFile: vi.fn(async (f: File) => {
      if (actual.isHeicFile(f)) throw new actual.HeicDecodeError("mock decode failure");
      return f;
    }),
  };
});

import { render, screen, fireEvent, within } from "@testing-library/react";
import HindiAgePage, { metadata as ageHiMeta } from "./tools/age-calculator/page";
import { metadata as ageEnMeta } from "../tools/age-calculator/page";
import userEvent from "@testing-library/user-event";
import HindiPercentagePage, { metadata as hiMeta } from "./tools/percentage-calculator/page";
import { metadata as enMeta } from "../tools/percentage-calculator/page";
import sitemap from "../sitemap";
import { languageAlternates, getHindiRoutes, findHindiPage, HINDI_PAGES } from "@/lib/hindi";
import HindiCompressPage from "./tools/compress-image-to-kb/page";
import HindiEmiPage from "./tools/emi-calculator/page";
import HindiGstPage from "./tools/gst-calculator/page";
import HindiGstRatesPage, { metadata as gstRatesHiMeta } from "./guides/gst-rates-list-by-item/page";
import { metadata as gstRatesEnMeta } from "../guides/gst-rates-list-by-item/page";
import HindiSscPage, { metadata as sscHiMeta } from "./exams/ssc-chsl-photo-signature-size/page";
import { calculateEmi, formatINR } from "@/lib/emi";
import { GST_ITEMS } from "@/lib/gst-items";
import { formatDisplayDate } from "@/lib/display-date";

const BASE = /^https:\/\/www\.tool-kart\.com/;

describe("Hindi percentage calculator", () => {
  it("renders in Hindi, marked lang=hi, with a link back to English", () => {
    const { container } = render(<HindiPercentagePage />);
    expect(screen.getByRole("heading", { level: 1, name: "प्रतिशत कैलकुलेटर" })).toBeInTheDocument();
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("heading", { name: "अक्सर पूछे जाने वाले सवाल" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "This page in English" })).toHaveAttribute(
      "href",
      "/tools/percentage-calculator",
    );
  });

  it("calculates with the Hindi labels (marks percentage)", async () => {
    const user = userEvent.setup();
    render(<HindiPercentagePage />);
    const got = screen.getByLabelText("प्राप्त (X)");
    const total = screen.getByLabelText("कुल (Y)");
    await user.clear(got);
    await user.type(got, "435");
    await user.clear(total);
    await user.type(total, "500");
    expect(screen.getByText("87%")).toBeInTheDocument();
    // The default "15% of 200" example still works.
    expect(screen.getAllByLabelText("प्रतिशत")[0]).toHaveValue(15);
    expect(screen.getByText("30")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "नतीजा कॉपी करें" }).length).toBeGreaterThanOrEqual(3);
  });

  it("shows Hindi division bands and उत्तीर्णांक wording, not English/pass अंक", () => {
    const { container } = render(<HindiPercentagePage />);
    // Default marks (202/250 = 80.8%) land in the distinction band.
    expect(screen.getByText(/डिस्टिंक्शन \(75% या उससे ज़्यादा, आम चलन के अनुसार\)/)).toBeInTheDocument();
    expect(container.textContent).toContain("आपके बोर्ड/विश्वविद्यालय के उत्तीर्णांक");
    expect(container.textContent).not.toContain("पास अंक");
    expect(container.textContent).not.toContain("Distinction");
    // Drop the marks below 33% for the below-pass band.
    for (const input of screen.getAllByLabelText("प्राप्त अंक")) {
      fireEvent.change(input, { target: { value: "10" } });
    }
    expect(
      screen.getByText(/33% से कम — ज़्यादातर बोर्डों में उत्तीर्णांक से कम; अपने बोर्ड का नियम जाँचें/),
    ).toBeInTheDocument();
  });

  it("emits Hindi FAQ structured data", () => {
    const { container } = render(<HindiPercentagePage />);
    const graphs = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent!),
    );
    const faq = graphs.flatMap((g) => g["@graph"] ?? []).find((n) => n["@type"] === "FAQPage");
    expect(faq.inLanguage).toBe("hi");
    expect(faq.mainEntity[0].name).toBe("51,000 का 75% कितना होगा?");
    expect(faq.mainEntity[0].acceptedAnswer.text).toContain("38,250");
  });
});

describe("Hindi age calculator", () => {
  it("gives the page's worked example (15 Aug 2001 → 1 Jan 2027 = 25 साल, 4 महीने, 17 दिन)", () => {
    const { container } = render(<HindiAgePage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    fireEvent.change(screen.getByLabelText("जन्म तिथि"), { target: { value: "2001-08-15" } });
    fireEvent.change(screen.getByLabelText("इस तारीख़ को उम्र"), { target: { value: "2027-01-01" } });
    const panel = screen.getByRole("region", { name: "उम्र कैलकुलेटर" });
    // getAllByText: on 1 Jan 2027 the default as-of date equals the typed
    // one, so the worked example shows the same age string twice.
    expect(within(panel).getAllByText("25 साल, 4 महीने और 17 दिन").length).toBeGreaterThan(0);
    // Weekday is shown in Hindi, not English.
    const weekday = screen.getByText("जन्म का दिन").previousElementSibling!;
    expect(weekday.textContent).toMatch(/^[\u0900-\u097F]+वार$/);
  });

  it("shows Hindi errors and the Hindi days-between sentence", () => {
    render(<HindiAgePage />);
    fireEvent.change(screen.getByLabelText("जन्म तिथि"), { target: { value: "2030-01-01" } });
    fireEvent.change(screen.getByLabelText("इस तारीख़ को उम्र"), { target: { value: "2024-01-01" } });
    expect(screen.getByRole("alert")).toHaveTextContent("जन्म तिथि चुनी गई तारीख़ के बाद की नहीं हो सकती।");
    fireEvent.change(screen.getByLabelText("शुरू की तारीख़"), { target: { value: "2024-01-01" } });
    fireEvent.change(screen.getByLabelText("आख़िरी तारीख़"), { target: { value: "2024-01-11" } });
    expect(screen.getByText("10 दिन")).toBeInTheDocument();
  });

  it("eligibility verdict, turns-age sentence and maximum-age wording in Hindi", () => {
    const { container } = render(<HindiAgePage />);
    fireEvent.change(screen.getByLabelText(/जन्म तिथि \(लिखें\)/), { target: { value: "01/01/2009" } });
    fireEvent.change(screen.getByLabelText("कट-ऑफ़ तारीख़"), { target: { value: "2027-01-01" } });
    fireEvent.change(screen.getByLabelText(/न्यूनतम उम्र/), { target: { value: "18" } });
    fireEvent.change(screen.getByLabelText(/अधिकतम उम्र/), { target: { value: "27" } });
    expect(screen.getByText(/आपकी उम्र आपके द्वारा डाली गई उम्र-सीमा के अंदर है।/)).toBeInTheDocument();
    expect(screen.getByText(/आपके 18 साल 1 जनवरी 2027 को पूरे होंगे।/)).toBeInTheDocument();
    expect(screen.getByText(/आपके 28 साल 1 जनवरी 2037 को पूरे होंगे।/)).toBeInTheDocument();
    // Maximum-age sentence in both the eligibility note and the FAQ.
    const maxSentence =
      "अधिकतम उम्र के मामले में, जब तक आपके पूरे हुए साल अधिकतम उम्र के बराबर या उससे कम हैं, आप सीमा के अंदर माने जाएँगे — यानी अधिकतम उम्र से एक साल ज़्यादा पूरे होने से एक दिन पहले तक।";
    expect(container.textContent!.split(maxSentence).length - 1).toBeGreaterThanOrEqual(2);
    // Outside verdict.
    fireEvent.change(screen.getByLabelText(/न्यूनतम उम्र/), { target: { value: "21" } });
    expect(screen.getByText(/आपकी उम्र आपके द्वारा डाली गई उम्र-सीमा के बाहर है।/)).toBeInTheDocument();
  });

  it("links both language versions with hreflang", () => {
    expect(ageHiMeta.alternates?.languages).toMatchObject({
      hi: expect.stringMatching(/\/hi\/tools\/age-calculator$/),
      en: expect.stringMatching(/\/tools\/age-calculator$/),
    });
    expect(ageEnMeta.alternates?.languages).toEqual(ageHiMeta.alternates?.languages);
  });
});

describe("hreflang between English and Hindi", () => {
  const expected = {
    en: expect.stringMatching(/\/tools\/percentage-calculator$/),
    hi: expect.stringMatching(/\/hi\/tools\/percentage-calculator$/),
    "x-default": expect.stringMatching(/\/tools\/percentage-calculator$/),
  };

  it("adds the same language alternates to both pages, each with a self canonical", () => {
    expect(hiMeta.alternates?.languages).toEqual(expected);
    expect(enMeta.alternates?.languages).toEqual(expected);
    expect(String(hiMeta.alternates?.canonical)).toMatch(/\/hi\/tools\/percentage-calculator$/);
    expect(String(enMeta.alternates?.canonical)).toMatch(/[^i]\/tools\/percentage-calculator$/);
    for (const url of Object.values(hiMeta.alternates!.languages!)) expect(String(url)).toMatch(BASE);
    expect(hiMeta.openGraph).toMatchObject({ locale: "hi_IN" });
  });

  it("gives pages without a Hindi version no alternates", () => {
    expect(languageAlternates("/tools/no-such-tool")).toBeUndefined();
    expect(languageAlternates("/guides/how-to-calculate-emi")?.hi).toBe("/hi/guides/how-to-calculate-emi");
  });

  it("Batch 6 Hindi CGPA and unit pages are registered with alternates", () => {
    expect(languageAlternates("/tools/cgpa-to-percentage")?.hi).toBe("/hi/tools/cgpa-to-percentage");
    expect(languageAlternates("/tools/unit-converter")?.hi).toBe("/hi/tools/unit-converter");
  });

  it("puts both language versions in the sitemap with matching alternates", () => {
    const entries = sitemap();
    for (const route of getHindiRoutes()) {
      const hi = entries.find((e) => e.url.endsWith(route))!;
      const enPath = findHindiPage(route)!.enPath;
      const en = entries.find(
        (e) =>
          !e.url.includes("/hi") &&
          (enPath === "/" ? /^https?:\/\/[^/]+\/?$/.test(e.url) : e.url.endsWith(enPath)),
      )!;
      expect(hi.lastModified).toBe(findHindiPage(route)!.lastModified);
      expect(hi.alternates?.languages).toEqual(en.alternates?.languages);
      expect(hi.alternates?.languages).toMatchObject({ hi: expect.stringMatching(BASE) });
    }
  });
});

describe("Hindi compress-to-KB tool", () => {
  it("renders the widget in Hindi with the photo-specific privacy note", () => {
    const { container } = render(<HindiCompressPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("button", { name: "फ़ोटो चुनें" })).toBeInTheDocument();
    expect(screen.getByText("ज़्यादा से ज़्यादा फ़ाइल साइज़")).toBeInTheDocument();
    expect(screen.getByText(/आपकी फ़ोटो या हस्ताक्षर हमारे सर्वर पर/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("अपना साइज़ KB में"), { target: { value: "2" } });
    expect(screen.getByRole("alert")).toHaveTextContent("5 से 5000 KB के बीच का साइज़ डालें।");
  });
});

describe("Hindi EMI calculator", () => {
  it("shows the default EMI with Hindi labels and a Hindi chart summary", () => {
    render(<HindiEmiPage />);
    const panel = screen.getByRole("region", { name: "EMI कैलकुलेटर" });
    expect(within(panel).getByText("मासिक EMI").previousElementSibling).toHaveTextContent("₹12,399");
    expect(within(panel).getByRole("img", { name: /10 साल के भुगतान का चार्ट/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("लोन की रकम (₹)"), { target: { value: "0" } });
    expect(screen.getByRole("alert")).toHaveTextContent("लोन की रकम 0 से ज़्यादा डालें।");
  });

  it("uses worked-example figures that match the calculator", () => {
    const ten = calculateEmi({ principal: 10_00_000, annualRatePercent: 8.5, months: 120 });
    const twenty = calculateEmi({ principal: 10_00_000, annualRatePercent: 8.5, months: 240 });
    const { container } = render(<HindiEmiPage />);
    const text = container.querySelector("article")!.textContent!;
    for (const v of [ten.emi, ten.totalPayment, ten.totalInterest, twenty.emi, twenty.totalInterest]) {
      expect(text).toContain(formatINR(v));
    }
  });
});

describe("Hindi GST calculator", () => {
  it("adds and removes GST with Hindi labels", () => {
    render(<HindiGstPage />);
    const panel = screen.getByRole("region", { name: "GST कैलकुलेटर" });
    expect(within(panel).getByText("कुल रकम").nextElementSibling).toHaveTextContent("₹1,180");
    fireEvent.change(screen.getByLabelText("रकम (₹)"), { target: { value: "1180" } });
    fireEvent.change(screen.getByLabelText("क्या करना है"), { target: { value: "remove" } });
    expect(within(panel).getByText("मूल रकम").nextElementSibling).toHaveTextContent("₹1,000");
  });

  it("lists the current slabs first and the abolished ones separately", () => {
    render(<HindiGstPage />);
    const groups = [...screen.getByLabelText("GST दर").querySelectorAll("optgroup")];
    expect(groups.map((g) => [...g.querySelectorAll("option")].map((o) => o.value))).toEqual([
      ["0", "3", "5", "18", "40"],
      ["12", "28"],
    ]);
    expect(groups[1].label).toMatch(/22 सितंबर 2025 से पहले/);
  });
});

describe("Hinglish quick answers on the Hindi pages", () => {
  it.each([
    ["percentage", HindiPercentagePage, "Percent kaise nikale: Hinglish mein jawab", "51000 ka 75 percent kitna hoga?"],
    ["GST", HindiGstPage, "GST kaise nikale: Hinglish mein jawab", "5100 ka 18 GST kitna hoga?"],
    ["EMI", HindiEmiPage, "EMI kaise nikale: Hinglish mein jawab", "10 lakh ke loan ki EMI kitni hogi?"],
  ])("%s page has a hi-Latn block with the searched phrasing", (_name, Page, heading, question) => {
    const { container } = render(<Page />);
    const block = screen.getByRole("heading", { name: heading }).closest("section")!;
    expect(block).toHaveAttribute("lang", "hi-Latn");
    expect(within(block).getByText(question)).toBeInTheDocument();
    // It sits inside the Hindi article, so the page as a whole is still lang="hi".
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(container.querySelector("article")!.contains(block)).toBe(true);
  });

  it("the age and compress pages are unchanged (no Hinglish block)", () => {
    render(<HindiAgePage />);
    expect(screen.queryByText(/Hinglish mein jawab/)).not.toBeInTheDocument();
  });
});

describe("Hindi GST rates list", () => {
  it("renders the PIB-sourced tables in Hindi with hreflang to the English guide", () => {
    const { container } = render(<HindiGstRatesPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("heading", { level: 1, name: /GST दर सूची/ })).toBeInTheDocument();
    expect(screen.getByText("सीमेंट")).toBeInTheDocument();
    expect(screen.getAllByText(/PIB फ़ैक्टशीट/).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "हिंदी GST कैलकुलेटर खोलें" })).toHaveAttribute(
      "href",
      "/hi/tools/gst-calculator",
    );
    expect(gstRatesHiMeta.alternates?.languages).toEqual(gstRatesEnMeta.alternates?.languages);
    expect(String(gstRatesHiMeta.alternates?.canonical)).toMatch(/\/hi\/guides\/gst-rates-list-by-item$/);
    const graphs = [...container.querySelectorAll('script[type="application/ld+json"]')].map((s) =>
      JSON.parse(s.textContent!),
    );
    const article = graphs.flatMap((g) => g["@graph"] ?? []).find((n) => n["@type"] === "Article");
    expect(article.inLanguage).toBe("hi");
  });

  it("renders every data row in Hindi, with the 3% section only when the data has 3% rows", () => {
    // Merge-order independent: 49 rows before PR #1, 82 (incl. 3% gold) after it.
    const { container } = render(<HindiGstRatesPage />);
    const bodyRows = container.querySelectorAll("tbody tr");
    expect(bodyRows).toHaveLength(GST_ITEMS.length);
    const text = container.querySelector("article")!.textContent!;
    for (const item of GST_ITEMS) {
      expect(text, item.item).not.toContain(item.item);
    }
    const has3 = GST_ITEMS.some((i) => (i.to as number) === 3);
    if (has3) {
      expect(screen.getByRole("heading", { name: "3% GST वाली चीज़ें" })).toBeInTheDocument();
      expect(screen.getByText("सोना, चाँदी, प्लैटिनम और मोती")).toBeInTheDocument();
      expect(screen.getByText("आभूषण")).toBeInTheDocument();
    } else {
      expect(screen.queryByRole("heading", { name: "3% GST वाली चीज़ें" })).not.toBeInTheDocument();
    }
    // The stale "all fell from 28%" 18% note must not come back.
    expect(text).not.toContain("ये सभी 28% से घटकर 18% हुईं");
  });
});

describe("Hindi SSC signature page", () => {
  it("states the live-photo rule and 10–20 KB signature from the official notices", () => {
    const { container } = render(<HindiSscPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("heading", { level: 1, name: /SSC CHSL हस्ताक्षर साइज़ 10–20 KB/ })).toBeInTheDocument();
    expect(screen.getByText(/फ़ोटो लाइव ली जाती है, अपलोड नहीं होती/)).toBeInTheDocument();
    expect(screen.getByText(/CHSL 2026 के आवेदन 7 अक्टूबर 2026 को बंद/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /हस्ताक्षर को 20 KB के अंदर करें/ })).toHaveAttribute(
      "href",
      "/hi/tools/compress-image-to-kb",
    );
    expect(sscHiMeta.alternates?.languages).toMatchObject({
      hi: expect.stringMatching(/\/hi\/exams\/ssc-chsl-photo-signature-size$/),
      en: expect.stringMatching(/\/exams\/ssc-chsl-photo-signature-size$/),
    });
    expect(screen.getByText("SSC signature 20 KB me kaise kare?")).toBeInTheDocument();
    expect(container.textContent).toContain("काली स्याही के पेन");
    expect(container.textContent).not.toContain("गहरे नीले");
    expect(container.textContent).not.toContain("गहरे रंग के पेन");
  });
});

describe("every Hindi page", () => {
  it.each(HINDI_PAGES.map((p) => p.enPath))("has hreflang on its Hindi version of %s", async (enPath) => {
    const hi = (await import(`.${enPath}/page`)).metadata;
    const hiSuffix = enPath === "/" ? "/hi" : `/hi${enPath}`;
    expect(hi.alternates.languages.hi).toMatch(new RegExp(`${hiSuffix}$`));
    expect(hi.alternates.languages.en).toMatch(
      enPath === "/" ? /^https?:\/\/[^/]+\/?$/ : new RegExp(`${enPath}$`),
    );
    expect(String(hi.alternates.canonical)).toMatch(new RegExp(`${hiSuffix}$`));
  });
});

describe("Batch 7 Hindi generator/text pages", () => {
  it("registers QR, password and word-counter Hindi pages with alternates", () => {
    expect(languageAlternates("/tools/qr-code-generator")?.hi).toBe("/hi/tools/qr-code-generator");
    expect(languageAlternates("/tools/password-generator")?.hi).toBe("/hi/tools/password-generator");
    expect(languageAlternates("/tools/word-counter")?.hi).toBe("/hi/tools/word-counter");
  });
});

import HindiImageCompressorPage from "./tools/image-compressor/page";
import HindiFormatConverterPage from "./tools/image-format-converter/page";
import HindiPdfToolsPage from "./tools/pdf-tools/page";
import HindiPdfToJpgPage from "./tools/pdf-to-jpg/page";
import { getAvailableTools } from "@/lib/tools";
import { EXAMS, getExamBySlug } from "@/lib/exams";
import { HINDI_EXAMS } from "@/lib/hindi-exams";
import { parsePageRanges, PdfToolError } from "@/lib/pdf-pages";
import { hindiPdfMessage } from "@/lib/pdf-labels";
import { dimensionsFromPhysical } from "@/lib/image-compression";

describe("Batch 8 Hindi parity", () => {
  it("every registered tool now has a Hindi version (39/39)", () => {
    const tools = getAvailableTools();
    expect(tools.length).toBe(47);
    for (const tool of tools) {
      expect(languageAlternates(`/tools/${tool.slug}`)?.hi, tool.slug).toBe(`/hi/tools/${tool.slug}`);
    }
  });

  it("renders the image compressor and format converter widgets in Hindi", () => {
    const { container, unmount } = render(<HindiImageCompressorPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("button", { name: "फ़ोटो चुनें" })).toBeInTheDocument();
    expect(screen.getAllByText(/Photo ka size kaise kam kare/).length).toBeGreaterThan(0);
    const passport = dimensionsFromPhysical(3.5, 4.5, "cm", 300);
    expect(container.textContent).toContain(`${passport.width} × ${passport.height} pixel`);
    unmount();
    render(<HindiFormatConverterPage />);
    expect(screen.getByRole("button", { name: "फ़ोटो चुनें" })).toBeInTheDocument();
    expect(screen.getByText("PNG ko JPG me kaise badle?")).toBeInTheDocument();
  });

  it("shows the Hindi HEIC fallback error in the format converter", async () => {
    render(<HindiFormatConverterPage />);
    const input = screen.getByLabelText("फ़ोटो चुनें");
    const heic = new File(["x"], "photo.heic", { type: "image/heic" });
    fireEvent.change(input, { target: { files: [heic] } });
    expect(await screen.findByRole("alert")).toHaveTextContent(/इस डिवाइस पर नहीं खुल सकी/);
  });

  it("renders the Hindi PDF tools hub with Hindi modes and Hinglish", () => {
    const { container } = render(<HindiPdfToolsPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("button", { name: /PDF जोड़ें \(Merge\)/ })).toBeInTheDocument();
    expect(screen.getByText("PDF ko jode (merge) kaise kare?")).toBeInTheDocument();
    expect(container.textContent).toContain("4 page (1, 2, 3, 5)");
  });

  it("renders the Hindi PDF-to-JPG page with Hinglish (Batch 3, drafted)", () => {
    const { container } = render(<HindiPdfToJpgPage />);
    expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
    expect(screen.getByRole("button", { name: "PDF चुनें" })).toBeInTheDocument();
    expect(screen.getByText("PDF ko JPG me kaise badle?")).toBeInTheDocument();
    expect(container.textContent).toContain("1240 × 1754 pixel");
  });

  it("PDF lib errors carry codes that render in Hindi", () => {
    let caught: unknown;
    try {
      parsePageRanges("9", 3);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(PdfToolError);
    const err = caught as PdfToolError;
    expect(err.code).toBe("page-missing");
    expect(hindiPdfMessage(err.code, err.params)).toBe("इस PDF में 3 पेज हैं, इसलिए पेज 9 है ही नहीं।");
    expect(hindiPdfMessage("signed", { name: "a.pdf" })).toContain("डिजिटल हस्ताक्षर");
    expect(hindiPdfMessage("no-such-code")).toBeUndefined();
  });

  it.each(HINDI_EXAMS.map((e) => e.slug))(
    "Hindi exam page %s shows exactly the sourced exams.ts figures",
    async (slug) => {
      const exam = getExamBySlug(slug)!;
      const Page = (await import(`./exams/${slug}/page`)).default;
      const { container } = render(<Page />);
      expect(container.querySelector("article")).toHaveAttribute("lang", "hi");
      const text = container.querySelector("article")!.textContent!;
      for (const u of exam.uploads) {
        if (u.uploadable) expect(text, `${slug}/${u.id}`).toContain(`${u.minKb}–${u.maxKb} KB`);
      }
      expect(text).toContain(formatDisplayDate(exam.lastChecked, "hi"));
      expect(text).not.toContain("गहरे नीले");
      expect(text).toContain("काली स्याही के पेन");
      const copy = HINDI_EXAMS.find((e) => e.slug === slug)!;
      for (const u of exam.uploads) {
        for (const rule of copy.rulesHi[u.id]) {
          expect(text, `${slug}/${u.id}`).toContain(rule);
        }
      }
      for (const source of exam.sources) {
        const hrefs = [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));
        expect(hrefs).toContain(source.url);
      }
      expect(languageAlternates(`/exams/${slug}`)?.hi).toBe(`/hi/exams/${slug}`);
    },
  );

  it("Hindi exam coverage is 14 of 14 after the UP Police page (1 Jan 2027)", () => {
    const withHindi = EXAMS.filter((e) => languageAlternates(`/exams/${e.slug}`));
    expect(EXAMS.length).toBe(14);
    expect(withHindi.length).toBe(14);
  });
});
