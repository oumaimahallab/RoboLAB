import type { Metadata } from "next";
import "./globals.css";
import { QuoteProvider } from "@/context/QuoteContext";
import { AdminProvider } from "@/context/AdminContext";
import { CmsProvider } from "@/context/CmsContext";
import PublicSiteWrapper from "@/components/PublicSiteWrapper";
import { siteConfig } from "@/config/site";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://robolab-tech.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "ROBOLAB TECHNOLOGY | Équipements de Laboratoire, Métrologie & Solutions Scientifiques au Maroc",
    template: "%s | ROBOLAB TECHNOLOGY",
  },
  description:
    "Votre partenaire au Maroc en équipements de laboratoire, balances de précision, instruments de mesure, filtration, produits chimiques et aménagement de laboratoires.",
  icons: {
    icon: "/robolab-icon.svg",
    shortcut: "/robolab-icon.svg",
    apple: "/images/robolab-logo-clean.png",
  },
  keywords: [
    "matériel de laboratoire maroc",
    "équipements scientifiques casablanca",
    "balances analytiques maroc",
    "instruments de mesure laboratoire",
    "produits chimiques réactifs maroc",
    "étalonnage métrologique",
    "hotte chimique laboratoire",
    "robolab technology maroc",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    url: SITE_URL,
    siteName: siteConfig.name,
    title:
      "ROBOLAB TECHNOLOGY | Équipements de Laboratoire & Solutions Scientifiques au Maroc",
    description:
      "Distribution d'instruments scientifiques de haute précision, balances d'analyse, verrerie technique, réactifs et consommables. Devis officiel sous 24h ouvrées partout au Maroc.",
    images: [
      {
        url: "/images/hero-robolab-luminous.jpg",
        width: 1200,
        height: 630,
        alt: "ROBOLAB TECHNOLOGY — Équipements de Laboratoire au Maroc",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ROBOLAB TECHNOLOGY | Équipements de Laboratoire au Maroc",
    description:
      "Instruments scientifiques de précision, métrologie, réactifs analytiques et mobilier de laboratoire au Maroc.",
    images: ["/images/hero-robolab-luminous.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.legalName,
  alternateName: siteConfig.name,
  url: SITE_URL,
  logo: `${SITE_URL}/images/robolab-logo-clean.png`,
  email: siteConfig.contact.email,
  telephone: siteConfig.contact.phoneDisplay,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.branches[0]?.address,
    addressLocality: "Casablanca",
    postalCode: "20390",
    addressCountry: "MA",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-[#EEF2F6] text-slate-800 font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <AdminProvider>
          <CmsProvider>
            <QuoteProvider>
              <PublicSiteWrapper>{children}</PublicSiteWrapper>
            </QuoteProvider>
          </CmsProvider>
        </AdminProvider>
      </body>
    </html>
  );
}
