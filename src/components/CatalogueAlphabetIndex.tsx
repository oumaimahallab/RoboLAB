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
  Package
} from "lucide-react";
import { Product } from "@/types";
import { CATALOGUE_RUBRIQUES, CatalogueRubrique } from "@/data/catalogueRubriques";
import { siteConfig } from "@/config/site";

export interface IndexEntry {
  label: string;
  category?: string;
  searchQuery?: string;
  productId?: string;
  rubriqueId?: string;
}

interface CatalogueAlphabetIndexProps {
  products?: Product[];
  selectedFamily?: string;
  initialRubriqueId?: string | null;
  onSelectSubcategory?: (rubrique: CatalogueRubrique, subcategory: string) => void;
  onSelectEntry?: (entry: IndexEntry) => void;
  onClose?: () => void;
  isDropdown?: boolean;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function CatalogueAlphabetIndex({
  products = [],
  selectedFamily = "all",
  initialRubriqueId = null,
  onSelectSubcategory,
  onClose,
  isDropdown = false,
}: CatalogueAlphabetIndexProps) {
  const [selectedLetter, setSelectedLetter] = useState<string>("A");
  const [showAllLetters, setShowAllLetters] = useState<boolean>(false);
  const [activeRubrique, setActiveRubrique] = useState<CatalogueRubrique | null>(() => {
    if (initialRubriqueId) {
      return CATALOGUE_RUBRIQUES.find((r) => r.id === initialRubriqueId) || null;
    }
    return null;
  });
  const [showSubcategories, setShowSubcategories] = useState<boolean>(false);

  // Sync if URL param ?rubrique=... changes
  useEffect(() => {
    if (initialRubriqueId) {
      const found = CATALOGUE_RUBRIQUES.find((r) => r.id === initialRubriqueId);
      if (found) {
        setActiveRubrique(found);
        setSelectedLetter(found.letter);
        setShowSubcategories(false);
      }
    }
  }, [initialRubriqueId]);

  // Filter rubriques by selected main family (if any)
  const filteredRubriques = useMemo(() => {
    if (!selectedFamily || selectedFamily === "all") {
      return CATALOGUE_RUBRIQUES;
    }
    return CATALOGUE_RUBRIQUES.filter((r) => r.familyId === selectedFamily);
  }, [selectedFamily]);

  // Reset active rubrique if family changes and it no longer belongs to that family
  useEffect(() => {
    if (
      activeRubrique &&
      selectedFamily !== "all" &&
      activeRubrique.familyId !== selectedFamily
    ) {
      setActiveRubrique(null);
      setShowSubcategories(false);
    }
  }, [selectedFamily, activeRubrique]);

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
      setSelectedLetter(availableLetters[0]);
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

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#E7EFE0]/50 border border-slate-300/80 hover:border-[#4D7C0F]/50 text-slate-800 text-xs font-bold transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#4D7C0F]" />
                <span>Demander un devis</span>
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
                const subWa = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
                  `Bonjour ROBOLAB, je souhaite un devis pour : ${activeRubrique.name} — ${sub}.`
                )}`;

                return (
                  <div
                    key={`${sub}-${idx}`}
                    className="group p-5 rounded-2xl bg-white border border-slate-300/60 hover:border-[#4D7C0F]/60 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#E7EFE0] text-[#3F6212] text-[11px] font-black shrink-0">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {matchCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EEF2F6] text-slate-700 text-[10px] font-bold">
                            <Package className="w-3 h-3 text-[#4D7C0F]" />
                            {matchCount} fiche{matchCount > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#3F6212] transition-colors leading-snug">
                        {sub}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {activeRubrique.name} • {activeRubrique.familyLabel}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                      {onSelectSubcategory && matchCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => onSelectSubcategory(activeRubrique, sub)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4D7C0F] hover:text-[#3F6212] cursor-pointer"
                        >
                          <span>Voir les fiches</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <Link
                          href={`/contact?sujet=${encodeURIComponent(`${activeRubrique.name} - ${sub}`)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4D7C0F] hover:text-[#3F6212]"
                        >
                          <span>Demander un devis</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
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
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // STEP 1 VIEW: ALPHABETICAL A–Z DIRECTORY OF RUBRIQUES
  // =========================================================================
  return (
    <div
      className={`bg-[#F8FAFC] ${
        isDropdown
          ? "rounded-b-2xl border-x border-b border-slate-300/80 shadow-xl shadow-slate-400/20 px-6 py-7 md:px-10 md:py-8"
          : "rounded-3xl border border-slate-300/60 shadow-xs px-6 py-8 md:px-10 md:py-10"
      }`}
    >
      {/* Top Action Button */}
      <div className="flex justify-center mb-6">
        {isDropdown ? (
          <Link
            href="/catalogue?view=index"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#4D7C0F]/50 hover:border-[#4D7C0F] hover:bg-[#E7EFE0]/60 text-[#4D7C0F] text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>Parcourir tout le catalogue ({CATALOGUE_RUBRIQUES.length} rubriques)</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setShowAllLetters((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              showAllLetters
                ? "bg-[#4D7C0F] border-[#4D7C0F] text-white"
                : "border-[#4D7C0F]/50 hover:border-[#4D7C0F] hover:bg-[#E7EFE0]/60 text-[#4D7C0F]"
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>
              {showAllLetters
                ? `Afficher par lettre (${selectedLetter})`
                : `Afficher toutes les rubriques (${filteredRubriques.length})`}
            </span>
          </button>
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

      {/* 4-Column Directory List with Dotted Separators */}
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

      {/* Subtle Footer Count */}
      <div className="mt-6 pt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>
          {showAllLetters
            ? `Répertoire complet : ${activeEntries.length} rubriques (A–Z)`
            : `Lettre « ${selectedLetter} » : ${activeEntries.length} rubrique(s)`}
        </span>
        <span className="hidden sm:inline text-slate-400">
          Cliquez sur une rubrique pour voir son aperçu et ses catégories
        </span>
      </div>
    </div>
  );
}
