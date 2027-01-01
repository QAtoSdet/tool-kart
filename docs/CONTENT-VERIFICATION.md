# Content verification cadence

Created 2026-12-21 (audit Batch C). This is the internal companion to the
public "How we check facts / Sources policy / How often pages are re-checked"
sections on `/about`. Rules that apply everywhere:

- Figures (rates, slabs, size limits, deadlines) come from the issuing
  authority only — never coaching/calculator/news sites.
- Every changeable figure is date-stamped on-page (period it applies to +
  date last checked). A checked/updated date only moves when the check or
  edit actually happens. Never refresh a date to look fresh.
- Official-source contradictions are shown on-page, not silently resolved.
- Hindi copy is drafted, not native-reviewed, until Vikas reviews it; every
  batch that adds Hindi says so in STATUS.md.

## Cadence by content type

| Content | Re-check trigger | Source of truth |
|---|---|---|
| PPF / Sukanya Samriddhi rates | Every quarter, on the DEA rate announcement (Apr–Jun 2027 expected ~31 Mar 2027; Jan–Mar 2027 verified 1 Jan 2027 against DEA memo F.No.1/4/2019-NS dated 31 Dec 2026 — PPF 7.1%, SSY 8.2%, unchanged) | Ministry of Finance, DEA office memorandum (F.No.1/4/2019-NS series) |
| Exam photo/signature pages | Each new cycle's official notice; also when a portal changes upload instructions mid-cycle | Conducting body's own notice/instructions, linked on the page |
| Income tax / HRA rules | Budget / new tax year (1 April), and on Income-tax Rules amendments | incometaxindia.gov.in |
| NPS exit/tax rules | On PFRDA amendment notifications | pfrda.org.in press releases + Exit Regulations |
| GST slabs / item rates | GST Council decisions + CBIC rate notifications | PIB releases, CBIC notifications |
| Gratuity / labour rules | Labour Code rule notifications (Centre + states) | Code on Social Security, 2020; state rules |
| Guides generally | When the rule they explain changes; datePublished/lastModified stay real | Same sources as the tool they cluster with |

## Exam re-verification log

Append a row whenever an exam page is actually re-checked against its
official notice. The page's `lastChecked` in `src/lib/exams.ts` must match
the newest log row for that exam.

| Date | Exam | Source checked | Result |
|---|---|---|---|
| 2026-12-21 | SSC CGL 2026 | SSC notice 21 May 2026 (ssc.gov.in PDF), paras 9.5–9.6 + annexure | Confirmed: live photo; signature JPG 10–20 KB; 6.0×2.0 cm (para 9.6) vs 4.0×2.0 cm (annexure) inconsistency still in the notice and still shown on-page. No content change. |
| 2026-12-21 | UPSC | UPSC photo & signature upload instructions (upsconline.nic.in PDF) | Confirmed: photo JPG 20–200 KB, 75% face, white background; mandatory live photo matched to upload; triple signature JPG 20–100 KB, 350–500 px. No content change. |
| 2026-12-21 | JEE Main 2027 | NTA Information Bulletin JEE (Main) 2027, Step 2 | Confirmed: live photo + scanned photo JPG 10–200 KB, 80% face incl. ears, white background; signature JPG 10–100 KB; Class 10 certificate PDF 50–300 KB. No content change. |

| 2026-12-21 | SSC CHSL 2026 | SSC notice 07-09-2026 (ssc.gov.in PDF), paras 9.4–9.6 + Annexure-IV | Confirmed: live photo only; signature JPG 10–20 KB, 6.0×2.0 cm vs annexure 4.0×2.0 cm inconsistency still shown on-page. No content change. |
| 2026-12-21 | IBPS/SBI | IBPS Clerk CRP CSA-XVI Annexure IV; SBI Junior Associates 2026 Annexure II (ibpsreg.ibps.in) | Confirmed all figures: photo 20–50 KB 200×230, signature 10–20 KB 140×60, thumb 20–50 KB 240×240, declaration 50–100 KB 800×400, live photo also captured. No content change. |
| 2026-12-21 | NEET UG 2026 | NTA Information Bulletin NEET (UG)-2026 Ch.3 Step 2 | Figures confirmed (photo 10–200 KB, signature 10–100 KB, impressions conflict 10–200 vs 50–300 KB, live photo). Wording fixed: photo taken *after* 1 Jan 2026; keep 6–8 passport + 4–6 postcard printed copies. |
| 2026-12-21 | CTET Sep 2026 | CBSE Information Bulletin CTET–September 2026 §2(c) | Confirmed: photo JPG 10–100 KB 3.5×4.5 cm, signature 3–30 KB 3.5×1.5 cm, no live capture; pixel sizes remain a labelled 300 DPI conversion. No content change. |

Not re-checked (dates unchanged, do not bump without checking): RRB NTPC
(2026-11-14 — official CEN PDFs unreachable 21 Dec 2026; re-check when
rrb.indianrailways.gov.in responds, incl. reported closing-date
extensions); KEAM, RRB Group D, NICL AO, TNPSC Group 4 (all 2026-12-13).

## Rate/rule re-verification log (Batch C)

| Date | Item | Source | Result |
|---|---|---|---|
| 2026-12-21 | PPF 7.1% / SSY 8.2% (Oct–Dec 2026) | DEA memorandum F.No.1/4/2019-NS dated 30 Sep 2026 | Confirmed unchanged for the quarter; checked date added on both calculator pages. |
| 2026-12-21 | NPS 80:20 exit rules | PFRDA press release 19 Dec 2025 | Confirmed: 80% lump sum / 20% annuity, ₹8L/₹12L bands, 15-year vesting; only 60% tax-free. |
| 2026-12-21 | GST slabs 5/18/40% | 56th GST Council (PIB 3 Sep 2025) + CBIC notifications eff. 22 Sep 2025 | Confirmed slab structure; item list remains as checked 20 Dec 2026. |
