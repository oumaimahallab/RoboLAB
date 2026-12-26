"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Eye,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Layers,
  MessageCircle,
  ArrowRight,
  Package,
  Plus,
  Check,
  LayoutGrid,
  List
} from "lucide-react";
import { Product } from "@/types";
import {
  CATALOGUE_RUBRIQUES,
  CatalogueRubrique,
  LabSectorId,
  rubriqueMatchesSector
} from "@/data/catalogueRubriques";
import { siteConfig } from "@/config/site";
import { useQuote } from "@/context/QuoteContext";
import ProductCard from "@/components/ProductCard";
import { buildQuoteProductFromRubrique } from "@/components/CatalogueSmartSearch";

export interface IndexEntry {
  label: string;
  category?: string;
  searchQuery?: string;
  productId?: string;
  rubriqueId?: string;
}

interface CatalogueAlphabetIndexProps {
  products?: Product[];
  rubriques?: CatalogueRubrique[];
  selectedFamily?: string;
  selectedSector?: LabSectorId | "all";
  initialRubriqueId?: string | null;
  initialExpandSubcategories?: boolean;
  onSelectSubcategory?: (rubrique: CatalogueRubrique, subcategory: string) => void;
  onSelectProduct?: (product: Product) => void;
  onSelectEntry?: (entry: IndexEntry) => void;
  onClose?: () => void;
  isDropdown?: boolean;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function CatalogueAlphabetIndex({
  products = [],
  rubriques,
  selectedFamily = "all",
  selectedSector = "all",
  initialRubriqueId = null,
  initialExpandSubcategories = false,
  onSelectSubcategory,
  onSelectProduct,
  onClose,
  isDropdown = false,
}: CatalogueAlphabetIndexProps) {
  const { items: quoteItems, addToQuote } = useQuote();
  const [fetchedRubriques, setFetchedRubriques] = useState<CatalogueRubrique[]>(CATALOGUE_RUBRIQUES);
  const allRubriques = rubriques && rubriques.length > 0 ? rubriques : fetchedRubriques;

  useEffect(() => {
    if (rubriques && rubriques.length > 0) return;
    fetch("/api/rubriques")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.rubriques) && data.rubriques.length > 0) {
          setFetchedRubriques(data.rubriques);
        }
      })
      .catch(() => {});
  }, [rubriques]);

  const [displayMode, setDisplayMode] = useState<"gallery" | "list">("gallery");
  const [hoveredRubrique, setHoveredRubrique] = useState<CatalogueRubrique | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<string>("A");
  const [showAllLetters, setShowAllLetters] = useState<boolean>(false);
  const [activeRubrique, setActiveRubrique] = useState<CatalogueRubrique | null>(() => {
    if (initialRubriqueId) {
      return allRubriques.find((r) => r.id === initialRubriqueId) || null;
    }
    return null;
  });
  const [showSubcategories, setShowSubcategories] = useState<boolean>(initialExpandSubcategories);

  // Sync if URL param ?rubrique=... or live rubriques list updates
  useEffect(() => {
    if (!initialRubriqueId) return;
    const timer = window.setTimeout(() => {
      const found = allRubriques.find((r) => r.id === initialRubriqueId);
      if (found) {
        setActiveRubrique(found);
        setSelectedLetter(found.letter);
        setShowSubcategories(initialExpandSubcategories);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialRubriqueId, initialExpandSubcategories, allRubriques]);

  // Filter rubriques by selected main family AND selected lab sector
  const filteredRubriques = useMemo(() => {
    return allRubriques.filter((r) => {
      const matchesFamily = !selectedFamily || selectedFamily === "all" || r.familyId === selectedFamily;
      const matchesSector = rubriqueMatchesSector(r.id, selectedSector);
      return matchesFamily && matchesSector;
    });
  }, [allRubriques, selectedFamily, selectedSector]);

  // When a family or sector filter is activated, show all matching rubriques immediately
  useEffect(() => {
    if (isDropdown) return;
    const timer = window.setTimeout(() => {
      setShowAllLetters(selectedFamily !== "all" || selectedSector !== "all");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedFamily, selectedSector, isDropdown]);

  // Reset active rubrique if family or sector changes and it no longer matches
  useEffect(() => {
    if (
      activeRubrique &&
      ((selectedFamily !== "all" && activeRubrique.familyId !== selectedFamily) ||
        !rubriqueMatchesSector(activeRubrique.id, selectedSector))
    ) {
      const timer = window.setTimeout(() => {
        setActiveRubrique(null);
        setShowSubcategories(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [selectedFamily, selectedSector, activeRubrique]);

  // Group rubriques alphabetically by letter
  const groupedByLetter = useMemo(() => {
    const map = new Map<string, CatalogueRubrique[]>();
    filteredRubriques.forEach((r) => {
      const letter = r.letter.toUpperCase();
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(r);
    });
    map.forEach((items, letter) => {
      items.sort((a, b) => a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
      map.set(letter, items);
    });
    return map;
  }, [filteredRubriques]);

  const availableLetters = useMemo(() => {
    return ALPHABET.filter((l) => (groupedByLetter.get(l)?.length || 0) > 0);
  }, [groupedByLetter]);

  // Ensure selectedLetter always points to an available letter
  useEffect(() => {
    if (availableLetters.length > 0 && !availableLetters.includes(selectedLetter)) {
      const timer = window.setTimeout(() => {
        setSelectedLetter(availableLetters[0]);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [availableLetters, selectedLetter]);

  const activeEntries = useMemo(() => {
    if (showAllLetters) {
      return availableLetters.flatMap((l) => groupedByLetter.get(l) || []);
    }
    return groupedByLetter.get(selectedLetter) || [];
  }, [groupedByLetter, selectedLetter, showAllLetters, availableLetters]);

  // Split entries into up to 4 balanced vertical columns
  const columns = useMemo(() => {
    const numCols = 4;
    const perCol = Math.ceil(activeEntries.length / numCols);
    const cols: CatalogueRubrique[][] = [[], [], [], []];
    activeEntries.forEach((item, idx) => {
      const colIdx = Math.min(Math.floor(idx / Math.max(perCol, 1)), numCols - 1);
      cols[colIdx].push(item);
    });
    return cols;
  }, [activeEntries]);

  const handleOpenRubrique = (rubrique: CatalogueRubrique) => {
    setActiveRubrique(rubrique);
    setShowSubcategories(false);
  };

  // Count matching products in DB for a given subcategory or rubrique
  const countMatchingProducts = (keyword: string) => {
    const q = keyword.toLowerCase().trim();
    if (!q) return 0;
    const tokens = q
      .replace(/[—–-]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !["pour", "les", "des", "avec", "par"].includes(t));
    if (tokens.length === 0) return 0;
    return products.filter((p) => {
      const hay = `${p.name} ${p.brand} ${p.subcategory || ""} ${p.categoryLabel || ""}`.toLowerCase();
      return tokens.some((t) => hay.includes(t));
    }).length;
  };

  // =========================================================================
  // STEP 2 & 3 VIEW: RUBRIQUE GENERAL OVERVIEW + "VOIR PLUS" SUBCATEGORIES
  // =========================================================================
  if (!isDropdown && activeRubrique) {
    const whatsappHref = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
      `Bonjour ROBOLAB, je souhaite obtenir un devis / des informations pour la gamme : ${activeRubrique.name}.`
    )}`;
    const rubriqueQuoteProduct = buildQuoteProductFromRubrique(activeRubrique);
    const isRubriqueInQuote = quoteItems.some((it) => it.product.id === rubriqueQuoteProduct.id);

    return (
      <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300/60 shadow-xs p-6 md:p-10 space-y-8">
        {/* Top Breadcrumb / Back Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
          <button
            type="button"
            onClick={() => {
              setActiveRubrique(null);
              setShowSubcategories(false);
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-[#4D7C0F] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l&apos;index alphabétique ({activeRubrique.letter})</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] text-[11px] font-bold">
            <Layers className="w-3.5 h-3.5" />
            {activeRubrique.familyLabel}
          </span>
        </div>

        {/* GENERAL RUBRIQUE PREVIEW CARD (Image Générale + Bouton "Voir plus") */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: General Illustrative Image */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#E4E9F0] border border-slate-300/70 shadow-sm">
              <img
                src={activeRubrique.image}
                alt={activeRubrique.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-slate-200 text-[11px] font-bold text-slate-800 shadow-2xs">
                Lettre {activeRubrique.letter}
              </div>
            </div>
          </div>

          {/* Right: Title, Overview & "Voir plus" CTA */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4D7C0F]">
                Rubrique Catalogue
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
                {activeRubrique.name}
              </h2>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {activeRubrique.description}
            </p>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
              <span>
                {activeRubrique.subcategories.length}{" "}
                {activeRubrique.subcategories.length > 1
                  ? "catégories disponibles dans cette gamme"
                  : "catégorie disponible dans cette gamme"}
              </span>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSubcategories((prev) => !prev)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <span>
                  {showSubcategories
                    ? "Masquer les catégories"
                    : `Voir plus (${activeRubrique.subcategories.length} catégories)`}
                </span>
                {showSubcategories ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => addToQuote(rubriqueQuoteProduct, 1, undefined, false)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  isRubriqueInQuote
                    ? "bg-[#E7EFE0] border-[#C8DAB8] text-[#3F6212]"
                    : "bg-white hover:bg-[#E7EFE0]/60 border-slate-300/80 hover:border-[#4D7C0F]/50 text-slate-800"
                }`}
              >
                {isRubriqueInQuote ? (
                  <>
                    <Check className="w-4 h-4 text-[#4D7C0F]" />
                    <span>Ajouté au devis</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-[#4D7C0F]" />
                    <span>Ajouter au devis</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white hover:bg-[#E7EFE0]/50 border border-slate-300/80 hover:border-[#4D7C0F]/50 text-slate-700 text-xs font-semibold transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#4D7C0F]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* EXPANDED SUBCATEGORIES GRID (Revealed after clicking "Voir plus") */}
        {showSubcategories && (
          <div className="pt-6 border-t border-slate-200/80 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                Catégories de {activeRubrique.name}
              </h3>
              <span className="text-xs text-slate-500">
                Sélectionnez une catégorie pour consulter les fiches ou demander un devis
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeRubrique.subcategories.map((sub, idx) => {
                const matchCount = countMatchingProducts(sub);
                const subDetail = activeRubrique.subcategoryDetails?.[sub];
                const hasSubImage = Boolean(subDetail?.image && subDetail.image.trim());
                const subQuoteProd = buildQuoteProductFromRubrique(activeRubrique, sub);
                const isSubInQuote = quoteItems.some((it) => it.product.id === subQuoteProd.id);
                const subWa = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
                  `Bonjour ROBOLAB, je souhaite un devis pour : ${activeRubrique.name} — ${sub}.`
                )}`;

                return (
                  <div
                    key={`${sub}-${idx}`}
                    className="group rounded-2xl bg-white border border-slate-300/60 hover:border-[#4D7C0F]/60 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between overflow-hidden"
                  >
                    {/* Conditional Subcategory Image — ONLY rendered when an image is uploaded */}
                    {hasSubImage && (
                      <div className="relative aspect-[16/10] w-full bg-white border-b border-slate-100 p-3 flex items-center justify-center overflow-hidden">
                        <img
                          src={subDetail!.image}
                          alt={sub}
                          loading="lazy"
                          className="max-h-full max-w-full w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#E7EFE0]/95 text-[#3F6212] text-[11px] font-black shadow-2xs">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                      </div>
                    )}

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          {!hasSubImage && (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#E7EFE0] text-[#3F6212] text-[11px] font-black shrink-0">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                          )}
                          {matchCount > 0 && (
                            <button
                              type="button"
                              onClick={() => onSelectSubcategory && onSelectSubcategory(activeRubrique, sub)}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-700 hover:text-[#3F6212] text-[10px] font-bold transition-colors cursor-pointer ml-auto"
                            >
                              <Package className="w-3 h-3 text-[#4D7C0F]" />
                              {matchCount} fiche{matchCount > 1 ? "s" : ""}
                            </button>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#3F6212] transition-colors leading-snug">
                          {sub}
                        </h4>
                        {subDetail?.description ? (
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {subDetail.description}
                          </p>
                        ) : (
                          <p className="text-[11px] text-slate-500">
                            {activeRubrique.name} • {activeRubrique.familyLabel}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => addToQuote(subQuoteProd, 1, undefined, false)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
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
                          {onSelectSubcategory && matchCount > 0 && (
                            <button
                              type="button"
                              onClick={() => onSelectSubcategory(activeRubrique, sub)}
                              title="Voir les fiches"
                              className="p-1.5 rounded-lg bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-600 hover:text-[#4D7C0F] transition-colors cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <a
                            href={subWa}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={`WhatsApp : ${sub}`}
                            className="p-1.5 rounded-lg bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-600 hover:text-[#4D7C0F] transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LINKED PRODUCTS IN THIS RUBRIQUE (shown only after clicking "Voir plus") */}
        {showSubcategories && (() => {
          const rubNameLower = activeRubrique.name.toLowerCase();
          const rubWord =
            rubNameLower.split(/[\s,/()-]+/).find((w) => w.length >= 4) ||
            rubNameLower;
          const rubriqueProducts = products.filter((p) => {
            if (p.rubriqueId && p.rubriqueId === activeRubrique.id) return true;
            const hay = `${p.name} ${p.subcategory || ""}`.toLowerCase();
            return rubWord.length >= 4 && hay.includes(rubWord);
          });

          if (rubriqueProducts.length === 0) return null;

          return (
            <div className="pt-6 border-t border-slate-200/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#4D7C0F]" />
                  <span>
                    Produits — {activeRubrique.name} ({rubriqueProducts.length})
                  </span>
                </h3>
                <span className="text-xs text-slate-500">
                  Cliquez sur un produit pour voir la fiche technique ou demander un devis
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {rubriqueProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onOpenDetails={(p) => onSelectProduct && onSelectProduct(p)}
                  />
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  // =========================================================================
  // STEP 1 VIEW: VISUAL GALLERY OR ALPHABETICAL A–Z DIRECTORY OF RUBRIQUES
  // =========================================================================
  const effectiveDisplayMode = isDropdown ? "list" : displayMode;

  return (
    <div
      className={`bg-[#F8FAFC] ${
        isDropdown
          ? "rounded-b-2xl border-x border-b border-slate-300/80 shadow-xl shadow-slate-400/20 px-6 py-7 md:px-10 md:py-8"
          : "rounded-3xl border border-slate-300/60 shadow-xs px-6 py-8 md:px-10 md:py-10"
      }`}
    >
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        {isDropdown ? (
          <div className="w-full flex justify-center">
            <Link
              href="/catalogue?view=index"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#4D7C0F]/50 hover:border-[#4D7C0F] hover:bg-[#E7EFE0]/60 text-[#4D7C0F] text-xs font-bold uppercase tracking-wider transition-all"
            >
              <Eye className="w-4 h-4" />
              <span>Parcourir tout le catalogue ({allRubriques.length} rubriques)</span>
            </Link>
          </div>
        ) : (
          <>
            {/* Left: Show All vs By Letter */}
            <button
              type="button"
              onClick={() => setShowAllLetters((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-5 py-2 rounded-full border text-xs font-bold transition-all cursor-pointer ${
                showAllLetters
                  ? "bg-[#4D7C0F] border-[#4D7C0F] text-white shadow-2xs"
                  : "bg-white border-slate-300/80 hover:border-[#4D7C0F] hover:bg-[#E7EFE0]/60 text-slate-700 hover:text-[#3F6212]"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>
                {showAllLetters
                  ? `Afficher par lettre (${selectedLetter})`
                  : `Tout afficher (${filteredRubriques.length})`}
              </span>
            </button>

            {/* Right: Sleek Visual Gallery vs A–Z List Toggle */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#E4E9F0] border border-slate-300/70">
              <button
                type="button"
                onClick={() => setDisplayMode("gallery")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  effectiveDisplayMode === "gallery"
                    ? "bg-[#4D7C0F] text-white shadow-2xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Galerie visuelle</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode("list")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  effectiveDisplayMode === "list"
                    ? "bg-[#4D7C0F] text-white shadow-2xs"
                    : "text-slate-700 hover:text-slate-900"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Liste A–Z</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Alphabet Selector Bar with Green Active Circle */}
      <div className="flex flex-wrap items-center justify-center gap-y-2 mb-8 pb-4 border-b border-slate-200/80">
        {availableLetters.map((letter, idx) => {
          const isActive = !showAllLetters && selectedLetter === letter;
          return (
            <React.Fragment key={letter}>
              <button
                type="button"
                onClick={() => {
                  setShowAllLetters(false);
                  setSelectedLetter(letter);
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#4D7C0F] text-white shadow-xs scale-105"
                    : "text-slate-700 hover:text-[#4D7C0F] hover:bg-[#E7EFE0]/70"
                }`}
              >
                {letter}
              </button>
              {idx < availableLetters.length - 1 && (
                <span className="text-slate-300 text-xs mx-0.5 select-none">-</span>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* EMPTY STATE IF COMBINED FILTERS HAVE 0 MATCHES */}
      {activeEntries.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">
            Aucune rubrique ne correspond à cette combinaison Famille + Métier.
          </p>
          <p className="text-xs text-slate-500">
            Essayez de sélectionner « Toutes les familles » ou un autre secteur.
          </p>
        </div>
      ) : effectiveDisplayMode === "gallery" ? (
        /* VISUAL GALLERY MODE — Modern Photo Cards with Instant "+ Devis" & "Voir plus" */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {activeEntries.map((rubrique) => {
            const rubQuoteProd = buildQuoteProductFromRubrique(rubrique);
            const inQuote = quoteItems.some((it) => it.product.id === rubQuoteProd.id);

            return (
              <div
                key={rubrique.id}
                onClick={() => handleOpenRubrique(rubrique)}
                className="group bg-white rounded-2xl border border-slate-300/60 hover:border-[#4D7C0F]/60 shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Card Visual Header */}
                <div className="relative aspect-[16/10] w-full bg-[#E4E9F0] overflow-hidden">
                  <img
                    src={rubrique.image}
                    alt={rubrique.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-xs border border-slate-200/80 text-[10px] font-bold text-slate-700 shadow-2xs">
                    {rubrique.familyLabel}
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-bold">
                    {rubrique.subcategories.length} catégorie{rubrique.subcategories.length > 1 ? "s" : ""}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 group-hover:text-[#3F6212] transition-colors leading-snug">
                      {rubrique.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {rubrique.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#4D7C0F] group-hover:translate-x-0.5 transition-transform">
                      <span>Voir plus</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToQuote(rubQuoteProd, 1, undefined, false);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        inQuote
                          ? "bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]"
                          : "bg-[#EEF2F6] hover:bg-[#4D7C0F] text-slate-700 hover:text-white"
                      }`}
                      title="Ajouter cette gamme au devis"
                    >
                      {inQuote ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Ajouté</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>Devis</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* COMPACT 4-COLUMN A–Z DIRECTORY LIST WITH LIVE HOVER PREVIEW */
        <div className="space-y-5">
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-1 ${
              showAllLetters ? "max-h-[540px] overflow-y-auto pr-2" : ""
            }`}
          >
            {columns.map((col, colIdx) => (
              <ul key={colIdx} className="space-y-0">
                {col.map((rubrique) => (
                  <li
                    key={rubrique.id}
                    className="border-b border-dotted border-slate-300/90"
                  >
                    {isDropdown ? (
                      <Link
                        href={`/catalogue?rubrique=${rubrique.id}`}
                        onClick={onClose}
                        className="py-2.5 text-[13px] text-slate-700 hover:text-[#4D7C0F] hover:pl-1 transition-all flex items-center justify-between gap-2"
                      >
                        <span className="leading-snug font-medium">{rubrique.name}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          ({rubrique.subcategories.length})
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenRubrique(rubrique)}
                        onMouseEnter={() => setHoveredRubrique(rubrique)}
                        className="w-full text-left py-2.5 text-[13px] text-slate-700 hover:text-[#4D7C0F] hover:pl-1 transition-all flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <span className="leading-snug font-medium">{rubrique.name}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          ({rubrique.subcategories.length})
                        </span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ))}
          </div>

          {/* Live Hover Preview Strip in A–Z List Mode */}
          {!isDropdown && hoveredRubrique && (
            <div className="hidden md:flex items-center gap-4 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs transition-all">
              <img
                src={hoveredRubrique.image}
                alt={hoveredRubrique.name}
                className="w-20 h-14 rounded-xl object-cover shrink-0 border border-slate-200"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-slate-900">
                    {hoveredRubrique.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#E7EFE0] text-[#3F6212] text-[10px] font-bold">
                    {hoveredRubrique.familyLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">
                  {hoveredRubrique.description}
                </p>
              </div>
              <span className="text-[11px] font-bold text-[#4D7C0F] shrink-0 pr-2">
                {hoveredRubrique.subcategories.length} catégorie{hoveredRubrique.subcategories.length > 1 ? "s" : ""} →
              </span>
            </div>
          )}
        </div>
      )}

      {/* Subtle Footer Count */}
      <div className="mt-6 pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          {showAllLetters
            ? `Affichage complet : ${activeEntries.length} rubrique(s)`
            : `Lettre « ${selectedLetter} » : ${activeEntries.length} rubrique(s)`}
        </span>
        <span className="hidden sm:inline text-slate-400">
          Cliquez sur une rubrique pour voir ses catégories ou l&apos;ajouter au devis
        </span>
      </div>
    </div>
  );
}
