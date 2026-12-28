"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Layers,
  Tag,
  Plus,
  Minus,
  Check,
  MessageCircle,
  FileCheck,
  ShieldCheck,
} from "lucide-react";
import { CatalogueRubrique } from "@/data/catalogueRubriques";
import { siteConfig } from "@/config/site";
import { useQuote } from "@/context/QuoteContext";
import { buildQuoteProductFromRubrique } from "@/components/CatalogueSmartSearch";

interface SubcategoryDetailModalProps {
  rubrique: CatalogueRubrique;
  subcategory: string;
  onClose: () => void;
}

export default function SubcategoryDetailModal({
  rubrique,
  subcategory,
  onClose,
}: SubcategoryDetailModalProps) {
  const { items: quoteItems, addToQuote, openDrawer } = useQuote();
  const [quantity, setQuantity] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const subDetail = rubrique.subcategoryDetails?.[subcategory];
  const hasImage = Boolean(subDetail?.image && subDetail.image.trim());
  const subQuoteProd = buildQuoteProductFromRubrique(rubrique, subcategory);
  const existingItem = quoteItems.find((it) => it.product.id === subQuoteProd.id);

  const whatsappHref = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
    `Bonjour ROBOLAB, je souhaite obtenir un devis et les informations techniques pour : ${rubrique.name} — ${subcategory} (Quantité souhaitée : ${quantity}).`
  )}`;

  // Close on Escape and lock body scroll while open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleAdd = () => {
    addToQuote(subQuoteProd, quantity, undefined, false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="subcategory-modal-title"
    >
      <div
        className={`relative w-full ${
          hasImage ? "max-w-3xl" : "max-w-xl"
        } max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-slate-200 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche produit"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 shadow-2xs transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className={hasImage ? "grid grid-cols-1 md:grid-cols-2" : "block"}>
          {/* Product Image */}
          {hasImage && (
            <div className="bg-[#F8FAFC] border-b md:border-b-0 md:border-r border-slate-200/80 p-6 sm:p-8 flex items-center justify-center min-h-[260px] md:min-h-[380px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={subDetail!.image}
                alt={subcategory}
                className="max-h-[320px] max-w-full w-auto h-auto object-contain"
              />
            </div>
          )}

          {/* Product Details */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {/* Breadcrumb Badges */}
              <div className="flex flex-wrap items-center gap-2 pr-8">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] text-[11px] font-bold">
                  <Layers className="w-3 h-3" />
                  {rubrique.familyLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2F6] text-slate-700 text-[11px] font-semibold">
                  <Tag className="w-3 h-3 text-[#4D7C0F]" />
                  {rubrique.name}
                </span>
              </div>

              {/* Title */}
              <div>
                <h2
                  id="subcategory-modal-title"
                  className="text-xl sm:text-2xl font-black text-slate-900 leading-snug"
                >
                  {subcategory}
                </h2>
                <p className="text-[11px] font-medium text-slate-500 mt-1">
                  Réf. catalogue : {subQuoteProd.reference}
                </p>
              </div>

              {/* Full Description */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Description &amp; Présentation
                </h3>
                {subDetail?.description ? (
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {subDetail.description}
                  </p>
                ) : (
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Équipement de laboratoire professionnel de la gamme{" "}
                    <strong className="text-slate-800">{rubrique.name}</strong>.
                    Contactez notre équipe commerciale pour recevoir la fiche
                    technique détaillée, le tarif et la disponibilité immédiate
                    au Maroc.
                  </p>
                )}
              </div>

              {/* Trust Strip */}
              <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#4D7C0F] shrink-0" />
                <span>
                  Devis personnalisé sous 24h • Accompagnement technique &amp; SAV
                </span>
              </div>
            </div>

            {/* Quantity & Actions */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-slate-700">
                  Quantité souhaitée
                </span>
                <div className="inline-flex items-center rounded-full border border-slate-300 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuer la quantité"
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-9 text-center text-xs font-black text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Augmenter la quantité"
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs ${
                    justAdded
                      ? "bg-[#3F6212] text-white"
                      : "bg-[#4D7C0F] hover:bg-[#3F6212] text-white"
                  }`}
                >
                  {justAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Ajouté au devis !</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>
                        {existingItem
                          ? `Ajouter au devis (${existingItem.quantity} déjà)`
                          : "Ajouter au devis"}
                      </span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#E7EFE0]/70 border border-slate-300 hover:border-[#4D7C0F] text-slate-800 hover:text-[#3F6212] text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#4D7C0F]" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {existingItem && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openDrawer();
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#E7EFE0]/70 hover:bg-[#E7EFE0] text-[#3F6212] text-xs font-bold transition-colors cursor-pointer"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Voir mon devis ({existingItem.quantity} dans la sélection)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
