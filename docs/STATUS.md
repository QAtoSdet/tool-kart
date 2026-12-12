# Project status — at a glance

> **What to do next?** See [`docs/PLAN.md`](./PLAN.md) — the living execution checklist
> (Phase 0–4 with checkboxes, patterns, and current verified state).

_Last updated: 12 December 2026._

Quick summary: **the app is fully built, tested, and production-ready.** All 9 build tasks and
the UX pass are done. What remains is deploying the backlog of finished pages (see the ⬜ rows
below), the public-launch steps that need your accounts, and the ongoing content work that
actually earns the money.

Health check: **404 automated tests passing (45 files)**, production build clean (57 static pages), dev
server serves every route. Stack pinned to **Next.js 15.5.x + React 19.0** (the newer Next 16
line caused a runtime crash and must not be used until stable).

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
| CGPA to percentage (CBSE, VTU, GTU, Anna University, custom) | How to convert CGPA to percentage | ⬜ |
| Simple & compound interest | Simple vs compound interest | ⬜ |
| Compress image to KB (20/50/100 KB… for forms) | Existing image-to-KB guide, rewritten | ⬜ |
| Image format converter (JPG, PNG, WebP) | JPG vs PNG vs WebP | ⬜ |
| PDF tools (merge, split, optimize) + new Document Tools hub | none yet | ⬜ |
| SIP calculator, four modes: regular, step-up (growing), lumpsum, target amount | Existing SIP-vs-lumpsum guide | ⬜ |

Also: footer "Explore" column linking Guides + all hubs (✅ deployed).

### Exam photo/signature pages (`/exams`, data in `src/lib/exams.ts`)
| Batch | Exams | Deployed? |
| --- | --- | --- |
| 1 | SSC CGL 2026, UPSC, IBPS & SBI, NEET UG 2026 | ✅ |
| 2 | SSC CHSL 2026, RRB NTPC 2026, JEE Main 2027, CTET | ⬜ |

Every figure comes from the exam body's own document (listed on each page).

Also ⬜ (built 2026-12-12): a **signature cleaner** inside every exam page's resize box — an
optional "Clean up background before resizing" step that whitens a grey/shadowed background and
darkens the ink of a phone photo, then feeds the cleaned file into the compress-to-KB step.
Logic `src/lib/signature-clean.ts` (pure pixel pass, unit-tested); UI in
`src/components/exams/ExamResizer.tsx`; `ImageToKb` gained an `initialFile` prop.

### Hindi pages (`/hi/...`, registry in `src/lib/hindi.ts`, hreflang en/hi)
| Page | Deployed? |
| --- | --- |
| `/hi/tools/percentage-calculator` (प्रतिशत कैलकुलेटर) | ⬜ |
| `/hi/tools/age-calculator` (उम्र कैलकुलेटर) | ⬜ |
| `/hi/tools/compress-image-to-kb` (फ़ोटो का साइज़ KB में कम करें) | ⬜ |
| `/hi/tools/emi-calculator` (EMI कैलकुलेटर) | ⬜ |
| `/hi/tools/gst-calculator` (GST कैलकुलेटर) | ⬜ |

Also ⬜: GST rates corrected to the 22 Sep 2025 slabs (0/5/18/40, 3% gold) on the English GST
tool and GST guide. Sitemap → 50 URLs.

**Not yet deployed:** everything marked ⬜ above — the CGPA, interest, compress-to-KB,
format-converter and PDF tools with their guides and hub, exam batch 2, the five Hindi pages, the
GST 2025 rate fix, the signature cleaner inside `/exams/*`, and the SIP calculator's new
step-up/lumpsum/target modes. After deploying, resubmit the sitemap (→ 50 URLs), request
indexing for the new tool pages, and push them through Bing URL Submission too.
`docs/PLAN.md` has the exact list.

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
- [ ] Deploy the latest changes (see "Not yet deployed" above), then resubmit the sitemap (→ 50 URLs) and request indexing for the new pages listed in `docs/PLAN.md`.
- [ ] (Optional) Create a GA4 property; set `NEXT_PUBLIC_GA_ID`.
- [ ] After a few weeks of traffic: apply to AdSense, then set `NEXT_PUBLIC_ADS_ENABLED=true` +
  `NEXT_PUBLIC_ADSENSE_CLIENT` to turn on ads.

---

## ⬜ Not started

### Task 11 — Ongoing growth engine (this is what earns the money)
- [x] Content hub system built: `lib/guides.ts` + `ContentPage` shell + sitemap integration (Phase 1). Adding a guide = one registry entry + one route, like adding a tool.
- [x] 8 guides shipped (see Phase 1 and 2b above).
- [x] Phase 2b tools: income tax, CGPA, interest, compress-to-KB, image format converter, PDF tools.
- [ ] PDF follow-ups: separate merge/split pages, merge reordering, a guide (see `docs/PLAN.md`).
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
