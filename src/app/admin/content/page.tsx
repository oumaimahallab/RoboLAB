"use client";

import React, { useState, useEffect } from "react";
import {
  Sliders,
  Phone,
  Sparkles,
  Save,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Monitor,
  Smartphone,
  Eye,
  EyeOff,
  ExternalLink,
  Building2,
  MapPin,
} from "lucide-react";
import { SiteSettings } from "@/lib/dataStore";

type EditorTab = "contacts" | "home" | "about" | "footer";

const PREVIEW_PAGES = [
  { label: "Accueil", path: "/" },
  { label: "À Propos", path: "/a-propos" },
  { label: "Services", path: "/services" },
  { label: "Contact", path: "/contact" },
];

export default function AdminContentPage() {
  const [settings, setSettings] = useState<Partial<SiteSettings>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<EditorTab>("home");

  // Live Split-Screen Preview state
  const [showPreview, setShowPreview] = useState(true);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [previewPath, setPreviewPath] = useState("/");
  const [previewKey, setPreviewKey] = useState(0);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings || {});
        setIsDirty(false);
      }
    } catch {
      setError("Erreur chargement des paramètres.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSettings();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const updateField = (patch: Partial<SiteSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    setIsDirty(true);
  };

  const handleSelectTab = (tab: EditorTab) => {
    setActiveTab(tab);
    if (tab === "about") setPreviewPath("/a-propos");
    else if (tab === "contacts") setPreviewPath("/contact");
    else if (tab === "footer") setPreviewPath("/contact#localisation");
    else setPreviewPath("/");
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
        setIsDirty(false);
        setPreviewKey((k) => k + 1);
        setTimeout(() => setSuccess(false), 4000);
      } else {
        setError(data.error || "Erreur enregistrement.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-slate-500 gap-3 text-xs">
        <RefreshCw className="w-5 h-5 animate-spin text-[#4D7C0F]" />
        <span>Chargement des paramètres du site...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-[#4D7C0F]" />
            <span>Contenu du Site &amp; Aperçu en Direct</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Modifiez l&apos;Accueil, la page À Propos, vos coordonnées ainsi que
            vos adresses et mentions institutionnelles avec aperçu en direct.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            {showPreview ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                <span>Masquer l&apos;aperçu</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#4D7C0F]" />
                <span>Afficher l&apos;aperçu</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-full shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
          </button>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl text-xs font-semibold flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-[#4D7C0F] shrink-0" />
          <span>
            Modifications publiées ! L&apos;aperçu en direct vient d&apos;être
            actualisé.
          </span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SPLIT-SCREEN WORKSPACE */}
      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          showPreview ? "xl:grid-cols-12" : "max-w-4xl"
        }`}
      >
        {/* LEFT PANE : TABBED EDITOR */}
        <form
          onSubmit={handleSave}
          className={`space-y-5 ${showPreview ? "xl:col-span-6" : ""}`}
        >
          {/* Section Switcher Pills (Logical Site Order: Accueil → À Propos → Coordonnées → Localisation) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
            {[
              { key: "home" as const, label: "Accueil", icon: Sparkles },
              { key: "about" as const, label: "À Propos", icon: Building2 },
              { key: "contacts" as const, label: "Coordonnées", icon: Phone },
              { key: "footer" as const, label: "Localisation", icon: MapPin },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSelectTab(tab.key)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? "bg-[#4D7C0F] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: COORDONNÉES */}
          {activeTab === "contacts" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
              <h2 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#4D7C0F]" />
                <span>Coordonnées Officielles</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    WhatsApp International (sans +) *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.contactWhatsApp || ""}
                    onChange={(e) =>
                      updateField({ contactWhatsApp: e.target.value })
                    }
                    placeholder="212679706224"
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Numéro Affiché au Public *
                  </label>
                  <input
                    type="text"
                    required
                    value={settings.contactPhone || ""}
                    onChange={(e) =>
                      updateField({ contactPhone: e.target.value })
                    }
                    placeholder="06 79 70 62 24"
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Email Officiel *
                  </label>
                  <input
                    type="email"
                    required
                    value={settings.contactEmail || ""}
                    onChange={(e) =>
                      updateField({ contactEmail: e.target.value })
                    }
                    placeholder="commercial@robolab-tech.com"
                    className="w-full text-xs px-3.5 py-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Horaires d&apos;Ouverture
                  </label>
                  <input
                    type="text"
                    value={settings.hours || ""}
                    onChange={(e) => updateField({ hours: e.target.value })}
                    placeholder="Lun - Ven : 09h00 - 18h00 | Sam : 09h00 - 12h00"
                    className="w-full text-xs px-3.5 py-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Fixe Siège Casablanca
                  </label>
                  <input
                    type="text"
                    value={settings.phoneCasablanca || ""}
                    onChange={(e) =>
                      updateField({ phoneCasablanca: e.target.value })
                    }
                    placeholder="+212 (0) 522 35 06 66"
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACCUEIL */}
          {activeTab === "home" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
              <h2 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#4D7C0F]" />
                <span>Textes &amp; Chiffres Page d&apos;Accueil</span>
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Titre Hero Principal
                    </label>
                    <input
                      type="text"
                      value={settings.heroHeadline || ""}
                      onChange={(e) =>
                        updateField({ heroHeadline: e.target.value })
                      }
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mot Mis en Valeur (Vert)
                    </label>
                    <input
                      type="text"
                      value={settings.heroHighlight || ""}
                      onChange={(e) =>
                        updateField({ heroHighlight: e.target.value })
                      }
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-[#4D7C0F] font-bold focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Sous-titre de Présentation
                  </label>
                  <textarea
                    rows={3}
                    value={settings.heroSubheadline || ""}
                    onChange={(e) =>
                      updateField({ heroSubheadline: e.target.value })
                    }
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Chiffre Références
                    </label>
                    <input
                      type="text"
                      value={settings.statReferences || ""}
                      onChange={(e) =>
                        updateField({ statReferences: e.target.value })
                      }
                      placeholder="2 500+"
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Délai Livraison
                    </label>
                    <input
                      type="text"
                      value={settings.statDelivery || ""}
                      onChange={(e) =>
                        updateField({ statDelivery: e.target.value })
                      }
                      placeholder="24 / 48h"
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PAGE À PROPOS */}
          {activeTab === "about" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
              <h2 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#4D7C0F]" />
                <span>Page « À Propos de ROBOLAB »</span>
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Titre Principal
                    </label>
                    <input
                      type="text"
                      value={settings.aboutTitle || ""}
                      onChange={(e) =>
                        updateField({ aboutTitle: e.target.value })
                      }
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Mot en Vert
                    </label>
                    <input
                      type="text"
                      value={settings.aboutHighlight || ""}
                      onChange={(e) =>
                        updateField({ aboutHighlight: e.target.value })
                      }
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-[#4D7C0F] font-bold focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Paragraphe d&apos;Introduction
                  </label>
                  <textarea
                    rows={3}
                    value={settings.aboutIntro || ""}
                    onChange={(e) =>
                      updateField({ aboutIntro: e.target.value })
                    }
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Titre de la Section Mission
                  </label>
                  <input
                    type="text"
                    value={settings.aboutMissionTitle || ""}
                    onChange={(e) =>
                      updateField({ aboutMissionTitle: e.target.value })
                    }
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Texte de la Mission
                  </label>
                  <textarea
                    rows={3}
                    value={settings.aboutMissionText || ""}
                    onChange={(e) =>
                      updateField({ aboutMissionText: e.target.value })
                    }
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Laboratoires Clients
                    </label>
                    <input
                      type="text"
                      value={settings.aboutStatClients || ""}
                      onChange={(e) =>
                        updateField({ aboutStatClients: e.target.value })
                      }
                      placeholder="450+"
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Constructeurs Mondiaux
                    </label>
                    <input
                      type="text"
                      value={settings.aboutStatBrands || ""}
                      onChange={(e) =>
                        updateField({ aboutStatBrands: e.target.value })
                      }
                      placeholder="85+"
                      className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LOCALISATION & INFORMATIONS INSTITUTIONNELLES */}
          {activeTab === "footer" && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
              <h2 className="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#4D7C0F]" />
                <span>Localisation &amp; Mentions institutionnelles</span>
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Adresse du Siège Social
                  </label>
                  <input
                    type="text"
                    value={settings.addressSiege || ""}
                    onChange={(e) =>
                      updateField({ addressSiege: e.target.value })
                    }
                    placeholder="RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca"
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Adresse de l&apos;Agence &amp; Showroom (Casablanca)
                  </label>
                  <input
                    type="text"
                    value={settings.addressCasablanca || ""}
                    onChange={(e) =>
                      updateField({ addressCasablanca: e.target.value })
                    }
                    placeholder="86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390"
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Présentation institutionnelle de l&apos;entreprise
                  </label>
                  <textarea
                    rows={3}
                    value={settings.footerAbout || ""}
                    onChange={(e) =>
                      updateField({ footerAbout: e.target.value })
                    }
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Mention légale &amp; Copyright
                  </label>
                  <input
                    type="text"
                    value={settings.footerCopyright || ""}
                    onChange={(e) =>
                      updateField({ footerCopyright: e.target.value })
                    }
                    placeholder="© 2026 ROBOLAB TECHNOLOGY SARL. Tous droits réservés."
                    className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sticky Floating Save Bar */}
          {isDirty && (
            <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#4D7C0F]/40 shadow-lg">
              <span className="text-xs font-semibold text-slate-700">
                Modifications non enregistrées
              </span>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-full shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>
                  {saving ? "Enregistrement..." : "Publier & Actualiser"}
                </span>
              </button>
            </div>
          )}
        </form>

        {/* RIGHT PANE : LIVE INTERACTIVE SITE PREVIEW */}
        {showPreview && (
          <div className="hidden xl:flex xl:col-span-6 flex-col rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden sticky top-20 h-[calc(100vh-8.5rem)]">
            <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-[#E4E9F0]">
                {PREVIEW_PAGES.map((p) => (
                  <button
                    key={p.path}
                    type="button"
                    onClick={() => setPreviewPath(p.path)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      previewPath.split("#")[0] === p.path
                        ? "bg-white text-slate-900 shadow-2xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[#E4E9F0]">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      previewDevice === "desktop"
                        ? "bg-white text-[#4D7C0F] shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                    title="Aperçu PC"
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`p-1.5 rounded-md cursor-pointer ${
                      previewDevice === "mobile"
                        ? "bg-white text-[#4D7C0F] shadow-2xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                    title="Aperçu Téléphone"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer"
                  title="Recharger l'aperçu"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>

                <a
                  href={previewPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#4D7C0F] hover:bg-slate-200/60"
                  title="Ouvrir dans un nouvel onglet"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 flex items-start justify-center overflow-auto p-3">
              <div
                className={`bg-white shadow-md border border-slate-200 overflow-hidden transition-all duration-300 h-full ${
                  previewDevice === "mobile"
                    ? "w-[390px] rounded-[28px] border-4 border-slate-800"
                    : "w-full rounded-xl"
                }`}
              >
                <iframe
                  key={`${previewPath}-${previewKey}`}
                  src={previewPath}
                  title="Aperçu en direct ROBOLAB"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
