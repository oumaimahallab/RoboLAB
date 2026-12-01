"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { ALPHABETICAL_LAB_INDEX, IndexEntry } from "@/data/alphabeticalIndex";
import { Product } from "@/types";

interface CatalogueAlphabetIndexProps {
  products?: Product[];
  onSelectEntry?: (entry: IndexEntry) => void;
  onClose?: () => void;
  isDropdown?: boolean;
}

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function getNormalizedFirstLetter(text: string): string {
  const clean = text
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  const match = clean.match(/[A-Z]/);
  return match ? match[0] : "A";
}

export default function CatalogueAlphabetIndex({
  products = [],
  onSelectEntry,
  onClose,
  isDropdown = false,
}: CatalogueAlphabetIndexProps) {
  const [selectedLetter, setSelectedLetter] = useState<string>("A");
  const [showAllLetters, setShowAllLetters] = useState<boolean>(false);

  // Merge static comprehensive laboratory rubriques + live products from DB
  const groupedByLetter = useMemo(() => {
    const map = new Map<string, IndexEntry[]>();
    const seenLabels = new Set<string>();

    const addEntry = (entry: IndexEntry) => {
      const key = entry.label.trim().toLowerCase();
      if (seenLabels.has(key)) return;
      seenLabels.add(key);

      const letter = getNormalizedFirstLetter(entry.label);
      if (!map.has(letter)) map.set(letter, []);
      map.get(letter)!.push(entry);
    };

    // Add curated A–Z rubriques first
    ALPHABETICAL_LAB_INDEX.forEach(addEntry);

    // Add live products from database (so Admin CRUD products appear automatically)
    products.forEach((p) => {
      addEntry({
        label: p.name,
        category: p.category,
        searchQuery: p.name,
        productId: p.id,
      });
    });

    // Sort entries alphabetically in French within each letter
    map.forEach((entries, letter) => {
      entries.sort((a, b) => a.label.localeCompare(b.label, "fr", { sensitivity: "base" }));
      map.set(letter, entries);
    });

    return map;
  }, [products]);

  const availableLetters = useMemo(() => {
    return ALPHABET.filter((l) => (groupedByLetter.get(l)?.length || 0) > 0);
  }, [groupedByLetter]);

  const activeEntries = useMemo(() => {
    if (showAllLetters) {
      return availableLetters.flatMap((l) => groupedByLetter.get(l) || []);
    }
    return groupedByLetter.get(selectedLetter) || [];
  }, [groupedByLetter, selectedLetter, showAllLetters, availableLetters]);

  // Split entries into 4 balanced vertical columns (just like the reference screenshot)
  const columns = useMemo(() => {
    const numCols = 4;
    const perCol = Math.ceil(activeEntries.length / numCols);
    const cols: IndexEntry[][] = [[], [], [], []];
    activeEntries.forEach((item, idx) => {
      const colIdx = Math.min(Math.floor(idx / Math.max(perCol, 1)), numCols - 1);
      cols[colIdx].push(item);
    });
    return cols;
  }, [activeEntries]);

  const getEntryHref = (entry: IndexEntry) => {
    if (entry.productId) {
      return `/produit/${entry.productId}`;
    }
    const q = entry.searchQuery || entry.label;
    return `/catalogue?search=${encodeURIComponent(q)}`;
  };

  return (
    <div
      className={`bg-[#F8FAFC] ${
        isDropdown
          ? "rounded-b-2xl border-x border-b border-slate-300/80 shadow-xl shadow-slate-400/20 px-6 py-7 md:px-10 md:py-8"
          : "rounded-3xl border border-slate-300/60 shadow-xs px-6 py-8 md:px-10 md:py-10"
      }`}
    >
      {/* Top Action Button: PARCOURIR TOUTES LES RUBRIQUES */}
      <div className="flex justify-center mb-6">
        {isDropdown ? (
          <Link
            href="/catalogue?view=index"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#4D7C0F]/50 hover:border-[#4D7C0F] hover:bg-[#E7EFE0]/60 text-[#4D7C0F] text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>Parcourir toutes les rubriques</span>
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
                : "Parcourir toutes les rubriques"}
            </span>
          </button>
        )}
      </div>

      {/* Alphabet Selector Bar (A - B - C ... V) with Green Active Circle */}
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
            {col.map((entry, itemIdx) => (
              <li
                key={`${entry.label}-${itemIdx}`}
                className="border-b border-dotted border-slate-300/90"
              >
                {onSelectEntry ? (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectEntry(entry);
                      if (onClose) onClose();
                    }}
                    className="w-full text-left py-2 text-[13px] text-slate-700 hover:text-[#4D7C0F] hover:pl-1 transition-all flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="leading-snug">{entry.label}</span>
                  </button>
                ) : (
                  <Link
                    href={getEntryHref(entry)}
                    onClick={onClose}
                    className="block py-2 text-[13px] text-slate-700 hover:text-[#4D7C0F] hover:pl-1 transition-all leading-snug"
                  >
                    {entry.label}
                  </Link>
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
            ? `Affichage complet : ${activeEntries.length} rubriques & équipements (A–Z)`
            : `Lettre « ${selectedLetter} » : ${activeEntries.length} rubriques & équipements`}
        </span>
        <span className="hidden sm:inline text-slate-400">
          Cliquez sur un équipement pour filtrer ou demander un devis
        </span>
      </div>
    </div>
  );
}
