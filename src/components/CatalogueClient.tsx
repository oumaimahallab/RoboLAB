"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MessageCircle,
  Plus,
  ArrowLeft,
  FileCheck,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductModal from "@/components/ProductModal";
import CatalogueAlphabetIndex from "@/components/CatalogueAlphabetIndex";
import CatalogueSmartSearch from "@/components/CatalogueSmartSearch";
import { CatalogueRubrique } from "@/data/catalogueRubriques";
import { Product, Category } from "@/types";
import { siteConfig } from "@/config/site";
import { useAdmin } from "@/context/AdminContext";
import { useQuote } from "@/context/QuoteContext";

interface CatalogueClientProps {
  initialProducts: Product[];
  initialCategories: Category[];
  initialRubriques: CatalogueRubrique[];
}

function CatalogueContent({
  initialProducts,
  initialCategories,
  initialRubriques,
}: CatalogueClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("categorie") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialViewParam = searchParams.get("view");
  const initialRubrique = searchParams.get("rubrique");

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedRubriqueId, setSelectedRubriqueId] = useState<string | null>(
    initialRubrique
  );
  const [expandRubriqueSubs, setExpandRubriqueSubs] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"index" | "cards">(
    initialRubrique || initialViewParam === "index"
      ? "index"
      : initialSearch
      ? "cards"
      : "index"
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [categoriesList, setCategoriesList] =
    useState<Category[]>(initialCategories);
  const [rubriquesList, setRubriquesList] =
    useState<CatalogueRubrique[]>(initialRubriques);
  const { refreshTrigger, isAdmin, editMode, setEditingProduct } = useAdmin();
  const { totalItems, openDrawer } = useQuote();

  // Only re-fetch when admin triggers an inline refresh (initial data already comes fresh from Neon on server)
  useEffect(() => {
    if (refreshTrigger === 0) return;

    fetch("/api/products", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          setProductsList(data.products);
          if (data.categories) setCategoriesList(data.categories);
        }
      })
      .catch((err) => console.error("Erreur chargement catalogue:", err));

    fetch("/api/rubriques", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (
          data.success &&
          Array.isArray(data.rubriques) &&
          data.rubriques.length > 0
        ) {
          setRubriquesList(data.rubriques);
        }
      })
      .catch((err) => console.error("Erreur chargement rubriques:", err));
  }, [refreshTrigger]);

  // Sync state if URL search params change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const cat = searchParams.get("categorie");
      const q = searchParams.get("search");
      const v = searchParams.get("view");
      const rub = searchParams.get("rubrique");

      if (rub || v === "index") {
        if (cat) setSelectedCategory(cat);
        if (rub) {
          setSelectedRubriqueId(rub);
          setExpandRubriqueSubs(false);
        }
        setViewMode("index");
      } else if (q) {
        if (cat) setSelectedCategory(cat);
        setSearchQuery(q);
        setViewMode("cards");
      } else if (cat) {
        setSelectedCategory(cat);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [searchParams]);

  // Filtered products list (for search or subcategory view)
  const filteredProducts = useMemo(() => {
    return productsList.filter((product) => {
      if (selectedCategory !== "all" && product.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesRef = product.reference.toLowerCase().includes(query);
        const matchesBrand = product.brand.toLowerCase().includes(query);
        const matchesSubcat = (product.subcategory || "")
          .toLowerCase()
          .includes(query);
        const matchesCat = (product.categoryLabel || "")
          .toLowerCase()
          .includes(query);
        if (
          !matchesName &&
          !matchesRef &&
          !matchesBrand &&
          !matchesSubcat &&
          !matchesCat
        ) {
          return false;
        }
      }
      return true;
    });
  }, [productsList, selectedCategory, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
  };

  const handleSelectSubcategory = (
    rubrique: CatalogueRubrique,
    subcategory: string
  ) => {
    setSelectedCategory(rubrique.familyId);
    setSearchQuery(subcategory.split("—")[0].trim());
    setViewMode("cards");
  };

  return (
    <div className="bg-[#EEF2F6] min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div className="bg-[#F8FAFC] rounded-3xl p-6 md:p-8 border border-slate-300/60 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#4D7C0F]">
                Catalogue Matériel &amp; Consommables
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
                Nos Équipements de Laboratoire
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Parcourez nos {categoriesList.length} familles principales ou
                naviguez par ordre alphabétique A–Z.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && editMode && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      name: "",
                      reference: "",
                      brand: "",
                      category:
                        selectedCategory !== "all"
                          ? selectedCategory
                          : "instruments",
                      categoryLabel:
                        categoriesList.find((c) => c.id === selectedCategory)
                          ?.name || "Instruments",
                      subcategory: "Général",
                      price: "Sur devis",
                      inStock: true,
                      image: "",
                      shortDescription: "",
                      description: "",
                      specifications: [
                        { name: "Portée max", value: "" },
                        { name: "Précision", value: "" },
                      ],
                      features: ["Conforme ISO / BPF"],
                      applications: ["Contrôle Qualité"],
                    })
                  }
                  className="px-4 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                  title="Ajouter directement un produit dans ce catalogue"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un Produit</span>
                </button>
              )}

              {/* Smart Search with Instant Suggestions */}
              <CatalogueSmartSearch
                products={productsList}
                rubriques={rubriquesList}
                value={searchQuery}
                onChange={(val) => {
                  setSearchQuery(val);
                  if (!val.trim() && viewMode === "cards") {
                    setViewMode("index");
                  }
                }}
                onSelectRubrique={(rubrique, autoExpand) => {
                  setSelectedCategory("all");
                  setSelectedRubriqueId(rubrique.id);
                  setExpandRubriqueSubs(Boolean(autoExpand));
                  setViewMode("index");
                }}
                onSelectProduct={(product) => setSelectedProduct(product)}
                onSubmitSearch={(q) => {
                  setSearchQuery(q);
                  setViewMode("cards");
                }}
              />

              {/* Multi-Equipment Quote Cart Button */}
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors shrink-0 cursor-pointer"
                title="Voir ma sélection de devis"
              >
                <FileCheck className="w-4 h-4" />
                <span>Mon Devis</span>
                {totalItems > 0 && (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-white text-[#3F6212] text-[11px] font-black">
                    {totalItems}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Main Families Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 border-t border-slate-200/80 mt-5 no-scrollbar">
            <button
              onClick={() => {
                setSelectedCategory("all");
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#4D7C0F] text-white shadow-2xs"
                  : "bg-[#E4E9F0]/70 text-slate-700 hover:bg-[#E4E9F0]"
              }`}
            >
              Toutes les familles
            </button>
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#4D7C0F] text-white shadow-2xs"
                    : "bg-[#E4E9F0]/70 text-slate-700 hover:bg-[#E4E9F0]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* VIEW 1: VISUAL GALLERY & A–Z ALPHABETICAL DIRECTORY */}
        {viewMode === "index" ? (
          <CatalogueAlphabetIndex
            products={productsList}
            rubriques={rubriquesList}
            selectedFamily={selectedCategory}
            initialRubriqueId={selectedRubriqueId}
            initialExpandSubcategories={expandRubriqueSubs}
            onSelectSubcategory={handleSelectSubcategory}
            onSelectProduct={(p) => setSelectedProduct(p)}
          />
        ) : (
          /* VIEW 2: FULL-WIDTH SEARCH / SUBCATEGORY RESULTS */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setViewMode("index");
                }}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-[#4D7C0F] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Retour à l&apos;index alphabétique A–Z</span>
              </button>

              {searchQuery && (
                <span className="text-xs text-slate-600">
                  Résultats pour <strong>« {searchQuery} »</strong> (
                  {filteredProducts.length})
                </span>
              )}
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 p-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#E7EFE0] text-[#4D7C0F] mx-auto flex items-center justify-center">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {searchQuery
                    ? `Référence « ${searchQuery} » disponible sur commande`
                    : "Aucun équipement trouvé"}
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Notre catalogue physique compte plus de 2 500 références.
                  Demandez le prix et la disponibilité immédiate pour cet
                  équipement par WhatsApp.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <a
                    href={`https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
                      `Bonjour ROBOLAB, je souhaite un devis et la disponibilité pour : ${searchQuery || "un équipement de laboratoire"}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white rounded-full text-xs font-semibold transition-colors shadow-2xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Demander le devis sur WhatsApp</span>
                  </a>
                  <button
                    onClick={() => {
                      resetFilters();
                      setViewMode("index");
                    }}
                    className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Retour à l&apos;Index A–Z
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetails={(p) => setSelectedProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}

export default function CatalogueClient(props: CatalogueClientProps) {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-sm text-slate-500">
          Chargement du catalogue ROBOLAB...
        </div>
      }
    >
      <CatalogueContent {...props} />
    </Suspense>
  );
}
