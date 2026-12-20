import { person, siteUrl } from "@/lib/site";

type JsonLdInput = {
  locale: string;
  title: string;
  description: string;
  jobTitle: string;
  alternateName?: string;
};

export function createJsonLd({
  locale,
  title,
  description,
  jobTitle,
  alternateName,
}: JsonLdInput) {
  const pageUrl = `${siteUrl}/${locale}`;
  const personId = `${siteUrl}/#person`;
  const websiteId = `${siteUrl}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: person.name,
        ...(alternateName ? { alternateName } : {}),
        jobTitle,
        description,
        url: pageUrl,
        image: `${siteUrl}/og.png`,
        email: `mailto:${person.email}`,
        sameAs: person.sameAs,
        knowsLanguage: ["en", "uk"],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: person.name,
        description,
        inLanguage: locale,
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        primaryImageOfPage: `${siteUrl}/og.png`,
      },
    ],
  };
}

export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
