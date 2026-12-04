"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import { useCms } from "@/context/CmsContext";
import {
  Plus,
  Eye,
  LayoutDashboard,
  LogOut,
  Save,
  Rocket,
  Sliders,
  Check,
  AlertTriangle,
  ChevronDown
} from "lucide-react";

export default function AdminTopBar() {
  const pathname = usePathname();
  const {
    isAdmin,
    viewMode,
    setViewMode,
    setEditingProduct,
    logout
  } = useAdmin();

  const {
    hasUnpublishedChanges,
    publishChanges,
    isPublishing,
    statusMessage
  } = useCms();

  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [showPublishConfirm, setShowPublishConfirm] = useState(false);

  // If on /admin/* back-office pages, hide this visual bar
  if (pathname?.startsWith("/admin")) return null;

  // If not authenticated admin, never show anything
  if (!isAdmin) return null;

  // In "Vue Client" mode, hide top bar completely
  if (viewMode === "client") return null;

  const handleOpenAddProduct = () => {
    setAddMenuOpen(false);
    setEditingProduct({
      name: "",
      reference: "",
      brand: "Ohaus",
      category: "balances",
      categoryLabel: "Balances & Pesage de Précision",
      subcategory: "Balances Analytiques (0.1 mg)",
      price: "Sur devis",
      inStock: true,
      image: "",
      shortDescription: "",
      description: "",
      specifications: [
        { name: "Portée max", value: "220 g" },
        { name: "Précision", value: "0.1 mg" }
      ],
      features: ["Conforme ISO / BPF"],
      applications: ["Contrôle Qualité", "Recherche"]
    });
  };

  const handleConfirmPublish = async () => {
    setShowPublishConfirm(false);
    await publishChanges();
  };

  return (
    <aside aria-label="Bandeau Administration ROBOLAB" className="bg-[#DCE3EC] text-slate-800 border-b border-slate-300/80 text-xs py-2 px-4 sticky top-0 z-50 shadow-xs backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand & Live Status */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
            <span className="font-black text-slate-800 tracking-tight uppercase text-[11px]">
              ROBOLAB <span className="text-[#4D7C0F]">Admin</span>
            </span>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center bg-[#EEF2F6] border border-slate-300/80 rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("editor")}
              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all cursor-pointer ${
                viewMode === "editor"
                  ? "bg-[#4D7C0F] text-white shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mode Édition
            </button>
            <button
              type="button"
              onClick={() => setViewMode("client")}
              className="px-2.5 py-1 rounded-full text-[10px] font-semibold text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
              title="Prévisualiser le site tel que le client le voit"
            >
              Vue Client
            </button>
          </div>

          {/* Draft vs Published State Indicator */}
          <span
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
              hasUnpublishedChanges
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-[#E7EFE0] text-[#3F6212] border-[#C8DAB8]"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                hasUnpublishedChanges ? "bg-amber-500" : "bg-[#4D7C0F]"
              }`}
            />
            <span>{hasUnpublishedChanges ? "Brouillon non publié" : "Publié"}</span>
          </span>
        </div>

        {/* Center / Right: Action Commands */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Add Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAddMenuOpen(!addMenuOpen)}
              className="px-3 py-1.5 bg-[#F8FAFC] hover:bg-white text-slate-800 font-semibold rounded-full text-xs border border-slate-300/80 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#4D7C0F]" />
              <span>Ajouter</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {addMenuOpen && (
              <div className="absolute left-0 mt-1.5 w-48 bg-[#F8FAFC] border border-slate-300/80 rounded-2xl shadow-lg p-1.5 z-50 space-y-1">
                <button
                  type="button"
                  onClick={handleOpenAddProduct}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-800 hover:bg-[#E7EFE0] flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#4D7C0F]" />
                  <span>Nouveau Produit</span>
                </button>
                <Link
                  href="/admin/products/create"
                  onClick={() => setAddMenuOpen(false)}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-white flex items-center gap-2"
                >
                  <span>Fiche Produit Complète</span>
                </Link>
              </div>
            )}
          </div>

          {/* Publish Button */}
          <button
            type="button"
            onClick={() => setShowPublishConfirm(true)}
            disabled={isPublishing}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              hasUnpublishedChanges
                ? "bg-[#4D7C0F] hover:bg-[#3F6212] text-white shadow-2xs"
                : "bg-[#F8FAFC] hover:bg-white text-slate-700 border border-slate-300/80"
            }`}
            title="Déployer les modifications pour tous les visiteurs"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{isPublishing ? "Publication..." : "Publier"}</span>
          </button>

          {/* Dashboard Link */}
          <Link
            href="/admin/dashboard"
            className="px-3.5 py-1.5 bg-[#F8FAFC] hover:bg-white text-slate-800 border border-slate-300/80 font-semibold rounded-full text-xs transition-colors flex items-center gap-1.5"
            title="Retourner au Tableau de Bord Admin"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#4D7C0F]" />
            <span>Dashboard</span>
          </Link>

          {/* Logout */}
          <button
            type="button"
            onClick={() => logout()}
            className="px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 border border-red-200/80 bg-[#F8FAFC] rounded-full transition-colors flex items-center gap-1 cursor-pointer"
            title="Quitter la session administrateur"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quitter</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal Before Publishing */}
      {showPublishConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] border border-slate-300/80 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#E7EFE0] border border-[#C8DAB8] text-[#4D7C0F] rounded-2xl shrink-0">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Publier les modifications en ligne ?
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Toutes vos modifications deviendront immédiatement visibles par tous les visiteurs du site.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowPublishConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="px-5 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Rocket className="w-4 h-4" />
                <span>Confirmer & Publier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
