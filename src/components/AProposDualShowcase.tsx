"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Microscope,
  PackageCheck,
  ShieldCheck,
  Truck,
  ArrowUpRight,
  Maximize2,
  X,
  CheckCircle2,
  Award,
  MapPin,
} from "lucide-react";

type LightboxItem = {
  src: string;
  alt: string;
  tag: string;
  title: string;
  desc: string;
};

export default function AProposDualShowcase() {
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  return (
    <>
      <div className="w-full p-3.5 sm:p-5 bg-[#F8FAFC] space-y-4">
        {/* ============================================================ */}
        {/* ROW 1 : LABORATOIRE (8 COLS, 16:9) + PROMESSE QUALITÉ (4 COLS) */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Card 1A — Photo Laboratoire Analytique (Exact 16:9, Zero Cropping) */}
          <div
            onClick={() =>
              setLightbox({
                src: "/images/robolab-labo-analytique.jpg",
                alt: "Laboratoire Analytique et Showroom Technique ROBOLAB TECHNOLOGY",
                tag: "01 • Laboratoire & Métrologie",
                title: "Excellence Analytique",
                desc: "Instrumentation de haute précision, show-room technique et contrôle qualité certifié ISO.",
              })
            }
            className="group relative lg:col-span-8 aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0B1220] border border-slate-200/80 shadow-sm cursor-zoom-in"
          >
            <Image
              src="/images/robolab-labo-analytique.jpg"
              alt="Laboratoire Analytique et Showroom Technique ROBOLAB TECHNOLOGY"
              fill
              unoptimized
              priority
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />

            {/* Subtle bottom gradient for readable caption without hiding instruments */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

            {/* Top-left Pill */}
            <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 shadow-sm">
              <Microscope className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="text-[11px] font-bold text-white tracking-wide">
                01 • Laboratoire &amp; Métrologie
              </span>
            </div>

            {/* Bottom Caption + Zoom Cue */}
            <div className="absolute inset-x-4 bottom-3.5 z-10 flex items-end justify-between gap-3">
              <div className="text-white">
                <h2 className="text-lg sm:text-xl font-black tracking-tight leading-tight">
                  Excellence Analytique
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-200/90 mt-0.5 max-w-md">
                  Balances de précision, verrerie certifiée &amp; showroom technique
                </p>
              </div>

              <button
                type="button"
                aria-label="Agrandir la photo du laboratoire"
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold backdrop-blur-md border border-white/20 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Agrandir</span>
              </button>
            </div>
          </div>

          {/* Card 1B — Dark Executive Value Proposition & CTA Card */}
          <div className="lg:col-span-4 relative rounded-2xl bg-[#0B1220] border border-slate-800 p-6 sm:p-7 text-white flex flex-col justify-between overflow-hidden shadow-sm">
            {/* Subtle Green Ambient Glow */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full bg-[#4D7C0F]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#4D7C0F]/25 border border-[#84CC16]/30 text-[#A3E635] text-[10px] font-extrabold uppercase tracking-[0.14em]">
                <Award className="w-3.5 h-3.5" />
                Standards ISO &amp; CE
              </div>

              <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-snug text-white">
                Un partenaire fiable de la mesure à la livraison
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                ROBOLAB accompagne les laboratoires pharmaceutiques,
                agroalimentaires, miniers et industriels avec des solutions
                certifiées et prêtes à l&apos;emploi.
              </p>

              <ul className="space-y-2 pt-2 border-t border-white/10">
                <li className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                  <span>Conformité ISO 17025, BPF &amp; HACCP</span>
                </li>
                <li className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                  <span>Qualification QI/QO &amp; étalonnage traçable</span>
                </li>
                <li className="flex items-center gap-2 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                  <span>Conseil d&apos;ingénieurs &amp; SAV réactif</span>
                </li>
              </ul>
            </div>

            <div className="relative z-10 pt-5 mt-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-2.5">
              <Link
                href="/devis"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#3F680B] text-white text-xs font-bold transition-colors shadow-sm"
              >
                <span>Demander un devis</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/catalogue"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-colors"
              >
                <span>Catalogue</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* ROW 2 : CARTE LOGISTIQUE VERTE (3 COLS) + PANORAMIQUE (9 COLS) */}
        {/* ============================================================ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Card 2A — Signature Green Logistics Highlight Card */}
          <div className="lg:col-span-3 relative rounded-2xl bg-gradient-to-br from-[#4D7C0F] via-[#3F680B] to-[#2C4A08] p-5 sm:p-6 text-white flex flex-col justify-between overflow-hidden shadow-sm">
            {/* Decorative Subtle Circle */}
            <div className="pointer-events-none absolute -bottom-16 -right-16 w-40 h-40 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[10px] font-bold uppercase tracking-wider text-lime-100">
                <MapPin className="w-3 h-3" />
                Hub Casablanca
              </div>

              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                    24/48h
                  </span>
                  <Truck className="w-5 h-5 text-lime-200" />
                </div>
                <p className="text-xs font-semibold text-lime-100 mt-1">
                  Expédition sécurisée partout au Maroc
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-5 pt-4 border-t border-white/20 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-lime-100/90 flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-lime-200" />
                  Stock permanent
                </span>
                <span className="font-extrabold text-white">2 500+ réf.</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-lime-100/90 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-lime-200" />
                  Réactifs sécurisés
                </span>
                <span className="font-extrabold text-white">Zones A &amp; B</span>
              </div>

              <Link
                href="/contact"
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-white hover:text-lime-200 transition-colors"
              >
                <span>Planifier une visite</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Card 2B — HD Panoramic Warehouse Photo (Exact 1344:535 Ratio, Zero Cropping) */}
          <div
            onClick={() =>
              setLightbox({
                src: "/images/robolab-entrepot-a-propos.jpg",
                alt: "Plateforme Logistique et Stockage Général ROBOLAB TECHNOLOGY",
                tag: "02 • Stockage & Expédition",
                title: "Plateforme Logistique — Casablanca",
                desc: "Stock permanent à Casablanca : verrerie borosilicatée, équipements de pesage, réactifs sous armoires de sécurité et expédition rapide 24/48h partout au Maroc.",
              })
            }
            className="group relative lg:col-span-9 min-h-[210px] sm:min-h-0 sm:aspect-[1344/535] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-sm cursor-zoom-in"
          >
            <Image
              src="/images/robolab-entrepot-a-propos.jpg"
              alt="Plateforme Logistique et Stockage Général ROBOLAB TECHNOLOGY"
              fill
              unoptimized
              priority
              className="object-cover object-[56%_center] sm:object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />

            {/* Top-left Clean Frosted Pill */}
            <div className="absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-md border border-slate-200/80 shadow-sm">
              <PackageCheck className="w-3.5 h-3.5 text-[#3F680B]" />
              <span className="text-[11px] font-extrabold text-slate-900 tracking-wide">
                02 • Plateforme Logistique &amp; Expédition
              </span>
            </div>

            {/* Compact Bottom-Right Zoom Pill — Leaves Entire Warehouse & Van Clear */}
            <button
              type="button"
              aria-label="Agrandir la vue panoramique de la plateforme logistique"
              className="absolute bottom-3.5 right-3.5 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/75 hover:bg-slate-950/95 text-white text-[11px] font-semibold backdrop-blur-md border border-white/20 shadow-sm transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Vue panoramique</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* FULLSCREEN LIGHTBOX MODAL                                    */}
      {/* ============================================================ */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl bg-[#0B1220] rounded-2xl border border-white/15 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#84CC16]">
                  {lightbox.tag}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {lightbox.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Fermer l'aperçu"
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full bg-black flex items-center justify-center p-2 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>

            <div className="px-5 py-3 bg-slate-950/80 border-t border-white/10 text-xs text-slate-300">
              {lightbox.desc}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
