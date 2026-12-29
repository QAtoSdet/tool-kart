# Project status — at a glance

## Update 2026-12-29 (Daily growth: CUET PG 2027 exam page, EN + Hindi)
- New exam page `/exams/cuet-pg-photo-signature-size` +
  `/hi/exams/cuet-pg-photo-signature-size` (sitemap 172 → 174):
  applications 21 Dec 2026–11 Jan 2027 (11:50 PM), ₹500 late fee
  12–15 Jan, corrections 16–18 Jan, city intimation 10 Feb, admit
  cards 23 Feb, exam from 2 Mar 2027 (NTA dates tentative).
- Specs verified 29 Dec 2026 from official NTA sources only: public
  notice of 21 Dec 2026 (nta.ac.in) and Information Bulletin CUET
  (PG) 2027 Step 2 (nta.gov.in) — live photo in form + scanned colour
  photo JPG 10–200 KB (white background, 80% face incl. ears, no
  mask), signature JPG 10–50 KB, disability/UDID PDF 50–300 KB.
  Bulletin states no pixel dimensions (none invented). Guides
  quoting signature 4–30 KB are flagged on-page; aiming 10–30 KB
  satisfies both. Presets cuet-pg-photo / cuet-pg-signature added;
  related links both ways with JEE Main and NEET UG (KEAM swapped
  out of those two related lists, still linked from CTET/TNPSC).
- Hindi copy drafted, not native-reviewed — flagged for Vikas's
  review. Ads/affiliates off, no applications/spending/env/account/
  workflow changes. Queue: request indexing for both CUET URLs after
  deploy; resubmit sitemap (174).

## Update 2026-12-27 (Daily growth: JEE Main 2027 full Session 1/2 dates, EN + Hindi)
- Deepened existing `/exams/jee-main-photo-signature-size` +
  `/hi/exams/jee-main-photo-signature-size` (no new URLs, sitemap stays
  172): cycle note and notes now carry the full bulletin dates —
  Session 1 city slip 30 Dec 2026, admit cards 13 Jan 2027, exam
  20/21/22/23/24/28 Jan 2027; Session 2 applications 5 Jan–3 Feb 2027
  (fee by 3 Feb), ₹500 late-fee window 4–7 Feb, corrections 8–10 Feb,
  city slip 12 Mar, admit cards 25 Mar, exam 2–7 Apr 2027 — with the
  bulletin's caveat that the Session 2 window will also be notified
  separately through a Public Notice.
- Source re-read 27 Dec 2026: NTA Information Bulletin JEE (Main) 2027,
  "Important Information and Dates at a Glance"; photo 10–200 KB /
  signature 10–100 KB specs re-verified unchanged, so `lastChecked`
  and `lastModified` bumped to 2026-12-27. Pins:
  `src/lib/jee-main-dates.test.ts`.
- Hindi copy drafted, not native-reviewed — flagged for Vikas's review.
  Ads/affiliates off, no applications/spending/env/account/workflow
  changes. Queue: request re-indexing for both JEE URLs after deploy.

## Update 2026-12-25 (Daily growth: Number to Words tool, EN + Hindi)
- New tool `/tools/number-to-words` + `/hi/tools/number-to-words`
  (Converters category/hub): Indian system (thousand/lakh/crore, then
  arab/kharab/neel/padma/shankh) and international (million/billion)
  toggle, rupees-and-paise cheque wording ("Rupees … and Paise … Only")
  plus plain-number mode, copy result, other-system wording shown when
  it differs. String-based conversion (no float precision loss), capped
  at 18 integer digits with a clear error; paise over two decimals is an
  error, never silently rounded. Client-side only, deliberately no share
  link carrying the amount.
- Wired into: tool registry, Hindi registry (hreflang), site search
  (+ Hinglish alias), related tools and next steps both ways with GST
  invoice generator, rent receipt generator and EMI calculator,
  converters hub copy, OG image, Hinglish quick answers on the Hindi
  page. Counts: 46 tools, sitemap 170 → 172 URLs.
- Hindi copy drafted, not native-reviewed — flagged for Vikas's review.
  No specs/rates changed, ads/affiliates off, no applications/spending/
  env/account/workflow changes. Queue: request indexing for both new
  URLs after deploy; resubmit sitemap (172).

## Update 2026-12-24 (Daily growth: curated related-guide internal linking)
- Audit finding: the related-guides strip took same-category guides in
  registry order, so five guides (CGPA, simple-vs-compound, PPF-vs-SSY,
  HRA, NPS) had zero inbound related-guide links and the Aadhaar guide
  (already earning impressions) linked out to EMI/GST guides.
- Fix: curated `RELATED_GUIDES` cluster map in `src/lib/guides.ts`
  (tax-declaration, ID-photo, online-forms and investing clusters);
  every guide now has ≥1 inbound strip link, declaration-season guides
  (HRA/PPF/NPS/regime) interlink, Aadhaar links its ID-photo cluster.
  Same map drives the Hindi guide strip; the custom Hindi Aadhaar page
  gained the strip it was missing, reusing the existing strip wording
  (drafted Hindi, not native-reviewed — no new strings coined). Guide
  `lastModified` dates unchanged (link strip
  only, no content/freshness claim). Pins: `src/lib/related-guides.test.ts`.
- No new tool/page (attendance calculator still not clearly winning —
  crowded niche), no specs/rates changed, ads/affiliates off, no
  applications/spending/env/account/workflow changes.

## Update 2026-12-23 (Overnight final: perf/a11y/mobile sweep + monetisation re-check)
- Sweep on main 9e7129c (PRs #58 Hindi A4–A6, #59 progress + Hindi homepage
  sitemap 170, #60 thin depth/freshness): build first-load shared 103 kB,
  home/Hindi home 143 kB, tools median ~143 kB, max 164 kB (PDF-edit),
  guides 112 kB EN / 136 kB Hindi; heavy engines still lazy. Detail in
  docs/MEASUREMENT.md (2026-12-23 sweep section).
- A11y fixes: 13 scrollable table regions keyboard-focusable with visible
  focus ring; colour inputs 40px → 44px tap target. Pins in
  `src/lib/overnight-final.test.ts`. No CLS/contrast/font regressions found.
- Monetisation re-check (docs/SEO-ADSENSE.md): structurally ready, timing
  not yet — 4 clicks/28d to 20 Dec (trigger ~10–20), 45 indexed (18 Dec
  report), GA4 since 20 Dec (2 weeks ~3 Jan). Tool ad slot is below the
  tool panel, ads OFF; affiliate scaffold empty/disabled, no application
  or sign-up made. January prep checklist in SEO-ADSENSE.md; contact-inbox
  verification remains Vikas-only.
- Hindi remains drafted, not native-reviewed. Queued for Vikas/Search
  Console: resubmit sitemap (170), request `/hi` + 5 remaining Hindi URLs,
  exam rechecks Jan 2027, PPF/SSY rate re-verification ~31 Dec, phone
  checks, teal veto.

## Update 2026-12-23 (Overnight Batch 3: thin-page depth + correctness/freshness)
- Batch 1 landed via PR #59 (squash 892808d; #57 closed superseded after
  conflict with #58 in STATUS/PdfEditTools/PdfToJpg/pdf-labels — same 36
  files rebased onto main). /hi live-verified; sitemap 170.
- About EN+Hindi: stale "over 1,300 tests" replaced with non-stale CI
  wording (lint/types/full tests/build must pass).
- Lastmod drift: Hindi registry all 2026-12-23 (localised footer changed
  every Hindi page in #58); sitemap /about 2026-12-23; deepened tools and
  refreshed guides bumped in their registries.
- Exams: new `recheckDue` field; RRB NTPC (lastChecked 2026-11-14) and
  RRB Group D / NICL AO / TNPSC Group 4 (2026-12-13) get January 2027
  recheck dates. Official notice PDFs were unreachable on 23 Dec, so
  lastChecked was NOT bumped and no figure changed.
- Guides refreshed EN+Hindi (drafted): jpg-vs-png-vs-webp gains HEIC
  section/FAQ + converter-vs-compress clarity; gst-rates-explained
  differentiated from the item list and calculator, cites Notification
  9/2025-CT(Rate), tobacco/pan-masala extra-levy caveat, checked 23 Dec.
- Thin depth EN+Hindi (drafted): image-format-converter format-choice
  explainer + guide link; word-counter form/assignment limits + student
  cluster links (QR/password links removed); unit-converter worked
  examples (1,000 sq ft = 92.90 sq m, guntha/bigha); converters hub
  filled not folded (cross-links image/CGPA/Base64 converters, URL kept);
  pdf-tools hub-vs-dedicated clarity + scanner link.
- Pins: `src/lib/overnight-batch3.test.ts`. Hindi remains drafted, not
  native-reviewed. Ads/affiliates off; no applications/spending/env/
  account/workflow changes.

## Update 2026-12-23 night (Hindi A4/A5/A6 + FAQ parity, overnight batch 2)
- A4 PDF/developer packet items 1–16 applied (पता पासवर्ड हटाएँ,
  झलक सिर्फ़ अंदाज़ा, मार्जिन, चुनाव/सब हटाएँ, साइज़ feminine, neutral
  imperatives, watermark/Base64 honesty grammar unchanged in strength,
  Hindi tool names, Hinglish naming actual Hindi buttons, JSON
  format-not-fix title, Format करें, danda in dev prose, upload
  agreement, tracking-parameter wording).
- A5 guides: first-use brackets (payroll/payslip/All Citizen/
  landscape/portrait/डिफ़ॉल्ट), raw compress slug replaced with the
  Hindi tool name, 5-तारीख़ money phrasing clarified, प्रतिद्वंद्वी
  tone softened. चेकलिस्ट already settled to जाँच-सूची earlier.
- A6 UI/retention: Your-tools note now says only tool names are
  saved, clear-recents label completed, iOS install offline claim
  scoped to opened tools. Footer localised on Hindi pages (headings,
  tagline, Hindi tool names linking Hindi URLs, English-only
  guides/exams/hubs labelled); English footer unchanged.
- FAQ parity for audit-flagged thin Hindi pages, mirroring English
  meaning/figures: merge/split 3→6, CGPA 4→9, SIP 5→10 (EN 13),
  NPS/PPF/salary/HRA 5→8/9/8/8. No figure/spec/formula changed.
- Terminology bans extended; `src/lib/hindi-a4a5a6.test.ts` pins
  wording + FAQ counts. Hindi remains drafted, not native-reviewed;
  remaining A4/A5/A6 strings still need Vikas's native pass.
  Sitemap unchanged 169, 45 tools, ads/affiliates off.

## Update 2026-12-23 (Overnight Batch 1: progress states + Hindi homepage + 404 + ad slot)
- Progress states for heavy on-device ops: one shared OperationProgress
  component (aria progressbar, reduced-motion safe). Determinate real
  counts where units are known — PDF merge/split/compress steps/image-
  to-PDF (lib onProgress), PDF-to-JPG pages + thumbnails, image batch,
  compress-to-KB batch, scanner page export + add-files. Honest
  indeterminate (no fake %) for single-call ops: PDF edit/protect,
  optimize, single image compress/convert. Cancel where feasible:
  cooperative between units (PDF lib cancelFlag, batch, scanner,
  PDF-to-JPG); single-call cancel discards the result and says so.
- Hindi homepage /hi (drafted Hindi, NOT native-reviewed): search hero,
  intent paths, popular 12, categories, all 45 Hindi tools grouped,
  12 Hindi exams, 17 Hindi guides, Hindi legal links; English-only
  hubs/indexes labelled "(अंग्रेज़ी में)". hreflang EN↔HI home both ways,
  ItemList schema, registry entry (78 Hindi pages), sitemap 169 → 170
  (/hi priority 0.9). Resubmit sitemap + request indexing for /hi at
  next Search Console session (queue updated outside repo).
- 404 trimmed: site search + 8 popular tools + Hindi homepage link
  (was all 45 cards, no search); decorative numeral contrast fixed.
- Ad slot: tool slot moved BELOW the tool panel (EN+Hindi shells),
  mobile reserve capped 250px → 100px. Logical name/env unchanged,
  ads remain OFF, slots render nothing in production.
- 45 tools unchanged. Remaining: Hindi native review (incl. this
  homepage + progress strings), Hindi hubs/indexes/contact, phone
  checks, indexing queue.

## Update 2026-12-22 night (Retention batch)
- Post-success save prompt: inline card below the tool panel after a
  download/copy/print moment (never a popup/modal/fixed bar), EN+Hindi
  (drafted). Frequency-capped per tool: max 3 shows, ≥7 days apart,
  dismissal = 180 quiet days, never for existing favourites.
  Slug-only localStorage (toolkart:save-prompt) + GA save_prompt
  shown/accepted/dismissed.
- Favourite-star first-use hint: one-time inline line on tool pages,
  retired on dismiss or first favourite anywhere.
- "Your tools" now also on tool pages (compact, excludes current tool,
  renders nothing when empty) as well as homepage + category hubs;
  clicks counted your_tools_click (favourite/recent).
- Next-step workflow cards on every tool page EN+Hindi: curated chains
  for all 45 tools (2–3 each, reason line EN+Hindi drafted), e.g.
  image-to-PDF -> compress PDF, salary -> rent receipts -> HRA,
  GST invoice -> GST calculator; clicks counted next_step_click.
- Privacy EN+Hindi updated for the new local choices + action counts.
  Sitemap unchanged 169, 45 tools, ads/affiliates off.
  Remaining UI/UX: progress states, Hindi homepage.

## Update 2026-12-22 night (Identity batch, UI/UX audit items 9–10)
- Brand colour: deep teal #0f766e replaces default Tailwind blue
  (blue-* scale remapped in globals.css @theme so every button/link/
  focus utility rebrands at once; brand-* tokens for new code).
  Rationale: distinctive vs blue/red competitors, trust + money
  associations, WCAG AA both ways (5.47:1 on white / white on it;
  bright #2dd4bf 9.59:1 on slate-900 dark). Amber #f59e0b is the
  logo-latch accent only, never small text.
- Logo: inline SVG toolbox mark (teal tile, white box, amber latch)
  in header/footer, public/icon.svg (aria-label fixed ToolNest ->
  Tool Kart), PWA 192/512/maskable icons and OG images — 🧰 retired.
- Icon system: 45 unique stroke glyphs (src/lib/tool-icons.ts, no
  icon-library dependency) + 8 category + intent/guide/lock/menu/
  search/chevron/star glyphs, applied to homepage intent/popular/
  category/all-tools, hubs, tool headers EN+Hindi, search results,
  menus, favourites/recents, guide CTA, 404, OG share images.
  Registry emoji `icon` field removed; tests pin uniqueness, no
  emoji in registry/cards, logo/favicon/manifest agreement, contrast.
- Sitemap unchanged 169, 45 tools, links/trust elements kept.
  Remaining UI/UX: progress states, favourite hint, Hindi homepage.

## Update 2026-12-22 night (Homepage restructure, UI/UX audit item 8)
- Search hero stays primary; three intent paths added (Exam forms /
  Money & salary / PDF & photos, curated links + hub each); Popular
  trimmed 26 → 12; categories are count cards; All tools grouped by
  category in <details> (links remain in static HTML, pinned by test);
  exams/guides/Hindi sections compacted with visual breaks.
- Presentation only: every homepage internal link kept (link coverage
  verified before/after), sitemap unchanged 169, 45 tools. No Hindi
  homepage exists; none created in this batch.
- Next UI/UX: icon/brand identity, progress states, favourite hint.

## Update 2026-12-22 night (UI/UX Fix Batch 2)
- Vikas chose Fix Batch 2 from the UI/UX audit (7.6/10,
  `ui-ux-audit-2026-12-22.md` fix-first 4–6, +7 tokens): Hindi
  typography, tap targets, contrast.
- Hindi typography: Noto Sans Devanagari (OFL, variable, devanagari
  subset, display swap, preload off so English pages pay nothing)
  behind Inter in the font stack; Hindi display dates (22 दिसंबर 2026)
  on tool/exam/guide bylines (ISO kept in dateTime/schema); Hindi
  header/nav labels on /hi (टूल menu with Hindi names + Hindi URLs,
  गाइड/संपर्क labelled English, Hindi skip link, mobile menu Hindi);
  PrivacyBadge Hindi variant used by HindiToolPage. New Hindi strings
  drafted, not native-reviewed. Footer headings/tool list stay English.
- Tap targets ≥44px: Button sm/md min-h-11, preset/example chips and
  toggles sitewide, header nav + Tools menu rows, search result rows,
  small icon buttons (↑↓↻✕), scanner corner handles get expanded hit
  area. Favourite star was already 44px.
- Contrast: light-mode slate-400 text gone (only 2 separator dots
  existed; 243 dark: usages untouched), green-600→700, amber-500 star
  →600, red-500→700, password Fair amber-600→700. Radius/shadow tokens
  added to @theme for gradual adoption.
- Sitemap unchanged 169, 45 tools. Next UI/UX: homepage restructure,
  icon/brand identity, progress states.

## Update 2026-12-22 night (UI/UX Fix Batch 1)
- Vikas chose Fix Batch 1 from the UI/UX audit (7.6/10,
  `ui-ux-audit-2026-12-22.md` fix-first 1–3): site search, mobile
  tool-header compression, money numbers.
- Site search in header (desktop inline, mobile icon panel) + homepage
  hero: client-side over tools/guides/exams, EN+Hindi names, Hinglish
  aliases (kiraya raseed, tankhwah), accessible combobox (arrows/Enter/
  Escape), "/" shortcut, popular empty state. No analytics event — the
  query never leaves the browser. Hindi pages search Hindi names and
  link Hindi URLs; new Hindi search strings drafted, not native-reviewed.
- Mobile tool header compressed (EN+Hindi shells): smaller H1/
  description, byline + language link on one wrapping line, compact
  privacy badge, tighter panel padding. Trust elements retained;
  desktop unchanged; all internal links kept.
- Money inputs display Indian grouping (10,00,000) across finance
  tools via a shared `money` Input prop; state/share-state stays the
  raw numeric string. Result/stat headlines text-2xl + tabular-nums;
  tables/outputs tabular sitewide.
- Sitemap unchanged 169, 45 tools. Next UI/UX batches: Hindi
  typography + tap targets + contrast (batch 2), homepage restructure.

## Update 2026-12-22 (Hindi A3 health wording)
- Vikas accepted all 12 A3 health wording recommendations (packet
  22 Dec 2026); applied Hindi+Hinglish across BMI/BMR pages and health
  labels: दो पैमाने not दो पढ़त, खिलाड़ियों का BMI ऊँचा आता है,
  पेट का मोटापा (abdominal obesity) + visceral-fat gloss,
  Bharatiya/Asian Hinglish, खर्च masculine uniformly,
  ज़्यादातर बैठकर काम for sedentary, बिना डॉक्टर/dietitian की निगरानी,
  softened below-floor warning, Harris–Benedict ऊँचा नतीजा देता है,
  FAQ question drops the सुरक्षित claim. Activity labels verified
  already glossed with days/example at every level.
- Wording only — WHO/Indian bands, ICMR-NIN disagreement, formulas,
  ±10% honesty, 1,200/1,500 caution floors, adult-only and
  not-a-diet-plan framing unchanged. Terminology test extended
  (पढ़त/पढ़ता result-calques, बैठा काम, पेट-मोटापा, बिना देखरेख
  banned; पढ़ता for reading text stays legitimate);
  `src/lib/hindi-a3.test.ts` pins corrected phrasings.
- Hindi remains drafted, not native-reviewed; remaining A3 strings
  still need Vikas's native pass. Next group A4 PDF/dev. Sitemap
  unchanged 169, 45 tools.

## Update 2026-12-22 (Hindi A2 exam/document wording)
- Vikas accepted all 29 A2 exam/document wording recommendations
  (packet 22 Dec 2026); applied Hindi+Hinglish across passport-size
  photo, white-background photo, document scanner, voter-ID guide,
  driving-licence guide and the compress Sarathi paragraph, plus the
  PDF margin label sweep (किनारा → मार्जिन). Wording only — Sarathi
  specs (420×525 / 256×64 / 10–20 KB), voter no-preset honesty and
  scanner no-OCR line unchanged.
- Terminology test extended (सही/गलत-for-Pass/Fail, विषय-for-subject,
  किनारा-for-margin, समतल कर, सिर-ढकना, गुणवत्ता खोजता banned;
  वोटर ID allowed in guide titles/questions + first-use bracket per
  A2 item 19); `src/lib/hindi-a2.test.ts` pins corrected phrasings.
- Hindi remains drafted, not native-reviewed; remaining A2 strings
  still need Vikas's native pass. Next group A3 health. Sitemap
  unchanged 169, 45 tools.

## Update 2026-12-22 (rent receipt generator for HRA)
- New tool 45: `/tools/rent-receipt-generator` + Hindi twin, sitemap
  167 → 169. Researched 22 Dec (January HRA proof season; ClearTax/
  NoBroker demand proxy) and built after Vikas's go-ahead; no traffic/
  popularity claims in copy — discoverability remains the ceiling.
- 1–12 numbered monthly receipts (default Apr–Mar, rent-change month
  supported), amount in words EN+Hindi, A4 print/PDF 2–3 per page with
  cut lines, landlord signature line, ₹1 revenue-stamp box above
  ₹5,000 (Indian Stamp Act Art. 53; cash insistence stated honestly).
- Live warnings, official sources verified 22 Dec 2026: landlord PAN
  above ₹1,00,000/year (CBDT Circular 8/2013, no-PAN declaration
  route), tenant TDS 2% above ₹50,000/month, old-regime-only HRA.
  Employee-declaration form number under Income-tax Act 2025 not
  verified on incometax.gov.in, so none is stated.
- Anti-fraud framing on tool + pages; PAN/address never in URL/GA,
  localStorage draft only, deliberately no share link. Hindi drafted,
  not native-reviewed. Internal links from HRA/salary/income-tax/
  HRA guide EN+Hindi; indexing queue: add both URLs after current 15,
  sitemap resubmit needed (169).

## Update 2026-12-21 night (Hindi A1 money/rules wording + author decision)
- Vikas accepted the A1 money/rules wording recommendations; applied
  EN+Hindi+Hinglish across PPF/SSY/salary/HRA/GST invoice/NPS/gratuity/
  EPF/loan (5th-date single phrasing, SSY marriage closure, PF basic+DA
  basis, HRA टैक्स-मुक्त हिस्सा + PAN duty, आपूर्ति का स्थान, NPS
  SLW/SUR + 80CCD(5), gratuity covered/pro-rata plain, EPF EPS diversion
  inside employer ₹3,000 + reduced pension from 50, loan अनुमानित
  अधिकतम + FOIR expanded). Pinned by src/lib/hindi-a1.test.ts.
  Hindi remains drafted, not native-reviewed; remaining A1 strings
  still need his native pass.
- **Author decision (Vikas, 2026-12-21): organisation-only author.**
  No named author or pen name; do not publish his personal name as
  author. Organisation byline + operator contact is the settled state;
  audits should no longer list named-author as an open decision.
- CI gate live since PR #46/#47 (see below); this PR is CI-gated.

## Update 2026-12-21 night (CI gate landed)
- `.github/workflows/ci.yml` landed via PR #46 (merge `f3717d6`): the
  Muse GitHub App does not offer the `workflows` permission, so Vikas
  committed the Batch B file himself in the web UI on `ci/land-ci-gate`
  (`f4ce167`); CI ran on the PR and passed in 2m22s. PRs + pushes to
  main, Node 22, `npm ci` with cache, lint, `tsc --noEmit`, full test
  suite, production build; no secrets, no deploy — Vercel deploys.
  A red CI run blocks merge by convention; branch protection remains a
  GitHub-settings change for Vikas if he wants it enforced.

## Update 2026-12-21 night (Hindi terminology decisions + Hindi legal pages)
- Vikas accepted all §A6 recommendations; applied site-wide. Register split:
  रिजीम (masculine: पुराना/नया रिजीम) + टैक्स-योग्य/टैक्स-मुक्त + वोटर ID on
  Hindi tool pages/label libs; कर व्यवस्था (रिजीम bracket at first use in
  each guide) + कर-योग्य/कर-मुक्त + मतदाता पहचान पत्र (वोटर ID bracket at
  first use) in guides. Generic व्यवस्था (NPS "रिटायरमेंट बचत व्यवस्था")
  kept. Also: दिव्यांगता, सैलरी स्लिप, प्रीपेमेंट (no bare प्रीपे), नतीजा
  non-finance tools / परिणाम finance+guides (consistent within page),
  मूल्य for value (कीमत = price kept), सीधा जवाब headings exempt, साइज़ =
  file size and feminine uniform (साइज़ की/कितनी/बदलेगी; फ़ाइल का साइज़
  unchanged — का agrees with फ़ाइल), आकार = shape/dimensions only,
  gendered generics rewritten neutral (अभिभावक/कोई भी/बैंक/नियोक्ता…),
  धारणा/अनुमान and जाँच-सूची verified (no मान्यता/चेकलिस्ट left), dev-tools
  Latin Hinglish exception kept, NPS default lump verified 80%
  (NpsCalculator useState). Pinned by extended
  src/lib/hindi-terminology.test.ts (pattern bans + justified allowlists,
  zero violations).
- Hindi About/Privacy/Terms now exist (/hi/about, /hi/privacy, /hi/terms),
  formal register mirroring EN faithfully (GA query scrubbing/events,
  localStorage, share-link behaviour, dev/health no-data-in-URLs,
  non-affiliation, corrections), drafted not native-reviewed. hreflang
  EN↔HI on all six pages via HINDI_PAGES; footer/header/mobile-nav link
  Hindi legal on Hindi pages (contact still English, labelled); Hindi tool
  privacy badge links /hi/privacy. **Sitemap 164 → 167.** Ads/affiliates/
  env untouched.

## Update 2026-12-21 night (Hindi A0 correctness fixes)
- All 15 A0 fix-first items from the Hindi backlog addendum fixed
  (correctness only; register decisions व्यवस्था/रिजीम, कर-योग्य/टैक्स योग्य
  etc. left for Vikas). Salary/EPF PF ₹3,000 qualified by basic ≥
  ₹25,000 ceiling; SSY maturity 21 years from opening; NPS All-Citizen
  15-year + non-government 80/20 qualifiers; EPS ₹2,083 cap in labels;
  gratuity Hinglish least-of-three; मान्यता→धारणा/अनुमान (choice flagged
  for Vikas to confirm); passport Hinglish button names + child size
  order; white-bg edited-photo warning restored; scanner meta/margin
  honesty; BMI/BMR snippet overclaims removed; HRA पुनः जाँचा + wage
  definition; GST Rule 46 checklist Tax-Invoice-only + composition
  inter-state warning; dev-tools share-link assurance; crop
  hides-not-redacts + redaction gloss; चेकलिस्ट→जाँच-सूची. EN fixed
  wherever it carried the same flaw. Pinned by src/lib/hindi-a0.test.ts.
  Hindi still drafted, not native-reviewed. Sitemap unchanged 164.

## Update 2026-12-21 evening (audit fix-first mini-batch)
- Evening re-audit scored application 8.5/10 (8.1 incl. discoverability),
  flat vs re-audit; breadth stopped raising the score. This batch closes
  its fix-first list. State: **44 tools EN+Hindi, 17 guides, 8 hubs,
  sitemap 164, tests 1395+.** Ads/affiliates off; Hindi drafted, not
  native-reviewed; CI workflow still blocked on GitHub App Workflows
  permission; AdSense **February 2027 base case** (3 clicks/28d,
  indexed share unmeasured vs 164).
- **Hub links root cause: text-extractor artifact, not SSR.** Hub grid
  is a server component; built HTML contains every tool card link.
  Pinned by CategoryHubView.test.tsx (static markup, all 8 hubs).
- BMR page no longer carries BMI age/disclaimer copy (EN+Hindi split
  labels); privacy/About refreshed for developer/health clusters,
  settings-only share links, ECI/Sarathi/WHO-ICMR sources, test count;
  compress-to-KB explainer now names Sarathi DL presets + DL/voter
  guides EN+Hindi; terminology test auto-discovers every
  Devanagari-bearing source file (was a stale hand list missing 6+
  label files); MEASUREMENT baseline corrected (164 URLs, 146
  discovered, quota variable ~13 accepted 2026-12-21, 28-day
  performance 3/1,481/0.2%/43.5); homepage brand "Tool Kart"
  consistent; schema Offer price numeric; Converters hub copy honest
  about one converter.

## Update 2026-12-21 (Health tools — BMI + BMR/TDEE; tools 43–44; backlog complete)
- Chosen by Vikas 21 Dec 2026 ("Build BMI and BMR calculators — finish
  the backlog"). **44 tools EN+Hindi, 17 guides, sitemap 159 → 164.**
  New **Health** category + hub `/health-calculators` (EN; Hindi hubs
  remain deferred sitewide) — BMI/BMR are a YMYL cluster that does not
  fit Calculators/Finance honestly, same reasoning as Developer (#41).
  This completes the ranked overnight backlog (passport, PPF/SSY,
  PDF-to-JPG, salary/HRA, GST invoice, PDF finishers, NPS/gratuity,
  scanner, white-background, loan eligibility, voter/DL guides,
  developer tools, BMI/BMR). Deliberately not building remains:
  ration-card guide, standalone case converter, standalone compound
  interest. Hindi copy drafted, NOT native-reviewed; BMI/BMR/calorie
  loanwords stay English on Hindi tools (PR #23 terminology).
- **BMI calculator**: height cm or ft/in + sliders, weight, age/sex,
  optional waist. Reads BMI on **both** WHO global bands (18.5/25/30,
  WHO TRS 894 2000) and Indian/Asian bands (overweight ≥23, obesity
  ≥25, waist ≥90/80 cm — WHO Asia-Pacific 2000, Misra et al. JAPI 2009
  consensus, ICMR-INDIAB 2023), healthy weight range under each,
  visual gauge, waist-to-height ratio. ICMR-NIN Dietary Guidelines
  2024 (healthy ceiling 23, obesity >27.5) and the 2025 staged Indian
  definition are stated on-page — sources disagree on the obesity
  label, agree risk rises from ~23. Default 170 cm/70 kg = BMI 24.2
  (WHO normal, Indian overweight) pinned EN+Hindi+Hinglish.
- **BMR & TDEE calculator**: Mifflin–St Jeor primary (Am J Clin Nutr
  1990; Frankenfield 2005 most-reliable), Harris–Benedict 1984
  comparison, activity ×1.2–1.9 → TDEE, maintain/lose/gain targets at
  gradual ±275/±550 kcal (≈0.25/0.5 kg/week, 7,700 kcal/kg labelled
  approximation), caution-floor warning below 1,200 (women) / 1,500
  (men) kcal, educational macro splits. Default man 30/70 kg/170 cm
  moderate: BMR 1,618, TDEE 2,507 kcal/day.
- YMYL framing throughout: educational only, not medical advice /
  diagnosis / diet plan, adults only (children → growth charts),
  muscle/pregnancy/elderly limitations, clinician signposting.
  Privacy: body data never uploaded and **never in share URLs**
  (GST-invoice precedent — copy-result only, no share-state);
  GA4 tool_complete via CopyButton (slug+language+enum only).
  Related inbound ≥3 each; BMI↔BMR↔age cross-links; hub + homepage
  Popular pick the cluster up. Ads/affiliates/GA4/env untouched;
  no workflow files.
- Tests 1366 → 1395; lint/tsc/build clean.

## Update 2026-12-21 (Developer tools — JSON, Base64, URL; tools 40–42)
- Chosen by Vikas 21 Dec 2026 (remaining backlog). **42 tools EN+Hindi,
  17 guides, sitemap 152 → 159.** New **Developer** category + hub
  `/developer-tools` (EN; Hindi hubs remain deferred sitewide) — the three
  tools do not fit Generators/Converters honestly, and a dev cluster
  needs its own landing page. Hindi copy drafted, NOT native-reviewed;
  code terms stay English.
- **JSON formatter/validator**: format 2/4/tab, minify, sort keys,
  precise error line/column, collapsible tree (200/level cap),
  JSONPath-ish lookup, stats, .json file open, 2 MB honest cap.
- **Base64 encode/decode**: UTF-8-safe text (Hindi/emoji), URL-safe
  variant, 76-char MIME wrap, file→Base64 + data URI (10 MB cap),
  decode-to-file with magic-byte type guess labelled as a guess,
  strict invalid-char/padding/length errors, data-URI prefix accepted.
- **URL encode/decode**: component vs full-URL modes explained,
  + as space toggle, malformed-% position errors, query-string table
  editor with rebuild, percent-encoding reference table.
- Privacy: pasted content never uploaded and never in share links
  (settings only — in fact no share state on these pages); GA4
  tool_complete via CopyButton/download (slug+language+enum only).
  Related inbound ≥3 each; hub + homepage category section pick the
  cluster up automatically. Ads/affiliates/GA4/env untouched; no
  workflow files.
- Tests 1342 → 1366.

## Update 2026-12-21 (Loan eligibility + voter/DL photo guides — tool 39, guides 16–17)
- Chosen by Vikas 21 Dec 2026 (continuing the backlog). **39 tools
  EN+Hindi, 17 guides, sitemap 146 → 152.** Hindi copy drafted, NOT
  native-reviewed. Phone checks still needed (loan slider/tables on a
  small screen; Sarathi preset download; voter guide print size).
- **Loan eligibility calculator** (`/tools/loan-eligibility-calculator`
  + Hindi + Hinglish): FOIR slider (default 50%), existing EMIs,
  co-applicant pooling, rate/tenure → max EMI → max loan (inverse EMI,
  round-trip tested vs EMI lib), sensitivity table, age/retirement
  tenure warning, shareable state, EMI cross-links both ways. FOIR is
  labelled lender convention, not law (no RBI-mandated FOIR; published
  guides cluster 40–50% lower incomes, ~50% common, 55–65% higher —
  checked 21 Dec 2026). Home-loan LTV note from RBI Master Circular –
  Housing Finance RBI/2024-25/11 para 3(a), read on rbi.org.in 21 Dec
  2026: 90% ≤₹30L, 80% ₹30–75L, 75% >₹75L by loan size. Not financial
  advice, no lender affiliation. Default example ₹1L/₹10k/50%/8.5%/20y
  = ₹46,09,234 pinned in tests EN+Hindi+Hinglish.
- **Driving licence photo guide + presets** (`/guides/driving-licence-
  photo-size` + Hindi): Sarathi official PhotoSign.pdf read directly
  21 Dec 2026 — photo 420 × 525 px preferred (35 × 45 mm), signature
  256 × 64 px, both JPG 10–20 KB, black pen/white paper, thumb-impression
  rule, unclear-face rejection/re-upload rule. Both added as
  compress-to-KB presets (signature also in signature cleaner) with
  state-variation/RTO-capture honesty: upload screen prevails.
- **Voter ID photo guide, NO preset** (`/guides/voter-id-photo-size` +
  Hindi): ECI Form 6 guidelines verified 21 Dec 2026 — recent unsigned
  colour photo 4.5 × 3.5 cm, white background, eyes open, both face
  edges visible. ECI publishes no KB/pixel upload limit we could verify
  on an official page (portal is a JS app; upload label not directly
  readable), so no KB figure is stated and no preset ships — same
  refusal as Aadhaar/passport-seva. Guide says follow the upload label
  on the day; Form 6/8 + BLO/1950 routes covered.
- Wiring: registry (Finance), finance + image hub copy, homepage
  Popular (loan), related inbound ≥3, guides index via registry,
  hreflang/sitemap/schema/FAQ/HowTo, GA4 tool_complete via CopyButton
  (slug+language+enum only). Ads/affiliates/GA4/env untouched; no
  workflow files.
- Also fixed pre-existing red tests from PR #39: exam re-verification
  bumped lastChecked to 21 Dec for SSC CHSL/IBPS-SBI/NEET UG/CTET
  without lastModified or the batch-c date list — both aligned.
- Tests 1324 → 1342.

## Update 2026-12-21 (Re-audit mini-batch fix-first)
- Chosen by Vikas 21 Dec 2026 after re-audit (application 8.5/10).
  **38 tools EN+Hindi, sitemap 146 (unchanged).** Hindi copy drafted,
  NOT native-reviewed.
- **Salary PF ceiling fixed**: ₹15,000 → ₹25,000/month (17 Sep 2026,
  S.O. 5109(E)), now imported from the EPF lib (`EPF_WAGE_CEILING`) with
  an invariant test so salary/EPF cannot drift. ₹12L CTC default example
  recomputed everywhere EN+Hindi+Hinglish: gross ₹11,35,154, in-hand
  ₹91,396/month new regime. Old-ceiling note kept on-page for users
  comparing older articles.
- **GA event scrub proven**: every custom event now carries scrubbed
  page_location/page_path/page_referrer (origin+pathname); gtag('set')
  pins the same for Enhanced Measurement auto-events. Test sends all 7
  event types from a share-link URL and asserts no query values.
  New `affiliate_click` event (cluster enum only); affiliate scaffold
  now also mounts on Hindi finance tools/guides. No live affiliate links.
- **MEASUREMENT.md refreshed**: 38 tools, sitemap 146, first-load table
  regenerated (median 138 kB), events + scrub documented.
- **Favourites cap 35 → 100** (above 38 tools); recents cap 8 kept.
- **Contrast sweep**: light-mode slate-400 text → slate-500 (EPF/NPS/SIP/
  gratuity/small-savings sub-labels, favourite star, ad placeholder,
  PDF placeholder icon), dark counterparts to slate-400.
- **First-load**: exact-KB pipeline lazy-loaded in white-background
  (149 → 143 kB) and signature-cleaner (141 → 139 kB); labels extracted
  to lib so label imports stay light.
- **Also**: safe-area insets (viewport-fit=cover + prompt offsets),
  batch ZIP Web Share, 2 FAQs each added to calculators/converters/
  generators hubs, exam re-verification SSC CHSL + IBPS/SBI + NEET UG
  (wording fixes) + CTET confirmed 21 Dec 2026; RRB NTPC unverified
  (official PDFs unreachable, date not bumped).
- No env/ads/affiliate/GA4-ID changes; no workflow files (CI still
  blocked on GitHub App `workflows` permission).

## Update 2026-12-21 (Audit Batch E functionality)
- Chosen by Vikas 21 Dec 2026 (Batch E after A–D). **38 tools EN+Hindi,
  sitemap 140 → 146.** Hindi copy drafted, NOT native-reviewed.
- **EPF calculator** (`/tools/epf-calculator` + Hindi + Hinglish): declared
  8.25% FY2025-26 (CBT 2 Mar 2026 PIB, ratified Jun 2026; FY2024-25 also
  8.25%; FY2026-27 not declared, rate editable/date-stamped). **Wage ceiling
  is ₹25,000 from 17 Sep 2026** (S.O. 5109(E), Code on Social Security) —
  not the ₹15,000 older articles quote; EPS max ₹2,083, employer EPF ₹917
  at ceiling. Employee 12%, employer split, non-EPS toggle, EDLI/admin
  notes, VPF, ₹2.5L/₹5L taxable-interest flag (Rule 9D estimate labelled),
  withdrawal summary (75%/25% unified rules, pension at 58), monthly
  running-balance interest, year table/chart, share state.
- **Batch image compress/convert**: panel embedded in the existing
  compressor + converter pages (no cannibalising new page) — up to 20
  images, sequential, per-file status and honest failures, format/quality/
  max-dimension presets, individual + ZIP download. EN+Hindi.
- **Exam photo advisory checks** in the compress-to-KB/exam flow (photo
  presets only, not signatures): background uniformity/whiteness, blur
  (Laplacian variance), brightness, contrast from on-device pixels; face
  presence/size via the browser FaceDetector where it exists, manual
  framing guide where it does not. Warnings with fixes; portal decides —
  no acceptance promise. Tested on synthetic images.
- **PDF crop + protect/unlock** (`/tools/crop-pdf`, `/tools/protect-pdf`
  + Hindi): crop margins %/presets, all/selected pages, preview frame,
  rotation-aware crop box; honest "hides, not deletes — not redaction".
  Protect = AES-256 via **@cantoo/pdf-lib 2.11.1 (MIT fork of pdf-lib)**,
  lazy-loaded only on protect/unlock (not in first load; ~614 kB min chunk
  on demand); unlock removes a known password only, wrong password is a
  clear error. Stale "does not remove passwords" copy updated sitewide.
- **Small gaps closed**: white-bg brush keyboard support (focus ring,
  arrows/Shift, Space paint, +/- size); exam-page tool_complete counted
  via page_slug; in-tool copy-share-link counted as share_click/copy_link
  (slug+method only). Privacy already disclosed these counts generically.
- No env/ads/affiliate changes; no workflow files (CI still blocked on
  GitHub App `workflows` permission). Real-device checks still Vikas's:
  batch on phone, FaceDetector on his Chrome, protect/unlock round-trip
  in his PDF reader, Hindi native review.

## Update 2026-12-21 (Audit Batch C E-E-A-T/content)
- Chosen by Vikas 21 Dec 2026 (Batch C after A/B). **Named-author decision
  still pending with Vikas** — nothing personal published; options are
  (1) named author with credentials, (2) pen name, (3) organisation-only +
  operator contact (current state, strengthened below).
- **About/operator transparency:** who runs Tool Kart (independent,
  organisation byline, not a government site, no affiliation), how tools are
  built/tested (client-side, 1,200+ automated tests), sources policy
  (official sources only, date-stamped, contradictions shown), corrections
  policy + operator/grievance contact, re-verification cadence. Contact
  page gains corrections/grievance section. Inbox monitoring still
  Vikas-only to verify.
- **Terms strengthened:** your-files ownership, site-content IP/trademark
  non-affiliation, advertising/affiliate clause (not currently enabled,
  labelled if introduced), governing law (India). General drafting, not
  legal advice — Vikas may want a lawyer's pass before AdSense.
- **Schema alignment:** single Organization entity (`organizationJsonLd` in
  src/lib/site.ts) as author/publisher in Site/Article/WebApplication
  JSON-LD, logo as ImageObject, contactPoint with en/hi. **No sameAs** —
  no official social profiles exist; do not invent. Hindi guide
  dateModified now uses the guide registry date (was hard-coded).
- **4 new guides EN+Hindi** (15 guides total; Hindi drafted, NOT
  native-reviewed): PPF vs Sukanya Samriddhi (Jan 80C), HRA exemption &
  rent declaration (declaration season, 8-city list), NPS new 80:20 exit
  rules (+ tax gap), passport-size photo printing. Each with official
  sources, FAQs, bidirectional tool links, hreflang/sitemap/schema.
  Sitemap 132 → 140 URLs.
- **Exam re-verification:** cadence + log in docs/CONTENT-VERIFICATION.md.
  Actually re-checked 21 Dec 2026 against official notices: **SSC CGL,
  UPSC, JEE Main 2027** — all confirmed, no content change, lastChecked
  updated for those three only. Remaining 9 keep their real older dates.
- **Hub depth:** all 6 category hubs gain FAQs (rendered + FAQPage schema),
  related-guides links, last-updated line. Finance hub no longer thinnest.
- **Rate-page citations:** PPF/SSY/NPS/GST pages gain source + re-checked
  21 Dec 2026 lines (actually re-verified this batch); gratuity gains
  source line (Code on Social Security s.53) without a fresh-date claim.
- **Deferred:** Hindi home/hubs/legal pages (Later/heavy per audit, not
  Batch C); named author (Vikas decision); scanner/invoice/white-bg/salary
  guides (next content batch); remaining 9 exam re-checks.
- No env/ads/affiliate changes. CI workflow still blocked on GitHub App
  `workflows` permission (Batch B) — not included in this PR.

## Update 2026-12-21 (Audit Batch B measurement + CI)
- Chosen by Vikas 21 Dec 2026 ("Continue with Batch B: measurement and CI").
- **CI gate:** `.github/workflows/ci.yml` written (PRs + pushes to main —
  Node 22, `npm ci` with cache, lint, `tsc --noEmit`, full tests, build;
  no secrets/deploy) but **not yet landed**: GitHub App lacks `workflows`
  permission (403). Needs Vikas to grant it or paste the file via GitHub UI
  (copy in PR description). See docs/MEASUREMENT.md.
- **Lighthouse/CWV lab pass** (mobile, simulated throttling, local prod
  build — live blocked from build VM by proxy; slow VM inflates TBT):
  Perf 57–71, A11y 99–100, Best Practices/SEO 100, **CLS 0.000 on all 6
  pages** (home, compress-to-KB, EMI EN+HI, merge-PDF, GST invoice).
  Fixed: GST heading order; footer/related-tools prefetch storm off.
  Deferred with reasons in docs/MEASUREMENT.md (103 kB shared floor, font
  payload, main-thread processing, homepage DOM).
- **First-load JS table for all 35 tools** in docs/MEASUREMENT.md:
  min 121 / median 128 / max 144 kB, shared 103 kB.
- **GA4 events:** share_click / related_tool_click / tool_complete,
  allowlisted in src/lib/analytics.ts (slug/language/method-enum only;
  sensitive params stripped/rejected, test-pinned), wired via ShareButtons,
  MoreTools, download helpers, CopyButton, GST print. Privacy disclosed.
  Coverage limits documented honestly in docs/MEASUREMENT.md.
- **Measurement baseline + AdSense trigger tracker + Monday check
  procedure:** docs/MEASUREMENT.md. Indexed ~45/132 at last report
  (2026-12-14), clicks 12/3mo to 2026-12-18, quota exceeded after 2
  requests 2026-12-21, GA4 live since 2026-12-20 (pageviews need Vikas
  sign-in). January window unchanged.
- No env/ads/GA4-ID changes; no Hindi copy touched; sitemap still 132.

## Update 2026-12-21 (Audit Batch A fix-first)
- Chosen by Vikas 21 Dec 2026 after the comprehensive audit
  (workspace/tool-kart/audit-2026-12-21.md, application 8.1/10).
- **GA4 query-string leak fixed:** automatic page_view disabled
  (`send_page_view: false`, incl. Enhanced Measurement history events);
  Analytics sends one scrubbed page_view per pathname with origin+pathname
  only (`src/lib/analytics.ts`), referrer scrubbed too. Share-link inputs
  (DOB/salary/tax) no longer reach Google Analytics. GA ID/env unchanged.
- **Hindi lang fixed:** `src/app/hi/layout.tsx` wraps Hindi content in
  `lang="hi"` (SSR/screen readers; English chrome stays English) and an
  inline root-layout script sets `<html lang="hi">` on /hi/* before paint.
  Multiple-root-layout route groups rejected: would move every page file.
- **Privacy aligned with reality:** GA4 stated enabled with query scrubbing;
  advertising stated not enabled; EEA/UK/CH analytics denied by default with
  no consent banner yet (honest dead end, CMP comes with AdSense message);
  GST invoice localStorage drafts + service-worker cache disclosed;
  share-link URL behaviour and warning added; "closing the tab" corrected.
  No Hindi legal pages exist yet (Batch C/later) — English privacy is the
  only legal copy changed.
- **Sitemap lastmods:** per-static-route dates (home/privacy 2026-12-21,
  others 2026-12-20) replacing stale 2026-11-09.
- **Mobile/a11y quick wins:** 16px form controls under 768px (iOS zoom),
  skip-to-content link, Button md 44px / sm 36px, mobile nav 44px targets +
  scrollable panel + Escape close, slate-400 light-text/placeholder contrast
  fixes, prefers-reduced-motion guard.
- `.env.example` gains `NEXT_PUBLIC_AFFILIATES_ENABLED=false`.
- No env/ads/affiliate/GA4-ID changes; no URL changes; sitemap still 132.

## Update 2026-12-21 (White-background photo — tool 35)
- New `/tools/white-background-photo` + Hindi twin + Hinglish block, chosen
  by Vikas 21 Dec 2026 ("Build the white-background photo tool next").
  **Hindi drafted, NOT native-reviewed** (loanword register per PR #23).
  Real-photo / phone check still needed from Vikas (hair, glasses, busy bg).
- Segmentation decision, with evidence: BRIA RMBG-1.4/2.0 weights are
  non-commercial (CC BY-NC / BRIA licence; commercial use needs a paid
  agreement) — rejected for an AdSense site. ISNet (DIS) and MODNet
  weights are Apache-2.0, but quantised ONNX is ~26–44 MB plus
  onnxruntime-web: heavy download/inference on low-end phones and would
  need third-party model hosting, weakening "nothing uploads". Shipped
  hybrid classical instead, no new dependency: border-seeded flood fill by
  colour distance to sampled border colours (enclosed white shirt stays
  subject), distance-ramp feather + mask blur, manual erase/restore brush
  with size + undo, before/after slider. Honest limits on-page (busy
  background, flyaway hair, glasses, white-on-white); face never retouched,
  edited-face rejection + live-photo (SSC/RRB) warnings, check-your-notice.
- Backgrounds: white default (exam notices), light grey/blue labelled
  general-use only (no invented notice allowance), transparent PNG.
  Upload/camera/paste/drag-drop, HEIC lazy decode reuse, working size
  capped 1600px. Handoff to exact-KB pipeline: photo presets only,
  face-guide crop, checklist, preset filenames (CTET preset = 35×45mm
  passport size; print sheet stays in passport maker). Settings-only
  share link (bg/strength/feather, never the photo).
- Registry (Image), image hub, homepage Popular, related inbound ≥3
  pinned, inbound links from passport + compress-to-KB pages,
  schema/FAQ/HowTo/OG. Sitemap 130 → 132 URLs. Tests 1209 → 1224.
  Ads/affiliates/GA4/env untouched.

## Update 2026-12-21 (Document scanner — tool 34)
- New `/tools/document-scanner` + Hindi twin + Hinglish block, chosen by
  Vikas 21 Dec 2026 ("Build the document scanner next"). **Hindi drafted,
  NOT native-reviewed** (loanword register per PR #23). Real-camera /
  real-document phone check still needed from Vikas.
- Client-side only, no new dependency, no OCR (rejected: heavy model,
  stated on-page). Capture: getUserMedia camera + file-capture fallback,
  upload, drag-drop, paste; multi-page queue (20 max) with reorder,
  delete, retake/replace, rotate.
- Corner detection: lightweight classical CV on a ~360px downscale —
  Otsu threshold both polarities, largest connected component, convex
  hull extremes; honest inset-corner fallback (white-on-white needs
  manual drag). Draggable handles + loupe + keyboard arrows.
  Perspective warp: homography inverse mapping, bilinear sampling.
- Enhance: colour / greyscale / black-and-white (adaptive threshold via
  integral image) / Magic whitening (paper-percentile stretch, signature-
  cleaner family), brightness/contrast, apply-to-all. Blur/glare/dark
  hints from Laplacian variance + clipping.
- Output: multi-page PDF (A4/Letter/original ratio, margins, 150/200/300
  DPI), JPG per page, ZIP of pages, KB targets 100/200/500/custom via
  quality-then-scale ladder with honest miss reporting. pdf-lib lazy.
  Settings-only share link (never pages/corners).
- Registry (Documents), document hub, homepage Popular, related inbound
  ≥3 pinned, schema/FAQ/HowTo/OG. Sitemap 128 → 130 URLs.
  Tests 1185 → 1209. Ads/affiliates/GA4/env untouched.

## Update 2026-12-21 (NPS + gratuity calculators — tools 32–33)
- New `/tools/nps-calculator` and `/tools/gratuity-calculator` + Hindi twins
  + Hinglish blocks, chosen by Vikas 21 Dec 2026. **Hindi drafted, NOT
  native-reviewed** (loanword register per PR #23).
- NPS rules verified against PFRDA press release 19 Dec 2025 + consolidated
  Exit Regulations: Amendment Regulations effective 16 Dec 2025 —
  non-government normal exit up to 80% lump sum / at least 20% annuity
  (govt stays 60/40), corpus ≤₹8L full withdrawal, ₹8–12L ₹6L + SUR ≥6y
  alternative, All Citizen normal exit 15y-or-60, premature 20/80 with
  ≤₹5L full exit, lock-in removed, continuation to 85. Tax exemption still
  capped at 60% of corpus (80CCD(1)/(1B)/(2) per NPS Trust / Income Tax
  Dept) — the 60–80% slice is shown taxable. Market-linked framing,
  step-up, existing balance, editable annuity rate, chart + year table.
- Gratuity verified against PIB 21 Nov 2025 (Labour Codes in force),
  Code on Social Security s.53 and Income Tax Dept s.10(10): 15/26 covered,
  15/30 not-covered, fixed-term pro-rata from 1 year, 5-year rule with
  death/disablement exception, >6-month rounding, ₹20L ceiling/exemption,
  government fully exempt, 50%-of-remuneration wage definition helper.
  Central Rules notified 8 May 2026; state rules still rolling out.
- Registry, finance hub, homepage Popular, related inbound ≥3, shareable
  state, schema/FAQ/HowTo/OG. Sitemap 124 → 128 URLs. Tests 1160 → 1185.
  Ads/affiliates/GA4/env untouched.

## Update 2026-12-21 (Overnight Batch 2: PPF + Sukanya Samriddhi — merged, PR #25)
- Merged 21 Dec 2026 as PR #25, squash merge `569c3d4`; live sitemap 110 URLs.
- New 23rd/24th tools `/tools/ppf-calculator` and
  `/tools/sukanya-samriddhi-calculator` (full-name slug chosen over
  `ssy-calculator` for search clarity; "ssy calculator" is a keyword) +
  Hindi twins + Hinglish blocks. **Hindi drafted, NOT native-reviewed.**
- Rates verified before build: PPF 7.1%, SSY 8.2% as notified for
  Oct–Dec 2026 (DEA office memorandum F.No.1/4/2019-NS, 30 Sep 2026,
  unchanged from Jul–Sep; cross-checked ET/Business Standard/India Post
  reporting). Pages date-stamp the quarter, rate field editable, Jan–Mar
  2027 announcement (~31 Dec) noted on-page so pages don't go stale.
- Shared lib `src/lib/small-savings.ts`: monthly interest on lowest
  balance 5th–month-end modelled honestly (by-5th vs after-5th deposit
  timing), monthly/yearly/one-time deposits, PPF 15y + 5y extensions
  (with/without deposits), SSY deposits 15y / maturity 21y, limits
  ₹500/₹250–₹1.5L enforced, year table, chart, shareable state, 80C/EEE
  note linking income-tax tool. Educational, not financial advice.
- Known values pinned in tests (computed independently): PPF ₹1.5L/yr
  by 5 Apr 15y @7.1% → ₹40,68,209; SSY ₹1.5L/yr 15y @8.2% → ₹71,82,119
  at 21y. Homepage Popular + finance hub + related links wired.
  Sitemap 106 → 110 URLs.

## Update 2026-12-20 (Hindi terminology — Vikas accepted §9 recommendations)
- Applied backlog §9 terminology site-wide: finance loanwords on tools,
  formal terms + first-use loanword brackets in guides; साइज़/आकार,
  प्रीसेट, जाँच-सूची, निकालें, नतीजा/परिणाम (no जवाब for results),
  साइज़ बदलें, छोटा करें, वैकल्पिक/ज़रूरी नहीं, पृष्ठभूमि, पारदर्शी,
  फ़ोटो, प्रीपेमेंट, मूलधन/मूल रकम, मूल्य/रकम, मार्कशीट, neutral
  imperatives. SEO keyword/Hinglish variants preserved.
- Terminology choices are Vikas-approved; surrounding Hindi remains
  drafted, NOT native-reviewed. Consistency pinned by
  src/lib/hindi-terminology.test.ts.

## Update 2026-12-20 (Hindi top-issues fix — standing approval)
- Fixed all 12 §0 fix-first items from hindi-review-backlog-2026-12-20.md:
  black-ink exam template + all 84 exam rules now rendered in Hindi
  (rulesHi parity-tested), percentage उत्तीर्णांक + Hindi division bands,
  age eligibility-maximum precision + verdict/turns grammar, Aadhaar iris
  anatomy + फ़ोटो gender, tax रिबेट/कर-मुक्त सीमा/HRA कर-मुक्त हिस्सा
  terminology, GST place-of-supply (Hindi + Hinglish + guide), PAN/passport
  official-spec honesty restored, QR builder errors localised (error codes),
  CGPA caveats restored, SIP LTCG/STCG caveat rewritten, HRA basic+DA
  labels + distinct 80D senior toggles. Safe terminology consistency:
  शेयर लिंक, नतीजा, पारदर्शी.
- **Changed Hindi remains drafted, NOT native-reviewed** — Vikas to review.
  Left for his decision: finance register (tool loanwords vs guide formal
  Hindi), compress/resize/optional house style, remaining §1–§9 polish.
- Indexing after deploy: re-inspect changed Hindi pages (exam pages,
  percentage, age, tax, GST, QR, CGPA, SIP, compress-to-KB) within quota.

## Update 2026-12-20 (Final batch B: remaining Hindi — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action. **All Hindi copy below is drafted, NOT
  native-reviewed — flagged for Vikas's review on return.**
- Hindi coverage complete: tools 21/21, exams 12/12, guides 11/11. Added the
  last 5 Hindi exam pages (JEE Main, NEET UG, KEAM, NICL AO, TNPSC Group 4;
  figures from exams.ts, prose in hindi-exams.ts) and the last 9 Hindi guides
  in demand order (GST explained, EMI, tax regime, CGPA, SIP vs lump sum,
  simple vs compound, merge/split PDF, compress to 50/100 KB, JPG/PNG/WebP).
- Hindi guides are data-driven (src/lib/hindi-guides.ts +
  HindiGuidePage): worked-example figures are computed with the same libs as
  the calculators (EMI/GST/SIP/tax/CGPA/interest), sourced facts match the
  English guides, Hinglish answers included, hreflang/sitemap via hindi.ts.
- No Hindi backlog remains. Native review of all drafted Hindi is the open
  item for Vikas's return.

## Update 2026-12-20 (Final batch A: HEIC + ZIP + PAN/passport — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action. **New Hindi copy drafted, NOT
  native-reviewed** (HEIC fallback errors, ZIP buttons, PAN preset notes,
  passport/PAN FAQs).
- HEIC/HEIF decode: iPhone photos now open in compress-to-KB, image
  compressor, format converter, signature cleaner, exam resizer and
  image-to-PDF. Native decode first (Safari); otherwise heic2any (libheif)
  is dynamic-imported only when a HEIC file is chosen — never in first-load
  JS (bundle-checked). Decode failure keeps a specific fallback message
  (EN+Hindi) instead of a generic error. Decoding is on-device; no upload.
- Batch ZIP: image batch results and split-PDF multi-file outputs download
  as one store-only ZIP (src/lib/zip.ts, no dependency; JPG/PDF don't deflate
  usefully), filenames deduped case-insensitively (-2, -3, ...).
- PAN presets added from Protean's official scanned-upload spec (checked
  20 Dec 2026, tin.tin.proteantech.in/pan/form49Adsc.html): photo colour JPEG
  2.5 × 3.5 cm at 200 DPI max 20 KB (197 × 276 px), signature 4.5 × 2 cm max
  10 KB (354 × 157 px). Protean's e-Sign guide allows 50 KB each, so the
  stricter sizes pass both; Aadhaar e-KYC needs no upload. No UTIITSL preset:
  no official UTIITSL upload spec could be verified (its form instructions
  cover the printed photo only), so the preset note says to check its screen.
- No passport preset, deliberately: passportindia.gov.in (checked 20 Dec
  2026) says the photograph is captured live at the PSK/POPSK and publishes
  no online photo-upload KB/pixel spec; only minors below 4 and
  manual/other-centre applications carry/affix a printed 4.5 × 3.5 cm photo.
  The compress-to-KB FAQ (EN+Hindi) now states this instead of implying a
  passport upload size exists.

## Update 2026-12-20 (Batch 9 Platform — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action. **New Hindi copy drafted, NOT
  native-reviewed** (related-tool names/descriptions, GST/percentage share
  labels, offline fallback, update prompt, Hindi percentage HowTo steps).
- Curated related links: MoreTools boilerplate (all 20 other tools) replaced
  by six hand-picked neighbours per tool (src/lib/related-tools.ts, tests pin
  coverage/no-self/inbound>=3); Hindi pages now get the strip too, with Hindi
  names/descriptions and /hi/ links. Guide pages: related guides capped at 4,
  same category first.
- Shareable state completed for calculators: GST + percentage gained URL
  params + opt-in copy-link (src/lib/share-state.ts documents the audit).
  Already had it: age, EMI, SIP, income tax, interest, CGPA, unit. Deliberately
  none for QR (UPI/Wi-Fi/vCard), password (secret output), word counter (user
  text) and file tools (files/preset choice stay on-device).
- Offline service worker (public/sw.js): precaches home, /offline fallback,
  manifest and icons only; visited pages cached network-first by pathname
  (query strings/typed inputs never stored), hashed /_next/static cache-first,
  RSC/cross-origin/non-GET untouched. New worker waits for the update prompt
  (SKIP_WAITING on tap); /sw.js served no-cache. Honest copy: visited pages
  reopen offline, never-visited tools need a first connection. Manifest:
  id/scope/lang/categories + generated 192/512/maskable PNG icons
  (src/app/icons/[size]). SW logic unit-tested with mocked caches/fetch;
  real-device offline/install still needs a phone check.
- Schema/E-E-A-T: WebApplication/FAQ/HowTo inLanguage consistent (en default),
  author/publisher Organization, dateModified from the tool registry,
  isAccessibleForFree; Article author/publisher URLs; WebSite/Organization
  @id + logo + contactPoint; percentage HowTo added (EN+Hindi, was the only
  tool without). Visible byline + last-updated on tool/guide pages; About
  gained "How we check facts" + offline sections. No ratings/reviews claimed.
  Stale guide dates (2026-11-14) left honest — content unchanged.
- Minor reaudit fixes: checklist size row says "up to max KB" instead of
  "0-max" when no minimum (EN+Hindi); batch download filename collisions
  deduped by candidate name incl. preset names (-2, -3, ...).
- Remaining platform items: hub decision tables, guide mini-checkers,
  Lighthouse/CWV lab pass, real-device offline + install prompt check.

## Update 2026-12-20 (Batch 8 Hindi/Hinglish parity — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **All Hindi copy below is drafted,
  NOT native-reviewed — flagged for Vikas's review on return.**
- Inventory before: tools 18/21 with Hindi, exams 1/12, guides 2/11.
- New Hindi tool pages (tools now 21/21): /hi/tools/image-compressor,
  /hi/tools/image-format-converter (both widgets gained label interfaces;
  English defaults unchanged; Hindi validation errors included) and
  /hi/tools/pdf-tools (hub, Hindi modes). Hinglish quick answers with figures
  computed by the same libs (passport pixels, 50% resize, PDF page ranges).
- New Hindi exam pages (exams now 7/12), highest Hindi demand first:
  SSC CGL, RRB NTPC, RRB Group D, IBPS/SBI, UPSC, CTET — data-driven from
  exams.ts (figures/sources/checked dates identical to English; only prose
  translated in src/lib/hindi-exams.ts). Remainder documented: JEE Main,
  NEET UG, KEAM, NICL AO, TNPSC Group 4 (English/regional-leaning demand).
- Guides remainder (9/11 still English-only, next parity batch): EMI guide,
  GST explained, SIP vs lump sum, old vs new regime, CGPA formula, simple vs
  compound, JPG/PNG/WebP, merge/split PDF, compress image to 50/100 KB.
- Hindi lib errors: PDF lib errors/warnings now carry stable codes
  (PdfToolError.code, PdfResult.warningDetails) rendered in Hindi on Hindi
  pages (src/lib/pdf-labels.ts hindiPdfMessage); parsePageRanges/PdfToolError
  moved to pure pdf-pages.ts (re-exported, API unchanged) so Hinglish does not
  pull pdf-lib into first load. Image compressor/converter errors in Hindi via
  labels. Other libs' validation errors remain English on Hindi pages.
- Verification: full test suite, lint, tsc and production build clean
  (counts in the PR). Indexing queue additions: the nine new Hindi URLs;
  re-request the English image-compressor, format-converter, pdf-tools and
  six exam pages after deploy (hreflang added).

## Update 2026-12-20 (Batch 7 Generators/text: QR + password + word counter — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (QR/password/word
  widget labels, three new Hindi tool pages, Hinglish QR/password/word answers).
  Lib validation errors remain English on Hindi pages.
- QR: typed builders — UPI payment (VPA format validation, payee name,
  optional amount/note; standard `upi://pay` URI only, no payment processing,
  verify-payee-in-app warning + ₹1 test advice), URL, Wi-Fi (SSID/password/
  security/hidden; password never leaves device, share warning, masked in
  payload preview), contact vCard, email/SMS/phone, plain text. Exact encoded
  payload shown; size + error-correction, PNG/SVG download, copy image,
  colour options with WCAG contrast-ratio warning below ~3:1.
- Password: passphrase mode (bundled 256-word list = exactly 8 bits/word,
  separator/capitalise/number/symbol options), exact entropy bits + strength
  from bits (capitalise/separator add nothing, stated), length/character
  toggles, exclude look-alikes, bulk generate up to 50 with copy-all.
  crypto.getRandomValues only with rejection sampling — Math.random fallback
  and modulo bias removed; no storage/transmission.
- Word counter: keyword density (1–2 word phrases, English stop-word toggle),
  Flesch/Flesch–Kincaid readability labelled English-only estimate (hidden for
  Hindi text), reading + speaking time, sentence/paragraph/unique/average
  stats, stable platform limits (SMS 160/70 Unicode, X 280, meta ~160
  guideline, Instagram 2200), .txt file input (local only), clear/copy, case
  converter, find/replace. Devanagari-correct: grapheme-aware visible-char
  count (क्ष = 1), danda sentence endings, Hindi density.
- Hindi parity: new /hi/tools/qr-code-generator, /hi/tools/password-generator,
  /hi/tools/word-counter (full widget labels, FAQ/schema, Hinglish answers
  computed by the same lib functions), hreflang/sitemap via hindi.ts,
  generator/text-cluster internal links EN+Hindi.
- Verification: full test suite, lint, tsc and production build clean
  (counts in the PR). Indexing queue additions: the three new Hindi URLs;
  re-request the three English tools after deploy.

## Update 2026-12-20 (Batch 6 CGPA / percentage / unit India depth — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (CGPA/unit widget
  labels, two new Hindi tool pages, Hindi percentage additions, Hinglish
  CGPA/unit/discount answers).
- CGPA: credit-weighted semester builder (subjects → SGPA per semester →
  cumulative CGPA), percentage→CGPA reverse with impossible-percentage guard,
  target-CGPA planner (SGPA needed next semester, already-met/impossible
  stated plainly), copy + shareable link; board formulas unchanged and exact
  (CBSE/VTU×2/GTU/Anna, sources as before; no new board added). Board pages
  preset the builder. New Hindi CGPA page.
- Percentage: subject-wise marks mode (sums first, division band labelled as
  common convention), marks-needed reverse, discount mode (MRP→selling price
  and back, GST-inclusive note linking the GST calculator), increase/decrease
  a value, percentage difference, explicit validation (no silent blanks);
  Hinglish answers retained and extended (discount, marks-needed). Hindi parity.
- Unit converter: volume/speed/data (decimal KB vs binary KiB labelled)/time,
  quintal, precision control, all-units table, copy + shareable link, area
  opens sq ft→sq m. Indian land units are state-labelled only: guntha
  (Maharashtra/Karnataka, 1/40 acre = 1,089 sq ft), cent/decimal (1/100 acre),
  West Bengal katha 720/chatak 45/bigha 14,400 sq ft, Rajasthan bigha
  Shahjahani 27,225 / Gantari 17,424 sq ft, Haryana pre-settlement bigha
  9,075 sq ft. Sources checked 20 Dec 2026 and shown on-page: Department of
  Land Resources conversion table (MDDS annexure), West Bengal Directorate of
  Registration & Stamp Revenue FAQ standard, Maharashtra Bhumi Abhilekh
  glossary. No universal bigha is presented; UP/Bihar katha/bigha deliberately
  not included (no official factor verified). New Hindi unit page.
- Verification: full test suite, lint, tsc and production build clean
  (counts in the PR). Indexing queue additions: /hi/tools/cgpa-to-percentage,
  /hi/tools/unit-converter; re-request the three English tools and Hindi
  percentage after deploy.

## Update 2026-12-20 (Batch 5 Finance II: SIP + income tax + interest depth — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (SIP/tax/interest
  widget labels, three new Hindi tool pages, Hinglish answers).
- Tax figures verified 20 Dec 2026 from official sources only: Income Tax
  Department "Salaried Individuals for AY 2026-27" (slabs both regimes,
  surcharge, 87A ₹60,000/₹12,500, 4% cess, 80C ₹1.5L, 80CCD(1B) ₹50k, 80D
  ₹25k/₹50k, 24(b) ₹2L), PIB Budget 2025-26 (new slabs, ₹12L/₹12.75L,
  ₹75,000 standard deduction), CBDT ITR-3 validation rules AY 2026-27 (old
  standard deduction ₹50,000, HRA least-of-three 50%/40%), PIB Finance (No.2)
  Act 2024 capital gains (equity STCG 20% 111A, LTCG 12.5% above ₹1.25L
  112A). AY 2026-27 / FY 2025-26 labelled; slabs unchanged for FY 2026-27.
  "Not financial/tax advice" framing EN+Hindi on all three tools.
- SIP: sliders synced with typed inputs, year-by-year table (invested/gains/
  value), inflation toggle (today's money), equity tax estimate panel
  (long/short-term toggle, cess included, surcharge excluded and stated),
  copy result + shareable link. Target/step-up/lumpsum/return-finder kept.
- Income tax: deduction breakdown (80C, 80D self/parents with senior toggles,
  NPS 80CCD(1B), HRA with basic/HRA/rent/metro inputs, 24(b), other) with caps
  applied and shown, old vs new side-by-side with verdict, slab-by-slab tables,
  standard deduction row, effective rate, income slider, copy/share.
- Interest: FD mode (quarterly compounding) and RD mode (monthly deposit,
  quarterly compounding) with maturity/interest split bar and year table,
  simple-vs-compound comparison kept, generic TDS note (no threshold stated),
  sliders, copy/share.
- Hindi parity: new /hi/tools/sip-calculator, /hi/tools/income-tax-calculator,
  /hi/tools/interest-calculator (full widget labels, FAQ/schema, Hinglish
  answers computed by the same lib functions), hreflang/sitemap via hindi.ts,
  finance-cluster internal links EN+Hindi, guides cross-linked.
- Indexing queue additions (for Vikas, needs his Search Console sign-in):
  /hi/tools/sip-calculator, /hi/tools/income-tax-calculator,
  /hi/tools/interest-calculator, and re-request the three English tools.

## Update 2026-12-20 (Batch 4 Finance I: EMI + GST depth — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (EMI/GST widget
  labels, Hindi EMI/GST pages, Hinglish prepayment/IGST answers). Amount in
  words stays in English on the Hindi GST page (labelled as such), as on most
  Indian invoices. "Not financial/tax advice" framing on both tools, EN+Hindi.
- EMI: tenure in years or months (toggle + slider, sliders also for amount and
  rate, all synced with typed inputs), example presets that set amount/tenure
  only (no lender rate implied), processing fee in effective cost,
  prepayment modelling (one-time lump sum in a chosen month and/or extra
  monthly; reduce-tenure vs reduce-EMI, interest/months saved, new EMI),
  principal/interest/fee split visual, yearly summary + expandable monthly
  schedule, copy result + shareable link (`?p=&r=&m=&fee=&lump=&lm=&extra=&s=`),
  specific validation. Maths in `loanSchedule` (`src/lib/emi.ts`), tested
  against known values (₹1L lump at month 12 on ₹10L @8.5%/10y saves
  ₹1,02,886 and 16 months reduce-tenure; EMI ₹11,071 reduce-EMI).
- GST: same-state CGST+SGST vs other-state IGST toggle, custom rate, explicit
  validation (no silent zeros), paise-exact rounding so invoice lines
  reconcile (SGST takes the odd paisa), amount in words in Indian numbering
  (lakh/crore), copyable invoice breakdown, link into the GST rates finder
  (EN+Hindi). Rates unchanged — only the existing PIB/CBIC-sourced slabs plus
  a user-typed custom rate; no new rate figure introduced.
- Internal links: EMI ↔ EMI guide + interest guide/calculator; GST calculator
  ↔ rates finder + GST explained guide. Registry descriptions/keywords and
  `lastModified` bumped for both tools and the EMI guide.
- Indexing queue additions (for Vikas, needs his Search Console sign-in):
  re-request `/tools/emi-calculator`, `/hi/tools/emi-calculator`,
  `/tools/gst-calculator`, `/hi/tools/gst-calculator` after deploy.

## Update 2026-12-20 (Batch 3 PDF form jobs — autonomous merge)
- Merged under Vikas's standing approval while travelling. Ads/affiliates/GA
  untouched; no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (PDF widget labels +
  Hindi merge/split/image-to-pdf/compress-pdf pages). Lib error messages remain
  English on Hindi pages.
- Merge PDF: add-more (list never replaced), drag + ↑/↓ reorder, remove files,
  per-page chips (size/shape) with remove + rotate, page/size readout, drag-drop,
  specific validation (non-PDF/empty/password/damaged named per file).
- Split PDF: tap-to-select page chips synced with typed ranges, one-file-per-range
  groups (`1-3; 4-6`), split every N pages, keep-together retained.
- New Image to PDF (`/tools/image-to-pdf`): JPG/PNG, A4/Letter/fit-to-image,
  auto/portrait/landscape, margins, reorder/rotate, thumbnails; HEIC/WebP get a
  specific convert-first message. New Compress PDF to KB (`/tools/compress-pdf`):
  generic 100/200/500 KB + 1 MB presets and custom limit (no portal spec invented),
  compact re-save then embedded-JPEG recompression ladder (text stays selectable,
  pages never rasterised), before/after readout, explicit miss warning when the
  limit cannot be met. PDF Tools hub now offers all five modes.
- No new dependency; pdf-lib stays lazy-loaded (page chips instead of a pdf.js
  renderer, to protect low-end Android bundle). Registry/hub/homepage/sitemap/
  hreflang/internal links wired; guide updated.
- Indexing queue additions (for Vikas, needs his Search Console sign-in):
  `/tools/image-to-pdf`, `/tools/compress-pdf`, the four Hindi PDF pages, and
  re-request merge/split/pdf-tools after deploy.

## Update 2026-12-20 (Batch 2 age/date depth + Aadhaar-truth page — autonomous merge)
- Merged under Vikas's standing approval while travelling (implement, audit and
  merge depth batches without per-PR approval). Ads/affiliates/GA untouched;
  no Search Console action taken. **New Hindi copy is drafted, NOT
  native-reviewed — flagged for Vikas's review on return** (age widget strings,
  Hindi Aadhaar guide, Hinglish blocks).
- Age calculator (EN + Hindi): typed DD/MM/YYYY entry synced with the calendar
  picker, exact age with completed years / total months / total weeks / total
  days / next-birthday date + countdown / born weekday, copy result and
  shareable link (`?dob=&asof=&cutoff=&min=&max=`). New eligibility mode: age
  on a user-entered cut-off date against user-entered min/max limits in
  completed years, boundaries defined on-page (minimum met when turned on or
  before cut-off; maximum met while completed years ≤ max). No exam's limits
  are built in. New add/subtract years/months/weeks/days mode (month-end
  clamping documented) and richer days-between (Y/M/D, weeks, inclusive count,
  Mon–Fri weekdays, no holiday claim). Date maths in `src/lib/date-math.ts`,
  edge cases unit-tested (leap years, month-end, cut-off boundaries).
- New guide `/guides/aadhaar-photo-update` + Hindi `/hi/guides/aadhaar-photo-update`
  targeting "aadhar card photo update": no online photo upload exists, UIDAI
  captures the photo live as a biometric at a centre, no KB/pixel size is
  published (none invented), centre steps, official charges (biometric ₹125,
  demographic ₹75 / free with biometric, document update free on myAadhaar
  till 14 Jun 2027), what can update online, warning against paid upload
  sites, links to compress/signature/exam tools for other forms. All UIDAI
  claims checked on uidai.gov.in 20 Dec 2026 and cited on-page; FAQ + HowTo
  schema; registry/sitemap/hreflang/internal links wired. Truth-guard test
  fails if a photo size or upload route is ever added.
- Indexing queue additions (for Vikas, needs his Search Console sign-in):
  `/guides/aadhaar-photo-update`, `/hi/guides/aadhaar-photo-update`, and
  re-request `/tools/age-calculator` + `/hi/tools/age-calculator` after deploy.

## Update 2026-12-20 (Signature cleaner standalone tool — PR-pending, not merged)
- New `/tools/signature-cleaner` + Hindi `/hi/tools/signature-cleaner`, closing
  the last Batch 1 (§5.1) acceptance item. Upload/camera/paste a photographed
  signature; background-whitening and ink-darkness sliders, margin trim
  (ink bounding box), before/after preview; then the existing exact-KB
  pipeline with signature-only presets, manual crop (strip guide), pass/fail
  checklist and disclosed min-KB padding. Exam pages keep the embedded cleaner.
- Signature presets completed from `src/lib/exams.ts` official specs: added
  UPSC triple (20–100 KB), CTET (3–30 KB, 413×177), KEAM (1–100 KB, 150×100),
  RRB Group D (30–50 KB, 140×60), NICL AO (10–20 KB, 140×60), TNPSC Group 4
  (10–20 KB, 230×75) alongside SSC/RRB NTPC/IBPS/JEE/NEET. Drift test covers all.
- Registry/hub/homepage Popular/sitemap/hreflang wired; links from exam pages
  and compress-to-KB. Hindi copy drafted, needs native review before merge.
  Ads/affiliates/GA untouched; client-side only, no uploads.

## Update 2026-12-20 (Manual crop UI — PR-pending, not merged)
- Optional manual framing on compress-to-KB (EN + Hindi, incl. exam-page
  resizer) and the image compressor: drag, pinch/wheel/slider zoom (1–4×),
  90° rotate both ways, reset, keyboard arrows/+/-; aspect locked to the
  selected form preset / exam exact size / crop shape, free framing keeps
  the image aspect. Face-oval guide for photos, inset strip for signatures.
- Skipping framing keeps the previous centre-crop exactly (default state
  reports no crop). Batches still centre-crop. Crop rect is in rotated
  coordinates; pipeline draws it at full resolution, never stretched;
  EXIF orientation applied at decode (`imageOrientation: "from-image"`).
- Geometry in `src/lib/image-crop.ts` (unit-tested); no new dependency.
- New Hindi crop copy drafted, needs native review before merge.
  Ads/affiliates/GA untouched; everything client-side, no uploads.

## Update 2026-12-20 (Batch 1b image quick wins — PR-pending, not merged)
- Exam-page resizer now enforces exact pixel sizes where the sourced notice
  states them unambiguously (`exactWidth`/`exactHeight` in `src/lib/exams.ts`:
  IBPS/SBI + NICL photo/signature/thumb/declaration, CTET photo/signature cm
  at 300 DPI, KEAM, TNPSC, RRB Group D signature), centre-crop, never stretch.
  No exact size invented for about/range/minimum/conflicting wording.
- Pass/fail checklist after processing (KB tool EN+Hindi, batch rows, exam
  pages): file size vs min–max, exact dimensions where required, JPG format —
  text verdicts, not colour-only.
- Disclosed opt-in min-KB padding: JPEG COM-segment filler, labelled in-file,
  image unchanged, only from an explicit button below a minimum; never silent.
- Small wins: camera capture input, EXIF/location-strip copy (canvas
  re-encode), preset/exam-aware download filenames, Hinglish block on Hindi
  KB page, signature-cleaner picker validation.
- New Hindi copy drafted, needs native review before merge. Ads/affiliates/GA
  untouched; everything client-side, no uploads.


## Update 2026-12-20 (Batch 1 image/photo tools depth — PR-pending, not merged)
- Compress-to-KB (EN + Hindi): exam form presets sourced from `src/lib/exams.ts`
  (SSC/RRB signature, IBPS/SBI photo 200×230 + signature 140×60, UPSC/JEE/NEET/CTET
  photo) with min–max KB and exact-pixel centre-crop where the notice states a size;
  batch up to 10 images processed sequentially with per-file status/download; paste
  (Ctrl+V); before/after preview with dimensions; specific HEIC / >25 MB / empty /
  unsupported errors. Aadhaar FAQ: no photo upload exists (UIDAI biometric centre
  capture) — no Aadhaar/PAN preset invented.
- Image compressor: resize by max width, exact pixels (aspect lock), percentage, or
  cm/mm/inches at a chosen DPI; centre-crop shapes (passport 3.5×4.5, square, 16:9,
  signature strip); paste; same validation errors.
- Format converter: JPG/WebP quality slider (PNG lossless), paste, validation,
  original dimensions readout.
- New Hindi copy for the above is drafted and needs native review before merge.
  Ads/affiliates/GA untouched; everything still client-side, no uploads.


## Update 2026-12-20 (GST rates list finder — merged, Batch B)
- Upgraded /guides/gst-rates-list-by-item into a searchable finder: 82 rows (was ~50),
  fuller 18%/40% coverage, HSN/SAC headings where the official source states them, search +
  slab filter with the full table server-rendered, snippet-friendly slab summaries, and the
  special 3% gold/jewellery rate. Sources: PIB factsheet (20 Sep 2025), PIB 56th Council
  release + annexures (3 Sep 2025), CBIC Notification 19/2025-Central Tax (Rate) for pan
  masala/tobacco at 40% and biris at 18% from 1 Feb 2026, and PIB 57th Council release
  (8 Oct 2026) / Notifications 02/2026-10/2026-Central Tax (Rate) for 1 Nov 2026 changes.
  Checked 20 Dec 2026; guide lastModified bumped. Owner approved the tax-fact sign-off and
  merged PR #1 on 20 Dec 2026 (Batch B); request indexing for the updated URL after deploy.


> **What to do next?** See [`docs/PLAN.md`](./PLAN.md) — the living execution checklist
> (Phase 0–4 with checkboxes, patterns, and current verified state). The newest priorities are in
> its **"Click-maximisation plan (2026-12-13)"** section, based on the Search Console export
> analysed in [`SEARCH-CONSOLE-2026-12-13.md`](./SEARCH-CONSOLE-2026-12-13.md).

_Last updated: 12 December 2026._

Quick summary: **the app is fully built, tested, deployed and production-ready.** All 9 build tasks
and the UX pass are done, and everything built is live as of 13 December. What remains is the
indexing requests (Day 2 and Day 3), the launch steps that need your accounts, and the ongoing
content work that actually earns the money.

Health check: **533 automated tests passing (51 files)**, production build clean (56 pages in the sitemap), dev
server serves every route. Stack pinned to **Next.js 15.5.x + React 19.0** (the newer Next 16
line caused a runtime crash and must not be used until stable).


## Update 2026-12-20 (affiliate scaffold, PR-pending)
- Disclosure-ready affiliate scaffold for finance tools/guides and exam pages:
  typed config in `src/lib/affiliates.ts` ships **empty**, gated by
  `NEXT_PUBLIC_AFFILIATES_ENABLED`; templates render nothing until Vikas is
  approved for a programme and adds links via PR. Built-in EN/HI disclosure,
  finance not-advice disclaimer, `rel="sponsored nofollow noopener"`, privacy
  policy affiliate section. See `docs/AFFILIATES.md`. Not merged/deployed yet;
  no programme joined and no tracking links exist.

---

## ✅ Completed

### Core build (Tasks 1–9)
| # | Task | What's done |
| --- | --- | --- |
| 1 | Project scaffold + shared layout | Next.js + TS + Tailwind, Vitest + RTL tests, header/footer/container, design-system primitives, tool registry, homepage grid |
| 2 | ToolPage shell + SEO metadata | Reusable tool wrapper (title, explainer, FAQ, ad slots), per-route metadata, JSON-LD, "Private by design" badge |
| 3 | Image Compressor | Client-side Canvas compress/resize, drag-drop, format/quality/size controls, before-after preview, download |
| 4 | QR Code Generator | Live text/URL → QR, size + error-correction + colour options, PNG/SVG download |
| 5 | Age / Date Calculator | Exact age, days-to-birthday, born-on weekday, days-between-dates; timezone-safe date math |
| 6 | EMI Calculator + Unit Converter | EMI with yearly amortization + INR formatting; converter for length/weight/area/temperature |
| 7 | Legal/info pages | Privacy, Terms, About, Contact — AdSense-ready, honest data disclosure, linked in footer |
| 8 | SEO infrastructure | sitemap.xml, robots.txt, site-wide + per-tool JSON-LD, static prerendering, per-tool code-split |
| 9 | AdSlot (switch-ready) + analytics | Env-flag AdSense (off until approval, no per-page edits), prod-only Google Analytics |

### UX pass (post-MVP)
- ✅ Accessible mobile navigation (hamburger menu).
- ✅ Cross-tool "Try another free tool" discovery strip on every tool page.
- ✅ Privacy-led homepage hero with trust chips.
- ✅ Elevated tool panel (clear focal point).
- ✅ "Browse tools" button smooth-scrolls without putting `#tools` in the URL.

### SEO quick fixes (Phase 0)
- ✅ Dedicated homepage metadata (absolute title, no duplicated brand) + `ItemList` JSON-LD listing all tools.
- ✅ Reusable `CopyButton` + copy-to-clipboard on calculator outputs (unit converter, GST, percentage; password generator already had it).
- ✅ `STATUS.md` refreshed to match reality.

### Category hubs (Phase 2a)
- ✅ 5 category hub pages (`/finance-calculators`, `/image-tools`, `/calculators`, `/converters`, `/generators`) from a `lib/categories.ts` registry, with `ItemList` JSON-LD, auto-added to the sitemap.
- ✅ Tool breadcrumbs now go `Home > Category hub > Tool`; homepage has a "Browse by category" section linking to every hub.

### Content hub + topic clusters (Phase 1)
- ✅ Lightweight content system: `lib/guides.ts` registry (mirrors the tool registry), reusable `ContentPage` shell (breadcrumbs, related-tool callout, optional table of contents, prose body, FAQ, cross-linking), and `Article` + `FAQPage` JSON-LD.
- ✅ Guides auto-included in `sitemap.xml`; `/guides` index page grouped by category with `ItemList` JSON-LD.
- ✅ Bidirectional tool↔guide linking: every tool page shows its related guides; every guide links to its tool and to other guides (topic clusters).
- ✅ 4 cornerstone guides shipped (EMI, GST, SIP-vs-lump-sum, image-to-KB), spanning Finance + Image.
- ✅ "Guides" link added to desktop + mobile nav for sitewide hub discovery.

### New tools (Phase 2b) — each with a guide, unit tests and a real-browser check
| Tool | Guide | Deployed? |
| --- | --- | --- |
| Income tax calculator (new vs old regime, FY 2026-27) | Old vs new tax regime | ✅ |
| CGPA to percentage (CBSE, VTU, GTU, Anna University, custom) | How to convert CGPA to percentage | ✅ |
| Simple & compound interest | Simple vs compound interest | ✅ |
| Compress image to KB (20/50/100 KB… for forms) | Existing image-to-KB guide, rewritten | ✅ |
| Image format converter (JPG, PNG, WebP) | JPG vs PNG vs WebP | ✅ |
| PDF tools (merge, split, optimize) + new Document Tools hub | none yet | ✅ |
| SIP calculator, four modes: regular, step-up (growing), lumpsum, target amount | Existing SIP-vs-lumpsum guide | ✅ |
| Merge PDF (dedicated page) | Merge and split PDFs for online forms (new) | ✅ |
| Split PDF (dedicated page) | Merge and split PDFs for online forms (new) | ✅ |

Also: footer "Explore" column linking Guides + all hubs (✅ deployed).

### Exam photo/signature pages (`/exams`, data in `src/lib/exams.ts`)
| Batch | Exams | Deployed? |
| --- | --- | --- |
| 1 | SSC CGL 2026, UPSC, IBPS & SBI, NEET UG 2026 | ✅ |
| 2 | SSC CHSL 2026, RRB NTPC 2026, JEE Main 2027, CTET | ✅ |

Every figure comes from the exam body's own document (listed on each page).

Also ✅ (built and deployed 2026-12-12): a **signature cleaner** inside every exam page's resize
box — an optional "Clean up background before resizing" step that whitens a grey/shadowed
background and darkens the ink of a phone photo, then feeds the cleaned file into the
compress-to-KB step. Logic `src/lib/signature-clean.ts` (pure pixel pass, unit-tested); UI in
`src/components/exams/ExamResizer.tsx`; `ImageToKb` gained an `initialFile` prop.

### Hindi pages (`/hi/...`, registry in `src/lib/hindi.ts`, hreflang en/hi)
| Page | Deployed? |
| --- | --- |
| `/hi/tools/percentage-calculator` (प्रतिशत कैलकुलेटर) | ✅ |
| `/hi/tools/age-calculator` (उम्र कैलकुलेटर) | ✅ |
| `/hi/tools/compress-image-to-kb` (फ़ोटो का साइज़ KB में कम करें) | ✅ |
| `/hi/tools/emi-calculator` (EMI कैलकुलेटर) | ✅ |
| `/hi/tools/gst-calculator` (GST कैलकुलेटर) | ✅ |

Also ✅ (deployed 2026-12-12): GST rates corrected to the 22 Sep 2025 slabs (0/5/18/40, 3% gold)
on the English GST tool and GST guide. Live sitemap after this deploy: 50 URLs.

**Deployed 2026-12-13 (the batch from the Search Console review):** shorter titles and descriptions on
every page (guarded by `src/app/seo-metadata.test.ts`), the "Toolkart" brand spelling and
`alternateName` structured data, a homepage "Popular right now" block plus exam, guide and Hindi link
sections, "हिंदी में देखें" links from English pages to their Hindi versions, and a CGPA conversion
chart (4.0 to 10.0) with per-board sections on `/tools/cgpa-to-percentage`. Also deployed: the
`/tools/merge-pdf` and `/tools/split-pdf` pages, the updated `/tools/pdf-tools` page (the widget
behind all three has a `fixedMode` prop), the "keep pages together" option on split, and the guide
`/guides/merge-and-split-pdf-for-online-forms`. The sitemap has 53 URLs. **Nothing built is waiting to be
deployed.**

**Built 2026-12-13, not yet deployed (second batch):** Hinglish (Roman-script Hindi) answer blocks on the
Hindi percentage, GST and EMI pages; per-board CGPA pages `/tools/cgpa-to-percentage/cbse`, `/vtu` and `/gtu`
(Anna University has none until there is search evidence); the SIP calculator's existing-corpus, inflation,
weekly/quarterly/yearly and "Find my return" additions; and new exam FAQs for SSC CGL, UPSC and RRB NTPC.
Sitemap becomes 56 URLs. The Bing auto-submit (GitHub Action) will send the new and changed pages after the
deploy. Then request indexing in Search Console for the three board pages and `/tools/sip-calculator`.

**Indexing requests (13 Dec):** Day 1 done for 9 URLs (the 5 exam pages ctet, ibps-sbi, jee-main,
neet-ug, ssc-chsl; `/tools/pdf-tools`; the guides how-to-calculate-emi, old-vs-new-tax-regime,
sip-vs-lump-sum). **Next:** Day 2 (5 Hindi pages, `/guides`, `/tools/password-generator`,
`/generators`), then Day 3 (`/tools/merge-pdf`, `/tools/split-pdf`, the PDF guide). Check the indexing
report around 20 Dec. `docs/PLAN.md` Workstream 0 has the exact list.

---

## 🟡 Partly done — needs your action

### Task 10 — Deploy & launch
The site is live at `https://www.tool-kart.com`. The remaining steps need **your** accounts.
Full guide: `docs/DEPLOYMENT.md`.

Your checklist:
- [x] Set a real contact email in `src/lib/site.ts` (now `toolkart.help@gmail.com`).
- [x] Push the repo to GitHub.
- [x] Deploy on Vercel; `NEXT_PUBLIC_SITE_URL` set to the www host.
- [x] Connect the custom domain (`tool-kart.com` 308-redirects to `www.tool-kart.com`).
- [x] Submit `sitemap.xml` in Google Search Console (27 URLs live). Resubmit after each deploy.
- [x] Deploy the full backlog of finished pages (2026-12-12) and resubmit the sitemap (→ 50 URLs).
- [x] Deploy the merge/split PDF pages, their guide and the 13 Dec code batch (2026-12-13).
- [ ] Resubmit the sitemap (53 URLs) if not done since that deploy.
- [ ] Bing/IndexNow is now **automatic** (built 2026-12-13, needs this push to go live): a GitHub Action
      (`.github/workflows/indexnow.yml`) submits new or changed pages to Bing after every production
      deploy, so the manual Bing URL Submission step is gone. After the next deploy check GitHub →
      Actions for a green "IndexNow after deploy" run (it should send all 53 URLs the first time). When
      you edit a page, bump its `lastModified`. See `docs/DEPLOYMENT.md` §4b. Google can't be
      automated this way: keep requesting indexing in Search Console (about 10 a day).
- [x] Search Console + performance check done 2026-12-13 (see `SEARCH-CONSOLE-2026-12-13.md`).
- [x] Request indexing, Day 1 (2026-12-13): `/exams/ctet-photo-signature-size`,
      `/exams/ibps-sbi-photo-signature-size`, `/exams/jee-main-photo-signature-size`,
      `/exams/neet-ug-photo-signature-size`, `/exams/ssc-chsl-photo-signature-size`,
      `/tools/pdf-tools`, `/guides/how-to-calculate-emi`, `/guides/old-vs-new-tax-regime`,
      `/guides/sip-vs-lump-sum`.
- [ ] Request indexing, Day 2 (from 14 Dec): the five `/hi/tools/*` pages, `/guides`,
      `/tools/password-generator`, `/generators`.
- [ ] Request indexing, Day 3: `/tools/merge-pdf`, `/tools/split-pdf`,
      `/guides/merge-and-split-pdf-for-online-forms`.
- [ ] Around 20 Dec: check the Page indexing report for the Day 1 URLs.
- [ ] Create a GA4 property; set `NEXT_PUBLIC_GA_ID` (before AdSense; run ≥2 weeks).
- [ ] AdSense once readiness triggers hold (mid-to-late Jan 2027 target, else February):
  create account/add site, set `NEXT_PUBLIC_ADS_ENABLED=true` + `NEXT_PUBLIC_ADSENSE_CLIENT`
  in Vercel, redeploy, verify `/ads.txt`, enable European consent message, then request review.

---

## ⬜ Not started

### Task 11 — Ongoing growth engine (this is what earns the money)
- [x] Content hub system built: `lib/guides.ts` + `ContentPage` shell + sitemap integration (Phase 1). Adding a guide = one registry entry + one route, like adding a tool.
- [x] 9 guides shipped and deployed.
- [x] Phase 2b tools: income tax, CGPA, interest, compress-to-KB, image format converter, PDF tools.
- [x] PDF follow-ups, part 1 (deployed 2026-12-13): separate `/tools/merge-pdf` and
      `/tools/split-pdf` pages with their own metadata, FAQs and JSON-LD; the combined page now
      cross-links them. Also deployed (2026-12-13): a "keep the selected pages
      together in one PDF" option on split, and a companion guide
      (`/guides/merge-and-split-pdf-for-online-forms`, 9th guide, new "Documents" category).
      Still open: merge reordering / files from several folders, drag and drop, real scan
      recompression.
- [ ] Keep publishing ~one guide per week.
- [ ] Use Search Console data to improve pages ranking on page 2–3.
- Reuses the existing shells, so no rearchitecting.

### Optional polish (deferred, not required to launch)
- [ ] Replace emoji icons with an inline SVG icon set (more consistent across devices).
- [x] Copy-to-clipboard on calculator outputs (unit converter, GST, percentage; password already had it).
- [ ] Favicon / brand mark.
- [ ] Refined empty/loading states.

---

## 📌 Known notes & honest caveats
- **Lighthouse score** not machine-verified here — run it on the deployed URL. Architecture is
  built for strong scores (static, code-split, client-side).
- **Browser checks** are done in a desktop Edge/Chromium build via the Playwright MCP (including a
  375px phone-width viewport). Real phones, Safari and Firefox haven't been tested.
- **Earnings reality:** ₹0 until AdSense approval + traffic; ₹5,000–10,000/month is a 6–12 month
  effort driven by Task 11, not the build. See the top of `docs/ROADMAP.md`.

## Update 2026-12-20 (exam cluster SEO — merged, Batch B)
- Exam cluster improvements merged in PR #2 on 20 Dec 2026 (owner approved after phone
  preview and wording checks): /exams hub regrouped (SSC & Railways, Banking & insurance,
  Entrance, Civil services & teaching, State) with guidance copy, per-card official-notice
  check dates and a "Before you upload" checklist; every exam page gains a quick-answer
  block, an upload checklist, a visible cycle-status note where the cited notice shows the
  cycle has closed (NEET 2026, CTET Sep 2026, KEAM 2026, RRB Group D CEN 08/2024, NICL AO,
  TNPSC, SSC CHSL, RRB NTPC; JEE Main Session 2 opens 5 Jan 2027), and curated related-exam
  links (3 siblings + hub) instead of links to all 11 other exams. The affiliate placement
  mount from PR #6 is retained after the FAQs (renders nothing until enabled).
- New FAQs reuse figures already sourced from the notices: SSC CHSL passport-photo wording
  and signature-resize steps, IBPS declaration/thumb split out, NEET thumb-impression range.
  No figure changed; `lastChecked` untouched, new `lastModified` (2026-12-20) drives sitemap
  lastmod and Article dateModified so freshness signals stay honest.
- After deploy: request indexing in Search Console for the exam pages, priority ctet,
  ibps-sbi, jee-main, neet-ug, ssc-chsl (discovered-not-indexed on 13 Dec), then the rest.

## Update 2026-12-13 (late)
- Built GST rate-by-item guide (/guides/gst-rates-list-by-item, 57 pages); linked from the GST slabs guide. Not deployed yet.
- Fixed CgpaChart crash when a single board is shown without a custom intro; CgpaChart caption names only displayed boards.
- indexnow.yml now also listens for Vercel repository_dispatch events; unverified until the next deploy (check GitHub Actions for event=repository_dispatch).
- Request indexing for the new guide after deploy.

## Update 2026-12-13 (exam batch 3, part 1)
- Built 3 exam pages from official PDFs (text extracted locally with pypdf): /exams/keam-photo-signature-size (CEE Kerala howtoupload.pdf), /exams/rrb-group-d-photo-signature-size (CEN 08/2024), /exams/tnpsc-group-4-photo-signature-size (Notification 11/2026). lastChecked 2026-12-13. Not deployed yet. Still blocked: SSC MTS/GD, NICL AO.
- Method that works: search for the exam body's own PDF, download with Invoke-WebRequest, extract with pypdf (pip install --target $env:TEMP\pylib).

## Update 2026-12-13 (exam batch 3, part 2)
- KEAM, RRB Group D, TNPSC Group 4 deployed and indexing requested by owner.
- Built /exams/nicl-ao-photo-signature-size from the official NICL advertisement (found via Playwright on nationalinsurance.nic.co.in/recruitment, text via pypdf). Not deployed yet. Request indexing after deploy.
- SSC MTS/Havaldar: no official 2026 notification found (trade sites say expected Dec 2026). Build when ssc.gov.in publishes it; check ssc.gov.in notices again in late Dec.

## Update 2026-12-20 (Hindi/Hinglish pages — merged)
- Hindi/Hinglish pages merged in PR #4 on 20 Dec 2026 after native Hindi review by
  Vikas (completed 2026-12-20; wording approved as drafted). This completes the
  six-PR SEO/monetisation set (#1–#6) alongside Batches A and B.
- Strengthened the Hindi percentage page around the evidenced Hinglish query
  "51000 ka 75 percent kitna hoga" (~pos 12): Hinglish block moved to the top of the
  explainer, evidenced question first, Hindi FAQ with the direct answer (38,250),
  Hinglish keywords.
- New Hindi GST rates list (/hi/guides/gst-rates-list-by-item): Hindi item names
  (src/lib/gst-items-hi.ts) over the same data as the English guide, so rates cannot
  drift; source/caveat in Hindi; linked from the Hindi GST calculator. The name map
  covers PR #1's expanded 82-row dataset (incl. 3% gold/jewellery), so the Hindi page
  shows all 82 rows in Hindi with no English fallbacks.
- New Hindi SSC signature page (/hi/exams/ssc-chsl-photo-signature-size): live-photo
  rule and 10–20 KB JPG signature from the official SSC CHSL/CGL 2026 notices already
  cited on the English pages, CHSL cycle-closed note, steps linking the Hindi
  compress-to-KB tool, Hinglish block ("SSC signature 20 KB me kaise kare?").
- hreflang en/hi/x-default via the hindi.ts registry for both new pages; Article/FAQ
  JSON-LD now carries inLanguage. Homepage Hindi list picks the new pages up
  automatically.
- Optional cleanup: the nine legacy Hindi names in `GST_ITEM_NAMES_HI_CURRENT_MAIN`
  that PR #1 renamed can now be removed.
- After deploy: request indexing for the two new Hindi URLs plus the 5 Hindi tool
  pages that were "Discovered – currently not indexed" on 13 Dec; watch Hinglish
  queries in the 2 Jan re-export.

## Update 2026-12-20 (Search Console indexing review — PR pending, not deployed)
- Page indexing report (data last updated 14 Dec 2026): 45 indexed, 23 not indexed,
  only 2 reasons, both attributed to Google systems. No sitemap, breadcrumb, Core Web
  Vitals, HTTPS, security or manual-action errors; notifications are indexing-validation
  notices only.
- "Crawled – currently not indexed" (7, validation failed): all image assets — 6
  opengraph-image endpoints (word-counter, emi-calculator, qr-code-generator,
  image-compressor, sip-calculator, unit-converter) + favicon.ico. Verified live
  20 Dec: all 6 OG endpoints return 200 image/png, favicon.ico returns 200. Expected
  behaviour: images are not indexed as pages. No code fix, no noindex headers (would
  risk social sharing / image search for no benefit), and do NOT re-run validation for
  this reason — it will keep "failing" by design.
- "Discovered – currently not indexed" (16 real pages): audit against main after the
  six PR merges found every URL already in sitemap.xml (registry-generated, sensible
  lastmod), with self-canonicals, no noindex, robots allow-all, and crawlable internal
  links (homepage registry lists + footer tool list + category/exam hubs + CGPA
  tool/guide board links). The crawl lag is Google-side prioritisation on a young
  domain, not a site defect. Indexing was requested 20 Dec for 10 of the 16.
- Fixes in this PR: visible "हिंदी में देखें" links from the English GST guide and SSC
  CHSL exam page to their Hindi versions (generic in ContentPage + exam template,
  same pattern as ToolPage; reciprocal "This page in English" links already existed);
  /tools/pdf-tools (uncrawled since its 13 Dec request) added to the homepage
  "Popular right now" block and given unique "Which PDF tool do you need?" guidance
  plus a link to the merge/split guide; sitemap lastmod refreshed for pdf-tools and
  the Hindi EMI page. Regression tests pin sitemap + homepage coverage of all 16
  discovered URLs and the 2 new Hindi URLs.
- Tomorrow's indexing queue (21 Dec, 8 URLs, within daily quota; inspect first,
  request only if still not on Google): /exams/nicl-ao-photo-signature-size,
  /exams/rrb-group-d-photo-signature-size, /exams/tnpsc-group-4-photo-signature-size,
  /tools/cgpa-to-percentage/cbse, /tools/cgpa-to-percentage/gtu, /tools/pdf-tools,
  /hi/guides/gst-rates-list-by-item, /hi/exams/ssc-chsl-photo-signature-size.

## Update 2026-12-13 (AdSense readiness)
- /ads.txt is now served from NEXT_PUBLIC_ADSENSE_CLIENT (404 until set; format google.com, pub-XXXX, DIRECT, f08c47fec0942fa0). New ad position 'content-bottom' (env NEXT_PUBLIC_AD_SLOT_CONTENT_BOTTOM) on every exam page and guide, after the FAQs. Ads stay off (render nothing) until NEXT_PUBLIC_ADS_ENABLED=true and the client ID is set.
- To apply for AdSense: set NEXT_PUBLIC_ADSENSE_CLIENT and NEXT_PUBLIC_ADS_ENABLED=true in Vercel, redeploy, then submit the site. In AdSense > Privacy & messaging, enable the EEA/UK consent message.

## Update 2026-12-13 (Search Console automation)
- npm run gsc-index (scripts/gsc-index.mjs, URLs in scripts/gsc-index.json): drives Search Console URL Inspection in Chrome via playwright-core, reports whether each URL is on Google, and clicks Request indexing for those that are not (max 10 per run, remembers requests in .gsc-index-state.json for 30 days). Sign-in is manual once (profile in .gsc-profile/); no password is stored. Flags: --status, --force, --limit N, --dry-run. Selectors were checked against the live UI for inspection and the success dialog; the quota message was not seen, so it is matched on the word 'quota'.

## Update 2026-12-20 (AdSense readiness fixes — PR pending, not deployed)
- Active `AdSlot`s now reserve height (250px mobile / 90px desktop) in server-rendered markup
  so switching ads on does not shift the tool/content below (CLS). Ads-off production still
  renders nothing.
- Consent Mode defaults (`ConsentDefaults`, before Analytics/AdSense): storage denied by
  default in EEA/UK/CH until consent via Google's Privacy & messaging European message
  (to enable in AdSense at application time); granted elsewhere. Renders nothing until GA4
  or ads are configured.
- Privacy/About/Terms copy aligned: Google Analytics 4 named as env-gated/production-only,
  conditional ad/analytics tense, refreshed tool scope, December 2026 date.
- All 6 category hubs gained "who this is for" + choosing guidance; guides index verified
  healthy (all categories linked, regression test added). `.env.example` added (names only).
- Docs aligned on application sequence and timing: mid-to-late Jan 2027 if readiness
  triggers hold, otherwise February; set client ID + ads enabled, redeploy, verify
  `/ads.txt`, enable European consent message, then request review.
- Still owner-only: create GA4 property + set `NEXT_PUBLIC_GA_ID`, verify contact inbox,
  merge/deploy PRs, AdSense application itself. Note: this entry may conflict with
  PRs #1–#4 on this file — trivial append conflict, resolve on merge.

## Update 2026-12-20 (overnight Batch 1 — passport-size photo maker)
- New 22nd tool `/tools/passport-size-photo` + Hindi `/hi/tools/passport-size-photo`
  (drafted Hindi, not native-reviewed — flagged for Vikas) with a Hinglish block.
  Upload/camera/paste/drag-drop, face-guide crop with aspect lock, print-size
  presets honestly labelled (35 × 45 mm passport-size print — not a Passport Seva
  upload spec, PSK captures live; PAN 25 × 35 mm from the sourced Protean preset;
  stamp 20 × 25 mm and 2 × 2 inch as common print sizes; custom mm), single JPG at
  exact pixels with 300 DPI written into the JFIF header, print sheet for
  4 × 6 inch (8 copies landscape) and A4 with copies/orientation/cut lines,
  JPG/PNG at 300 DPI (PNG pHYs), near-white threshold background flattening
  (explicitly not AI removal), brightness/contrast, optional KB ceiling at exact
  pixels via the existing target-size pipeline, dimensions/DPI/format/KB
  checklist, shareable size/sheet settings link (never the photo).
- Registry/related-tools/image-hub/homepage Popular/sitemap/hreflang wired;
  sitemap 104 → 106 URLs. Indexing queue gains both URLs.

## Update 2026-12-21 (overnight Batch 3 — PDF to JPG, merged PR #26)
- Merged 21 Dec 2026 as PR #26, squash merge `43c315c`; 25 tools,
  sitemap 112 URLs in build.
- New 25th tool (built as 23rd on the pre-PPF/SSY base, integrated on top of
  PR #25 `569c3d4` by three-way merge keeping both batches; 25 tools total)
  `/tools/pdf-to-jpg` + Hindi `/hi/tools/pdf-to-jpg` (drafted Hindi, not
  native-reviewed — flagged for Vikas) with a Hinglish block. pdf.js spike
  succeeded, so the rotate/page-numbers/watermark fallback was not needed:
  `pdfjs-dist` 6.5.438 is dynamic-imported only when a PDF is picked (like
  the HEIC decoder), worker emitted as a separate asset via
  `new URL(..., import.meta.url)`. First-load JS 126 kB (≈ PDF hub 124 kB);
  lazy payload fetched on first PDF only: pdf.js chunk 449 kB raw / 134 kB
  gzip + worker 1.19 MB raw / 367 kB gzip.
- Features: upload/drag-drop, page thumbnails (first 60) + tap/range page
  selection (`parsePageRanges`), 72/150/200/300 DPI, JPG quality slider or
  PNG, honest size estimate (calibrated on a real render) with exact sizes
  after, single + ZIP download (existing ZIP writer), shareable
  DPI/format/quality settings link (never file/pages). Caps with clear coded
  EN/Hindi errors: 50 MB file, 50 pages/run, ~24 MP canvas. Password PDFs
  fail fast with honest copy (tool does not remove passwords); renamed
  non-PDFs caught by header check. Client-side only, privacy copy, links to
  compress-to-KB / image-to-pdf / PDF hub; registry, related tools, document
  hub, homepage Popular, sitemap (110 → 112) and hreflang wired.
- Known limits: no cMap/standard-font assets bundled (embedded-font PDFs —
  the norm for certificates/statements — render fine; a PDF relying on
  non-embedded CJK cMaps may miss glyphs); real-phone check still Vikas's.
- Built overnight in `repo-overnight-pdf-jpg` from main `459a5d5` (manifest
  `overnight-batch3-paths.txt`); integrated 21 Dec on top of PPF/SSY
  (PR #25, `569c3d4`) in `repo-merge-pdf-jpg` by three-way merge, counts
  bumped to 25 tools / 112 sitemap URLs, both batches kept; merged as
  PR #26 (`43c315c`) after Vikas's morning approval.

## Update 2026-12-21 (overnight Batch 4 — salary take-home + HRA)
- Final overnight batch: built locally from main `459a5d5` (PR #24) as
  23rd/24th tools, integrated 21 Dec on top of PR #26 (`43c315c`, 25 tools)
  in `repo-merge-salary-hra` by three-way merge of the shared files
  (tools/hindi/hinglish/related-tools/categories/homepage/share-state/
  hindi-pages count pin 27/27/this file), keeping PPF, Sukanya Samriddhi
  and PDF-to-JPG. Now 26th/27th tools; 27 tools total, sitemap 112 → 116
  URLs. Indexing queue gains 4 URLs (EN+Hindi salary + HRA).
- New `/tools/salary-calculator` (CTC → in-hand: editable basic/HRA %
  breakup, special allowance balancing figure, PF employee + employer with
  ₹15,000 wage-ceiling toggle, gratuity provision ≈4.81% toggle,
  professional tax as user-typed monthly amount — deliberately NO state
  table, income tax old vs new via the income-tax lib incl. 87A + marginal
  relief, monthly/annual in-hand both regimes, employer-cost vs take-home
  honesty line; ₹12L CTC defaults → ₹93,796/mo in-hand new regime) and
  `/tools/hra-calculator` (least-of-three, part-year months, city + period
  selectors) + Hindi twins (drafted, NOT native-reviewed — flagged for
  Vikas) + Hinglish blocks computed from the same lib (`src/lib/salary.ts`).
  Educational, not tax advice; both link the income-tax tool. Removed
  "hra exemption calculator" keyword from the income-tax registry entry
  (now on the HRA tool).
- HRA metro list VERIFIED official: Income Tax Department site
  (incometaxindia.gov.in, "Employees – Benefits allowable" [TY 2026-27],
  Schedule III Table Sl. No. 11 & Rule 279, Income-tax Rules 2026) lists
  eight 50% cities from 1 Apr 2026 — Delhi, Mumbai, Kolkata, Chennai,
  Hyderabad, Pune, Ahmedabad, Bengaluru; 40% elsewhere. FY 2025-26 keeps
  the classic four (s.10(13A)/Rule 2A); period selector ships both.
  Old-regime-only + landlord PAN >₹1L notes on-page.
- Registry/related (inbound ≥3 pinned)/finance hub/homepage Popular/
  hreflang/schema/OG/shareable state wired.
- Verified locally after integration: 1089/1089 tests, lint/tsc/build
  clean, sitemap 116 URLs in build (salary 116 kB, HRA 115 kB first load).

## Update 2026-12-21 (GST invoice generator — 28th tool)
- New `/tools/gst-invoice-generator` + Hindi `/hi/tools/gst-invoice-generator`
  (drafted Hindi, NOT native-reviewed — flagged for Vikas) + Hinglish block.
  28 tools total, sitemap 116 → 118 URLs. Indexing queue gains 2 URLs.
- Features (client-side only, nothing uploaded): seller/buyer with GSTIN
  format+checksum validation and state derivation, invoice number Rule 46(b)
  check (≤16 chars), date/due date, place of supply with live CGST+SGST/UTGST
  vs IGST explanation, reverse-charge flag, optional IRN field (generator does
  NOT file e-invoices — e-invoicing >₹5cr aggregate turnover, Notification
  10/2023-CT, stated on-page), line items (HSN/SAC, qty, UQC unit, rate,
  discount %, per-item GST slab — current 0/3/5/18/40 from 22 Sep 2025,
  legacy 12/28 labelled, custom rate — cess %, tax-inclusive/exclusive),
  other charges, advance/balance, round-off, amount in words (Indian system),
  tax summary by slab, Rule 46 checklist, document types Tax Invoice /
  Bill of Supply (composition, no tax charged) / Proforma, 3 designs +
  accent colour, logo + signature image (device-only, not saved), bank
  details + UPI payment QR (balance due), terms/notes, A4 print stylesheet
  (only the invoice sheet prints; Print / Save as PDF), copy summary.
- Privacy decision: drafts in localStorage only (anyone using the browser can
  open them — stated on-page); deliberately NO shareable link, because
  business names/GSTINs/amounts must never sit in a URL (documented in
  `src/lib/share-state.ts`). GSTIN check is format/checksum only, not proof
  of active registration — verify on gst.gov.in (stated on-page).
- Registry/related (inbound ≥3 pinned)/finance hub/homepage Popular/hreflang/
  schema/OG wired; links from GST calculator + GST rates list guide.
- Sources checked 21 Dec 2026: Rule 46 CGST Rules (CBIC), PIB 4 Sep 2025
  rate rationalisation (0/5/18/40 + 3% gold, tobacco 28%+cess transition),
  Notification 10/2023-Central Tax e-invoice threshold.

## Update 2026-12-21 (PDF batch 2 — rotate, page numbers, watermark; tools 29–31)
- New `/tools/rotate-pdf`, `/tools/add-page-numbers`, `/tools/watermark-pdf`
  + Hindi twins `/hi/tools/...` (drafted Hindi, NOT native-reviewed —
  flagged for Vikas) + Hinglish blocks computed from the same lib.
  28 → 31 tools, sitemap 118 → 124 URLs. Indexing queue gains 6 URLs.
- Client-side only, nothing uploaded. pdf-lib engine
  (`src/lib/pdf-edit-engine.ts`) and pdf.js thumbnails (reused pdf-to-jpg
  engine) are lazy-loaded on file pick — never in first-load JS. Pure logic
  in `src/lib/pdf-edit.ts`. Caps: PDF 100 MB / 500 pages (sibling-consistent),
  watermark logo 10 MB; password-protected/corrupt files get coded EN+Hindi
  errors; signed PDFs warn (rewrite invalidates signature); form fields
  survive (in-place edit, no page copying). Paste (Ctrl+V) supported.
- Rotate: thumbnails (first 60) with per-page ↻, tap-select, rotate
  selected/all 90° either way or 180°, per-page delta badges, reset.
  Rotation flag only — no re-render, quality/text unchanged.
- Page numbers: 6 positions, plain / Page N / N of total / roman i / roman
  I, start number, skip cover page, font size/colour/margin, page range,
  first-page preview; stamps upright on rotated pages (placement math
  unit-tested for 0/90/180/270).
- Watermark: text (presets, size, opacity, angle, colour, single/tile) or
  logo image PNG/JPG (opacity, scale % of page width, 5 anchors), page
  range, preview. Honest on-page note: visual only, not security/DRM/
  removal-proof. Built-in font is Latin-only — Hindi watermark text is
  rejected with a coded explanation pointing to the logo route.
- Shareable state: settings only for page numbers + watermark (never file,
  pages, watermark text or logo); rotate has none (documented in
  `src/lib/share-state.ts`). Registry/related (inbound ≥3 pinned)/PDF hub
  EN+Hindi/document hub/homepage Popular (rotate only — Popular not
  overcrowded)/hreflang/schema/OG wired.
- Verified locally: 1160/1160 tests (was 1124), lint/tsc clean; engine
  tests build real PDFs and verify rotation flags + stamped text in
  content streams (cover-skip and range honoured).

## Update 2026-12-21 (Audit Batch D — retention: recents, favourites, install prompt, Web Share)
- Local-only "Your tools" (no account/server): recently used tools recorded
  on tool-page mount (slug only, deduped, cap 8, clearable) and favourites
  via star toggles (44px, aria-pressed) on homepage/hub cards and tool
  pages EN+Hindi (Hindi drafted, not native-reviewed). Section on homepage
  (below "Popular") and category hubs (below the grid, category-filtered)
  renders only when non-empty; below-fold placement keeps CLS at the
  Batch B 0.000 baseline. Copy states "saved only on this device".
- PWA: manifest verified (name/icons incl. maskable/display/theme/
  start_url) + 3 shortcuts added (photo-to-KB, exam sizes, EMI). Service
  worker unchanged (network-first pages, pathname cache keys, update
  prompt — behaviour test-pinned). Custom install prompt only after
  engagement (tool completed) or a repeat visit — never first paint/visit;
  dismissal remembered 90 days; iOS Safari gets Share → Add to Home
  Screen instructions (no beforeinstallprompt there); fixed-position card
  (no CLS); never shown when installed/standalone.
- Web Share: "Share file" beside downloads in image compressor/converter,
  compress-to-KB, PDF tools/edit, PDF-to-JPG, document scanner, passport
  photo and white-background (renders only where file sharing is
  supported; cancel ≠ download; real failure falls back to download).
  Share buttons added to guides, exam pages and hubs (EN+Hindi) with Web
  Share API + WhatsApp/Twitter/copy fallback; content shares use clean
  canonical URLs (no stateful query params); tool share-state unchanged.
- GA4: favourite_toggle / install_prompt (shown/accepted/dismissed) /
  web_share (file/page) added to the allowlist in src/lib/analytics.ts —
  slug + language + enum only, sanitisation test-pinned. Privacy (EN)
  discloses recents/favourites/install-dismissal local storage; Hindi
  legal pages still do not exist (deferred with Hindi home/hubs).
- Sitemap unchanged (140, no new pages). Ads/affiliates/env untouched.
