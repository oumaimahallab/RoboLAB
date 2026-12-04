import React from "react";
import { Globe } from "lucide-react";
import { PARTNER_BRANDS } from "@/data/products";

interface BrandMarqueeProps {
  showTitle?: boolean;
  className?: string;
}

export default function BrandMarquee({ showTitle = true, className = "" }: BrandMarqueeProps) {
  return (
    <section className={`py-14 bg-[#E4E9F0]/60 border-y border-slate-300/60 overflow-hidden ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {showTitle && (
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#4D7C0F]">
              Partenariats & Marques Mondiales
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 mt-1">
              Les Plus Grands Fabricants Scientifiques Représentés au Maroc
            </h2>
            <p className="text-xs text-slate-600 mt-2">
              Un réseau de partenaires constructeurs reconnus mondialement pour leur fiabilité et leur conformité métrologique.
            </p>
          </div>
        )}

        {/* Static Brand Cards Grid (Display Only - No Catalogue Redirect) */}
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {PARTNER_BRANDS.map((brand, idx) => (
            <div
              key={idx}
              className="px-5 py-3.5 bg-[#F8FAFC] rounded-2xl border border-slate-300/60 shadow-2xs flex flex-col items-center justify-center min-w-[140px]"
            >
              <span className="font-black text-xs md:text-sm tracking-wider text-slate-800">
                {brand.logo}
              </span>
              <span className="text-[10px] text-slate-500 font-medium mt-1 flex items-center gap-1">
                <Globe className="w-2.5 h-2.5 text-[#4D7C0F]" />
                <span>{brand.country}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
