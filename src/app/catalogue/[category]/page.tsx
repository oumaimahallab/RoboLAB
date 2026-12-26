import { redirect } from "next/navigation";

export default async function CategoryCatalogueRedirectPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  redirect(`/catalogue?categorie=${encodeURIComponent(category)}`);
}
