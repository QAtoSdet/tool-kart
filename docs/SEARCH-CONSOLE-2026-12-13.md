# Search Console review — 13 December 2026

Source: `https___www.tool-kart.com_-Performance-on-Search-2026-12-13.xlsx` (Web search, "last 3
months"; the site only has data from 23 Oct, and the last data day is **10 Dec** because Search
Console lags 2–3 days). Everything deployed on or after 12 Dec is **not in this data yet**.

Caveats that affect how to read the numbers:
- The Queries sheet lists 584 queries but covers only 1,582 of the 1,843 impressions and 4 of the
  12 clicks. Google hides rare/personal queries, so the rest are invisible here.
- The docs' deploy history is imprecise: `/exams/rrb-ntpc-photo-signature-size` (listed as
  undeployed batch 2) already has 27 impressions, so some pages went live earlier than the docs
  recorded. Treat "zero impressions" as meaningful only for pages you know were live for 3+ weeks.

---

## 1. Headline numbers

| | 23 Oct – 10 Dec (49 days) |
| --- | --- |
| Impressions | **1,843** |
| Clicks | **12** (CTR 0.65%) |
| Average position | **60.8** (about page 6) |
| Countries | India 1,631 impressions (88.5%), 10 of 12 clicks |
| Devices | Mobile: 469 imp, **11 clicks**, CTR 2.35%, pos 56.6. Desktop: 1,372 imp, **1 click**, CTR 0.07%, pos 62.2 |

Trend (from the Chart sheet):

| Window | Impressions/day | Clicks | Avg position |
| --- | --- | --- | --- |
| 23 Oct – 12 Nov | 12.5 | 6 | 67.8 |
| 13 – 26 Nov | **70.6** | 4 | 59.8 |
| 27 Nov – 10 Dec | 42.4 | 2 | 59.4 |
| Last 7 days (4–10 Dec) | 42.9 | 1 | 56.7 |

Compared with the 14 Nov snapshot in PLAN.md (245 impressions, avg position 68.7, 83% from the SIP
page): impressions are up, position has improved about 8 places, and traffic is much less
concentrated (SIP page 36%, CGPA guide 28%, EMI 12%).

**Reading:** the site is now *visible* but not *ranking*. Impressions jumped after the 14 Nov
indexing push, then settled lower. Position is creeping up (about 68 → 57), which is the right
direction, but at ~57 nobody clicks. Clicks are 12 in 7 weeks and are falling, because the early
clicks were brand searches.

## 2. Where the 12 clicks came from

| Clicks | Page | Why |
| --- | --- | --- |
| 7 | `/` (homepage) | Brand: "toolkart" (3 clicks, pos 4.4) |
| 2 | `/about` | Brand-related |
| 2 | `/tools/image-compressor` | Position **1.2** on 5 impressions (query hidden) |
| 1 | `/tools/qr-code-generator` | "qr code generator", pos 120, a lucky click |

Zero clicks came from any calculator, guide or exam page.

## 3. Demand by topic (each query counted once)

| Topic | Queries | Impressions | Avg pos | Notes |
| --- | --- | --- | --- | --- |
| SIP / mutual fund | 196 | 634 | 67 | Very fragmented long tail |
| CGPA to percentage | 186 | 481 | 69 | Many value-specific queries ("8.5 cgpa in percentage") |
| EMI / loan | 66 | 214 | 62 | Head terms owned by banks |
| GST | 35 | 61 | 54 | Several page-1 hits on narrow questions |
| Exam photo/signature | 21 | 40 | 42 | Closest to page 1 of any content |
| Interest | 22 | 36 | 66 | |
| Brand | 5 | 31 | 5 | "toolkart", "tool kart", "sip kart" |
| Age, percentage, income tax, QR, PDF/image | small | ≤ 13 each | varies | Tiny volume |

Top pages by impressions: SIP calculator 672 (pos 67), CGPA guide **519** (pos 69), EMI calculator
226 (pos 61), GST guide 84 (pos 47), percentage calculator 47 (pos 39), CGPA tool **44** (pos 57),
age calculator 33 (pos 29), interest calculator 32, RRB NTPC page 27 (pos 27).

## 4. What the data says

1. **Head terms are unwinnable right now.** "cgpa to percentage" (77 imp, pos 77), "emi
   calculator" (58, pos 62), "mf calculator", "mutual fund calculator" sit on pages 6–8 behind banks,
   brokers and universities. Do not spend effort on them.
2. **The winnable queries are specific.** Examples with real position data:
   - CGPA with a number: "convert 9.8 cgpa into percentage" **pos 19**, "vtu cgpa to percentage" pos 20,
     "9.89 cgpa to percentage" pos 20, "convert cgpa to percentage cbse" pos 34. Dozens more
     ("8.64 cgpa", "9.05 cgpa", "7.84 cgpa") sit at pos 44–98 with 3–6 impressions each.
   - GST narrow questions: "18 percent gst items list" pos 10, "5 percent gst items" pos 16,
     "gst tax slabs" pos 27, "gst india rate" pos 9.
   - SIP feature queries: "sip tax calculator" pos 23, "growing sip calculator" pos 52 (16 imp),
     "sip calculator with existing corpus" pos 59 (13 imp), "variable sip calculator" pos 79 (11 imp),
     "sip calculator 40 years" pos 48 (19 imp), "sip cagr calculator", "yearly/annual/weekly sip".
   - Exam pages: "upsc signature size" pos 21, "ssc passport photo size" pos 20,
     "upsc photo and signature size" pos 34 (7 imp), "ntpc photo" pos 29, "rrb station master
     signature" pos 29. These pages are 3–4 weeks old and already at page 2–4.
3. **Two pages compete for the same CGPA query.** The CGPA *guide* gets 519 impressions, the *tool*
   only 44, for the same searches. Google is choosing the article; searchers want the calculator.
4. **Hindi and Hinglish demand exists, in Roman script.** "20000 ka 36 percent kitna hoga" (pos 60),
   "51000 ka 75 percent kitna hoga" (pos 12), "5100 ka 18 gst kitna hoga", plus Devanagari
   "ग्रो / टाटा / केनरा एसआईपी कैलकुलेटर". The Hindi pages (deployed 12 Dec) use Devanagari only, so
   they miss the Roman-script phrasing.
5. **The brand query isn't clean.** "toolkart" ranks 4.4 (not 1). The site is named "Tool Kart"
   (two words) and the structured data has no alternate name. "yeg collector" / "eg collector"
   (10 impressions) is unrelated noise.
6. **Mobile is where clicks happen** (11 of 12). Desktop impressions are 74% of the total but get
   0.07% CTR, which looks like people scanning deep results or rank-checking tools, not real demand.
7. **23 sitemap URLs have zero impressions.** Of those, the ones that were probably live 3+ weeks
   and should have shown something: `/tools/compress-image-to-kb` (indexing was requested 14 Nov),
   `/tools/pdf-tools`, `/tools/unit-converter`, `/tools/password-generator`,
   `/guides/how-to-calculate-emi`, `/guides/sip-vs-lump-sum`, `/guides/old-vs-new-tax-regime`,
   `/guides/jpg-vs-png-vs-webp`, `/exams/ibps-sbi-photo-signature-size`,
   `/exams/neet-ug-photo-signature-size`, `/guides`, `/generators`. The rest are new (Hindi pages,
   merge/split PDF and its guide, exam batch 2 except RRB NTPC) and can't be judged yet.

## 4b. Live Search Console check (13 Dec 2026, read-only browser session)

Property used: URL-prefix `https://www.tool-kart.com/` (the domain property `sc-domain:tool-kart.com`
is not available to the signed-in account). Nothing was changed in Search Console.

| Area | Finding |
| --- | --- |
| Page indexing (last update 7 Dec) | **32 indexed, 25 not indexed** |
| Not indexed: "Crawled – currently not indexed" (7) | All are **non-pages**: 6 `opengraph-image` URLs and `favicon.ico`. Harmless; ignore. |
| Not indexed: "Discovered – currently not indexed" (18) | **Real pages Google found in the sitemap but has never crawled** ("Last crawled: N/A"). List below. |
| Sitemap | `/sitemap.xml` read 12 Dec, **Success, 50 pages discovered** |
| Messages (6) | Routine only: "Congrats on 5 clicks in 28 days" (22 Nov) and three page-indexing validation notices. **No manual action, security issue or penalty.** |
| Core Web Vitals | "Not enough usage data in the last 90 days" on mobile and desktop, so no verdict yet (not a problem) |
| Performance, 14 Nov – 11 Dec | 6 clicks, 1,558 impressions, CTR 0.4%, avg position **58.2** (matches the export) |
| `/tools/image-compressor` (pos 1.2, 2 clicks) | The query table says "No data": Google hides these queries as anonymous, so the winning query **cannot be identified** |

The 18 pages never crawled:
- Exam pages (5): `ctet`, `ibps-sbi`, `jee-main`, `neet-ug`, `ssc-chsl` (the three exam pages that rank,
  `rrb-ntpc`, `upsc`, `ssc-cgl`, *are* indexed)
- Guides (4): `/guides`, `how-to-calculate-emi`, `old-vs-new-tax-regime`, `sip-vs-lump-sum`
- Hindi pages (5): `/hi/tools/` `age-calculator`, `compress-image-to-kb`, `emi-calculator`,
  `gst-calculator`, `percentage-calculator`
- Tools and others (4): `/tools/pdf-tools`, `/tools/password-generator`, `/generators`, `/contact`

**What this means.** "Discovered – currently not indexed" is not a content-quality verdict: Google
knows the URL but has not spent crawl effort on it yet, which is typical for a young domain with few
links. Two facts point to crawl priority rather than a fault in the pages: `/guides` and `/contact` are
linked from the header and footer of every page and are still uncrawled, and the same exam template
that was crawled (RRB, UPSC, SSC CGL) was left alone for five siblings. So: (1) it explains most of the
"zero impressions" list in §4.7, (2) internal links alone won't fix it, (3) the remedies are
request-indexing in batches, a clear signal that these pages matter (links from the homepage), and
authority (links from other sites). The 5 Hindi pages have **no internal links at all** from the English
pages (only hreflang), which is a gap we can close.

## 5. Plan

### A. You, this week (needs your Search Console login)
1. Deploy the PDF pages + guide; resubmit the sitemap; request indexing (list in STATUS.md).
2. ~~URL Inspection on the 12 older zero-impression URLs~~ **Done via the live session (§4b).** Instead,
   request indexing for the never-crawled pages, **about 8–10 per day** (Google's quota), most valuable
   first. Day 1: the 5 exam pages (`ctet`, `ibps-sbi`, `jee-main`, `neet-ug`, `ssc-chsl`),
   `/tools/pdf-tools`, `/guides/how-to-calculate-emi`, `/guides/old-vs-new-tax-regime`,
   `/guides/sip-vs-lump-sum`. Day 2: the 5 Hindi pages, `/guides`, `/tools/password-generator`,
   `/generators`. Skip `/contact`. Then the new URLs after the deploy (PDF pages + guide).
3. ~~Find the image-compressor query~~ **Not possible**: Google anonymises it (§4b).
4. Don't re-request indexing on pages that are already indexed.

> The prioritised, dated version of this plan (with KPIs, the CTR work and the weekly sequence) now
> lives in `PLAN.md` → "Click-maximisation plan (2026-12-13)". The table below is the raw evidence.

### B. Code I can build next (ordered by evidence per effort)
| # | Item | Evidence | Effort |
| --- | --- | --- | --- |
| 1 | **CGPA tool page: lookup table 4.0–10.0 in 0.1 steps** (CBSE ×9.5, formula-computed, test-pinned), per-board anchors (CBSE, VTU, GTU), "8.5 CGPA in percentage"-style headings; make the guide point to the tool in its first paragraph | 186 queries, many with numbers; tool 44 vs guide 519 impressions | S |
| 2 | **Brand fix:** add `alternateName` ("Toolkart", "ToolKart") to the WebSite JSON-LD and use "Toolkart" once in the homepage title/description | "toolkart" 25 imp at pos 4.4; "tool kart", "sip kart" | XS |
| 3 | **SIP feature gaps:** existing-corpus input, inflation-adjusted value, yearly/weekly frequency, and a "find my SIP return (CAGR)" mode. **Not** the tax calculator until the capital-gains rules are verified from the Income Tax Department / Finance Act | 196 SIP queries; corpus 13, variable 11, cagr 8, yearly 13, inflation 4 | M |
| 4 | **Hinglish copy on the Hindi pages:** add Roman-script phrases ("X ka Y% kitna hoga", "percent kaise nikale", "GST kitna hoga") to headings/FAQs of the Hindi percentage, GST and EMI pages; later a Hindi SIP page | 6+ Hinglish queries, one at pos 12 | S |
| 5 | **GST rate-by-item guide** (what is at 5%, 18%, 40%, nil) built only from the official CBIC/PIB notifications, with sources and a checked date | "18 percent gst items list" pos 10, "5 percent gst items" pos 16, "gst tax slabs" pos 27 | M, gated on reading the official lists |
| 6 | **Exam batch 3** (only with a readable official notice): candidates seen in queries are KEAM, NICL AO, RRB Group D, TNPSC Group 4, SSC MTS/GD (still blocked) | one-off queries at pos 58–99 | M each |
| 7 | **Tune the exam pages' wording** to match searches ("upsc signature size", "ssc passport photo size", "ntpc photo", "station master signature") in H2s/FAQs | all at pos 20–34 | S |
| 8 | **Internal links** from the homepage/hubs to pages Google isn't surfacing (after step A2 tells us why) | 12 zero-impression pages | S |

Suggested order: A2/A3 first (they decide B8), then B1 + B2 together (small, same week), B4, B3,
B7, then B5/B6 when sources are read.

### C. Measure
- Re-export on **2 Jan 2027** (3 weeks after the 12 Dec deploy, 2–3 days of lag included) with the
  same filters (Web, last 3 months). Compare per page: Hindi pages, exam batch 2, SIP after the
  four-mode release, CGPA tool vs guide.
- What counts as progress: the CGPA tool overtaking the guide for "cgpa to percentage" queries;
  any non-brand click; at least 3 pages with average position ≤ 20; Hindi/Hinglish queries
  appearing; average position under 50.
- Keep the 14-day windows used above so numbers stay comparable.

### D. Don't spend time on
- Head terms alone ("sip calculator", "emi calculator", "cgpa to percentage").
- Brand-name queries ("groww sip calculator", "tata/canara sip calculator", "blue chip sip").
- Phase 3 polish (accordions, icons, dark toggle) until clicks exist.
- Re-deriving "desktop impressions": likely not real demand.

### E. Honest expectation
Positions around 60 with fresh content and no backlinks are normal for a 7-week-old domain, and
the on-site work above can move individual long-tail pages to page 1–2, not the head terms. The
missing ingredient is links from other sites. The earlier decision was that distribution isn't
possible; even 3–5 relevant links (for example a college or exam-help page linking the CGPA
converter or an exam page) would help more than any single page tweak. Revisit if that changes.
