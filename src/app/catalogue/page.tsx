"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  SlidersHorizontal,
  ChevronDown,
  MessageCircle,
  Plus,
  LayoutGrid,
  ListTree
} from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import ProductModal from "@/components/ProductModal";
import CatalogueAlphabetIndex from "@/components/CatalogueAlphabetIndex";
import { IndexEntry } from "@/data/alphabeticalIndex";
import { Product, Category } from "@/types";
import { siteConfig } from "@/config/site";
import { useAdmin } from "@/context/AdminContext";

function CatalogueContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("categorie") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialViewParam = searchParams.get("view");

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [viewMode, setViewMode] = useState<"index" | "cards">(
    initialViewParam === "index"
      ? "index"
      : initialSearch || initialCategory !== "all"
      ? "cards"
      : "index"
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [productsList, setProductsList] = useState<Product[]>(PRODUCTS);
  const [categoriesList, setCategoriesList] = useState<Category[]>(CATEGORIES);
  const { refreshTrigger, isAdmin, editMode, setEditingProduct } = useAdmin();

  // Load dynamic products from live store
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          setProductsList(data.products);
          if (data.categories) setCategoriesList(data.categories);
        }
      })
      .catch((err) => console.error("Erreur chargement catalogue:", err));
  }, [refreshTrigger]);

  // Sync state if URL search params change
  useEffect(() => {
    const cat = searchParams.get("categorie");
    const q = searchParams.get("search");
    const v = searchParams.get("view");

    if (v === "index") {
      setViewMode("index");
    } else if (q || (cat && cat !== "all")) {
      if (cat) setSelectedCategory(cat);
      if (q) setSearchQuery(q);
      setViewMode("cards");
    }
  }, [searchParams]);

  // Extract all unique brands
  const brands = useMemo(() => {
    const set = new Set<string>();
    productsList.forEach((p) => set.add(p.brand));
    return Array.from(set);
  }, [productsList]);

  // Filtered products list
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
        const matchesSubcat = (product.subcategory || "").toLowerCase().includes(query);
        const matchesCat = (product.categoryLabel || "").toLowerCase().includes(query);
        if (!matchesName && !matchesRef && !matchesBrand && !matchesSubcat && !matchesCat) {
          return false;
        }
      }
      if (selectedBrand !== "all" && product.brand !== selectedBrand) {
        return false;
      }
      return true;
    });
  }, [productsList, selectedCategory, searchQuery, selectedBrand]);

  const resetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
    setSelectedBrand("all");
  };

  const handleSelectIndexEntry = (entry: IndexEntry) => {
    if (entry.productId) {
      const found = productsList.find((p) => p.id === entry.productId);
      if (found) {
        setSelectedProduct(found);
        return;
      }
    }
    setSelectedCategory("all");
    setSelectedBrand("all");
    setSearchQuery(entry.searchQuery || entry.label);
    setViewMode("cards");
  };

  const hasActiveFilters =
    selectedCategory !== "all" || searchQuery !== "" || selectedBrand !== "all";

  return (
    <div className="bg-[#EEF2F6] min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header + View Mode Switcher */}
        <div className="bg-[#F8FAFC] rounded-3xl p-6 md:p-8 border border-slate-300/60 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#4D7C0F]">
                Catalogue Matériel & Consommables
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
                Nos Équipements de Laboratoire
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Parcourez notre répertoire alphabétique A–Z ou filtrez directement nos équipements en stock.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* View Mode Toggle: Index A-Z vs Cartes Produits */}
              <div className="inline-flex items-center p-1 rounded-full bg-[#E4E9F0] border border-slate-300/70">
                <button
                  type="button"
                  onClick={() => setViewMode("index")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === "index"
                      ? "bg-[#4D7C0F] text-white shadow-2xs"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  <ListTree className="w-3.5 h-3.5" />
                  <span>Index A–Z</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-[#4D7C0F] text-white shadow-2xs"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Fiches ({productsList.length})</span>
                </button>
              </div>

              {isAdmin && editMode && (
                <button
                  type="button"
                  onClick={() =>
                    setEditingProduct({
                      name: "",
                      reference: "",
                      brand: "Ohaus",
                      category: selectedCategory !== "all" ? selectedCategory : "balances",
                      categoryLabel:
                        categoriesList.find((c) => c.id === selectedCategory)?.name ||
                        "Balances & Pesage de Précision",
                      subcategory: "Général",
                      price: "Sur devis",
                      inStock: true,
                      image: "",
                      shortDescription: "",
                      description: "",
                      specifications: [
                        { name: "Portée max", value: "" },
                        { name: "Précision", value: "" }
                      ],
                      features: ["Conforme ISO / BPF"],
                      applications: ["Contrôle Qualité"]
                    })
                  }
                  className="px-4 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                  title="Ajouter directement un produit dans ce catalogue"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter un Produit</span>
                </button>
              )}

              {/* Quick search input */}
              <div className="w-full sm:w-64 relative">
                <input
                  type="text"
                  placeholder="Rechercher équipement, réf..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim() && viewMode === "index") {
                      setViewMode("cards");
                    }
                  }}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {/* Quick horizontal category pills */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 border-t border-slate-200/80 mt-5 no-scrollbar">
            <button
              onClick={() => {
                setSelectedCategory("all");
                setViewMode("cards");
              }}
              className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                viewMode === "cards" && selectedCategory === "all"
                  ? "bg-[#4D7C0F] text-white shadow-2xs"
                  : "bg-[#E4E9F0]/70 text-slate-700 hover:bg-[#E4E9F0]"
              }`}
            >
              Tous les produits ({productsList.length})
            </button>
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setViewMode("cards");
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                  viewMode === "cards" && selectedCategory === cat.id
                    ? "bg-[#4D7C0F] text-white shadow-2xs"
                    : "bg-[#E4E9F0]/70 text-slate-700 hover:bg-[#E4E9F0]"
                }`}
              >
                {cat.name.split("&")[0]}
              </button>
            ))}
          </div>
        </div>

        {/* VIEW 1: A–Z ALPHABETICAL DIRECTORY (Matching User's Reference Screenshot) */}
        {viewMode === "index" ? (
          <CatalogueAlphabetIndex
            products={productsList}
            onSelectEntry={handleSelectIndexEntry}
          />
        ) : (
          /* VIEW 2: FILTERABLE PRODUCT CARDS GRID */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Mobile filter toggle */}
            <div className="lg:hidden col-span-1">
              <button
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="w-full py-3 px-4 bg-[#F8FAFC] border border-slate-300/80 rounded-xl font-bold text-xs text-slate-800 flex items-center justify-between shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#4D7C0F]" />
                  <span>Filtrer par marque ({filteredProducts.length} résultats)</span>
                </div>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Sidebar */}
            <aside
              className={`col-span-1 lg:block ${
                mobileFilterOpen ? "block" : "hidden"
              } space-y-6`}
            >
              <div className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-300/60 shadow-2xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <Filter className="w-4 h-4 text-[#4D7C0F]" />
                    <span>Filtrer par Marque</span>
                  </div>
                  {hasActiveFilters && (
                    <button
                      onClick={resetFilters}
                      className="text-[11px] font-semibold text-[#4D7C0F] hover:underline cursor-pointer"
                    >
                      Effacer
                    </button>
                  )}
                </div>

                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                >
                  <option value="all">Toutes les marques ({brands.length})</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              {/* Direct WhatsApp Box - Soft & Professional */}
              <div className="bg-[#F8FAFC] rounded-2xl p-5 border border-slate-300/60 shadow-2xs space-y-3">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8] text-[10px] font-semibold uppercase tracking-wider">
                  Besoin d&apos;aide ?
                </span>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  Vous cherchez une référence précise ?
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Envoyez-nous la référence ou la photo de votre matériel, nous vous répondons immédiatement.
                </p>
                <a
                  href={`https://wa.me/${siteConfig.contact.whatsapp}?text=Bonjour%20Robolab,%20je%20cherche%20une%20reference%20specifique`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold rounded-xl transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp : {siteConfig.contact.whatsappDisplay}</span>
                </a>
              </div>
            </aside>

            {/* Main Products Grid */}
            <main className="col-span-1 lg:col-span-3 space-y-6">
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
                    Notre catalogue physique compte plus de 2 500 références. Demandez le prix et la disponibilité immédiate pour cet équipement par WhatsApp.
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenDetails={(p) => setSelectedProduct(p)}
                    />
                  ))}
                </div>
              )}
            </main>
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

export default function CataloguePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Chargement du catalogue ROBOLAB...</div>}>
      <CatalogueContent />
    </Suspense>
  );
}
