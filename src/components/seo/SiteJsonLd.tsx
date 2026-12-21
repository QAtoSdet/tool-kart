import { SITE, organizationJsonLd } from "@/lib/site";

/**
 * Site-wide WebSite + Organization structured data, injected once in the root
 * layout. Helps search engines show the site name and understand the publisher.
 * The Organization entity is the shared one from lib/site (author/publisher
 * everywhere reference its @id).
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
      organizationJsonLd(),
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
