import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { profile, socials } from "@/data/profile";
import { routing } from "@/i18n/routing";
import { getSiteUrl } from "@/lib/site";
import "./../globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
});

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
  adjustFontFallback: true,
});

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: "#101110",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  const title = t("title");
  const description = t("description");
  const path = `/${locale}`;

  return {
    metadataBase: new URL(getSiteUrl()),
    title,
    description,
    applicationName: "Tetiana Yashchyshyna",
    authors: [{ name: "Tetiana Yashchyshyna" }],
    alternates: {
      canonical: path,
      languages: {
        en: "/en",
        uk: "/uk",
        "x-default": "/en",
      },
    },
    openGraph: {
      type: "website",
      url: path,
      siteName: "Tetiana Yashchyshyna",
      title,
      description,
      locale: locale === "uk" ? "uk_UA" : "en_US",
      alternateLocale: locale === "uk" ? ["en_US"] : ["uk_UA"],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: [
        { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/logo.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [t, header] = await Promise.all([
    getTranslations({ locale, namespace: "Meta" }),
    getTranslations({ locale, namespace: "Header" }),
  ]);
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${locale}`;
  const sameAs = socials
    .map((item) => item.href)
    .filter((href) => href.startsWith("http"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${pageUrl}#person`,
        name: t("personName"),
        ...(locale === "uk" ? { alternateName: "Tetiana Yashchyshyna" } : {}),
        jobTitle: t("jobTitle"),
        url: pageUrl,
        email: profile.email,
        sameAs,
      },
      {
        "@type": "ProfessionalService",
        "@id": `${pageUrl}#service`,
        name: t("personName"),
        description: t("description"),
        url: pageUrl,
        email: profile.email,
        image: `${siteUrl}/icons/icon-512.png`,
        founder: { "@id": `${pageUrl}#person` },
        sameAs,
      },
    ],
  };

  return (
    <html lang={locale} className={`${inter.variable} ${grotesk.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <NextIntlClientProvider locale={locale}>
          <a className="skip-link" href="#content">
            {header("skip")}
          </a>
          <Header />
          <main id="content">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
