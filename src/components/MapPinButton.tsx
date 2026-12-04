"use client";

import React, { useState } from "react";
import { MapPin, X, ExternalLink } from "lucide-react";

interface MapPinButtonProps {
  address: string;
  label?: string;
  className?: string;
  iconClassName?: string;
  showLabel?: boolean;
}

export default function MapPinButton({
  address,
  label = "Voir sur Google Maps",
  className = "",
  iconClassName = "w-4 h-4 text-[#4D7C0F]",
  showLabel = false,
}: MapPinButtonProps) {
  const [open, setOpen] = useState(false);

  const mapsQuery = encodeURIComponent(`ROBOLAB TECHNOLOGY, ${address}`);
  const embedUrl = `https://maps.google.com/maps?q=${mapsQuery}&t=&z=17&ie=UTF8&iwloc=B&output=embed`;
  const directMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 cursor-pointer group transition-colors ${className}`}
        title="Afficher la localisation sur Google Maps"
        aria-label="Afficher la localisation sur Google Maps"
      >
        <MapPin className={`${iconClassName} group-hover:scale-110 transition-transform shrink-0`} />
        {showLabel && <span>{label}</span>}
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F8FAFC] border border-slate-300/80 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#E4E9F0] border-b border-slate-300/70 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-[#E7EFE0] border border-[#C8DAB8] text-[#4D7C0F] shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    ROBOLAB TECHNOLOGY — Casablanca
                  </h3>
                  <p className="text-[11px] text-slate-600 truncate">{address}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-300/50 transition-colors cursor-pointer shrink-0"
                aria-label="Fermer la carte"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Google Map */}
            <div className="w-full h-80 sm:h-96 bg-slate-200">
              <iframe
                title="Localisation ROBOLAB Casablanca"
                src={embedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Cliquez ci-contre pour lancer l&apos;itinéraire GPS.
              </span>
              <a
                href={directMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold transition-colors shadow-2xs"
              >
                <span>Ouvrir dans Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
