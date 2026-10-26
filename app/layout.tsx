import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/app/components/CookieBanner";
import GoogleTag from "@/app/components/GoogleTag";
import ScrollToTop from "@/app/components/ScrollToTop";
import JsonLd from "@/app/components/JsonLd";
import { APEX_URL } from "@/lib/site";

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
  metadataBase: new URL(APEX_URL),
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
  applicationName: "Volttam",
  authors: [{ name: "Volttam", url: APEX_URL }],
  creator: "Volttam",
  publisher: "Volttam",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    type: "website",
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
};

const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Beside Lekki Gardens Phase 4, Lekki-Epe Expressway",
  addressLocality: "Ajah, Lagos",
  addressRegion: "Lagos",
  addressCountry: "NG",
} as const;

const SAME_AS = ["https://volttam.com", "https://home.volttam.com", "https://paint.volttam.com"];

const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APEX_URL}/#organization`,
      name: "Volttam",
      url: APEX_URL,
      logo: `${APEX_URL}/assets/logo-lockup.png`,
      image: `${APEX_URL}/assets/building-hero.jpg`,
      email: "hello@volttam.com",
      telephone: "+234-812-694-9927",
      address: ADDRESS,
      areaServed: "NG",
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+234-812-694-9927",
        contactType: "customer service",
        areaServed: "NG",
        availableLanguage: "English",
      },
      sameAs: SAME_AS,
    },
    {
      "@type": ["RealEstateAgent", "LocalBusiness"],
      "@id": `${APEX_URL}/#realestateagent`,
      name: "Volttam",
      url: APEX_URL,
      image: `${APEX_URL}/assets/building-hero.jpg`,
      logo: `${APEX_URL}/assets/logo-lockup.png`,
      email: "hello@volttam.com",
      telephone: "+234-812-694-9927",
      priceRange: "₦₦₦",
      address: ADDRESS,
      geo: { "@type": "GeoCoordinates", latitude: 6.4667, longitude: 3.5667 },
      areaServed: { "@type": "City", name: "Lagos" },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "08:00",
          closes: "18:00",
        },
      ],
      sameAs: SAME_AS,
    },
    {
      "@type": "WebSite",
      "@id": `${APEX_URL}/#website`,
      url: APEX_URL,
      name: "Volttam",
      inLanguage: "en",
      publisher: { "@id": `${APEX_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${grotesk.variable}`}>
      <body>
        {children}
        <CookieBanner />
        <GoogleTag />
        <ScrollToTop />
        <JsonLd data={siteSchema} />
        {/* Google Tag Manager loads immediately on first render. */}
      </body>
    </html>
  );
}
