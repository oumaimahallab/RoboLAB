"use client";

import React, { useState, useEffect, useMemo } from "react";

interface BrandMarqueeProps {
  showTitle?: boolean;
  className?: string;
}

type BrandLogo = {
  id?: string;
  name: string;
  src: string;
};

const INITIAL_LOGOS: BrandLogo[] = [
  { id: "sartorius", name: "Sartorius", src: "/images/official-brands/sartorius.svg" },
  { id: "merck", name: "Merck", src: "/images/official-brands/merck.svg" },
  { id: "thermo-scientific", name: "Thermo Scientific", src: "/images/official-brands/thermo-scientific.svg" },
  { id: "hach", name: "Hach", src: "/images/official-brands/hach.png" },
  { id: "corning", name: "Corning", src: "/images/official-brands/corning.svg" },
  { id: "bd", name: "BD", src: "/images/official-brands/bd.svg" },
  { id: "brand", name: "Brand", src: "/images/official-brands/brand.svg" },
  { id: "buchi", name: "Büchi", src: "/images/official-brands/buchi.svg" },
  { id: "draeger", name: "Dräger", src: "/images/official-brands/draeger.svg" },
  { id: "miele", name: "Miele", src: "/images/official-brands/miele.svg" },
  { id: "olympus", name: "Olympus", src: "/images/official-brands/olympus.svg" },
  { id: "konica-minolta", name: "Konica Minolta", src: "/images/official-brands/konica-minolta.svg" },
  { id: "ika", name: "IKA", src: "/images/official-brands/ika.svg" },
  { id: "xylem", name: "Xylem", src: "/images/official-brands/xylem.png" },
  { id: "veolia", name: "Veolia", src: "/images/official-brands/veolia.svg" },
  { id: "lauda", name: "Lauda", src: "/images/official-brands/lauda.svg" },
  { id: "duran-group", name: "Duran Group", src: "/images/official-brands/duran-group.png" },
  { id: "memmert", name: "Memmert", src: "/images/official-brands/memmert.svg" },
  { id: "hettich", name: "Hettich", src: "/images/official-brands/hettich.svg" },
  { id: "retsch", name: "Retsch", src: "/images/official-brands/retsch.svg" },
  { id: "nabertherm", name: "Nabertherm", src: "/images/official-brands/nabertherm.svg" },
  { id: "atago", name: "Atago", src: "/images/official-brands/atago.png" },
  { id: "hygiena", name: "Hygiena", src: "/images/official-brands/hygiena.svg" },
  { id: "erlab", name: "Erlab", src: "/images/official-brands/erlab.png" },
  { id: "precisa", name: "Precisa", src: "/images/official-brands/precisa.png" },
  { id: "deltalab", name: "Deltalab", src: "/images/official-brands/deltalab.png" },
  { id: "romer-labs", name: "Romer Labs", src: "/images/official-brands/romer-labs.svg" },
  { id: "bochem", name: "Bochem", src: "/images/official-brands/bochem.png" },
  { id: "filtratech", name: "FiltraTECH", src: "/images/official-brands/filtratech.svg" },
  { id: "labplas", name: "Labplas", src: "/images/official-brands/labplas.png" },
  { id: "trionyx", name: "Trionyx", src: "/images/official-brands/trionyx.png" },
  { id: "decon-labs", name: "Decon Labs", src: "/images/official-brands/decon-labs.svg" },
  { id: "inlabtec", name: "Inlabtec", src: "/images/official-brands/inlabtec.png" },
  { id: "sherwood", name: "Sherwood", src: "/images/official-brands/sherwood.svg" },
  { id: "sodibox", name: "SodiBox", src: "/images/official-brands/sodibox.svg" },
];

export default function BrandMarquee({
  showTitle = true,
  className = "",
}: BrandMarqueeProps) {
  const [brands, setBrands] = useState<BrandLogo[]>(INITIAL_LOGOS);

  useEffect(() => {
    let active = true;
    fetch("/api/brands", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.brands) && data.brands.length > 0) {
          setBrands(data.brands);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    if (brands.length <= 6) {
      return [brands];
    }
    const perRow = Math.ceil(brands.length / 3);
    return [
      brands.slice(0, perRow),
      brands.slice(perRow, perRow * 2),
      brands.slice(perRow * 2),
    ].filter((r) => r.length > 0);
  }, [brands]);

  const renderLogoRow = (
    logos: BrandLogo[],
    direction: "left" | "right",
    rowIdx: number
  ) => (
    <div key={rowIdx} className="marquee-wrapper relative overflow-hidden py-1.5">
      <div
        className={
          direction === "left"
            ? "animate-marquee-left gap-4"
            : "animate-marquee-right gap-4"
        }
      >
        {[...logos, ...logos].map((brand, idx) => (
          <div
            key={`${brand.id || brand.name}-${idx}`}
            title={brand.name}
            className="shrink-0 h-20 w-48 px-6 py-3.5 rounded-2xl bg-white border border-slate-300/60 shadow-2xs flex items-center justify-center select-none hover:border-[#4D7C0F]/50 hover:shadow-sm transition-all"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={brand.src}
              alt={brand.name}
              loading="lazy"
              className="max-h-11 max-w-full w-auto h-auto object-contain"
            />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section
      className={`py-16 bg-[#E4E9F0]/65 border-y border-slate-300/60 overflow-hidden ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showTitle && (
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4D7C0F]">
              Partenariats &amp; Marques Mondiales
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Les Plus Grands Fabricants Scientifiques Représentés au Maroc
            </h2>
            <p className="text-xs text-slate-600">
              Un réseau de plus de <strong>85 constructeurs internationaux</strong>{" "}
              reconnus pour leur précision et leur conformité métrologique.
            </p>
          </div>
        )}
      </div>

      {/* Silky 3-Row Infinite Verified Official SVG/HD Logo Marquee */}
      <div className="relative max-w-[1440px] mx-auto">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#E8EDF3] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#E8EDF3] to-transparent z-10" />

        <div className="space-y-3">
          {rows.map((rowLogos, idx) =>
            renderLogoRow(rowLogos, idx % 2 === 0 ? "left" : "right", idx)
          )}
        </div>
      </div>
    </section>
  );
}
