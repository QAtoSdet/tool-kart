/**
 * Affiliate placement configuration.
 *
 * Ships EMPTY and disabled: no affiliate programme has been joined and no
 * tracking links exist yet. Placements render only when BOTH:
 *   1. NEXT_PUBLIC_AFFILIATES_ENABLED === "true" (Vercel env), and
 *   2. an approved placement with a real https URL is added below via PR.
 *
 * Adding a placement is a reviewed code change on purpose: copy, disclosure
 * and advertiser rules get checked in the PR before anything goes live.
 * Never add a link for a programme Vikas has not been approved for, and
 * never make return/approval claims for regulated financial products.
 */

export type AffiliateCluster = "finance" | "exam";

export interface AffiliatePlacement {
  /** Stable id, also used as the analytics label. No tracking IDs here. */
  id: string;
  cluster: AffiliateCluster;
  /** Page slugs this placement may appear on; omit for the whole cluster. */
  pageSlugs?: string[];
  /** Advertiser/programme name shown to the user. */
  partner: string;
  title: string;
  description: string;
  ctaLabel: string;
  /** Approved affiliate URL (https only). Supplied by Vikas after approval. */
  url: string;
  /** True for loan/credit/investment/tax products: adds the advice disclaimer. */
  regulated?: boolean;
}

export const AFFILIATES_ENABLED =
  process.env.NEXT_PUBLIC_AFFILIATES_ENABLED === "true";

/** Approved placements. Empty until Vikas joins a programme and supplies links. */
export const AFFILIATE_PLACEMENTS: AffiliatePlacement[] = [];

export const AFFILIATE_DISCLOSURE = {
  en: "Affiliate links: if you buy or sign up through a link in this section, Tool Kart may earn a commission at no extra cost to you. It never changes the price you pay, and it does not influence our tools, calculations or exam information.",
  hi: "एफिलिएट लिंक: यदि आप इस अनुभाग के लिंक से खरीदते या साइन अप करते हैं, तो Tool Kart को बिना आपके अतिरिक्त खर्च के कमीशन मिल सकता है। इससे आपकी कीमत नहीं बदलती, और हमारे टूल, गणना या परीक्षा जानकारी पर इसका कोई प्रभाव नहीं पड़ता।",
} as const;

export const FINANCE_DISCLAIMER = {
  en: "This is general information, not financial advice. Investments and loans carry risk and eligibility checks; read the provider's terms and consider advice from a SEBI-registered adviser before deciding. No returns are guaranteed.",
  hi: "यह सामान्य जानकारी है, वित्तीय सलाह नहीं। निवेश और ऋण में जोखिम और पात्रता जाँच होती है; निर्णय से पहले प्रदाता की शर्तें पढ़ें और SEBI-पंजीकृत सलाहकार से सलाह लेने पर विचार करें। किसी रिटर्न की गारंटी नहीं है।",
} as const;

function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Placements eligible for a page. Pure and injectable for tests.
 * Returns [] unless enabled, so disabled pages render nothing (no CLS).
 */
export function getAffiliatePlacements(
  cluster: AffiliateCluster,
  pageSlug: string,
  placements: AffiliatePlacement[] = AFFILIATE_PLACEMENTS,
  enabled: boolean = AFFILIATES_ENABLED,
): AffiliatePlacement[] {
  if (!enabled) return [];
  return placements.filter(
    (p) =>
      p.cluster === cluster &&
      isHttpsUrl(p.url) &&
      (!p.pageSlugs || p.pageSlugs.includes(pageSlug)),
  );
}
