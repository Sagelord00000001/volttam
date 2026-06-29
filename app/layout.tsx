import type { Metadata } from "next";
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

export const metadata: Metadata = {
  metadataBase: new URL("https://volttam.com"),
  title: {
    default: "Volttam — Built Strong, Built Volttam",
    template: "%s | Volttam",
  },
  description:
    "One brand for premium paint and landmark real estate in Lagos, Nigeria. Engineered, primed and finished to a standard that lasts.",
  keywords: [
    "real estate lagos",
    "property nigeria",
    "paint nigeria",
    "volttam",
    "lekki properties",
    "ikoyi real estate",
    "victoria island property",
    "premium paint lagos",
    "satin paint nigeria",
  ],
  openGraph: {
    type: "website",
    url: "https://volttam.com",
    siteName: "Volttam",
    title: "Volttam — Built Strong, Built Volttam",
    description:
      "Premium paint solutions and landmark real estate, under one trusted brand.",
    images: [
      {
        url: "/assets/building-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Volttam — Built Strong, Built Volttam",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Volttam — Built Strong, Built Volttam",
    description:
      "Premium paint solutions and landmark real estate, under one trusted brand.",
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
      telephone: "+234-812-345-6789",
      contactType: "customer service",
      areaServed: "NG",
      availableLanguage: "English",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "123 Admiralty Way, Lekki",
      addressLocality: "Lagos",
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
