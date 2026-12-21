/** Site-wide constants used in metadata, header, footer, etc. */
export const SITE = {
  name: "Tool Kart",
  /**
   * Other spellings people type. Search Console shows "toolkart" (one word) is the brand query,
   * while the site is named "Tool Kart"; declaring the variants in WebSite structured data helps
   * Google connect them.
   */
  alternateNames: ["Toolkart", "ToolKart"],
  tagline: "Free online tools, no sign-up",
  /** Canonical base URL; overridden by NEXT_PUBLIC_SITE_URL in production. */
  // Fallback is the www host because that's the live canonical (non-www 308-redirects to it).
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.tool-kart.com",
  description:
    "Free online utility tools that run in your browser: image compressor, QR code generator, income tax, age, EMI, GST, SIP and percentage calculators, unit converter, word counter and password generator. No sign-up, no uploads.",
  /** Contact email shown on the Contact/Privacy pages. */
  contactEmail: "toolkart.help@gmail.com",
} as const;

/**
 * The single Organization entity used as author/publisher in every JSON-LD
 * block (site, Article, WebApplication) so search engines see one consistent
 * publisher. Deliberately organisation-only: no named author/reviewer is
 * published yet (that is the operator's pending decision — see /about), and
 * no `sameAs` profiles are listed because Tool Kart has no official social
 * profiles to point at. Do not add either without a real, verifiable target.
 */
export function organizationJsonLd() {
  const base = SITE.url.replace(/\/$/, "");
  return {
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: SITE.name,
    alternateName: SITE.alternateNames,
    url: base,
    description: SITE.description,
    logo: { "@type": "ImageObject", url: `${base}/icons/512`, width: 512, height: 512 },
    contactPoint: {
      "@type": "ContactPoint",
      email: SITE.contactEmail,
      contactType: "customer support",
      availableLanguage: ["en", "hi"],
    },
  };
}
