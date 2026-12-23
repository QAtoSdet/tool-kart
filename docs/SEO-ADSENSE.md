# SEO & AdSense guide

## Part 1 — Google AdSense

### Approval prerequisites (do these before applying)
AdSense reviewers check that a site is real, useful, and has original content. Before you
apply, make sure the site has:

- **Original, functional tools** with real explainer/FAQ content on each tool page (not thin
  pages). Several working tools is far better than one.
- **Required policy pages, linked in the footer:** Privacy Policy, Terms, About, Contact. The
  privacy policy must mention cookies and third-party ads (AdSense uses cookies).
- **Clear navigation** so a reviewer (and a user) can move around easily.
- **Good performance and mobile usability** (fast load, no layout shift, works on phones).
- **Some organic traffic.** Apply once pages are indexed and getting a trickle of visitors,
  not on day one. Readiness triggers (judgement calls, not Google thresholds): content PRs
  deployed and indexing requested; indexed pages clearly rising week on week (sitemap is
  170 URLs as of 23 Dec 2026 — judge the trend, not the old 55/61 share);
  ~10–20 Search Console clicks in the latest 28 days and rising; GA4 live for ≥2 weeks.
  Target window: **mid-to-late January 2027 if triggers hold, otherwise February.**

### Readiness re-check (23 Dec 2026, overnight final batch — no application made)
- Known data only: Search Console 4 clicks / 1.62K impressions / position 43.5 (28 days to
  20 Dec); page indexing 45 indexed / 23 not (report dated 18 Dec); GA4 live since 20 Dec
  (2-week clock met ~3 Jan 2027). Sitemap 170 after the Hindi homepage; resubmit + `/hi`
  indexing request still queued for the next Search Console session (Vikas sign-in).
- Verdict: **structurally ready, timing not yet** — clicks are below the ~10–20/28d trigger
  and the indexed count predates the 169→170 sitemap. January check prep: (1) Vikas reads
  Search Console (indexed count + 28d clicks) and GA4 (pageviews/users since 20 Dec);
  (2) contact inbox verified monitored by Vikas (only he can do this); (3) sitemap 170
  resubmitted and `/hi` + remaining 5 Hindi URLs requested; (4) site stable, no big deploy
  planned during review; (5) 30–45 min set aside for sign-up + Vercel env + European
  regulations message. If triggers are missed in January, February is the base case —
  approval with near-zero traffic earns nothing until the $100 payout threshold anyway.
- Placement state: the tool ad slot now sits **below** the tool panel (EN+Hindi shells,
  PR #59), mobile reserve capped at 100px; ads remain OFF and slots render nothing in
  production. Affiliate scaffold remains empty/disabled (docs/AFFILIATES.md) — no
  programme joined, no links live, exam-cluster trigger (≥50 clicks/28d on `/exams/*`)
  not met on known data.

### Payment facts
- AdSense pays out once your balance reaches the **$100 threshold** (roughly **₹8,500**), via
  bank transfer. Below that, earnings roll over month to month.
- The RPM you see is already your share; Google takes its cut before reporting.

### Application sequence in this project (order matters)
Do NOT request review before the ad code and ads.txt are live — a site with no code and a
404 ads.txt cannot pass connection checks.
1. Create the AdSense account, add the site, and obtain the publisher ID
   (`ca-pub-XXXXXXXXXXXXXXXX`).
2. Set in Vercel:
   - `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX`
   - `NEXT_PUBLIC_ADS_ENABLED=true`
   - Optionally `NEXT_PUBLIC_AD_SLOT_TOOL_TOP` / `_TOOL_BOTTOM` / `_CONTENT_BOTTOM` if using
     manual ad units instead of Auto ads.
3. Redeploy, then verify live: AdSense script in page source; `/ads.txt` returns 200 with
   the correct line. Ads may not fill until approval — normal.
4. In AdSense, enable **Privacy & messaging → European regulations message** (EEA/UK/CH
   consent) and publish it. The site already sets Consent Mode defaults (denied in
   EEA/UK/CH until the visitor consents via that message); GA4 is likewise consent-gated
   there and only loads in production when `NEXT_PUBLIC_GA_ID` is set.
5. Complete site verification in AdSense, then **Request review**.

### Keep ads compliant
- Non-intrusive placements only. Don't push content below the fold with ads, don't encourage
  clicks, don't place ads on empty/error pages.
- Keep the layout stable to protect Core Web Vitals: active `AdSlot`s reserve height
  (100px mobile / 90px desktop, tool slot below the tool panel since PR #59) in server-rendered markup, so content below does not jump
  when an ad loads. Keep placements clear of tool action buttons (Calculate/Convert/
  Download/Copy) to avoid accidental clicks.

## Part 2 — SEO approach

### The core idea
**One tool = one landing page = one cluster of search queries.** Each page targets a specific
long-tail intent, ideally India-specific, e.g.:

- "compress image to 100kb online"
- "qr code generator free online"
- "age calculator by date of birth"
- "emi calculator for home loan india"
- "sq ft to sq meter converter"

### On-page checklist for every tool page
- A descriptive `<title>` and meta description containing the main query.
- One clear `<h1>` matching the intent.
- The working tool near the top (users should not scroll to use it).
- An explainer section: what it does, how to use it, common questions (FAQ). This is what
  gives the page enough original content to rank and to pass AdSense review.
- `FAQPage` + `WebApplication` JSON-LD structured data.
- A canonical URL.
- Internal links to related tools.

### Site-wide SEO
- `sitemap.xml` and `robots.txt` generated from the tool registry (new tools included
  automatically).
- Fast pages (code-split per tool, small bundles, client-side processing).
- Submit the sitemap to Google Search Console and request indexing after deploy.

### Prioritizing which tools to build next
Favor tools that balance **high search volume** with **high RPM** and **low build effort**.
Finance/money tools (EMI, GST, SIP, income tax) have higher RPM, so they move revenue per
visit the most. Use Search Console's query report to find pages ranking on page 2–3 and
improve them first — that is the fastest traffic win.

### ads.txt and exam/guide ad slot (added 2026-12-13)

/ads.txt is generated from NEXT_PUBLIC_ADSENSE_CLIENT, so setting the client ID (and redeploying) is enough — verify it returns 200 before requesting review. Exam pages and guides have one 'content-bottom' slot after the FAQs (optional env NEXT_PUBLIC_AD_SLOT_CONTENT_BOTTOM).
