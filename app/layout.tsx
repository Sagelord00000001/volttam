import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/app/components/CookieBanner";
import ScrollToTop from "@/app/components/ScrollToTop";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://volttam.com"),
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
    url: "https://volttam.com",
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


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const homesUrl = process.env.HOMES_URL ?? 'https://volttam.com';
  const paintUrl = process.env.PAINT_URL ?? `${homesUrl}/paint`;
  const siteMode = process.env.SITE ?? 'homes';
  const thisSiteUrl = siteMode === 'paint' ? paintUrl : homesUrl;
  const sisterSiteUrl = siteMode === 'paint' ? homesUrl : paintUrl;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Volttam",
    url: thisSiteUrl,
    logo: `${homesUrl}/assets/logo-lockup.png`,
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
    sameAs: [sisterSiteUrl],
  };

  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable}`}>
      <body>
        {children}
        <CookieBanner />
        <ScrollToTop />
        <script
          type="application/ld+json"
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
