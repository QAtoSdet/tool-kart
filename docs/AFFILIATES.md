# Affiliate placements (route 2, after AdSense readiness)

Status: **scaffold only — no programme joined, no links live.** The config in
`src/lib/affiliates.ts` ships empty and `NEXT_PUBLIC_AFFILIATES_ENABLED` is
unset, so finance/exam templates render nothing. Full design, candidate
programmes and compliance notes: workspace design doc
`affiliate-placements-design-2026-12-20.md` (20 Dec 2026).

## How a placement goes live (later, per programme)

1. Vikas applies to the programme himself and is approved; he supplies the
   approved tracking link. No link is added before approval.
2. Add the placement to `AFFILIATE_PLACEMENTS` in a PR: partner, honest copy,
   cluster/page slugs, `regulated: true` for loan/credit/investment/tax
   products. Copy must make no return, approval or savings guarantees, and
   regulated promotions must be checked against the advertiser's terms and
   regulator rules (SEBI/RBI/IRDAI as applicable) before merging.
3. Set `NEXT_PUBLIC_AFFILIATES_ENABLED=true` in Vercel and redeploy.
4. Verify live: disclosure label visible, `rel="sponsored nofollow noopener"`,
   placement clear of tool buttons and distinct from AdSense units.

## Rules that do not bend

- Disclosure is built into `AffiliatePlacement` and cannot be separated
  from the links; finance placements always carry the not-advice disclaimer.
- Never adjacent to Calculate/Convert/Download/Copy buttons; never styled
  to look like an AdSense unit, navigation, or a download button.
- No placement on a page whose intent it does not match; one placement
  section per page maximum.
- Earnings, tax and GST record-keeping are Vikas's, with a CA consulted
  before first payout (general information only, not tax advice).
