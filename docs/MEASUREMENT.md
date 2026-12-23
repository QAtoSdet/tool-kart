# Measurement baseline and weekly check

Created 2026-12-21 (audit Batch B). Every figure is dated and sourced;
nothing here is estimated. Update this file at each Monday check — append a
dated row, never overwrite history.

## Baseline (as of 2026-12-21)

| Metric | Value | Date / source |
|---|---|---|
| Sitemap URLs | 164 | 2026-12-21 evening, repo registry (44 tools EN+Hindi, 17 guides EN+Hindi, exams, 8 hubs); resubmit at 164 pending (146 discovered at last read) |
| Sitemap discovered by Google | 146 (was 61, then 130) | 2026-12-21 afternoon Search Console resubmit, Success; resubmit at 164 pending |
| Indexed pages | 45 indexed / 23 not indexed | Page-indexing report dated 2026-12-18, checked 2026-12-21 afternoon |
| Indexed share | ~45/164 ≈ 27% known | Derived 2026-12-21 evening; numerator predates sitemap growth, so this understates current indexation — re-measure, do not quote as live |
| Clicks / impressions / CTR / avg position | 3 / 1,481 / 0.2% / 43.5 (28 days); 12 / 2,417 / 0.5% / 52.1 (3 months) | Search Console checked 2026-12-21 afternoon (28d) and 2026-12-20 (3mo to 2026-12-18) |
| Brand position | "tool kart" 8.0, "toolkart" 4.4 | Same Search Console check, 2026-12-20 |
| Indexing-request quota | 13 accepted 2026-12-21, then exceeded | Morning session hit quota after 2; afternoon session accepted 11 more before quota. Quota is variable (~13 observed that day), not ~2/day — still spend requests on highest-value URLs first; sitemap discovery is the main channel |
| GA4 | Live since 2026-12-20 | Property created + `NEXT_PUBLIC_GA_ID` set in Vercel Production 2026-12-20; 2-week clock met ~2027-01-03 |
| GA4 pageviews/users | Not recorded here | Needs Vikas's GA4 sign-in to read; do not invent |
| Core Web Vitals (field) | No data | Search Console: insufficient traffic (checked 2026-12-20). Lab data below |
| Ads / affiliates | Off, no applications | 2026-12-21 |

Search Console data lags ~2–3 days and the indexing report lags more;
always record the report date, not just the check date.

## Lighthouse lab pass (2026-12-21, Batch B)

Mobile profile, simulated throttling (Slow 4G-class, 4x CPU), Lighthouse
13.9.1, against the local production build of this commit. Live-site runs
were blocked from the build VM (proxy scheme unsupported by Chrome:
`ERR_NO_SUPPORTED_PROXIES`), so these are lab numbers for identical
code/assets, not live measurements. The VM is slow (Lighthouse benchmark
index ~690–740 vs ~1500+ typical), which inflates TBT and depresses the
Performance score; treat TBT/score as pessimistic, CLS/LCP/FCP as
directional. Re-run against live (PageSpeed Insights) at a Monday check.

| Page | Perf | A11y | Best practices | SEO | LCP | CLS | TBT | FCP | Speed Index |
|---|---|---|---|---|---|---|---|---|---|
| `/` | 71 | 100 | 100 | 100 | 1.04s | 0.000 | 2.76s | 1.04s | 2.46s |
| `/tools/compress-image-to-kb` | 70 | 100 | 100 | 100 | 1.86s | 0.000 | 2.12s | 1.86s | 2.19s |
| `/tools/emi-calculator` | 57–69 (3 runs) | 100 | 100 | 100 | 1.70–4.07s | 0.000 | 3.35–3.97s | 1.58–2.34s | 1.58s |
| `/hi/tools/emi-calculator` | 70 | 100 | 100 | 100 | 1.27s | 0.000 | 4.60s | 1.27s | 1.70s |
| `/tools/merge-pdf` | 70 | 100 | 100 | 100 | 1.70s | 0.000 | 2.45s | 1.70s | 1.70s |
| `/tools/gst-invoice-generator` | 69 | 99 | 100 | 100 | 1.56s | 0.000 | 4.75s | 1.56s | 1.74s |

Findings and actions:

- **CLS 0.000 on every page** — layout stability evidenced, including the
  AdSlot reserve. No unsized-image or font-display failures.
- **Fixed in Batch B:** GST invoice heading order (h3 before any h2,
  a11y 99 → expected 100); footer (all 35 tool links) and related-tools
  links no longer viewport-prefetch RSC payloads — the EMI page was firing
  54 requests, mostly prefetches, which wastes data on slow connections.
  Header navigation keeps prefetch.
- **Deferred, with reasons:** shared 103 kB first-load floor (React/Next
  runtime; reducing it means framework-level work, not a quick fix);
  Inter font payload (~130 KiB across subsets; trimming needs a self-hosted
  subset build and visual re-check); main-thread canvas/PDF/HEIC work (INP
  risk on low-end Android; needs worker offload per tool, Batch E+);
  homepage DOM size (~118 links; equity/UX question, Batch C/D).
- No field CWV exists yet; lab LCP ≤1.9s on 5/6 pages (EMI variance is
  host noise) suggests field LCP should pass once traffic exists — verify,
  don't assume.

## First-load JS per tool (2026-12-21 production build, re-audit mini-batch; 38 tools — 6 newer tools ~129–133 kB, table refresh pending next build audit)

Shared by all routes: 103 kB. Tools: min 127 kB, median 138 kB,
max 149 kB (38 tools). Retention/share/affiliate client
components added ~5–9 kB per tool since Batch B; white-background-photo
dropped 149 → 143 kB and signature-cleaner 141 → 139 kB by lazy-loading
the exact-KB pipeline (loads after a photo/signature is processed).
Heavy libraries (pdf.js, pdf-lib, heic2any, @cantoo/pdf-lib) stay
lazy-loaded on file pick/action and are not in first load.

| Tool | First load JS |
|---|---|
| `/tools/add-page-numbers` | 149 kB |
| `/tools/age-calculator` | 129 kB |
| `/tools/cgpa-to-percentage` | 128 kB |
| `/tools/compress-image-to-kb` | 144 kB |
| `/tools/compress-pdf` | 140 kB |
| `/tools/crop-pdf` | 149 kB |
| `/tools/document-scanner` | 140 kB |
| `/tools/emi-calculator` | 131 kB |
| `/tools/epf-calculator` | 133 kB |
| `/tools/gratuity-calculator` | 129 kB |
| `/tools/gst-calculator` | 127 kB |
| `/tools/gst-invoice-generator` | 148 kB |
| `/tools/hra-calculator` | 131 kB |
| `/tools/image-compressor` | 141 kB |
| `/tools/image-format-converter` | 138 kB |
| `/tools/image-to-pdf` | 140 kB |
| `/tools/income-tax-calculator` | 130 kB |
| `/tools/interest-calculator` | 129 kB |
| `/tools/merge-pdf` | 140 kB |
| `/tools/nps-calculator` | 132 kB |
| `/tools/passport-size-photo` | 143 kB |
| `/tools/password-generator` | 127 kB |
| `/tools/pdf-to-jpg` | 142 kB |
| `/tools/pdf-tools` | 140 kB |
| `/tools/percentage-calculator` | 128 kB |
| `/tools/ppf-calculator` | 130 kB |
| `/tools/protect-pdf` | 149 kB |
| `/tools/qr-code-generator` | 138 kB |
| `/tools/rotate-pdf` | 149 kB |
| `/tools/salary-calculator` | 132 kB |
| `/tools/signature-cleaner` | 139 kB |
| `/tools/sip-calculator` | 133 kB |
| `/tools/split-pdf` | 140 kB |
| `/tools/sukanya-samriddhi-calculator` | 130 kB |
| `/tools/unit-converter` | 128 kB |
| `/tools/watermark-pdf` | 149 kB |
| `/tools/white-background-photo` | 143 kB |
| `/tools/word-counter` | 127 kB |

## GA4 events (from 2026-12-21, Batch B)

Category-level only, allowlisted in `src/lib/analytics.ts`
(`sanitizeToolEvent`): unknown keys stripped, non-enum methods and
non-slug values rejected. No input values, query strings, filenames or
free text can be attached. Same gtag as page_views, so Consent Mode
defaults apply (EEA/UK/CH analytics denied, no banner yet).

| Event | Params | Coverage |
|---|---|---|
| `share_click` | tool_slug (or page_slug), language, method (whatsapp/twitter/copy_link) | ShareButtons on all tool pages EN+Hindi. From Batch E (21 Dec), in-tool "copy shareable link" buttons are also counted as copy_link (centrally in share-state copyText + direct-clipboard calculators); slug + method only, never the URL |
| `related_tool_click` | tool_slug, language, target_tool | MoreTools strip on all 44 tool pages EN+Hindi |
| `tool_complete` | tool_slug, language, method (download/copy_result/print) | Download helpers in image/PDF/QR/passport/scanner/white-background tools (signature cleaner via the image pipeline); CopyButton result-copy on 14 calculators; password/word-counter copy; GST invoice print. From Batch E, the exam-resizer embedded flow counts tool_complete against the exam page_slug. Not counted: calculators without a copy action |
| `favourite_toggle` | tool_slug, language, method (add/remove) | Star toggles on cards + tool pages EN+Hindi (Batch D) |
| `install_prompt` | language, method (shown/accepted/dismissed), tool_slug/page_slug when on such a page | Engagement/repeat-visit install prompt (Batch D); shown counted once per page load |
| `affiliate_click` | language, method (finance/exam cluster), page_slug | Labelled affiliate links EN+Hindi finance tools/guides + exam pages; scaffold only, no live links yet (re-audit mini-batch) |
| `save_prompt` | tool_slug, language, method (shown/accepted/dismissed) | Inline post-success save prompt on tool pages EN+Hindi (retention batch 2026-12-22); frequency-capped, shown counted when rendered after tool_complete |
| `your_tools_click` | tool_slug, language, method (favourite/recent) | "Your tools" links on homepage, hubs and tool pages (retention batch) |
| `next_step_click` | tool_slug, language, target_tool | Next-step workflow cards on tool pages EN+Hindi (retention batch) |
| `web_share` | language, method (file/page), tool_slug or page_slug | Share-file buttons on download tools; share buttons on guides/exams/hubs (Batch D). Tool-page link shares stay `share_click` (method web_share added) |

Privacy Policy discloses these counts in plain language. Every custom event
carries scrubbed `page_location`/`page_path`/`page_referrer` (origin +
pathname only, re-audit mini-batch 2026-12-21), and `gtag('set', …)` pins
the same for Enhanced Measurement auto-events — share-link query values
cannot reach GA4 via events either (test-pinned for all event types).

## CI gate (from 2026-12-21, Batch B)

`.github/workflows/ci.yml`: pull requests + pushes to `main` run
`npm ci` (Node 22, npm cache), lint, `tsc --noEmit`, full test suite and
production build. No secrets, no deploy (Vercel deploys). A red CI run
blocks merge by convention — branch protection is a GitHub-settings change
for Vikas if he wants it enforced.

**Status 2026-12-21: landed** via PR #46 (merge `f3717d6`). The Muse
GitHub App does not offer the `workflows` permission (verified on its
installation page — metadata + code/issues/PRs only), so Vikas committed
the Batch B file himself in the web UI (`f4ce167`); the PR CI run passed
in 2m22s. CI now runs on every pull request and every push to `main`;
local lint/tsc/test/build remain the pre-push gate. Note: future workflow
file edits likewise need Vikas to commit them in the web UI.

## AdSense trigger tracker (window: mid-to-late January 2027)

Source: adsense-readiness plan 2026-12-20. Apply only when all hold;
**February 2027 is the honest base case** (evening audit 2026-12-21:
3 clicks/28d vs 10–20 trigger, indexed share unmeasured vs 164);
January only if early-January data inflects.

| Trigger | Status 2026-12-21 |
|---|---|
| Indexed pages ≥ ~55 of then-61 sitemap, or share clearly rising week on week | Unmeasured since sitemap grew: 45 indexed (2026-12-18 report) vs 164 URLs now; 146 discovered 2026-12-21, resubmit at 164 pending. KPI: ≥90% indexed by 2027-01-31 means ≥148 pages |
| ~10–20 clicks in latest 28 days and rising | Not met: 3 clicks in 28 days checked 2026-12-21 (position 43.5 improving). Needs January inflection |
| GA4 live ≥ 2 weeks | In progress: live 2026-12-20, met ~2027-01-03 |
| Privacy copy aligned, CLS reserve shipped | Done (Batch A privacy; AdSlot reserve earlier; CLS 0.000 lab 2026-12-21) |
| Contact inbox monitored | Unverified — Vikas |
| Hindi native review of drafted copy | Pending — Vikas |
| No major site changes during review | Plan batches around the application window |

## Weekly Monday check (proposed; not yet scheduled)

Needs Vikas's Search Console + GA4 sign-in (no connectors). ~15 minutes:

1. Search Console → Page indexing: record indexed / not-indexed counts and
   report date; compute indexed share vs current sitemap count.
2. Search Console → Performance (28 days): clicks, impressions, CTR, avg
   position; note top queries/pages and brand position.
3. Sitemap status: last read date, discovered pages; resubmit only if the
   sitemap changed materially since last read.
4. Spend indexing requests (quota variable, ~13 accepted 2026-12-21) on the highest-value
   unindexed URLs from the queue; log which were accepted.
5. GA4: users, sessions, pageviews (7/28 days), top tools, and
   share_click / related_tool_click / tool_complete counts by tool.
6. Append a dated row to the baseline table above; update the trigger
   tracker; decide: keep building, or freeze for AdSense review.

## Overnight final sweep (2026-12-23, local production build of main 9e7129c + final batch)

- Sitemap 170 URLs (Hindi homepage `/hi` added in PR #59); 45 tools, 17 guides,
  12 exams, 78 Hindi pages. Search Console figures unchanged since the baseline
  above (no sign-in in this batch): 45 indexed / 23 not (18 Dec report),
  4 clicks / 1.62K impressions / position 43.5 (28 days to 20 Dec). GA4 live
  since 2026-12-20; pageviews still need Vikas's sign-in — not invented here.
- First-load JS (this build): shared floor 103 kB (unchanged); `/` and `/hi`
  143 kB; EN guides 112 kB; Hindi guides/exams 136 kB; tools median ~143 kB,
  max 164 kB (PDF-edit tools: add-page-numbers/crop/protect/rotate/watermark),
  GST invoice 162 kB, compress-image-to-kb 159 kB, merge-pdf 155 kB,
  EMI 145 kB, unit-converter 142 kB. Vs 21 Dec (median 138, max 149) the creep
  is the retention/next-step/progress/icon client code; heavy engines
  (pdf.js, pdf-lib, @cantoo/pdf-lib, heic2any) remain lazy on file pick/action
  and are not in first load. No route regressed into a new weight class;
  splitting PdfEditTools by mode is the next lever if first load must fall.
- CLS/a11y/mobile sweep: lab CLS was 0.000 on 21 Dec and nothing since adds
  unsized above-fold media (all `<img>` are user-file previews with fixed
  max-height or sized thumbs; no `next/image` needed for blob previews);
  Inter + Noto Sans Devanagari `display:swap`, Devanagari preload off so
  English pages pay nothing; footer/related/next-step links keep
  `prefetch={false}`. Fixed in this batch: scrollable table regions are now
  keyboard-focusable with a visible ring (13 regions), colour inputs raised
  40px → 44px. No light-mode slate-400 text; focus rings present throughout;
  skip link EN+Hindi. Field CWV still has no data (insufficient traffic).
