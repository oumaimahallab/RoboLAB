import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStoredProducts } from "@/lib/dataStore";
import ProductDetailClient from "@/components/ProductDetailClient";
import { Product } from "@/types";

export const dynamic = "force-dynamic";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://robolab-tech.com";

async function findProduct(idOrSlug: string): Promise<Product | null> {
  const decoded = decodeURIComponent(idOrSlug);
  const products = await getStoredProducts();
  return (
    products.find(
      (p) => p.id === decoded || p.slug === decoded || p.reference === decoded
    ) || null
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await findProduct(id);

  if (!product) {
    return {
      title: "Équipement introuvable",
      robots: { index: false, follow: false },
    };
  }

  const description =
    product.shortDescription ||
    product.description?.slice(0, 160) ||
    `${product.name} (${product.brand}) — Réf. ${product.reference}. Disponible au Maroc chez ROBOLAB TECHNOLOGY, devis officiel sous 24h.`;

  const canonicalPath = `/produit/${encodeURIComponent(product.slug || product.id)}`;
  const imageUrl = product.image?.startsWith("http")
    ? product.image
    : product.image
    ? `${SITE_URL}${product.image}`
    : `${SITE_URL}/images/robolab-logo-clean.png`;

  return {
    title: `${product.name} — ${product.brand}`,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title: `${product.name} | ROBOLAB TECHNOLOGY`,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      images: [{ url: imageUrl, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} — ${product.brand}`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function PublicProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await findProduct(id);

  if (!product) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/produit/${encodeURIComponent(
    product.slug || product.id
  )}`;
  const imageUrl = product.image?.startsWith("http")
    ? product.image
    : product.image
    ? `${SITE_URL}${product.image}`
    : undefined;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    description: product.shortDescription || product.description || product.name,
    image: imageUrl ? [imageUrl] : undefined,
    brand: {
      "@type": "Brand",
      name: product.brand || "ROBOLAB",
    },
    category: product.categoryLabel || product.category,
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: "MAD",
      availability:
        product.inStock !== false
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      seller: {
        "@type": "Organization",
        name: "ROBOLAB TECHNOLOGY SARL",
      },
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Catalogue", item: `${SITE_URL}/catalogue` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.categoryLabel || product.category,
        item: `${SITE_URL}/catalogue?categorie=${encodeURIComponent(product.category)}`,
      },
      { "@type": "ListItem", position: 4, name: product.name, item: canonicalUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductDetailClient product={product} />
    </>
  );
}
