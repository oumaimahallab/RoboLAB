"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MessageCircle,
  Plus,
  Check,
  ArrowLeft,
  ArrowRight,
  FileCheck,
} from "lucide-react";
import CatalogueAlphabetIndex from "@/components/CatalogueAlphabetIndex";
import CatalogueSmartSearch, {
  buildQuoteProductFromRubrique,
} from "@/components/CatalogueSmartSearch";
import SubcategoryDetailModal from "@/components/SubcategoryDetailModal";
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
  const [productsList, setProductsList] = useState<Product[]>(initialProducts);
  const [categoriesList, setCategoriesList] =
    useState<Category[]>(initialCategories);
  const [rubriquesList, setRubriquesList] =
    useState<CatalogueRubrique[]>(initialRubriques);
  const [modalEntry, setModalEntry] = useState<{
    rubrique: CatalogueRubrique;
    subcategory: string;
  } | null>(null);
  const { refreshTrigger, isAdmin, editMode } = useAdmin();
  const { items: quoteItems, addToQuote, totalItems, openDrawer } = useQuote();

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

  // Filtered subcategories list (for search view — subcategories ARE the products)
  const filteredSubcategories = useMemo(() => {
    const normalize = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    const q = normalize(searchQuery);
    const results: Array<{
      rubrique: CatalogueRubrique;
      subcategory: string;
      image?: string;
      description?: string;
    }> = [];

    for (const rub of rubriquesList) {
      if (selectedCategory !== "all" && rub.familyId !== selectedCategory) {
        continue;
      }
      for (const sub of rub.subcategories) {
        const detail = rub.subcategoryDetails?.[sub];
        if (q) {
          const hay = normalize(
            `${sub} ${rub.name} ${rub.familyLabel} ${detail?.description || ""}`
          );
          if (!hay.includes(q)) continue;
        }
        results.push({
          rubrique: rub,
          subcategory: sub,
          image: detail?.image,
          description: detail?.description,
        });
      }
    }
    return results;
  }, [rubriquesList, selectedCategory, searchQuery]);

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
            <div className="min-w-0">
              <span className="text-xs font-bold uppercase tracking-widest text-[#4D7C0F]">
                Catalogue Matériel &amp; Consommables
              </span>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 mt-1 leading-tight">
                Nos Équipements de Laboratoire
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Parcourez nos {categoriesList.length} familles principales ou
                naviguez par ordre alphabétique A–Z.
              </p>
            </div>

            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
              {/* Smart Search with Instant Suggestions */}
              <div className="w-full sm:w-72 xl:w-80 min-w-0 shrink">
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
                  onSubmitSearch={(q) => {
                    setSearchQuery(q);
                    setViewMode("cards");
                  }}
                />
              </div>

              {/* Multi-Equipment Quote Cart Button */}
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors shrink-0 whitespace-nowrap cursor-pointer"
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

              {isAdmin && editMode && (
                <Link
                  href="/admin/rubriques"
                  className="px-4 py-2.5 rounded-full bg-[#0B1220] hover:bg-slate-800 text-white font-semibold text-xs transition-colors inline-flex items-center gap-1.5 shadow-xs shrink-0 whitespace-nowrap"
                  title="Gérer les sous-catégories dans l'administration"
                >
                  <Plus className="w-4 h-4 text-[#A3E635]" />
                  <span>Gérer Catalogue</span>
                </Link>
              )}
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
          />
        ) : (
          /* VIEW 2: FULL-WIDTH SUBCATEGORY SEARCH RESULTS */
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
                  {filteredSubcategories.length})
                </span>
              )}
            </div>

            {filteredSubcategories.length === 0 ? (
              <div className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 p-10 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#E7EFE0] text-[#4D7C0F] mx-auto flex items-center justify-center">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {searchQuery
                    ? `Référence « ${searchQuery} » disponible sur commande`
                    : "Aucune sous-catégorie trouvée"}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredSubcategories.map((entry, idx) => {
                  const subQuoteProd = buildQuoteProductFromRubrique(
                    entry.rubrique,
                    entry.subcategory
                  );
                  const isSubInQuote = quoteItems.some(
                    (it) => it.product.id === subQuoteProd.id
                  );
                  const hasSubImg = Boolean(entry.image && entry.image.trim());
                  const subWa = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
                    `Bonjour ROBOLAB, je souhaite un devis pour : ${entry.rubrique.name} — ${entry.subcategory}.`
                  )}`;

                  return (
                    <div
                      key={`${entry.rubrique.id}-${entry.subcategory}-${idx}`}
                      onClick={() =>
                        setModalEntry({
                          rubrique: entry.rubrique,
                          subcategory: entry.subcategory,
                        })
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setModalEntry({
                            rubrique: entry.rubrique,
                            subcategory: entry.subcategory,
                          });
                        }
                      }}
                      className="group rounded-2xl bg-white border border-slate-300/60 hover:border-[#4D7C0F]/60 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden cursor-pointer"
                    >
                      {hasSubImg && (
                        <div className="relative aspect-[16/10] w-full bg-white border-b border-slate-100 p-3 flex items-center justify-center overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={entry.image}
                            alt={entry.subcategory}
                            loading="lazy"
                            className="max-h-full max-w-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#4D7C0F]">
                            {entry.rubrique.name} • {entry.rubrique.familyLabel}
                          </span>
                          <h3 className="text-sm font-black text-slate-900 group-hover:text-[#3F6212] transition-colors leading-snug">
                            {entry.subcategory}
                          </h3>
                          {entry.description && (
                            <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                              {entry.description}
                            </p>
                          )}
                        </div>
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToQuote(subQuoteProd, 1, undefined, false);
                            }}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              isSubInQuote
                                ? "bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]"
                                : "bg-[#EEF2F6] hover:bg-[#4D7C0F] text-slate-800 hover:text-white"
                            }`}
                          >
                            {isSubInQuote ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Ajouté au devis</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Ajouter au devis</span>
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setModalEntry({
                                  rubrique: entry.rubrique,
                                  subcategory: entry.subcategory,
                                });
                              }}
                              title="Voir la fiche produit"
                              className="p-2 rounded-xl bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-600 hover:text-[#4D7C0F] transition-colors cursor-pointer"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                            <a
                              href={subWa}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title={`WhatsApp : ${entry.subcategory}`}
                              className="p-2 rounded-xl bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-600 hover:text-[#4D7C0F] transition-colors"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {modalEntry && (
        <SubcategoryDetailModal
          rubrique={modalEntry.rubrique}
          subcategory={modalEntry.subcategory}
          onClose={() => setModalEntry(null)}
        />
      )}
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
