import React from "react";

interface BrandMarqueeProps {
  showTitle?: boolean;
  className?: string;
}

const OFFICIAL_LOGOS = [
  { name: "Sartorius", src: "/images/official-brands/sartorius.svg" },
  { name: "Merck", src: "/images/official-brands/merck.svg" },
  { name: "Thermo Scientific", src: "/images/official-brands/thermo-scientific.svg" },
  { name: "Hach", src: "/images/official-brands/hach.png" },
  { name: "Corning", src: "/images/official-brands/corning.svg" },
  { name: "BD", src: "/images/official-brands/bd.svg" },
  { name: "Brand", src: "/images/official-brands/brand.svg" },
  { name: "Büchi", src: "/images/official-brands/buchi.svg" },
  { name: "Dräger", src: "/images/official-brands/draeger.svg" },
  { name: "Miele", src: "/images/official-brands/miele.svg" },
  { name: "Olympus", src: "/images/official-brands/olympus.svg" },
  { name: "Konica Minolta", src: "/images/official-brands/konica-minolta.svg" },
  { name: "IKA", src: "/images/official-brands/ika.svg" },

  { name: "Xylem", src: "/images/official-brands/xylem.png" },
  { name: "Veolia", src: "/images/official-brands/veolia.svg" },
  { name: "Lauda", src: "/images/official-brands/lauda.svg" },
  { name: "Duran Group", src: "/images/official-brands/duran-group.png" },
  { name: "Memmert", src: "/images/official-brands/memmert.svg" },
  { name: "Hettich", src: "/images/official-brands/hettich.svg" },
  { name: "Retsch", src: "/images/official-brands/retsch.svg" },
  { name: "Nabertherm", src: "/images/official-brands/nabertherm.svg" },
  { name: "Atago", src: "/images/official-brands/atago.png" },
  { name: "Hygiena", src: "/images/official-brands/hygiena.svg" },

  { name: "Erlab", src: "/images/official-brands/erlab.png" },
  { name: "Precisa", src: "/images/official-brands/precisa.png" },
  { name: "Deltalab", src: "/images/official-brands/deltalab.png" },
  { name: "Romer Labs", src: "/images/official-brands/romer-labs.svg" },
  { name: "Bochem", src: "/images/official-brands/bochem.png" },
  { name: "FiltraTECH", src: "/images/official-brands/filtratech.svg" },
  { name: "Labplas", src: "/images/official-brands/labplas.png" },
  { name: "Trionyx", src: "/images/official-brands/trionyx.png" },
  { name: "Decon Labs", src: "/images/official-brands/decon-labs.svg" },
  { name: "Inlabtec", src: "/images/official-brands/inlabtec.png" },
  { name: "Sherwood", src: "/images/official-brands/sherwood.svg" },
  { name: "SodiBox", src: "/images/official-brands/sodibox.svg" }
];

const ROW_1 = OFFICIAL_LOGOS.slice(0, 12);
const ROW_2 = OFFICIAL_LOGOS.slice(12, 24);
const ROW_3 = OFFICIAL_LOGOS.slice(24);

export default function BrandMarquee({ showTitle = true, className = "" }: BrandMarqueeProps) {
  const renderLogoRow = (
    logos: { name: string; src: string }[],
    direction: "left" | "right"
  ) => (
    <div className="marquee-wrapper relative overflow-hidden py-1.5">
      <div className={direction === "left" ? "animate-marquee-left gap-4" : "animate-marquee-right gap-4"}>
        {[...logos, ...logos].map((brand, idx) => (
          <div
            key={`${brand.name}-${idx}`}
            title={brand.name}
            className="shrink-0 h-20 w-48 px-6 py-3.5 rounded-2xl bg-white border border-slate-300/60 shadow-2xs flex items-center justify-center select-none hover:border-[#4D7C0F]/50 hover:shadow-sm transition-all"
          >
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
    <section className={`py-16 bg-[#E4E9F0]/65 border-y border-slate-300/60 overflow-hidden ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showTitle && (
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4D7C0F]">
              Partenariats & Marques Mondiales
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
              Les Plus Grands Fabricants Scientifiques Représentés au Maroc
            </h2>
            <p className="text-xs text-slate-600">
              Un réseau de plus de <strong>85 constructeurs internationaux</strong> reconnus pour leur précision et leur conformité métrologique.
            </p>
          </div>
        )}
      </div>

      {/* Silky 3-Row Infinite Verified Official SVG/HD Logo Marquee */}
      <div className="relative max-w-[1440px] mx-auto">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#E8EDF3] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#E8EDF3] to-transparent z-10" />

        <div className="space-y-3">
          {renderLogoRow(ROW_1, "left")}
          {renderLogoRow(ROW_2, "right")}
          {renderLogoRow(ROW_3, "left")}
        </div>
      </div>
    </section>
  );
}
