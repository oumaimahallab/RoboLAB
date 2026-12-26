"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { Search, X, Layers, FolderOpen, Package, Plus, Check, Sparkles } from "lucide-react";
import { CATALOGUE_RUBRIQUES, CatalogueRubrique } from "@/data/catalogueRubriques";
import { Product } from "@/types";
import { useQuote } from "@/context/QuoteContext";

interface CatalogueSmartSearchProps {
  products: Product[];
  rubriques?: CatalogueRubrique[];
  value: string;
  onChange: (val: string) => void;
  onSelectRubrique: (rubrique: CatalogueRubrique, autoExpandSubcategories?: boolean) => void;
  onSelectProduct?: (product: Product) => void;
  onSubmitSearch: (query: string) => void;
}

type SuggestionItem =
  | {
      type: "rubrique";
      id: string;
      title: string;
      subtitle: string;
      rubrique: CatalogueRubrique;
    }
  | {
      type: "subcategory";
      id: string;
      title: string;
      subtitle: string;
      rubrique: CatalogueRubrique;
      subcategory: string;
    }
  | {
      type: "product";
      id: string;
      title: string;
      subtitle: string;
      product: Product;
    };

const POPULAR_RUBRIQUE_IDS = [
  "balances",
  "etuves-universelles",
  "ph-metres",
  "centrifugeuses",
  "autoclaves",
  "hottes-chimiques",
];

function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function buildQuoteProductFromRubrique(
  rubrique: CatalogueRubrique,
  subcategory?: string
): Product {
  const cleanSub = subcategory ? subcategory.trim() : "";
  const subDetail = cleanSub ? rubrique.subcategoryDetails?.[cleanSub] : undefined;
  const id = cleanSub
    ? `rub_${rubrique.id}_${normalizeText(cleanSub).replace(/[^a-z0-9]+/g, "_")}`
    : `rub_${rubrique.id}`;
  return {
    id,
    name: cleanSub ? `${rubrique.name} — ${cleanSub}` : rubrique.name,
    slug: rubrique.id,
    brand: "ROBOLAB",
    category: rubrique.familyId,
    categoryLabel: rubrique.familyLabel,
    subcategory: cleanSub || rubrique.name,
    reference: `CAT-${rubrique.letter}-${rubrique.id.slice(0, 6).toUpperCase()}`,
    image: subDetail?.image || rubrique.image,
    shortDescription: subDetail?.description || rubrique.description,
    description: subDetail?.description || rubrique.description,
    specifications: [],
    features: [],
    inStock: true,
    price: "Sur devis",
    applications: [],
  };
}

export default function CatalogueSmartSearch({
  products,
  rubriques = CATALOGUE_RUBRIQUES,
  value,
  onChange,
  onSelectRubrique,
  onSelectProduct,
  onSubmitSearch,
}: CatalogueSmartSearchProps) {
  const { items, addToQuote } = useQuote();
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const popularRubriques = useMemo(() => {
    return POPULAR_RUBRIQUE_IDS.map((id) =>
      rubriques.find((r) => r.id === id)
    ).filter(Boolean) as CatalogueRubrique[];
  }, [rubriques]);

  const suggestions = useMemo<SuggestionItem[]>(() => {
    const q = normalizeText(value);
    if (q.length < 2) return [];

    const results: SuggestionItem[] = [];

    // 1. Match Rubriques A–Z
    for (const r of rubriques) {
      const hay = normalizeText(`${r.name} ${r.familyLabel} ${r.description}`);
      if (hay.includes(q)) {
        results.push({
          type: "rubrique",
          id: `r-${r.id}`,
          title: r.name,
          subtitle: `${r.familyLabel} • ${r.subcategories.length} catégorie${r.subcategories.length > 1 ? "s" : ""}`,
          rubrique: r,
        });
      }
      if (results.length >= 5) break;
    }

    // 2. Match Subcategories across all Rubriques
    let subCount = 0;
    for (const r of rubriques) {
      for (const sub of r.subcategories) {
        if (normalizeText(sub).includes(q)) {
          results.push({
            type: "subcategory",
            id: `s-${r.id}-${sub}`,
            title: sub,
            subtitle: `${r.name} • ${r.familyLabel}`,
            rubrique: r,
            subcategory: sub,
          });
          subCount++;
          if (subCount >= 6) break;
        }
      }
      if (subCount >= 6) break;
    }

    // 3. Match live products from Admin DB
    let prodCount = 0;
    for (const p of products) {
      const hay = normalizeText(`${p.name} ${p.brand} ${p.reference} ${p.subcategory || ""}`);
      if (hay.includes(q)) {
        results.push({
          type: "product",
          id: `p-${p.id}`,
          title: p.name,
          subtitle: `${p.brand} • Réf. ${p.reference}`,
          product: p,
        });
        prodCount++;
        if (prodCount >= 4) break;
      }
    }

    return results;
  }, [value, products, rubriques]);

  // Reset keyboard highlight when query changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHighlightedIdx(-1);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [value]);

  const isInQuote = (id: string) => items.some((it) => it.product.id === id);

  const handleSelectSuggestion = (item: SuggestionItem) => {
    setIsOpen(false);
    if (item.type === "rubrique") {
      onChange("");
      onSelectRubrique(item.rubrique, false);
    } else if (item.type === "subcategory") {
      onChange("");
      onSelectRubrique(item.rubrique, true);
    } else if (item.type === "product") {
      if (onSelectProduct) {
        onSelectProduct(item.product);
      } else {
        onSubmitSearch(item.product.name);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx((prev) => Math.max(prev - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIdx >= 0 && suggestions[highlightedIdx]) {
        handleSelectSuggestion(suggestions[highlightedIdx]);
      } else if (value.trim()) {
        setIsOpen(false);
        onSubmitSearch(value.trim());
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleQuickAdd = (e: React.MouseEvent, item: SuggestionItem) => {
    e.stopPropagation();
    if (item.type === "rubrique") {
      addToQuote(buildQuoteProductFromRubrique(item.rubrique), 1, undefined, false);
    } else if (item.type === "subcategory") {
      addToQuote(
        buildQuoteProductFromRubrique(item.rubrique, item.subcategory),
        1,
        undefined,
        false
      );
    } else {
      addToQuote(item.product, 1, undefined, false);
    }
  };

  const getQuoteItemId = (item: SuggestionItem) => {
    if (item.type === "rubrique") return buildQuoteProductFromRubrique(item.rubrique).id;
    if (item.type === "subcategory")
      return buildQuoteProductFromRubrique(item.rubrique, item.subcategory).id;
    return item.product.id;
  };

  return (
    <div ref={containerRef} className="relative w-full sm:w-80 lg:w-96">
      <div className="relative">
        <input
          type="text"
          placeholder="Recherche rapide (ex: Balances, Memmert, -86°C, pH)..."
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="w-full pl-9 pr-9 py-2.5 text-xs bg-white border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] text-slate-800 placeholder:text-slate-400"
        />
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setIsOpen(false);
            }}
            className="absolute right-2.5 top-2 p-0.5 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
            aria-label="Effacer la recherche"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Instant Smart Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute right-0 left-0 mt-2 bg-white rounded-2xl border border-slate-300/80 shadow-xl shadow-slate-400/20 z-50 overflow-hidden">
          {value.trim().length < 2 ? (
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <Sparkles className="w-3.5 h-3.5 text-[#4D7C0F]" />
                <span>Recherches fréquentes</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {popularRubriques.map((rub) => (
                  <button
                    key={rub.id}
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onSelectRubrique(rub, false);
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-700 hover:text-[#3F6212] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    {rub.name}
                  </button>
                ))}
              </div>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="p-5 text-center space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Aucune suggestion directe pour « {value} »
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onSubmitSearch(value.trim());
                }}
                className="text-xs font-bold text-[#4D7C0F] hover:underline cursor-pointer"
              >
                Lancer la recherche globale →
              </button>
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {suggestions.map((item, idx) => {
                const added = isInQuote(getQuoteItemId(item));
                const isHighlighted = idx === highlightedIdx;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectSuggestion(item)}
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    className={`px-4 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isHighlighted ? "bg-[#E7EFE0]/50" : "hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#EEF2F6] flex items-center justify-center shrink-0">
                        {item.type === "rubrique" && (
                          <Layers className="w-4 h-4 text-[#4D7C0F]" />
                        )}
                        {item.type === "subcategory" && (
                          <FolderOpen className="w-4 h-4 text-[#4D7C0F]" />
                        )}
                        {item.type === "product" && (
                          <Package className="w-4 h-4 text-slate-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, item)}
                      className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                        added
                          ? "bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]"
                          : "bg-[#EEF2F6] hover:bg-[#4D7C0F] text-slate-700 hover:text-white"
                      }`}
                      title="Ajouter au panier de devis"
                    >
                      {added ? (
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
                );
              })}

              <div className="px-4 py-2 bg-[#F8FAFC] flex items-center justify-between text-[11px] text-slate-500">
                <span>{suggestions.length} suggestion(s) instantanée(s)</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onSubmitSearch(value.trim());
                  }}
                  className="font-bold text-[#4D7C0F] hover:underline cursor-pointer"
                >
                  Voir tous les résultats →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
