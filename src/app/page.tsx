"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Headphones,
  ShieldCheck,
  Settings,
  Handshake
} from "lucide-react";
import EditableSection from "@/components/cms/EditableSection";
import BrandMarquee from "@/components/BrandMarquee";

export default function HomePage() {
  const trustPillars = [
    { icon: ShieldCheck, label: "Qualité garantie" },
    { icon: Settings, label: "Technologie de pointe" },
    { icon: Headphones, label: "Accompagnement expert" },
    { icon: Handshake, label: "Partenaire de confiance" },
  ];

  return (
    <div className="bg-white flex flex-col">
      {/* ========================================================= */}
      {/* FULL-VIEWPORT LUMINOUS HERO (100% FAITHFUL TO MOCKUP)     */}
      {/* ========================================================= */}
      <EditableSection sectionId="hero" title="Bannière Hero & Accroche">
        <section className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-white pt-20">
          {/* Exact User-Provided Clean Laboratory Background */}
          <div className="absolute inset-0">
            <Image
              src="/images/hero-robolab-luminous.jpg"
              alt="Laboratoire scientifique ROBOLAB TECHNOLOGY — Balance analytique et verrerie"
              fill
              unoptimized
              priority
              className="object-cover object-right lg:object-center"
            />
            {/* Mobile-only subtle veil so text stays legible on small screens */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/50 to-transparent lg:hidden" />
          </div>

          {/* Main Centered-Vertically Hero Content */}
          <div className="relative z-10 flex-1 flex items-center">
            <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
              <div className="max-w-xl space-y-5">
                {/* Eyebrow: — INNOVATION • PRÉCISION • PERFORMANCE */}
                <div className="flex items-center gap-3.5 text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#1E3350] uppercase">
                  <span className="w-9 h-[2px] bg-[#2E8B22] rounded-full shrink-0" />
                  <span>INNOVATION &nbsp;•&nbsp; PRÉCISION &nbsp;•&nbsp; PERFORMANCE</span>
                </div>

                {/* Bold Executive Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-[#0B1B32] leading-[1.08]">
                  Votre partenaire
                  <span className="block mt-1">
                    en{" "}
                    <span className="text-[#2E8B22]">solutions scientifiques</span>
                  </span>
                </h1>

                {/* Crisp 2-Line Description */}
                <p className="text-base sm:text-[18px] text-[#2B3E58] leading-relaxed max-w-lg font-normal">
                  Équipements scientifiques, métrologie de précision, réactifs analytiques et mobilier de laboratoire.
                </p>

                {/* Pure Corporate Leaf Green Pill CTA Button */}
                <div className="pt-3">
                  <Link
                    href="/catalogue"
                    className="inline-flex items-center gap-3.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#3FA332] to-[#236E19] hover:from-[#2E8B22] hover:to-[#1C5914] text-white font-bold text-[15px] shadow-lg shadow-[#2E8B22]/25 hover:shadow-xl transition-all cursor-pointer group"
                  >
                    <span>Découvrir nos produits</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Trust Bar Aligned on Bottom Frosted Strip */}
          <div className="relative z-10 bg-white/80 backdrop-blur-xs border-t border-white/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4">
                {trustPillars.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.label}
                      className={`flex items-center justify-center gap-3.5 px-4 ${
                        idx > 0 ? "lg:border-l lg:border-[#2E8B22]/30" : ""
                      }`}
                    >
                      <Icon
                        className="w-7 h-7 text-[#2E8B22] shrink-0"
                        strokeWidth={1.6}
                      />
                      <span className="text-xs sm:text-[14px] font-medium text-[#0B1B32]">
                        {pillar.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </EditableSection>

      {/* ========================================================= */}
      {/* 2. PARTENARIATS & MARQUES MONDIALES (3-ROW HD MARQUEE)    */}
      {/* ========================================================= */}
      <BrandMarquee />
    </div>
  );
}
