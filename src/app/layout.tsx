import type { Metadata } from "next";
import "./globals.css";
import { QuoteProvider } from "@/context/QuoteContext";
import { AdminProvider } from "@/context/AdminContext";
import { CmsProvider } from "@/context/CmsContext";
import PublicSiteWrapper from "@/components/PublicSiteWrapper";

export const metadata: Metadata = {
  title: "ROBOLAB TECHNOLOGY | Équipements de Laboratoire, Métrologie & Solutions Scientifiques au Maroc",
  description:
    "Votre partenaire au Maroc en équipements de laboratoire, balances de précision, instruments de mesure, filtration, produits chimiques et aménagement de laboratoires.",
  icons: {
    icon: "/images/robolab-logo-clean.png",
    shortcut: "/images/robolab-logo-clean.png",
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
    "robolab technology maroc"
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-[#EEF2F6] text-slate-800 font-sans">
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
