import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return routing.locales.map((locale) => ({
    url: `${siteUrl}/${locale}`,
    changeFrequency: "monthly",
    priority: locale === routing.defaultLocale ? 1 : 0.8,
    alternates: {
      languages: {
        ...Object.fromEntries(
          routing.locales.map((code) => [code, `${siteUrl}/${code}`])
        ),
        "x-default": `${siteUrl}/${routing.defaultLocale}`,
      },
    },
  }));
}
