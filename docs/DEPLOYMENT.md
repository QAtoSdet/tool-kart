# Deployment & launch guide

This app is build-verified and production-ready. The steps below are the ones only you can do
(they need your accounts). Follow them in order to go live.

## 0. Before you start
The contact email in `src/lib/site.ts` is already set (`toolkart.help@gmail.com`) — just make
sure that inbox is monitored, as AdSense and users expect a working contact method.

## 1. Put the code on GitHub
```bash
git init
git add .
git commit -m "Utility Tools Hub: initial launch build"
# create an empty repo on github.com, then:
git remote add origin https://github.com/<you>/<repo>.git
git branch -M main
git push -u origin main
```
Note: `.env*` is gitignored, so no secrets are committed. Good.

## 2. Deploy to Vercel (free tier)
1. Go to vercel.com and sign in with GitHub.
2. "Add New… → Project", import your repo.
3. Framework preset auto-detects **Next.js**. Leave build settings as default
   (`next build`, output handled automatically).
4. Add environment variables (Project → Settings → Environment Variables):
   | Variable | Value | Notes |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` | Your real domain (no trailing slash) |
   | `NEXT_PUBLIC_ADS_ENABLED` | `false` | Keep false until AdSense application day (see §6) |
   | `NEXT_PUBLIC_ADSENSE_CLIENT` | *(blank for now)* | Fill at AdSense application, before requesting review |
   | `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` | Optional, once you create a GA4 property |
5. Click **Deploy**. You'll get a `*.vercel.app` URL within a minute.

## 3. Connect your domain
1. Buy a domain (any registrar; ~₹800–1,200/yr).
2. In Vercel: Project → Settings → Domains → add your domain.
3. Follow Vercel's DNS instructions (either point nameservers to Vercel, or add the A/CNAME
   records it shows). HTTPS is provisioned automatically.
4. After DNS propagates, confirm `https://yourdomain.com` loads and shows the padlock.
5. Make sure `NEXT_PUBLIC_SITE_URL` matches the final domain, then redeploy so the sitemap and
   canonical URLs use it.

## 4. Google Search Console (get indexed)
1. Go to search.google.com/search-console, add your domain as a property.
2. Verify ownership (DNS TXT record is easiest, or the HTML tag method).
3. Submit your sitemap: enter `sitemap.xml` under Sitemaps.
4. Use "URL Inspection" on a few pages and click "Request indexing".
   Indexing takes days to weeks — this is normal.

## 4b. Bing and other engines (IndexNow) — automatic after every deploy

IndexNow notifies Bing, Yandex, Naver and Seznam about new or changed URLs within minutes. **Google
does not take part**, so for Google keep resubmitting the sitemap and requesting indexing in Search
Console. Google offers no API for "Request indexing" (its Indexing API is limited to job-posting and
livestream pages), so that step stays manual.

**It is automatic.** `.github/workflows/indexnow.yml` runs whenever Vercel reports a successful
*Production* deploy. It waits a minute, reads the live sitemap and submits every URL that is **new or
whose `<lastmod>` changed since the last run** (remembered in the GitHub Actions cache). The first run
sends all URLs. Nothing to configure: the IndexNow key is public and lives in the repo at
`public/<key>.txt` (don't delete or rename it; a test checks it exists).

What you do when building pages:
- A new page gets a registry entry (`src/lib/tools.ts`, `guides.ts`, `exams.ts`, `hindi.ts`,
  `categories.ts`) with a `lastModified` date. That is enough for it to be sent after the deploy.
- **When you edit an existing page, bump its `lastModified`** (exams: `lastModified`, never `lastChecked`
  unless the official source was actually re-read). Otherwise the change isn't noticed — this was
  missed in the 31 Dec 2026 CTR title batches (PR #68/#69) and Bing kept showing stale pages.

Checking it worked (first time, and whenever you're unsure):
1. `https://www.tool-kart.com/<key>.txt` shows the key.
2. GitHub → **Actions** → "IndexNow after deploy": a green run 1–2 minutes after the deploy whose log
   says "N URL(s) to submit … HTTP 200 (or 202): Accepted". A red run means a rejected submission (for
   example HTTP 403: key file missing); it is retried on the next deploy.
3. Bing Webmaster Tools → IndexNow lists what was received. If the last receipt is old (31 Dec 2026:
   last sent 13 Dec despite daily deploys), the Vercel→GitHub trigger is not firing: run the workflow
   manually (below) or `npm run indexnow -- --sync` locally after a deploy, and check Vercel Project →
   Settings → Git deployment events. The daily growth run should verify the IndexNow receipt date.

Manual runs:
- GitHub → Actions → "IndexNow after deploy" → **Run workflow** (tick "all" to resend everything).
- Locally, after a deploy:
```bash
npm run indexnow -- --sync               # new or changed since the last --sync (state in .indexnow-state.json)
npm run indexnow -- --since 2026-12-13   # URLs whose sitemap lastmod is on or after this date
npm run indexnow -- --all                # every sitemap URL (use sparingly)
npm run indexnow -- https://www.tool-kart.com/a https://www.tool-kart.com/b   # specific URLs
npm run indexnow -- --all --dry-run      # print what would be sent; send nothing
```
- The script needs exactly one mode, only accepts https URLs on the site's own host, and checks the key
  file is live before sending ("Deploy first" otherwise). HTTP 200 or 202 = accepted; 403 = key file
  not deployed or not matching; 429 = too many requests.
- Don't resubmit unchanged URLs repeatedly (that can get you rate-limited). Don't run `--all` by hand
  right before the first automatic run, or the same URLs go out twice.
## 5. Google Analytics (do this before AdSense — it judges application timing)
1. Create a GA4 property at analytics.google.com, copy the `G-XXXXXXXXXX` measurement ID.
2. Set `NEXT_PUBLIC_GA_ID` in Vercel and redeploy. Analytics loads in production only, with
   Consent Mode defaults denying analytics storage in EEA/UK/CH regions until consent.
3. Let it run for at least two weeks so application timing is based on real pageviews.

## 6. Apply to AdSense (only once the readiness triggers are met)
Do not apply on day one, and do not submit a site with no ad code live. Target window:
**mid-to-late January 2027 if the triggers hold, otherwise February** — triggers are in
`docs/SEO-ADSENSE.md` (PRs deployed + indexing requested, indexed share rising toward
~55/61, ~10–20 clicks in the latest 28 days and rising, GA4 live ≥2 weeks). Then, in order:
1. Sign up at adsense.google.com, add your site, and get the publisher/client ID.
2. In Vercel set `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` and
   `NEXT_PUBLIC_ADS_ENABLED=true` (optionally the per-slot IDs), then redeploy. This makes
   the AdSense code and `/ads.txt` live — required before review. Ads may not fill yet;
   that is normal pre-approval.
3. Verify live: AdSense script in the page source and `https://www.tool-kart.com/ads.txt`
   returning 200 with the correct `google.com, pub-…, DIRECT, …` line.
4. In AdSense, enable **Privacy & messaging → European regulations message** (EEA/UK/CH
   consent) and publish it. Decide Auto ads vs manual slot IDs.
5. Complete site verification in AdSense, then **Request review**. Wait days to weeks;
   avoid redesigns/URL changes during review and never click any ads that appear.

## 7. Post-launch — the part that actually earns money
Revenue is ₹0 until approval + traffic. Then, per `docs/ROADMAP.md`:
- Ship ~one new/improved tool page per week.
- Use Search Console to find queries where you rank on page 2–3 and improve those pages.
- Favor higher-RPM finance tools (GST, SIP, income tax) to lower the traffic needed.
Reaching ₹5,000–10,000/month realistically takes 6–12 months of this habit.

## Verifying a production build locally (optional)
```bash
npm run build
npm run start   # serves the production build at http://localhost:3000
```
