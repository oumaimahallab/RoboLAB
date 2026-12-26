"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Award,
  Plus,
  Trash2,
  Upload,
  Search,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RefreshCw,
  Image as ImageIcon,
  Edit3,
  X,
  Save,
} from "lucide-react";

type BrandItem = {
  id: string;
  name: string;
  src: string;
};

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Add form state
  const [name, setName] = useState("");
  const [logoSrc, setLogoSrc] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Edit modal state
  const [brandToEdit, setBrandToEdit] = useState<BrandItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editSrc, setEditSrc] = useState("");
  const [editUploading, setEditUploading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);

  // Delete modal state
  const [brandToDelete, setBrandToDelete] = useState<BrandItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadBrands = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/brands", { cache: "no-store" });
      const data = await res.json();
      if (data.success && Array.isArray(data.brands)) {
        setBrands(data.brands);
      }
    } catch (err) {
      console.error("Erreur chargement fabricants:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBrands();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setLogoSrc(data.url);
        if (!name.trim()) {
          const cleanName = file.name
            .replace(/\.[^/.]+$/, "")
            .replace(/[-_]+/g, " ")
            .trim();
          if (cleanName) {
            setName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
          }
        }
      } else {
        setError(data.error || "Erreur lors de l'upload du logo.");
      }
    } catch {
      setError("Erreur réseau lors de l'upload du logo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !logoSrc.trim()) {
      setError("Veuillez saisir le nom du fabricant et ajouter son logo.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), src: logoSrc.trim() }),
      });
      const data = await res.json();
      if (data.success && data.brand) {
        setBrands((prev) => [data.brand, ...prev]);
        flashToast(`Fabricant "${data.brand.name}" ajouté au bandeau !`);
        setName("");
        setLogoSrc("");
      } else {
        setError(data.error || "Impossible d'ajouter le fabricant.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (brand: BrandItem) => {
    setBrandToEdit(brand);
    setEditName(brand.name);
    setEditSrc(brand.src);
    setError("");
  };

  const handleUploadEditLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditUploading(true);
    const body = new FormData();
    body.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await res.json();
      if (data.success && data.url) {
        setEditSrc(data.url);
      } else {
        setError(data.error || "Erreur lors de l'upload du logo.");
      }
    } catch {
      setError("Erreur réseau lors de l'upload.");
    } finally {
      setEditUploading(false);
      e.target.value = "";
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandToEdit || !editName.trim() || !editSrc.trim()) return;
    setEditSaving(true);
    try {
      const res = await fetch("/api/admin/brands", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: brandToEdit.id,
          name: editName.trim(),
          src: editSrc.trim(),
        }),
      });
      const data = await res.json();
      if (data.success && data.brand) {
        setBrands((prev) =>
          prev.map((b) => (b.id === data.brand.id ? data.brand : b))
        );
        setBrandToEdit(null);
        flashToast(`Fabricant "${data.brand.name}" mis à jour !`);
      } else {
        setError(data.error || "Impossible de modifier ce fabricant.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!brandToDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/brands?id=${encodeURIComponent(brandToDelete.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        setBrands((prev) => prev.filter((b) => b.id !== brandToDelete.id));
        flashToast(`Fabricant "${brandToDelete.name}" supprimé.`);
        setBrandToDelete(null);
      } else {
        setError("Impossible de supprimer ce fabricant.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredBrands = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, searchTerm]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Award className="w-6 h-6 text-[#4D7C0F]" />
            <span>Fabricants &amp; Marques Partenaires</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Ajoutez ou supprimez les logos affichés dans le bandeau défilant du
            site en temps réel.
          </p>
        </div>

        <button
          type="button"
          onClick={loadBrands}
          className="px-4 py-2 rounded-full bg-[#F8FAFC] hover:bg-white border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Actualiser</span>
        </button>
      </div>

      {/* Feedback */}
      {toast && (
        <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* EXPRESS ADD BRAND FORM */}
      <form
        onSubmit={handleAddBrand}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#4D7C0F]" />
            <span>Ajouter un Nouveau Fabricant</span>
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">
            PNG, SVG, JPG ou WebP
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Live Marquee Card Preview */}
          <div className="lg:col-span-3 flex flex-col items-center gap-2">
            <div className="h-20 w-48 px-5 py-3 rounded-2xl bg-white border border-slate-300/80 shadow-2xs flex items-center justify-center">
              {logoSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoSrc}
                  alt={name || "Aperçu logo"}
                  className="max-h-11 max-w-full w-auto h-auto object-contain"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-400 text-[10px] gap-1">
                  <ImageIcon className="w-5 h-5" />
                  <span>Aperçu du logo</span>
                </div>
              )}
            </div>
            <span className="text-[10px] font-semibold text-slate-500">
              Rendu réel dans le bandeau
            </span>
          </div>

          {/* Inputs */}
          <div className="lg:col-span-9 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Nom du Fabricant *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="ex: Mettler Toledo, Shimadzu, Eppendorf..."
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  URL du Logo (ou uploader ci-dessous) *
                </label>
                <input
                  type="text"
                  required
                  value={logoSrc}
                  onChange={(e) => setLogoSrc(e.target.value)}
                  placeholder="/uploads/... ou https://..."
                  className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="px-4 py-2.5 bg-white hover:bg-[#E7EFE0] text-slate-800 hover:text-[#3F6212] font-bold text-xs rounded-xl border border-slate-300 hover:border-[#C8DAB8] transition-colors inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-[#4D7C0F]" />
                <span>
                  {uploading
                    ? "Upload en cours..."
                    : "Importer un logo depuis mon PC"}
                </span>
                <input
                  type="file"
                  accept="image/*,.svg"
                  onChange={handleUploadLogo}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={saving || uploading}
                className="px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-full shadow-xs transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {saving ? "Ajout en cours..." : "Ajouter le Fabricant"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* SEARCH + GRID OF CURRENT BRANDS */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un fabricant..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <span className="text-xs text-slate-600">
            <strong className="text-slate-900">{filteredBrands.length}</strong>{" "}
            fabricant(s) affiché(s)
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Chargement des fabricants…
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            Aucun fabricant trouvé.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {filteredBrands.map((brand) => (
              <div
                key={brand.id}
                className="group relative rounded-2xl bg-white border border-slate-200 hover:border-[#4D7C0F]/50 p-3.5 flex flex-col items-center justify-between gap-2.5 shadow-2xs transition-all"
              >
                {/* Edit & Delete actions */}
                <div className="absolute top-2 right-2 flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-all">
                  <button
                    type="button"
                    onClick={() => openEditModal(brand)}
                    aria-label={`Modifier ${brand.name}`}
                    title={`Modifier ${brand.name}`}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-[#4D7C0F] hover:bg-[#E7EFE0] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrandToDelete(brand)}
                    aria-label={`Supprimer ${brand.name}`}
                    title={`Supprimer ${brand.name}`}
                    className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="h-14 w-full flex items-center justify-center px-2 pt-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={brand.src}
                    alt={brand.name}
                    loading="lazy"
                    className="max-h-11 max-w-full w-auto h-auto object-contain"
                  />
                </div>

                <span className="text-[11px] font-bold text-slate-700 text-center truncate w-full pt-1.5 border-t border-slate-100">
                  {brand.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Brand Modal */}
      {brandToEdit && (
        <div
          onClick={() => setBrandToEdit(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900">
                Modifier le Fabricant
              </h3>
              <button
                type="button"
                onClick={() => setBrandToEdit(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#F4F6F9] rounded-2xl border border-slate-200 flex items-center justify-center h-20">
              {editSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={editSrc}
                  alt={editName}
                  className="max-h-12 w-auto object-contain"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-400" />
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom du Fabricant *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  URL du Logo *
                </label>
                <input
                  type="text"
                  required
                  value={editSrc}
                  onChange={(e) => setEditSrc(e.target.value)}
                  className="w-full text-xs p-2.5 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:outline-none"
                />
              </div>

              <label className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#E7EFE0] border border-slate-300 text-slate-700 hover:text-[#3F6212] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5 text-[#4D7C0F]" />
                <span>
                  {editUploading
                    ? "Upload en cours..."
                    : "Remplacer le logo depuis mon PC"}
                </span>
                <input
                  type="file"
                  accept="image/*,.svg"
                  onChange={handleUploadEditLogo}
                  disabled={editUploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBrandToEdit(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={editSaving || editUploading}
                className="px-5 py-2 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{editSaving ? "Enregistrement..." : "Enregistrer"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {brandToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] border border-slate-300/80 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Supprimer ce fabricant ?
                </h3>
                <p className="text-xs text-slate-600">
                  Le logo <strong>{brandToDelete.name}</strong> sera retiré
                  immédiatement du bandeau des marques partenaires.
                </p>
              </div>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={brandToDelete.src}
                alt={brandToDelete.name}
                className="max-h-12 w-auto object-contain"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBrandToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Suppression..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
