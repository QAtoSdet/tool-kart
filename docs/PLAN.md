# Growth & Enhancement Plan

A living, self-serve checklist. Tick items off as you complete them; pick the next unchecked
item and proceed — no need to re-ask. Grouped by phase, ordered by traffic impact. Each pending
item says **what**, **why**, and **how** (files + patterns to copy), so you can act without
re-deriving the approach.

**Legend:** ✅ done · ⬜ not started · 🔄 ongoing

**Verify after every change:** `npm run build` (clean compile + lint) → `npm test` (all green) →
optionally check the built HTML in `.next/server/app/…` for JSON-LD/links. Current state at the
bottom of this file.

---

## Verified state (as of 2026-12-12)

- **Live site:** `https://www.tool-kart.com`. The `www` host is canonical — keep
  `NEXT_PUBLIC_SITE_URL=https://www.tool-kart.com` in Vercel. Non-www → www is a 308 redirect
  (correct).
- **Sitemap** uses `www` for every URL — no canonical mismatch. The 50-URL sitemap (10 tools at
  the time + guides + hubs + exams + Hindi pages) was deployed and resubmitted on 2026-12-12;
  the next deploy adds `/tools/merge-pdf`, `/tools/split-pdf` and the PDF guide (→ 53 URLs).
- **Homepage IS indexed** and ranks #1 for the brand "tool kart".
- Search Console figures below are from 2026-11-14; the overdue performance/indexing re-check
  (item 7) is the next manual step.
- Tests and build green (numbers in the state snapshot).

> A keyword being present on a page does **not** earn a ranking — it only makes the page eligible.
> Rankings come from relevance + site authority + competition + time. See `SEO-PLAYBOOK.md`.
> For a new domain, expect little for the first 2–4 months even with everything right.

---

## Click-maximisation plan (2026-12-13) — this section sets the order of work

Evidence and raw analysis: [`SEARCH-CONSOLE-2026-12-13.md`](./SEARCH-CONSOLE-2026-12-13.md).

**Goal:** the most visits possible from search, and the highest share of impressions that become
clicks. Be clear about what that means: *no* plan converts every impression to a click. Clicks =
impressions × CTR, and CTR is set mostly by **position**, then by the **snippet**.

**What our own data says (23 Oct – 10 Dec):**

| Position band | Impressions | Clicks | CTR |
| --- | --- | --- | --- |
| 1 – 16 (homepage, About, image compressor, a few hubs) | 83 (4.5%) | 11 | **13%** |
| Beyond 20 (everything else) | ≈ 1,760 (95%) | 1 | **0.06%** |

So 11 of 12 clicks came from 4.5% of impressions. Rewriting titles does almost nothing at position
60; it only pays off once a page reaches roughly the top 15. The plan therefore has three levers, in
this order: **(1) rank** on queries we can win, **(2) snippet/CTR** on pages that get there,
**(3) more winnable surface** (new pages for narrow, evidenced queries). Authority (links) and
measurement run underneath all three.

### KPIs (steering targets, not forecasts; baseline from the 13 Dec export)

| KPI | Baseline | 2 Jan 2027 | 31 Jan 2027 | 28 Feb 2027 |
| --- | --- | --- | --- | --- |
| Share of impressions at position ≤ 10 (page level) | 4.0% (73 of 1,843) | ≥ 5% (new pages not yet counted) | 10% | 20% |
| Pages with avg position ≤ 20 (≥ 5 impressions) | 4 (home, About, image compressor, calculators hub) | 6 | 10 | 15 |
| Non-brand clicks per week | ≈ 0 | ≥ 1 | ≥ 5 | ≥ 15 |
| Average position (whole site) | 60.8 (57 in last week) | ≤ 52 | ≤ 45 | ≤ 38 |
| Indexed share of sitemap URLs | unknown — **measure first** | measured | ≥ 90% | ≥ 95% |

### Workstream 0 — measurement and indexing (prerequisite; do first)
- ✅ **Live Search Console check done 2026-12-13** (details in the SEARCH-CONSOLE doc §4b): 32 pages
  indexed, 25 not. 7 of the 25 are OG images/favicon (ignore). **18 real pages are "Discovered –
  currently not indexed" = never crawled**: 5 exam pages (ctet, ibps-sbi, jee-main, neet-ug,
  ssc-chsl), 4 guides/indexes (`/guides`, how-to-calculate-emi, old-vs-new-tax-regime, sip-vs-lump-sum),
  all 5 Hindi pages, `/tools/pdf-tools`, `/tools/password-generator`, `/generators`, `/contact`.
  Sitemap read OK (50 pages). No penalties or security issues. Core Web Vitals: not enough data.
  The image-compressor's position-1.2 query is anonymised and can't be identified.
- ✅ **Owner, 13 Dec 2026: deployed everything built so far** (the 13 Dec code batch, the merge/split PDF
  pages and guide, the "keep pages together" option) **and requested indexing for the Day 1 batch, 9
  URLs:** `/exams/ctet-photo-signature-size`, `/exams/ibps-sbi-photo-signature-size`,
  `/exams/jee-main-photo-signature-size`, `/exams/neet-ug-photo-signature-size`,
  `/exams/ssc-chsl-photo-signature-size`, `/tools/pdf-tools`, `/guides/how-to-calculate-emi`,
  `/guides/old-vs-new-tax-regime`, `/guides/sip-vs-lump-sum`. Live check the same day: the homepage
  serves the new "Toolkart" title, `/tools/merge-pdf` and the CGPA chart on `/tools/cgpa-to-percentage`
  are live. (The new homepage link sections couldn't be confirmed by fetch, which returned only the
  last section of the page; open the homepage once to check.)
- ⬜ **Owner, next (Google allows about 10 "Request indexing" a day; if you see "Quota exceeded", carry
  on the next day).** Do them in this order, newest and highest-value first: (1) `/tools/merge-pdf`,
  (2) `/tools/split-pdf`, (3) `/guides/merge-and-split-pdf-for-online-forms`, then the 5 Hindi pages
  (4) `/hi/tools/percentage-calculator`, (5) `/hi/tools/age-calculator`,
  (6) `/hi/tools/compress-image-to-kb`, (7) `/hi/tools/emi-calculator`, (8) `/hi/tools/gst-calculator`,
  then (9) `/guides`, (10) `/generators`, (11) `/tools/password-generator`. Inspect each first and skip
  any that already says "URL is on Google". Skip `/contact`. Google cannot be automated: its Indexing
  API only covers job-posting and livestream pages, and the URL Inspection API cannot request indexing. Resubmit the sitemap (53 URLs) if you haven't since the deploy, and submit the same URLs
  in Bing URL Submission.
- ⬜ **Owner, around 20 Dec:** Search Console → Page indexing: how many of the Day 1 URLs moved from
  "Discovered – currently not indexed" to Indexed? If most are still "Discovered", the cause is crawl
  priority (few links to the site), which makes Workstream 4 (links) more important.
- ✅ **Me:** gave the never-crawled pages stronger internal signals (1.3 below): homepage link sections
  and English → Hindi links.
- ⬜ **Owner:** set up **GA4** and put the id in `NEXT_PUBLIC_GA_ID` (was optional; now required —
  Search Console can't show direct, WhatsApp or returning visits, and "maximum views" means all of them).
- ⬜ **Owner:** Search Console → Pages (indexing report) screenshot or export, and Enhancements
  (Breadcrumbs, Sitelinks) for errors.
- ⬜ **Weekly routine (10 min, every Monday):** export Performance (Web, last 28 days, compare to the
  previous period). Update the KPI table above. Note any page entering the top 20.
- ⬜ **Me:** run PageSpeed Insights on the 6 main URLs (home, SIP, CGPA tool, one exam page, image
  compressor, PDF) once you share the deployed URLs' results or allow me to check; fix any Core Web Vitals
  failure (mobile first: 11 of 12 clicks were mobile).

### Workstream 1 — rank: win the specific queries (highest impact)
Rule: every page targets a query cluster with *evidence* (Search Console data or an official
notice), has unique content (a working calculator or an official-source table), and is never a thin
template page. Google's spam policies target scaled low-value pages; we add pages only where we add value.

| # | Action | Evidence | Effort | Status |
| --- | --- | --- | --- | --- |
| 1.1 | **CGPA tool page:** conversion chart 4.0–10.0 in 0.1 steps (61 rows × 4 formula columns, computed by `cgpaToPercentage` and pinned by tests), per-board sections with anchors (`#cbse`, `#vtu-2022`, `#vtu-2015-2021`, `#gtu`, `#anna`) and a computed 8.5 CGPA example each; the guide now links to the tool in its first paragraph so the tool stops losing to its own guide | 186 queries; guide 519 imp vs tool 44; "9.8 cgpa" pos 19 | S | ✅ built and deployed 2026-12-13 |
| 1.2 | **Per-board CGPA pages** for boards already verified (CBSE, VTU, GTU, Anna University): each with the official formula, its source, worked examples and the same calculator preset to that board | "vtu cgpa to percentage" pos 20, "cgpa to percentage gtu" pos 28–65, "cbse" pos 34 | M | ✅ built 2026-12-13, ⬜ not yet deployed. Pages `/tools/cgpa-to-percentage/cbse`, `/vtu`, `/gtu` (data `src/lib/cgpa-boards.ts`, route `src/app/tools/cgpa-to-percentage/[board]/page.tsx`): each opens the calculator on that board's formula, shows the formula with its source and an 8.5 CGPA example, a 4.0–10.0 chart for just that board (VTU shows both schemes), board-specific FAQs and links to the other boards. **Anna University deliberately has no page** (no searches for it yet; add one when there is evidence). Every figure is computed by `cgpaToPercentage` and pinned by hand-computed tests; the "conversion certificate" answers say only that a calculator isn't a certificate, because we have not verified that any university issues one. The tool page and the guide now link to each board page. |
| 1.3 | **Homepage "Popular right now" block + Hindi cross-links:** link from the homepage to the pages we want crawled and ranked (CGPA, SIP, exam hub, image compressor, PDF, GST, the 5 never-crawled exam pages and the guides), and add a "हिंदी में" link from each English page that has a Hindi version. The homepage is our best-crawled, best-ranked page, so this is the strongest internal signal we control | 18 pages never crawled; Hindi pages have zero internal links | XS–S | ✅ built and deployed 2026-12-13. Homepage now has "Popular right now" (8 links), "Exam photo and signature sizes" (every exam, from the registry), "Guides" (every guide) and "हिंदी में उपलब्ध" (every Hindi page); each English tool page that has a Hindi version links to it ("हिंदी में देखें"). Tests derive the expected links from the registries, so new pages are covered automatically. |
| 1.4 | **SIP gaps:** existing-corpus input, inflation-adjusted value, yearly/weekly frequency, return-rate (CAGR) finder. Tax mode only after the capital-gains rules are verified from official sources | 196 SIP queries; corpus 13, variable 11, cagr 8, yearly 13 | M | ✅ built 2026-12-13 (no tax mode, on purpose), ⬜ not yet deployed. `/tools/sip-calculator` now has: an optional **existing corpus** (Regular, Step-up and Target tabs; compounds at the same rate), optional **inflation** with a "Value in today's money" figure (Regular, Step-up, Lumpsum), a **weekly / monthly / quarterly / yearly** selector on Regular SIP, and a new **Find my return** tab (SIP return rate by bisection, and CAGR for a one-time investment; both round-trip through the other tabs). New pure functions in `src/lib/sip.ts` (`realValue`, `solveSipRate`, `solveLumpsumRate`, corpus and frequency options), checked against independently computed values (e.g. ₹5,000 a month + ₹1 lakh corpus for 10 years at 12% = ₹14,91,734). Page FAQs and explainer rewritten; they say results are before tax and fund charges and point to the Income Tax Department for tax rules. "Variable SIP" is covered only by step-up (an arbitrary schedule of amounts is not built). |
| 1.5 | **GST rate-by-item guide** from the official CBIC/PIB lists only, with sources and a checked date; formatted as a table so it can win the featured snippet | "18 percent gst items list" pos 10, "5 percent gst items" pos 16, "gst tax slabs" pos 27 | M | ✅ built 2026-12-13: `/guides/gst-rates-list-by-item`, rows only from the PIB factsheet (`src/lib/gst-items.ts`); not yet deployed. Later Council notifications (Oct 2026) not read, so the page says to verify per item |
| 1.6 | **Exam pages:** match search wording in H2s/FAQs ("upsc signature size", "ssc passport photo size", "ntpc photo", "station master signature"); then **batch 3** (KEAM, RRB Group D, TNPSC Group 4 deployed; NICL AO built 2026-12-13, not yet deployed; SSC MTS/GD waits for the 2026 notification) only for exams with a readable official notice (KEAM, NICL AO, RRB Group D, TNPSC Group 4; SSC MTS/GD still blocked) | exam pages already at pos 20–34 after 3–4 weeks | S + M each | 🔄 Wording done 2026-12-13 (⬜ not yet deployed): new FAQs "What is the SSC CGL photo size (passport photo size)?", "What is the UPSC signature size in KB?", "What is the RRB NTPC 2026 photo size?", and the Station Master question now reads "What is the RRB Station Master signature size, and is it the same for Isolated Categories?". Answers reuse figures already sourced from the notices. **Not bumped:** `lastChecked` (the figures were not re-verified today), so the sitemap lastmod and IndexNow don't see this change; Google will pick it up on its own recrawl, or request indexing for the three pages by hand. ⬜ **Batch 3** still gated on a readable official notice (KEAM, NICL AO, RRB Group D, TNPSC Group 4; SSC MTS/GD). |
| 1.7 | **Hinglish copy** on the Hindi percentage, GST and EMI pages ("X ka Y% kitna hoga", "percent kaise nikale"); a Hindi SIP page if Hindi pages show impressions on the 2 Jan export | 6+ Hinglish queries, one at pos 12 | S | ✅ built 2026-12-13, ⬜ not yet deployed. The Hindi percentage, GST and EMI pages each end with a Roman-script block (`lang="hi-Latn"`, component `HinglishQuickAnswers`, text in `src/lib/hinglish.ts`) headed "Percent kaise nikale / GST kaise nikale / EMI kaise nikale: Hinglish mein jawab". It answers the searches seen in Search Console in the searchers' own spelling ("20000 ka 36 percent kitna hoga", "51000 ka 75 percent kitna hoga", "5100 ka 18 GST kitna hoga", "10 lakh ke loan ki EMI"). Every number is computed by the calculators' own functions and pinned by hand-computed tests. ⬜ **A native Hindi speaker should read the Hinglish wording** before it is relied on. A Hindi SIP page stays gated on the 2 Jan export. |
| 1.8 | **Brand fix:** WebSite JSON-LD `alternateName` ("Toolkart", "ToolKart"), "Toolkart" once in the homepage title | "toolkart" pos 4.4, 25 imp | XS | ✅ built and deployed 2026-12-13. Homepage title is now "Toolkart — Free Online Calculators & Exam Photo Resizer" (55 chars); `SITE.alternateNames` feeds both the WebSite and Organization JSON-LD. The visible brand name stays "Tool Kart". Check "toolkart" position in the 2 Jan export. |

### Workstream 2 — snippet/CTR (matters once a page is in the top ~15)
Audit of the built site (13 Dec): **44 of 53 titles exceed 60 characters** including the
" | Tool Kart" suffix, and 21 descriptions exceed 160. The part Google cuts off is the end, which on our
exam pages is the KB figure searchers want.
- ✅ **Title and description pass built 2026-12-13 (deployed 2026-12-13).** All 53+ pages now have a
  title ≤ 60 characters including " | Tool Kart" (bare title ≤ 48) and a description of 70–160. The
  worst offenders were the exam pages (up to 89 characters, losing the KB figure at the end), the
  guides, the Hindi pages and the hubs. Exam pages and guides keep their descriptive H1 and gain an
  optional `metaTitle` (in `lib/exams.ts` and `lib/guides.ts`) for the `<title>` tag; hub and tool
  titles were shortened directly. Example: "UPSC Photo & Signature Size (20–200 KB)",
  "SIP Calculator: Step-up, Lumpsum & Target".
- ✅ **Guard test:** `src/app/seo-metadata.test.ts` imports every page (including each exam page via
  `generateStaticParams`), builds the final title the way the layout does, and fails with one line per
  offender if a title is over 60, a description is outside 70–160, or two pages share a title or
  description. Add a page with a long title and `npm test` tells you which.
- ⬜ **Measure** after deploy: CTR only becomes meaningful once pages sit in the top ~15 (see KPIs).
- ⬜ **Featured-snippet formatting** for the narrow queries we are near: a one-sentence definition,
  then a table or short list directly under the matching H2 (GST items, CGPA table, "UPSC signature
  size").
- ⬜ **Brand SERP:** favicon/brand mark (Google shows it in mobile results), `alternateName`, consistent
  site name in titles.
- ℹ️ **Don't count on rich results.** Since Google's 2023 changes, FAQ rich results are limited to
  well-known government/health sites and HowTo rich results were removed. Keep the structured data for
  meaning, and verify in Enhancements; BreadcrumbList is the one that still shows.
- ⬜ **Measure:** compare page-level CTR for 14 days before/after a snippet change, only for pages with
  average position ≤ 20 (below that the sample is noise).

### Workstream 3 — more surface for winnable queries (volume)
- ⬜ **Validate before building** (no demand data yet in our export, so these are hypotheses): **Image to
  PDF** and **Compress PDF to a target size (100 / 200 / 500 KB)**. They sit next to what the exam pages
  already teach (JEE needs a 50–300 KB PDF for the Class 10 certificate) and are common form-filling
  tasks. Check a keyword tool or Search Console for "jpg to pdf", "compress pdf to 200kb" before
  committing; our PDF optimizer can't shrink scans today, so real compression needs page rendering and
  re-encoding in the browser (larger build, measure bundle size).
- ⬜ **Exam notices calendar:** re-check and update each exam page when its new notice appears (NEET 2027
  bulletin ≈ Feb 2027; SSC, RRB, UPSC cycles); include the year in titles only where the notice is year-specific.
  Updated `lastChecked` + sitemap lastmod are the freshness signal.
- ⬜ **Weekly cadence:** one new narrow page *or* one major refresh per week, chosen from the latest export.
- ✋ **Don't build:** head-term landers ("sip calculator", "emi calculator"), brand-name calculators
  ("groww sip calculator"), and mass-generated per-value pages ("8.64 cgpa to percentage") — use the table
  and the board pages instead.

### Workstream 4 — authority and return visits (the multiplier)
Position ~60 for a 7-week-old domain with no backlinks is normal; links are what move pages from page 3
to page 1. The earlier decision was that community distribution isn't possible; these options respect it:
- ⬜ **Linkable assets:** the official-source exam tables and the CGPA/GST tables are the pages other sites
  would cite. Add a short "Source and last checked" line (exam pages already have it) and an easy "copy
  citation" line.
- ✅ **Bing and other IndexNow engines: new pages are submitted automatically after every production
  deploy (built 2026-12-13; ⬜ first live run still to be seen).**
  - **How it works:** `.github/workflows/indexnow.yml` runs when Vercel reports a successful
    *Production* deployment (GitHub `deployment_status`), waits 60 s, then runs
    `node scripts/indexnow.mjs --sync`. `--sync` reads the live sitemap and sends only URLs that are
    **new or whose `<lastmod>` changed since the last run**; what was already sent is remembered in
    the GitHub Actions cache (`.indexnow-state.json`, git-ignored). The first run sends all 53 URLs;
    if the cache is ever evicted it just resends once. A rejected submission exits non-zero (the run
    shows red in the Actions tab) and is **not** remembered, so it is retried on the next deploy.
  - **What you do for a new page: nothing extra.** A new page gets a registry entry (`tools.ts`,
    `guides.ts`, `exams.ts`, `hindi.ts`, `categories.ts`), and every entry has a required
    `lastModified` (exams use `lastChecked`), so it appears in the sitemap as new and is sent after the
    deploy. **For an edit to an existing page, bump that entry's `lastModified`**; without a bump the
    change is not noticed (use the manual run below for an exception).
  - **Manual runs:** GitHub → Actions → "IndexNow after deploy" → Run workflow (tick "all" to resend
    everything), or locally `npm run indexnow -- --sync | --since <date> | --all | <urls>` (add
    `--dry-run` to preview).
  - **Pieces:** key file `public/c5f691af5e1a45de83bcb67600e401bd.txt` (public by design; a test fails if
    it is removed); `scripts/indexnow-lib.mjs` and `scripts/indexnow.mjs`; 25 tests in
    `scripts/indexnow.test.mjs`; usage in `docs/DEPLOYMENT.md` §4b. Safety: exactly one mode required,
    only https URLs on our host, and it refuses to send until the key file is live.
  - **Verified 2026-12-13:** unit tests; an end-to-end run of `--sync` against a local stand-in endpoint
    (first run sends all, second sends nothing, a new page sends only that page, an edited page only
    that page, a 403 leaves the state untouched); a live dry run read 53 URLs; before deploy a real run
    stopped with "key file HTTP 404, deploy first"; the workflow YAML parses. **Not verifiable from
    here:** that Vercel's `deployment_status` for this project reports environment "Production" and that
    GitHub triggers the workflow. Confirm after the next deploy (see below).
  - ⬜ **Owner, after the next production deploy:** (1) open
    `https://www.tool-kart.com/c5f691af5e1a45de83bcb67600e401bd.txt` (should show the key); (2) GitHub →
    Actions → "IndexNow after deploy": a green run about 1–2 minutes after the deploy, log saying
    "53 URL(s) to submit … HTTP 200/202: Accepted"; (3) Bing Webmaster → IndexNow shows the receipt. If no
    run appears, use "Run workflow" once and tell me; the trigger condition would need adjusting. Do not
    also run `--all` by hand first, or the 53 URLs go out twice.
  - **Google does not support IndexNow**, and Google's "Request indexing" has no API (the Indexing API
    is limited to job-posting and livestream pages), so Google stays manual, about 10 URLs a day.
  - ⬜ **Optional, only if wanted:** a read-only Google index-status checker using the URL Inspection
    API (2,000 calls/day); needs a Google Cloud service account added to the Search Console property.
- ⬜ **One-time submissions** (no ongoing effort): Bing Webmaster (done), and free tool directories or
  "free resources for students/job seekers" lists. Expect mostly nofollow links; the value is discovery.
- ⬜ **Outreach drafts (optional, owner decides):** I can write short templates and a target list
  (college and exam-help pages, student blogs, YouTube channels' description links). Even 3–5 relevant
  links would outweigh most on-page tweaks.
- ⬜ **Share and return:** WhatsApp "share this result" and "copy link with my values" on SIP, EMI, CGPA, GST
  (WhatsApp is how this audience shares). Needs GA4 to measure. This is the Phase 3 "shareable URLs" item,
  promoted because it drives direct visits without ranking.
- ✋ Never buy links; no link exchanges.

### Sequencing
| When | Do |
| --- | --- |
| **Week of 14 Dec** | Owner: deploy PDF pages/guide, resubmit sitemap, request indexing, URL Inspection on the 12 pages, GA4. Me: 1.8 brand fix, title/description pass + guard test, 1.3 homepage block, 1.1 CGPA table. |
| **Week of 21 Dec** | 1.2 per-board CGPA pages, 1.7 Hinglish copy, 1.6 exam wording, start 1.4 SIP gaps. Weekly export. |
| **28 Dec – 3 Jan** | **2 Jan re-export:** compare per page against the KPI table; decide what to double down on. Start 1.5 GST items if the official lists are readable. |
| **January** | Validate and (if demand shows) build Image to PDF / Compress PDF; exam batch 3 as notices appear; share/WhatsApp buttons; first outreach if the owner agrees. |
| **February** | NEET 2027 refresh; apply the 31 Jan learnings; AdSense in mid-to-late January if readiness triggers hold, otherwise February, only once traffic is steady (it doesn't help ranking). |

Hard rule for all of the above: no page ships with a figure we couldn't source, and no claim in a title
or description that the page doesn't deliver (that lowers CTR and trust).

---

## Traffic diagnosis (2026-11-14) — read this before choosing the next item

Search Console, last 28 days: **245 impressions, 6 clicks, average position 68.7** (page 7).
Impressions only began around 23 Oct, so the site has been visible to Google for ~3 weeks.

- **83% of impressions (203 of 245) are the SIP calculator**, for searches like "mf calculator",
  "sip calculator 40 years", "growing sip calculator", at positions 66–99. Page 1 for these is
  entirely Groww, HDFC, Bajaj, Angel One, 5paisa and other banks/brokers. Finance is a topic where
  Google strongly prefers trusted brands, so a 3-week-old site can't compete there. The plan's
  "prefer high-RPM finance tools" advice is right for revenue per visit but wrong for getting the
  first visitors.
- **Winnable searches look different.** "calculate percentage" already ranks at position 7.
  The image compressor got 2 clicks from 5 impressions. Page 1 for "SSC CGL photo signature
  resizer" is all small sites, each with **one page per exam**.
- Not a technical problem: sitemap read (36 URLs), 13 pages indexed, no errors. Of the 3 "crawled –
  not indexed", 2 are a preview image and the favicon (fine).

**Revised priority order (overrides the order below):**
**Decision (2026-11-14):** distribution (Quora/Reddit/Telegram) isn't possible for the owner, so
growth depends on publishing many specific pages that each answer one narrow search. Order:
exam batch 2 → Hindi versions of existing tools → signature cleaner inside the exam pages → SIP
mode expansion → dedicated merge/split PDF pages. All five are built; the first four are
**deployed (2026-12-12)**, the PDF pages are built and await the next deploy (see below).
Researched and **rejected** as new tools (page 1 already full of dedicated sites or big brands):
labour-code salary/gratuity, 8th Pay Commission, state electricity bills, stamp duty, name-and-date
on photo, state-wise land units (also unsafe: sources disagree, e.g. Bihar bigha quoted as 27,000 /
27,220 / 27,225 sq ft). Don't revisit these without new evidence.

1. 🔄 **Exam-specific photo/signature pages** — first batch ✅ built and deployed 2026-11-14:
   `/exams` hub + `/exams/ssc-cgl-photo-signature-size`, `/exams/upsc-photo-signature-size`,
   `/exams/ibps-sbi-photo-signature-size`, `/exams/neet-ug-photo-signature-size`.
   - Data in `src/lib/exams.ts`, one entry per exam with sources + `lastChecked`. **Every figure
     was read from the official document itself** (SSC CGL 2026 notice of 21 May 2026; UPSC
     upload instructions on upsconline.nic.in; IBPS Clerk CSA-XVI and SBI Junior Associates 2026
     annexures on ibpsreg.ibps.in; NTA NEET (UG) 2026 bulletin). `exams.test.ts` pins each figure.
   - Corrections vs popular sites: UPSC photo 20–200 KB (not 300) + **triple** signature 20–100 KB;
     NEET signature 10–100 KB (not 4–30) and no postcard upload in 2026; SSC signature 10–20 KB
     (not 12). Notice inconsistencies are shown, not hidden (SSC 6×2 vs 4×2 cm; NEET impressions
     10–200 vs 50–300 KB → preset 50–200 satisfies both).
   - Compress-to-KB now supports a **minimum** (`minKb`, measured as 1 KB = 1,024 B so it's safe
     either way): raises quality to 100% when needed, and warns instead of claiming success if
     the image is still too small. Real browser: normal signature → 18.8 KB (10–20 ✓); a 140×60
     signature only reaches 2.7 KB even at 100%, so the page tells users to keep scans larger.
   - Linked from footer, compress-to-KB tool and the image guide. Sitemap → 41 URLs.
   - ✅ **Batch 2 — built 2026-11-14, deployed 2026-12-12:**
     `/exams/ssc-chsl-photo-signature-size`, `/exams/rrb-ntpc-photo-signature-size`,
     `/exams/jee-main-photo-signature-size`, `/exams/ctet-photo-signature-size`. Sitemap → 45 URLs.
     - Sources: SSC CHSL 2026 notice (7 Sep 2026, ssc.gov.in); RRB CEN 06/2026 + 07/2026 NTPC
       (also checked 08/2026 Station Master, 09/2026 Isolated) on rrb.indianrailways.gov.in; NTA
       JEE (Main) 2027 bulletin (24 Oct 2026) + notices; CBSE CTET Sept 2026 bulletin.
     - Findings: RRB 2026 = live photo + signature **30–49 KB** JPG, min 140×60 px (old sites say
       photo 20–50 / signature 10–20). All SSC 2026 notices (CGL, CHSL, JE, CPO, Steno) = live
       photo + 10–20 KB signature, and CHSL repeats CGL's 6×2 vs 4×2 cm wording. JEE = NEET's
       limits (photo 10–200, signature 10–100) + Class 10 PDF 50–300 KB. CTET = photo 10–100,
       signature 3–30 KB, no live photo.
     - Real browser: a clean 800×400 signature → 40.6 KB (RRB 30–49 ✓); a 413×236 one reaches only
       19 KB at 100% and the page warns. RRB page says so (~800 px wide needed on pure white).
     - RRB's site blocks direct downloads (WAF): open the homepage in a browser first, then fetch
       `/-/image/<file>/examsDocuments` from that page.
   - ⬜ **Batch 3** (verify each from its official notice first): state PSCs (UPPSC, BPSC, MPSC),
     SSC MTS 2026 and SSC GD, CUET UG 2027 (bulletin not out).
     - **Checked 2026-12-13, still blocked:** a web search for the SSC MTS and SSC GD 2026/27
       notices returned only coaching and resizer sites, no official notice. They also contradict
       each other (signature 4 × 2 vs 6 × 2 cm; a 20–50 KB photo upload that conflicts with the
       live-photo rule in the SSC CGL/CHSL notices already read). Not built. Retry when the
       notice PDF is on ssc.gov.in; read para on photo/signature upload directly. An official
       SSC instruction PDF dated 15 Aug 2024 exists
       (`ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/instructions_photo_signature_15_08_2024.pdf`)
       but is older than the 2026 notices; don't use it for 2026 figures.
     Skip passport: the photo is taken at the Passport Seva Kendra, not uploaded. Any exam whose
     official document can't be read is left out rather than filled from coaching sites.
   - ⬜ **Each new exam cycle:** re-check the notice, update figures, sources and `lastChecked`
     (NEET 2027 bulletin expected ~Feb 2027).
2. ✅ **Hindi versions of existing tools** — all five built 2026-11-14, deployed 2026-12-12:
   `/hi/tools/percentage-calculator`, `/hi/tools/age-calculator`, `/hi/tools/compress-image-to-kb`,
   `/hi/tools/emi-calculator`, `/hi/tools/gst-calculator`. Sitemap → 50 URLs.
   - EMI page: ₹10 लाख / 8.5% / 10 vs 20 years example; figures pinned to `calculateEmi` in tests.
   - Compress page: real browser, 3.9 MB photo → 49.8 KB with Hindi UI.
   - **GST rates fixed site-wide** while doing this: since 22 Sep 2025 (GST 2.0, 56th Council)
     slabs are 0/5/18/40 + 3% gold; 12% and 28% abolished. `GST_RATES` = [0,3,5,18,40],
     `OLD_GST_RATES` = [12,28] shown as "old rates (bills before 22 Sep 2025)". English GST page,
     tool description and the GST guide rewritten to match (source: PIB, Sept 2025).
   - Widgets now take plain-data `labels` (templates via `fill()` in `src/lib/i18n.ts`, since
     server pages can't pass functions to client components).
   - Possible next Hindi pages, only if the first five get impressions: SIP, CGPA, income tax.
   - Age page: worked "borrow" example (15-08-2001 → 01-01-2027 = 25 साल 4 महीने 17 दिन, pinned
     in tests), exam cut-off-date advice + link to /exams, Hindi weekdays, Feb 29 rule.
   - How it works: `src/lib/hindi.ts` registry → hreflang (`en`, `hi`, `x-default`) in both pages'
     `<head>` (via `buildMetadata`) and in the sitemap; `HindiToolPage` shell (`lang="hi"` on the
     article, Hindi breadcrumbs/privacy/FAQ/share text); widgets take a `labels` prop.
   - Adding the next one: add a `HINDI_PAGES` entry, give the widget a `labels` prop, create
     `src/app/hi/tools/<slug>/page.tsx`. Header/footer stay English (single root layout).
   - ⬜ Have a native Hindi speaker read the page text.
 Original note — start with percentage (English page already ranks #7
   for "calculate percentage"), then age, compress-to-KB, EMI, GST. Evidence: page 1 for
   "प्रतिशत कैसे निकाले कैलकुलेटर" is all small sites (calculatorlib, ck12, infohotspot), no brands.
   Same calculators, Hindi text; path-based URLs (`/hi/tools/<slug>`) with `hreflang`
   (this is Phase 4, pulled forward). Have a native Hindi speaker read the text before publishing.
3. ✅ **Signature cleaner, built into the exam pages** (built 2026-12-12, deployed 2026-12-12):
   whitens the background and darkens the ink of a phone photo of a signature, then the existing
   compress-to-KB step fits the KB range. Implementation: `src/lib/signature-clean.ts` (pure pixel
   pass — luminance threshold → white background, foreground darkened by a boost factor;
   `cleanSignature()` browser wrapper on Canvas, JPEG out) with unit tests, plus a "Clean up
   background before resizing" checkbox in `src/components/exams/ExamResizer.tsx` shown for
   signature upload items. `ImageToKb` gained an `initialFile` prop so the cleaned file flows
   straight into the size step. Solves a real gap — phone photos often can't reach IBPS's 10 KB
   minimum and most tools fail silently.
4. ⏸ **Distribution** (Quora / Reddit / exam Telegram & WhatsApp groups) — not possible for the
   owner right now. Expect slower growth without it; revisit if that changes.
5. ✅ **SIP page: added what searchers asked for** (built 2026-12-12, deployed 2026-12-12):
   mode tabs on `/tools/sip-calculator` — **Regular SIP** (unchanged), **Step-up SIP**
   (`calculateStepUpSip`: monthly amount grows stepUpPercent% each year; shows total invested,
   returns, final value and the final year's monthly amount, plus a growth chart), **Lumpsum**
   (`calculateLumpsum`: annual compounding, growth chart) and **Target amount / reverse SIP**
   (`calculateReverseSip`: monthly SIP needed to reach a goal; result rounded up so the plan meets
   the target). New pure functions + schedules in `src/lib/sip.ts`, pinned by new tests
   (step-up with 0% equals regular SIP; reverse round-trips through `calculateSip`; lumpsum rule
   of 72). Page metadata, explainer and FAQs rewritten for "step up sip calculator", "growing
   sip calculator", "lumpsum calculator" and the ₹1-crore target query; tool registry keywords +
   lastmod updated. Long-tail only; don't expect page 1 for "sip calculator".
6. Phase 3 polish (shareable links, accordions, icons…) **paused**: it improves the experience of
   visitors who arrive, but doesn't bring new ones. Resume once traffic exists.
7. ✅ Search Console re-check done 2026-12-13 (data 23 Oct – 10 Dec): **1,843 impressions, 12
   clicks, avg position 60.8**; full analysis and the prioritised follow-up plan are in
   [`SEARCH-CONSOLE-2026-12-13.md`](./SEARCH-CONSOLE-2026-12-13.md). Key conclusions: head terms
   are unwinnable; the winnable queries are specific (CGPA values, GST item lists, SIP feature
   gaps, exam pages at pos 20–34, Hinglish phrasing); the CGPA guide (519 imp) out-ranks the CGPA
   tool (44 imp) for the same queries; 12 older pages have zero impressions and need URL
   Inspection. ⬜ Next re-export: **2 Jan 2027** (same filters), then compare per page.
   Also still ⬜: check Bing Webmaster's sitemap read (~50 URLs expected).

## Immediate / highest-leverage (do these first)

Not "phases" — these are the launch & growth actions that move the needle most. Several are
manual (need your accounts).

- ✅ `sitemap.xml` submitted in **Google Search Console**. On 2026-11-14 Google read it the same
  day: status Success, 36 discovered pages.
- ✅ **Indexing requested (2026-11-14)** via URL Inspection for all 10 new/changed pages:
  `/tools/compress-image-to-kb`, `/tools/pdf-tools`, `/tools/cgpa-to-percentage`,
  `/tools/interest-calculator`, `/tools/image-format-converter`,
  `/guides/compress-image-to-50kb-100kb`, `/guides/how-to-convert-cgpa-to-percentage`,
  `/guides/simple-vs-compound-interest`, `/guides/jpg-vs-png-vs-webp`, `/document-tools`.
  All "Indexing requested"; no quota error. Before the request, all were "URL is not on Google"
  except `/tools/interest-calculator`, which was already indexed.
  - ⬜ **Check again around 2026-11-21:** Search Console → Pages. Expect these to move to
    Indexed over days to a few weeks. Don't re-request; it doesn't change queue position.
  - Tip for next time: inspect first and only request pages showing "URL is not on Google", or
    pages whose content changed. Requests on already-indexed, unchanged pages waste the ~10/day quota.
- ✅ **Bing Webmaster Tools** — site imported from Google Search Console (no verification needed).
  - 2026-11-14: Bing's copy of the sitemap was stale (last read 24 Oct, 15 URLs), so it was
    resubmitted; status "Processing". Check it shows ~36 URLs in a few days.
  - 2026-11-14: 23 URLs pushed via Bing's URL Submission (quota is 100/day, far more generous than
    Google's ~10): homepage, `/guides`, the 6 new tools + image compressor, all 8 guides, all 6
    hubs. The 10 original tools were already submitted on 25 Oct.
  - Next time a page is added: submit it in Bing URL Submission too (or automate with IndexNow).
- ⬜ **(Later)** AdSense, once readiness triggers hold (mid-to-late Jan 2027 target, else
  February): create account/add site, set `NEXT_PUBLIC_ADS_ENABLED=true` +
  `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-…` in Vercel, redeploy, verify `/ads.txt`, enable the
  European consent message, then request review. Never submit before code/ads.txt are live.
- ⬜ Set up GA4 before AdSense (judges timing); set `NEXT_PUBLIC_GA_ID`, let it run ≥2 weeks.

---

## Phase 0 — SEO quick fixes ✅ DONE

- ✅ Homepage dedicated metadata (absolute title, no duplicated brand) + `ItemList` JSON-LD.
- ✅ Reusable `CopyButton` + copy-to-clipboard on calculator outputs (unit converter, GST, percentage).
- ✅ `STATUS.md` refreshed to match reality.

## Phase 1 — Content hub + topic clusters ✅ DONE

- ✅ `lib/guides.ts` registry (mirrors the tool registry); `ContentPage` shell; `Article`+`FAQPage` JSON-LD.
- ✅ Sitemap/routes integration; `/guides` index grouped by category with `ItemList` JSON-LD.
- ✅ Bidirectional tool↔guide links: `RelatedGuides` on every tool page + tool callout in every guide.
- ✅ 9 guides: how-to-calculate-emi, gst-rates-in-india-explained, sip-vs-lump-sum, compress-image-to-50kb-100kb, old-vs-new-tax-regime, how-to-convert-cgpa-to-percentage, simple-vs-compound-interest, jpg-vs-png-vs-webp, merge-and-split-pdf-for-online-forms (new 2026-12-13, deployed).
- ✅ "Guides" link in desktop + mobile nav.
- 🔄 Keep adding ~1 guide per week (see Phase 2/ongoing list).

## Phase 2 — Category hubs + more high-RPM tools 🔄 IN PROGRESS (2a done, 2b pending)

Highest remaining traffic impact. Each tool = one registry entry + one route, same pattern as
existing tools. Each should ship with a companion guide (cluster), like the EMI pair.

### 2a. Category hub pages ✅ DONE
- ✅ 5 hub routes: `/finance-calculators`, `/image-tools`, `/converters`, `/calculators`,
  `/generators`. Registry in `lib/categories.ts`; shared view `components/hub/CategoryHubView.tsx`
  (cards + `ItemList` JSON-LD + breadcrumbs); auto-included in the sitemap via `lib/routes.ts`.
- ✅ Breadcrumbs wired: tool pages now show `Home > <Category hub> > <Tool>` (falls back to the old
  "Tools" crumb if a tool's category has no hub). Hub crumb also appears in BreadcrumbList JSON-LD.
- ✅ Homepage "Browse by category" section links to all 5 hubs (so hubs are not orphaned).
- ✅ `categories.test.ts` guards: unique slugs/categories, **every tool category has a hub**, no
  collision with reserved top-level routes.
- **Why:** mid-tail ranking layer ("finance calculator india") + distributes link equity to child tools.
- ✅ Browser-verified (Edge + Playwright, 25/25 checks): category chip → hub → tool → breadcrumb
  back to hub, tool ↔ guide links, GST maths + copy-to-clipboard, all 5 hubs return 200, mobile
  menu, no horizontal overflow at 375px, 404 for unknown routes, no console errors.
- ✅ Bug found in the browser and fixed: `CopyButton` with a custom `aria-label` hid the "Copied!"
  state from screen readers. Regression test added.
- ✅ **Footer internal links:** new "Explore" column links to Guides + all 5 category hubs on every
  page. Test in `legal-pages.test.tsx`.
- 🔄 Follow-up idea (optional): add a short original intro/FAQ per hub to deepen content (hubs are
  currently card grids + a one-paragraph intro).

### 2b. New high-RPM / high-volume tools ✅ DONE (6 of 6; PDF follow-ups listed below)
- ✅ **Income-tax calculator** (`/tools/income-tax-calculator`): new vs old regime for FY 2026-27,
  standard deduction, 87A rebate with marginal relief, surcharge with marginal relief (25% cap in the
  new regime, 37% in the old), 4% cess, senior/super-senior old-regime slabs, side-by-side table +
  "which saves more" result. Logic `src/lib/income-tax.ts`, 35 tests checked against published
  worked figures. Companion guide `/guides/old-vs-new-tax-regime` (its examples are pinned by a test
  so the article can't drift from the maths). Browser-verified via Playwright MCP, including at 375px.
  - ⚠️ **Yearly maintenance:** tax rules change with each Union Budget (usually 1 Feb). Each year,
    check whether slabs/rebate/standard deduction changed, update the constants at the top of
    `src/lib/income-tax.ts`, the "FY" labels in the tool page, guide and registry entries, and the
    expected values in `income-tax.test.ts`. Budget 2026 made no changes for FY 2026-27.
- ✅ **CGPA-to-percentage calculator** (`/tools/cgpa-to-percentage`, Calculators hub). Formulas,
  each traced to an official document and shown with its source in the UI: CBSE × 9.5 (Circular
  24/2010), VTU 2022 scheme × 10, VTU 2015–2021 (CGPA − 0.75) × 10, GTU (CGPA − 0.5) × 10
  (Notification 1/2012), Anna University × 10. Plus an "Other" custom formula
  ((CGPA − subtract) × multiply) for any other university. Logic `src/lib/cgpa.ts` (13 tests),
  widget test (4). Companion guide `/guides/how-to-convert-cgpa-to-percentage` (its 8.2 comparison
  is pinned by a test). Browser-verified via Playwright MCP incl. copy-to-clipboard and 375px.
  - **Deliberately not included:** Mumbai University, SPPU, AKTU, KTU — I only found their
    formulas on unofficial sites. Add one only after finding the university's own regulation or
    notification, and add a test with its published example. (Anna University's PDF host had an
    SSL certificate error during research; the formula came from the search snippet of that
    official PDF — worth re-checking the PDF in a browser.)
- ✅ **Simple & compound interest calculator** (`/tools/interest-calculator`, Finance hub). Side-by-side
  SI vs CI, yearly / half-yearly / quarterly / monthly compounding, years + months tenure (up to 50
  years), "compounding earns ₹X more" line, and a year-by-year balance table (scrolls inside its
  box; keyboard-focusable). Logic `src/lib/interest.ts` (23 tests, textbook values), widget test (4).
  Companion guide `/guides/simple-vs-compound-interest` — its ₹1L at 7% figures (5 and 20 years),
  effective quarterly yield and rule of 72 are pinned by tests. Browser-verified via Playwright MCP.
- ✅ **Compress image to KB** (`/tools/compress-image-to-kb`, Image Tools hub — new route, own the
  long-tail query). Presets 20/50/100/200/500 KB + custom (5–5000 KB) + optional max width; output
  always JPG. Search (`searchTargetSize` in `src/lib/image-compression.ts`): highest JPG quality that
  fits, shrinking dimensions only if quality 40% is still too big, never upscaling, never below 64 px.
  Targets use 1 KB = 1,000 bytes (fits portals using either 1,000 or 1,024). Size shown rounded
  DOWN ("49.3 KB", never "50 KB" for a file under 50 KB). 10 search tests with a fake encoder + 6
  widget tests.
  - Real-browser results (Playwright MCP, generated 4000×3000 noisy 6.5 MB photo): 50 KB → 49,517 B
    (766×574), 20 KB → 19,749 B in 0.56 s, 5 KB → 4,888 B, 600 px cap respected, transparent PNG
    signature → white background. Valid JPEGs, aspect ratio kept, no console errors, fine at 375px.
  - Paired with the existing guide `/guides/compress-image-to-50kb-100kb` (its `relatedToolSlug`
    now points here; steps + FAQ rewritten to use the tool, manual method kept) instead of writing a
    near-duplicate guide that would compete with it. Image compressor keeps a link to this tool and
    no longer targets "compress image to 100kb". Also fixed a wrong claim in the compressor FAQ
    (it said the size "updates live"; it only updates when you press Compress).
- ✅ **Image format converter** (`/tools/image-format-converter`): converts JPG, PNG and WebP
  without changing dimensions, using the existing browser canvas encoder. HEIC/HEIF inputs are
  explicitly rejected. Fixes after review:
  - Lossy quality is `CONVERT_QUALITY = 0.92` (was 1.0). In Edge, 1.0 made photo→JPG/WebP 2–3×
    larger and screenshot→JPG larger than the input. Now: photo 6.3 MB → ~1.08 MB (JPG/WebP),
    screenshot PNG 263 KB → 184 KB JPG / 114 KB WebP, transparent PNG 10 KB → 7 KB JPG.
  - Shows the size change: "% smaller", "about the same size" (within 1%), or "larger than the
    original" with a pointer to WebP / the compressor.
  - Default output never equals the input format (`defaultConversionTarget`: JPG → PNG, else JPG);
    the input's own format is labelled "(same as original)".
  - Format detection (`detectImageFormat`) accepts non-standard MIME types (`image/jpg`,
    `image/pjpeg`, `image/x-png`) and uses the extension (incl. `.jfif`) when the MIME type is empty
    or `application/octet-stream`.
  - Stale-result guard (run ID) so a slow conversion can't appear under a newly chosen file. Same
    guard added to compress-to-KB. A test for each; the converter's race test fails if the guard is
    removed (checked).
  - Back-links from the image compressor and compress-to-KB pages.
  - Companion guide `/guides/jpg-vs-png-vs-webp` (when each format suits, when converting makes a
    file bigger, which to pick for forms/websites). Qualitative only — no size figures to drift.
  - Browser-verified via Playwright MCP: all 9 format pairs, HEIC rejection, `image/jpg` and
    `.jfif` inputs, race with a 4000×3000 image, guide links, 375px, no console errors.
- ✅ **PDF tools** (`/tools/pdf-tools`, new **Document Tools** hub at `/document-tools`): merge,
  split (one PDF per page) and **optimize** (renamed from "compress", which it never really did).
  `pdf-lib`, browser-only, loaded on demand: first-load JS 112 kB (was 285 kB; the 412 kB chunk
  loads only when the button is pressed). Fixes after review:
  - Optimize re-saves the original document (not a page copy), so form fields + values, title and
    bookmarks survive. Shows before/after size, and says plainly when a PDF (e.g. a scan) can't be
    made smaller. Real results: Edge-printed text PDF 185 KB → 60 KB; 9 MB scan unchanged.
  - Merge/split warn when an input has fillable form fields (pdf-lib can't copy them across) or a
    digital signature (any rewrite invalidates it). No more silent loss.
  - User-facing errors for password-protected PDFs, non-PDFs and damaged files. Note: pdf-lib's
    `EncryptedPDFError` fails `instanceof` (ES5-compiled classes), so detection uses
    `ignoreEncryption: true` + `doc.isEncrypted`. Unknown errors show a generic message, never raw text.
  - Strict page-range parser validated against the page count before expanding (a billion-page
    typo now fails in ~60 ms instead of freezing the tab); rejects `1.5`, `1-3-5`, `-3`, `0`;
    empty input asks for pages; `all` is explicit.
  - File input reset (same file can be picked again after switching mode), stale-result guard
    (run ID; test fails if the guard is removed), `aria-pressed` on mode buttons, numbered merge order.
  - 27 real-PDF library tests (PDFs built with pdf-lib, incl. form, signed and encrypted fixtures)
    + 9 component tests. Browser-verified via Playwright MCP with Edge-printed PDFs.
  - **Still open:** merge reordering and adding files from several folders; drag and drop; real
    image recompression for scans. ✅ Done 2026-12-13 (built and deployed): the companion
    guide `/guides/merge-and-split-pdf-for-online-forms` (new "Documents" guide category,
    clustered with `merge-pdf`, linked from the split page; qualitative, no figures to drift),
    and a "Keep the selected pages together in one PDF" checkbox on split
    (`splitPdfFile(file, range, together)`; pages come out in page order, output named
    `<name>-extracted.pdf`; default behaviour unchanged), and the split page's FAQ, steps and
    explainer now describe it. ✅ Done 2026-12-12:
    separate `/tools/merge-pdf` and `/tools/split-pdf` pages (one per big search query) — the widget
    gained a `fixedMode` prop so each page runs one action with no mode switcher; `pdf-tools`
    keywords slimmed to its own identity (optimizer) so the three pages don't cannibalize each
    other, and its explainer now cross-links both dedicated pages.
- **Why:** more tools = more keyword clusters; finance tools raise ad RPM (revenue per visit).

## Phase 3 — Engagement & polish 🔄 IN PROGRESS (1 of 6 done)

Improves dwell time / pageviews-per-visit / shareability — indirect ranking signal + ad revenue.

- ✅ **Charts on finance tools** — hand-drawn, no chart library (each page grew ~1.5 kB, to 111 kB).
  - EMI: "Where your money goes" card with a principal/interest split bar (amounts + % in text,
    not colour alone) and yearly stacked columns showing the interest share fall.
  - SIP: "Growth over time" line/area chart, total value vs amount invested. Built from a new
    `sipYearlySchedule()` in `lib/sip.ts` that reuses `calculateSip`, so the chart always ends
    at the headline number.
  - Components in `src/components/charts/` (`SplitBar`, `StackedColumns`, `GrowthChart`); helpers
    in `src/lib/chart.ts` (`niceCeil` axis rounding, `labelIndices`, `compactINR` ₹K/L/Cr labels).
    Axis text is HTML, not SVG, so it stays readable on phones. Each chart is one labelled image
    for screen readers, with a plain-language summary (e.g. "In year 1, 92% of what you pay goes
    to interest; by the final year it is 4%").
  - Browser-checked (Playwright MCP) at 1280px and 375px, light and dark mode, 10- and 30-year
    loans. That check caught three problems, all fixed with tests: a cramped "Y9 Y10" label pair,
    the last label clipped on phones, and axes rounding too high (₹20L for an ₹11.6L curve).
  - Possible follow-ups: same charts for the interest and income-tax calculators.
- ⬜ **Shareable URL state** for calculators (EMI/SIP/GST read & write `?amount=&rate=&years=`) so a
  user can link/share a specific result → backlinks + re-visits.
- ⬜ **FAQ accordions** (collapsible) to cut long-page height on mobile.
- ⬜ **SVG icon set** replacing emoji (consistency + accessibility across devices).
- ⬜ **Dark-mode toggle** (currently auto-follows OS via Tailwind v4 `prefers-color-scheme`; add a
  manual toggle with `localStorage`).
- ⬜ **Per-guide OG images** (tools have them; guides fall back to the default `opengraph-image.tsx`).

## Phase 4 — Regional language reach ⬜ NOT STARTED

Biggest untapped moat — most tool sites ignore Indian languages.

- ⬜ Hindi versions of the top 3–5 pages (homepage + highest-traffic tools).
- ⬜ `hreflang` tags (`en` + `hi`) in layout metadata.
- ⬜ Decide routing: `/hi/tools/<slug>` (path-based is better for SEO than `?lang=hi`).
- **Why:** India's next-billion users search in Hindi; low competition.

## Ongoing — the actual traffic engine (from `SEO-PLAYBOOK.md`)

- 🔄 Weekly: in Search Console Performance, find queries ranking in positions 11–30; improve those pages.
- 🔄 Weekly: ship ~1 new or improved tool/guide page.
- 🔄 Earn backlinks (Quora, niche forums, small blogs) — quality over quantity. Do NOT buy links.
- 🔄 Keep pages fast (Core Web Vitals) and ads non-intrusive (protects ranking + AdSense).

---

## Patterns (so you never need to ask "how")

- **Standing rule: every new or edited page is sent to Bing automatically.** Done means: (1) the page has
  its registry entry with a real `lastModified` (new pages: set it to the day you build it; **edits: bump
  it**); (2) `npm test` passes (it checks title ≤ 60, description 70–160, unique titles); (3) deploy. The
  "IndexNow after deploy" GitHub Action then submits the new or changed URLs to Bing, Yandex, Naver and
  Seznam by itself, so there is no manual Bing Webmaster URL Submission step any more. Google is the
  exception: request indexing for new pages in Search Console by hand (about 10 a day) and resubmit the
  sitemap. Details and the manual fallback: Workstream 4 ("Bing and other IndexNow engines") above.

- **Add a tool:** add a descriptor to `src/lib/tools.ts`; write pure logic in `src/lib/<name>.ts`
  with a `<name>.test.ts`; create `src/app/tools/<slug>/page.tsx` mirroring `emi-calculator/page.tsx`
  (`buildMetadata` + `ToolJsonLd` + `ToolPage` + a `"use client"` widget). Sitemap/nav auto-update.
- **Add a guide:** add a descriptor to `src/lib/guides.ts`; create `src/app/guides/<slug>/page.tsx`
  mirroring `how-to-calculate-emi/page.tsx` (`buildMetadata` + `ArticleJsonLd` + `ContentPage`).
  Set `relatedToolSlug` for the bidirectional link; sitemap auto-updates.
- **Add a category hub:** add a descriptor to `CATEGORY_HUBS` in `src/lib/categories.ts` (and the
  new category to the `ToolCategory` union in `lib/tools.ts` if it's brand new); create
  `src/app/<slug>/page.tsx` mirroring `finance-calculators/page.tsx` (`buildMetadata` +
  `<CategoryHubView hub={hub} />`). Sitemap, homepage chips and tool breadcrumbs auto-update.
  `categories.test.ts` fails if a tool's category has no hub.
- **If `npm run build` fails with "Unexpected end of JSON input"** after a killed/interrupted
  build: it's a corrupted `.next` cache, not a code error. Delete the `.next` folder (gitignored,
  regenerable) and rebuild.
- **Verify a change:** `npm run build` → `npm test` → for SEO/links, read the built HTML in
  `.next/server/app/<route>.html` and grep for `@type":"Article"` / `href="/guides/…"` etc.

## State snapshot

- Tests: **533 passing** (51 files), full run 2026-12-13 (456 before the Hinglish blocks, the CGPA board
  pages, the SIP additions and the exam FAQs added 77). `tsc`, `eslint src scripts` and `next build` are
  clean; built-HTML audit: 56 pages, **0 titles over 60 characters and 0 descriptions outside 70–160**, 56
  sitemap URLs. `tsc`, `eslint src` and `next build` (60
  static pages, 53 sitemap URLs) are clean. Built-HTML audit after the snippet pass: **0 titles over 60
  characters and 0 descriptions outside 70–160** across all 53 pages (it was 44 and 21). Production build clean (59 static pages). All tools browser-verified with the
  Playwright MCP; the signature cleaner, the SIP modes and the fixed-mode merge/split pages are
  unit/component-tested and included in the clean build, but not yet browser-driven.
- Tools: **18** (SIP page has five tabs; PDF tasks have three pages: pdf-tools, merge-pdf,
  split-pdf). Guides: **9**. Category hubs: **6**. Exam pages: **8** (+ `/exams` hub).
  Hindi pages: **5**. CGPA board pages: **3** (CBSE, VTU, GTU). Sitemap URLs: **56** in the current
  build (53 are live; the 3 board pages deploy next).
- **Built 2026-12-13 and not yet deployed (second batch):** the Hinglish blocks on the Hindi percentage,
  GST and EMI pages; the CBSE, VTU and GTU pages under `/tools/cgpa-to-percentage/`; the SIP calculator's
  corpus, inflation, frequency and "Find my return" additions; the new exam FAQs. After deploying, the
  IndexNow workflow submits the new and changed URLs to Bing by itself (it sees the 3 board pages, the 3
  Hindi pages, the SIP page, the CGPA tool page and guide, whose `lastModified` were bumped; **not** the
  exam pages, see item 1.6). Then request indexing in Search Console, newest first: the three board pages,
  then `/tools/sip-calculator`.
- `SITE.url` fallback is now `https://www.tool-kart.com` (matches the live canonical). Keep
  `NEXT_PUBLIC_SITE_URL` set to the www host in Vercel anyway.
- Site live at `https://www.tool-kart.com`. **Everything built is deployed as of 2026-12-13:** every
  Phase 2b tool and guide, the `/document-tools` hub, exam batches 1–2, the five Hindi pages, the GST
  2025 rate fix, the signature cleaner, the SIP four-mode calculator, `/tools/merge-pdf` and
  `/tools/split-pdf` (with the "keep pages together" option), the PDF guide, the shorter
  titles/descriptions, the "Toolkart" brand spelling, the homepage link sections, the English → Hindi
  links and the CGPA chart. The sitemap has 53 URLs. Indexing was requested on 13 Dec for 9 pages
  (see Workstream 0); Day 2 and Day 3 requests are next. Nothing is waiting to be deployed.

## Browser verification (Playwright MCP)

Config: `.kiro/settings/mcp.json` (`@playwright/mcp@0.0.85`). Workflow: `npm run build` →
`npx next start -p 3100` → drive `http://localhost:3100` with the MCP (navigate, click, fill,
snapshot, `browser_resize` 375×800 for mobile, `browser_console_messages` for errors) → stop the
server. Snapshots land in `/.playwright-mcp/` (gitignored) — delete when done.
**Run MCP browser steps one at a time, not in a parallel batch** — batched navigate/click/evaluate
calls race each other and report results from the wrong page.



