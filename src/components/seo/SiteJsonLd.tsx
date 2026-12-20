import { SITE } from "@/lib/site";

/**
 * Site-wide WebSite + Organization structured data, injected once in the root
 * layout. Helps search engines show the site name and understand the publisher.
 */
export function SiteJsonLd() {
  const base = SITE.url.replace(/\/$/, "");
  const json = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE.name,
        alternateName: SITE.alternateNames,
        "@id": `${base}/#website`,
        url: base,
        description: SITE.description,
        inLanguage: ["en", "hi"],
        publisher: { "@id": `${base}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${base}/#organization`,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        url: base,
        logo: `${base}/icons/512`,
        contactPoint: {
          "@type": "ContactPoint",
          email: SITE.contactEmail,
          contactType: "customer support",
        },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
