import type { Metadata } from "next";
import { getStoredProducts, getStoredCategories } from "@/lib/dataStore";
import { getStoredRubriques } from "@/lib/rubriquesStore";
import CatalogueClient from "@/components/CatalogueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue Matériel & Équipements de Laboratoire",
  description:
    "Explorez le catalogue complet ROBOLAB TECHNOLOGY au Maroc : produits chimiques, instruments de mesure, équipements, mobilier de laboratoire, sécurité et filtration.",
  alternates: {
    canonical: "/catalogue",
  },
};

export default async function CataloguePage() {
  const [products, categories, rubriques] = await Promise.all([
    getStoredProducts(),
    getStoredCategories(),
    getStoredRubriques(),
  ]);

  return (
    <CatalogueClient
      initialProducts={products}
      initialCategories={categories}
      initialRubriques={rubriques}
    />
  );
}
