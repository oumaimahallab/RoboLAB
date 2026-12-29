"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Phone, Mail, Clock, MapPin } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import EditableSection from "@/components/cms/EditableSection";
import { buildGoogleMapsQuery } from "@/config/site";

export default function Footer() {
  const { content } = useCms();
  const [liveSettings, setLiveSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    fetch("/api/content", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.success && data.settings) {
          setLiveSettings(data.settings);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const baseFooter = content?.footer || {
    aboutText:
      "Votre partenaire au Maroc en équipements de laboratoire, métrologie de précision, verrerie certifiée et réactifs analytiques.",
    addressCasablanca: "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390",
    phoneCasablanca: "+212 (0) 522 35 06 66",
    email: "commercial@robolab-tech.com",
    hours: "Lun - Ven : 09h00 - 18h00 | Sam : 09h00 - 12h00",
    copyrightText: "© 2026 ROBOLAB TECHNOLOGY SARL. Tous droits réservés."
  };

  const footerData = {
    ...baseFooter,
    aboutText: liveSettings.footerAbout || baseFooter.aboutText,
    addressCasablanca: liveSettings.addressCasablanca || baseFooter.addressCasablanca,
    phoneCasablanca: liveSettings.phoneCasablanca || baseFooter.phoneCasablanca,
    email: liveSettings.contactEmail || baseFooter.email,
    hours: liveSettings.hours || baseFooter.hours,
    copyrightText: liveSettings.footerCopyright || baseFooter.copyrightText,
  };

  const siegeAddress =
    liveSettings.addressSiege ||
    "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca";
  const siegeMapsUrl = `https://www.google.com/maps/search/?api=1&query=${buildGoogleMapsQuery(
    siegeAddress
  )}`;
  const fullAddress =
    footerData.addressCasablanca ||
    "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390";
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `ROBOLAB TECHNOLOGY, ${fullAddress}`
  )}`;
  const telHref = `tel:${(footerData.phoneCasablanca || "").replace(/[^0-9+]/g, "")}`;
  const emailAddr = footerData.email || "commercial@robolab-tech.com";

  const handleOpenEmail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const subject = encodeURIComponent("Demande d'information — ROBOLAB TECHNOLOGY");
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile) return;

    e.preventDefault();
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddr)}&su=${subject}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <EditableSection sectionId="footer" title="Pied de Page & Agences">
      {/* Footer F1 — Éditorial 3 colonnes • Aluminium Satiné & Vert Sauge */}
      <footer className="bg-[#E4E9F0] text-slate-600 text-xs border-t border-slate-300/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Column 1: Brand & ISO Badge (5 cols) */}
            <div className="md:col-span-5 space-y-4">
              <Link href="/" className="inline-block">
                <img
                  src="/images/robolab-logo-clean.png"
                  alt="ROBOLAB TECHNOLOGY"
                  className="h-11 w-auto object-contain"
                />
              </Link>

              <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
                {footerData.aboutText}
              </p>
            </div>

            {/* Column 2: Clean Navigation (3 cols) */}
            <div className="md:col-span-3 space-y-4">
              <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">
                Navigation
              </h4>
              <ul className="space-y-2.5 text-slate-600">
                <li>
                  <Link href="/" className="hover:text-[#4D7C0F] transition-colors">
                    Accueil
                  </Link>
                </li>
                <li>
                  <Link href="/catalogue" className="hover:text-[#4D7C0F] transition-colors">
                    Catalogue Produits
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-[#4D7C0F] transition-colors">
                    Services & Métrologie
                  </Link>
                </li>
                <li>
                  <Link href="/a-propos" className="hover:text-[#4D7C0F] transition-colors">
                    À propos de ROBOLAB
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#4D7C0F] transition-colors">
                    Contact & Devis
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact & Agencies (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-widest">
                Contact & Agences
              </h4>
              <ul className="space-y-3 text-slate-600">
                <li>
                  <a
                    href={siegeMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-2.5 hover:text-[#4D7C0F] transition-colors"
                    title="Ouvrir l'adresse du siège sur Google Maps"
                  >
                    <MapPin className="w-4 h-4 text-[#4D7C0F] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <span>
                      <strong className="text-slate-800 group-hover:text-[#4D7C0F] transition-colors">
                        Siège Social :
                      </strong>{" "}
                      {siegeAddress}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-2.5 hover:text-[#4D7C0F] transition-colors"
                    title="Ouvrir la localisation sur Google Maps"
                  >
                    <MapPin className="w-4 h-4 text-[#4D7C0F] shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                    <span>
                      <strong className="text-slate-800 group-hover:text-[#4D7C0F] transition-colors">
                        Agence &amp; Showroom :
                      </strong>{" "}
                      {fullAddress}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={telHref}
                    className="group flex items-center gap-2.5 hover:text-[#4D7C0F] transition-colors"
                    title={`Appeler ${footerData.phoneCasablanca}`}
                  >
                    <Phone className="w-4 h-4 text-[#4D7C0F] shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="font-mono text-slate-800 group-hover:text-[#4D7C0F] transition-colors">
                      {footerData.phoneCasablanca}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${emailAddr}?subject=${encodeURIComponent(
                      "Demande d'information — ROBOLAB TECHNOLOGY"
                    )}`}
                    onClick={handleOpenEmail}
                    className="group flex items-center gap-2.5 hover:text-[#4D7C0F] transition-colors"
                    title={`Envoyer un e-mail à ${emailAddr}`}
                  >
                    <Mail className="w-4 h-4 text-[#4D7C0F] shrink-0 group-hover:scale-110 transition-transform" />
                    <span className="font-mono group-hover:text-[#4D7C0F] transition-colors">
                      {emailAddr}
                    </span>
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#4D7C0F] shrink-0" />
                  <span>{footerData.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Subtle Legal Bottom Bar */}
          <div className="pt-6 mt-10 border-t border-slate-300/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
            <p>{footerData.copyrightText}</p>
            <div className="flex items-center gap-5">
              <Link
                href="/mentions-legales"
                className="hover:text-[#4D7C0F] transition-colors font-semibold"
              >
                Mentions légales &amp; Confidentialité
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </EditableSection>
  );
}
