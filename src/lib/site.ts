/**
 * Public origin for canonical URLs, Open Graph, sitemap, and robots.
 *
 * TODO: Set NEXT_PUBLIC_SITE_URL to the production custom domain when one
 * exists. The fallback is the only public URL on record — the Vercel
 * deployment named in the project brief — and must be replaced before a
 * custom domain is treated as canonical.
 */
export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const raw = configured || "https://personal-designer-portfolio.vercel.app";
  return raw.replace(/\/+$/, "");
}
