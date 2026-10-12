import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/app/components/CookieBanner";
import ScrollToTop from "@/app/components/ScrollToTop";
import { resolveSiteMode, siteUrl, APEX_URL } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  themeColor: '#0e3a24',
};

export async function generateMetadata(): Promise<Metadata> {
  const host = (await headers()).get('host');
  const thisSiteUrl = siteUrl(resolveSiteMode(host));

  return {
    metadataBase: new URL(thisSiteUrl),
    title: {
      default: "Premium Real Estate & Paint in Lagos | Volttam",
      template: "%s | Volttam",
    },
    description:
      "Volttam builds landmark residential properties and manufactures premium paint in Lagos, Nigeria. Lekki, Ikoyi and Victoria Island homes finished to an uncompromising standard.",
    keywords: [
      "real estate lagos",
      "property for sale lagos",
      "lekki properties",
      "ikoyi real estate",
      "victoria island property",
      "houses for sale nigeria",
      "premium paint lagos",
      "satin paint nigeria",
      "paint products nigeria",
      "volttam",
    ],
    openGraph: {
      type: "website",
      url: thisSiteUrl,
      siteName: "Volttam",
      title: "Premium Real Estate & Paint in Lagos | Volttam",
      description:
        "Landmark residential properties and premium paint under one trusted brand. Built strong, finished right.",
      images: [
        {
          url: "/assets/building-hero.jpg",
          width: 1200,
          height: 630,
          alt: "Volttam — Premium Real Estate & Paint in Lagos",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Premium Real Estate & Paint in Lagos | Volttam",
      description:
        "Landmark residential properties and premium paint under one trusted brand.",
      images: ["/assets/building-hero.jpg"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
  };
}


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const host = headersList.get('host');
  const nonce = headersList.get('x-nonce') ?? undefined;
  const mode = resolveSiteMode(host);
  const thisSiteUrl = siteUrl(mode);
  const sameAs = [APEX_URL, siteUrl('home'), siteUrl('paint')].filter((url) => url !== thisSiteUrl);

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Volttam",
    url: thisSiteUrl,
    logo: `${APEX_URL}/assets/logo-lockup.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+234-812-694-9927",
      contactType: "customer service",
      areaServed: "NG",
      availableLanguage: "English",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Beside Lekki Gardens Phase 4, Lekki-Epe Expressway",
      addressLocality: "Ajah, Lagos",
      addressCountry: "NG",
    },
    sameAs,
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable}`}>
      <body>
        {children}
        <CookieBanner />
        <ScrollToTop />
        <script
          type="application/ld+json"
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(orgSchema)
              .replace(/</g, "\\u003c")
              .replace(/>/g, "\\u003e")
              .replace(/&/g, "\\u0026"),
          }}
        />
        {/* Add @vercel/analytics when deploying: npm i @vercel/analytics, then import Analytics and add <Analytics /> here */}
      </body>
    </html>
  );
}
