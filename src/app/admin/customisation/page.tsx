"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  FolderTree,
  Layers,
  Plus,
  Edit3,
  Trash2,
  Upload,
  X,
  Check,
  Loader2,
  Search,
  Save,
  Image as ImageIcon,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { CatalogueRubrique } from "@/data/catalogueRubriques";
import { CATEGORIES } from "@/data/products";
import { Category } from "@/types";

type ActiveTab = "families" | "categories";

export default function AdminCustomisationPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("families");
  const [categoriesList, setCategoriesList] = useState<Category[]>(CATEGORIES);
  const [rubriques, setRubriques] = useState<CatalogueRubrique[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Family creation / editing state
  const [newFamilyName, setNewFamilyName] = useState("");
  const [newFamilyDesc, setNewFamilyDesc] = useState("");
  const [savingFamily, setSavingFamily] = useState(false);

  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);
  const [editFamilyName, setEditFamilyName] = useState("");
  const [editFamilyDesc, setEditFamilyDesc] = useState("");
  const [updatingFamily, setUpdatingFamily] = useState(false);

  const [deleteFamilyTarget, setDeleteFamilyTarget] = useState<Category | null>(null);
  const [deletingFamily, setDeletingFamily] = useState(false);

  // Category (Rubrique A-Z) filters & modal state
  const [searchQuery, setSearchQuery] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all");
  const [letterFilter, setLetterFilter] = useState("all");

  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingRubId, setEditingRubId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formFamilyId, setFormFamilyId] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [savingRub, setSavingRub] = useState(false);

  const [deleteRubTarget, setDeleteRubTarget] = useState<CatalogueRubrique | null>(null);
  const [deletingRub, setDeletingRub] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const [catRes, rubRes] = await Promise.all([
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/rubriques", { cache: "no-store" }),
      ]);
      const [catData, rubData] = await Promise.all([catRes.json(), rubRes.json()]);
      if (catData?.success && Array.isArray(catData.categories) && catData.categories.length > 0) {
        setCategoriesList(catData.categories);
      }
      if (rubData?.success && Array.isArray(rubData.rubriques)) {
        setRubriques(rubData.rubriques);
      }
    } catch (err) {
      console.error("Erreur chargement customisation:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // ============================================================
  // FAMILIES (categories) HANDLERS
  // ============================================================

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFamilyName.trim();
    if (name.length < 2) return;
    setSavingFamily(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description: newFamilyDesc.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.categories)) {
          setCategoriesList(data.categories);
        } else {
          await loadAll();
        }
        setNewFamilyName("");
        setNewFamilyDesc("");
        showToast(`Famille « ${name} » ajoutée !`);
      } else {
        alert(data.error || "Impossible d'ajouter la famille.");
      }
    } catch {
      alert("Erreur réseau lors de l'ajout de la famille.");
    } finally {
      setSavingFamily(false);
    }
  };

  const startEditFamily = (cat: Category) => {
    setEditingFamilyId(cat.id);
    setEditFamilyName(cat.name);
    setEditFamilyDesc(cat.description || "");
  };

  const handleUpdateFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFamilyId || editFamilyName.trim().length < 2) return;
    setUpdatingFamily(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingFamilyId,
          name: editFamilyName.trim(),
          description: editFamilyDesc.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        await loadAll();
        setEditingFamilyId(null);
        showToast(`Famille mise à jour !`);
      } else {
        alert(data.error || "Impossible de modifier la famille.");
      }
    } catch {
      alert("Erreur réseau lors de la modification.");
    } finally {
      setUpdatingFamily(false);
    }
  };

  const confirmDeleteFamily = async () => {
    if (!deleteFamilyTarget) return;
    setDeletingFamily(true);
    try {
      const res = await fetch(
        `/api/admin/categories?id=${encodeURIComponent(deleteFamilyTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        const deletedName = deleteFamilyTarget.name;
        if (Array.isArray(data.categories)) {
          setCategoriesList(data.categories);
        }
        if (familyFilter === deleteFamilyTarget.id) setFamilyFilter("all");
        setDeleteFamilyTarget(null);
        showToast(`Famille « ${deletedName} » supprimée.`);
      }
    } catch {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeletingFamily(false);
    }
  };

  // ============================================================
  // CATEGORIES (rubriques A-Z) HANDLERS
  // ============================================================

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    rubriques.forEach((r) => set.add(r.letter.toUpperCase()));
    return Array.from(set).sort();
  }, [rubriques]);

  const filteredRubriques = useMemo(() => {
    return rubriques.filter((r) => {
      if (familyFilter !== "all" && r.familyId !== familyFilter) return false;
      if (letterFilter !== "all" && r.letter.toUpperCase() !== letterFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${r.name} ${r.familyLabel} ${r.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rubriques, familyFilter, letterFilter, searchQuery]);

  const openCreateRubModal = () => {
    setEditingRubId(null);
    setFormName("");
    setFormFamilyId(categoriesList[0]?.id || "equipements");
    setFormImage("");
    setFormDescription("");
    setIsCatModalOpen(true);
  };

  const openEditRubModal = (rub: CatalogueRubrique) => {
    setEditingRubId(rub.id);
    setFormName(rub.name);
    setFormFamilyId(rub.familyId || categoriesList[0]?.id || "equipements");
    setFormImage(rub.image || "");
    setFormDescription(rub.description || "");
    setIsCatModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormImage(data.url);
        showToast("Photo téléchargée avec succès");
      } else {
        alert(data.error || "Erreur lors de l'upload de la photo");
      }
    } catch {
      alert("Erreur réseau lors de l'upload");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveRubrique = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    setSavingRub(true);
    try {
      const familyObj = categoriesList.find((c) => c.id === formFamilyId);
      const existing = editingRubId
        ? rubriques.find((r) => r.id === editingRubId)
        : undefined;

      const payload = {
        id: editingRubId || undefined,
        name: formName.trim(),
        familyId: formFamilyId,
        familyLabel: familyObj?.name || "Équipements",
        image: formImage.trim(),
        description: formDescription.trim(),
        // Preserve existing subcategories when editing; start empty when creating
        ...(existing
          ? {
              subcategories: existing.subcategories,
              subcategoryDetails: existing.subcategoryDetails,
            }
          : {
              subcategories: [],
            }),
      };

      const res = await fetch("/api/admin/rubriques", {
        method: editingRubId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        await loadAll();
        setIsCatModalOpen(false);
        showToast(
          editingRubId
            ? `Catégorie « ${formName.trim()} » mise à jour !`
            : `Nouvelle catégorie « ${formName.trim()} » ajoutée !`
        );
      } else {
        alert(data.error || "Erreur lors de l'enregistrement");
      }
    } catch {
      alert("Erreur réseau lors de l'enregistrement");
    } finally {
      setSavingRub(false);
    }
  };

  const confirmDeleteRubrique = async () => {
    if (!deleteRubTarget) return;
    setDeletingRub(true);
    try {
      const res = await fetch(
        `/api/admin/rubriques?id=${encodeURIComponent(deleteRubTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (data.success) {
        const deletedName = deleteRubTarget.name;
        setRubriques((prev) => prev.filter((r) => r.id !== deleteRubTarget.id));
        setDeleteRubTarget(null);
        showToast(`Catégorie « ${deletedName} » supprimée.`);
      }
    } catch {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeletingRub(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-2xl bg-[#4D7C0F] text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#4D7C0F]">
            Structure du Catalogue
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5 flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-[#4D7C0F]" />
            <span>Customisation — Familles &amp; Catégories</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Créez et organisez ici vos <strong>Familles principales</strong> et vos{" "}
            <strong>Catégories A–Z</strong>. Elles apparaîtront ensuite automatiquement
            dans la page <strong>Catalogue</strong> pour y ajouter vos sous-catégories.
          </p>
        </div>

        <Link
          href="/admin/rubriques"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#E7EFE0] hover:bg-[#d8e8c8] text-[#3F6212] border border-[#C8DAB8] text-xs font-bold transition-colors shrink-0"
        >
          <Layers className="w-4 h-4" />
          <span>Gérer les sous-catégories</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Section Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("families")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            activeTab === "families"
              ? "bg-[#0B1220] text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:border-[#4D7C0F] hover:text-[#3F6212]"
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Familles principales</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              activeTab === "families"
                ? "bg-[#84CC16] text-[#0B1220]"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {categoriesList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("categories")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
            activeTab === "categories"
              ? "bg-[#0B1220] text-white shadow-sm"
              : "bg-white text-slate-600 border border-slate-200 hover:border-[#4D7C0F] hover:text-[#3F6212]"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Catégories A–Z</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              activeTab === "categories"
                ? "bg-[#84CC16] text-[#0B1220]"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {rubriques.length}
          </span>
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-[#4D7C0F]" />
          <span className="text-xs font-semibold">Chargement de la structure…</span>
        </div>
      ) : activeTab === "families" ? (
        /* ============================================================
           TAB 1: FAMILLES PRINCIPALES
        ============================================================ */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Family Form Card */}
          <form
            onSubmit={handleAddFamily}
            className="lg:col-span-4 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs space-y-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#E7EFE0] border border-[#C8DAB8] flex items-center justify-center">
                <Plus className="w-4 h-4 text-[#4D7C0F]" />
              </div>
              <div>
                <h2 className="text-sm font-black text-slate-900">
                  Ajouter une Famille
                </h2>
                <p className="text-[11px] text-slate-500">
                  Niveau supérieur de classement du site
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nom de la famille *
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={newFamilyName}
                onChange={(e) => setNewFamilyName(e.target.value)}
                placeholder="Ex: Verrerie & Consommables, Biotechnologie..."
                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Description (optionnel)
              </label>
              <textarea
                rows={3}
                value={newFamilyDesc}
                onChange={(e) => setNewFamilyDesc(e.target.value)}
                placeholder="Courte présentation de cette famille d'équipements..."
                className="w-full px-3.5 py-2.5 text-xs bg-[#F8FAFC] focus:bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
              />
            </div>

            <button
              type="submit"
              disabled={savingFamily || newFamilyName.trim().length < 2}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingFamily ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{savingFamily ? "Enregistrement..." : "Ajouter cette famille"}</span>
            </button>
          </form>

          {/* Existing Families List */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200/80 flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900">
                Familles actives ({categoriesList.length})
              </h2>
              <span className="text-[11px] text-slate-500">
                Synchronisées avec Neon &amp; Catalogue
              </span>
            </div>

            <div className="divide-y divide-slate-200/70">
              {categoriesList.map((cat) => {
                const linkedCount = rubriques.filter((r) => r.familyId === cat.id).length;
                const isEditing = editingFamilyId === cat.id;

                return (
                  <div key={cat.id} className="p-5 hover:bg-slate-50/70 transition-colors">
                    {isEditing ? (
                      <form onSubmit={handleUpdateFamily} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Nom de la famille
                            </label>
                            <input
                              type="text"
                              required
                              minLength={2}
                              maxLength={80}
                              value={editFamilyName}
                              onChange={(e) => setEditFamilyName(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 mb-1">
                              Description
                            </label>
                            <input
                              type="text"
                              value={editFamilyDesc}
                              onChange={(e) => setEditFamilyDesc(e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingFamilyId(null)}
                            className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            disabled={updatingFamily}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {updatingFamily ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Save className="w-3.5 h-3.5" />
                            )}
                            <span>Enregistrer</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-sm font-black text-slate-900">
                              {cat.name}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-[#E7EFE0] text-[#3F6212] text-[10px] font-bold">
                              {linkedCount} catégorie{linkedCount > 1 ? "s" : ""}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {cat.id}
                            </span>
                          </div>
                          {cat.description && (
                            <p className="text-xs text-slate-500 line-clamp-2">
                              {cat.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setFamilyFilter(cat.id);
                              setActiveTab("categories");
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#E7EFE0] text-slate-700 hover:text-[#3F6212] text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            Voir catégories
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditFamily(cat)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-[#4D7C0F] hover:border-[#4D7C0F]/40 transition-colors cursor-pointer"
                            title="Modifier cette famille"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={categoriesList.length <= 1}
                            onClick={() => setDeleteFamilyTarget(cat)}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-30"
                            title="Supprimer cette famille"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* ============================================================
           TAB 2: CATÉGORIES A–Z (RUBRIQUES)
        ============================================================ */
        <div className="space-y-5">
          {/* Filters & Create Bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Rechercher une catégorie (ex: Balances, Hottes, Étuves)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>

              <select
                value={familyFilter}
                onChange={(e) => setFamilyFilter(e.target.value)}
                className="text-xs px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
              >
                <option value="all">Toutes les familles ({rubriques.length})</option>
                {categoriesList.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={openCreateRubModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Nouvelle Catégorie</span>
              </button>
            </div>

            {/* Alphabet Filter */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => setLetterFilter("all")}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  letterFilter === "all"
                    ? "bg-[#4D7C0F] text-white"
                    : "bg-[#E4E9F0] text-slate-700 hover:bg-slate-300/70"
                }`}
              >
                Toutes ({rubriques.length})
              </button>
              {availableLetters.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setLetterFilter(letter)}
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors cursor-pointer ${
                    letterFilter === letter
                      ? "bg-[#4D7C0F] text-white"
                      : "bg-white border border-slate-200 text-slate-700 hover:border-[#4D7C0F] hover:text-[#4D7C0F]"
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>

          {/* Categories Grid */}
          {filteredRubriques.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
              <p className="text-sm font-bold text-slate-700">
                Aucune catégorie trouvée
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Modifiez vos filtres ou cliquez sur « Nouvelle Catégorie ».
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredRubriques.map((rub) => (
                <div
                  key={rub.id}
                  className="group bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:border-[#4D7C0F]/60 hover:shadow-md transition-all overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#E4E9F0] overflow-hidden">
                    {rub.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={rub.image}
                        alt={rub.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1">
                        <ImageIcon className="w-6 h-6 opacity-50" />
                        <span className="text-[10px] font-semibold">Aucune photo</span>
                      </div>
                    )}
                    <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#4D7C0F] text-white text-xs font-black flex items-center justify-center shadow-xs">
                      {rub.letter}
                    </span>
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/95 border border-slate-200 text-[10px] font-bold text-slate-700">
                      {rub.familyLabel}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-black text-slate-900 leading-snug">
                        {rub.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {rub.description || "Aucune description renseignée."}
                      </p>
                      <Link
                        href={`/admin/rubriques?rubrique=${encodeURIComponent(rub.id)}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4D7C0F] hover:underline mt-2"
                      >
                        <span>
                          {rub.subcategories.length} sous-catégorie
                          {rub.subcategories.length > 1 ? "s" : ""}
                        </span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditRubModal(rub)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#E7EFE0] hover:bg-[#4D7C0F] text-[#3F6212] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Modifier</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteRubTarget(rub)}
                        className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                        title="Supprimer cette catégorie"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CREATE / EDIT CATEGORY MODAL */}
      {isCatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300 shadow-2xl w-full max-w-xl overflow-hidden my-8">
            <div className="px-6 py-4 bg-[#E4E9F0] border-b border-slate-300/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#E7EFE0] border border-[#C8DAB8]">
                  <ImageIcon className="w-4 h-4 text-[#4D7C0F]" />
                </div>
                <h2 className="text-sm font-black text-slate-900">
                  {editingRubId ? `Modifier : ${formName}` : "Nouvelle Catégorie A–Z"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCatModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveRubrique} className="p-6 space-y-5">
              {/* Photo */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200">
                <div className="sm:col-span-5">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#E4E9F0] border border-slate-200">
                    {formImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={formImage}
                        alt="Aperçu"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                        Aucune image
                      </div>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-7 space-y-2.5">
                  <label className="block text-xs font-bold text-slate-800">
                    Photo principale de la catégorie
                  </label>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold cursor-pointer transition-colors">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>{uploading ? "Téléchargement..." : "Choisir une photo (PC)"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  <input
                    type="text"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="Ou coller une URL (/uploads/...)"
                    className="w-full px-3 py-2 text-[11px] bg-[#F8FAFC] border border-slate-300 rounded-lg focus:outline-none focus:border-[#4D7C0F]"
                  />
                </div>
              </div>

              {/* Name & Family */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nom de la catégorie *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Ex: Balances, Autoclaves, Étuves..."
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Famille principale *
                  </label>
                  <select
                    value={formFamilyId}
                    onChange={(e) => setFormFamilyId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                  >
                    {categoriesList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description générale
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Courte présentation technique de cette gamme d'équipements..."
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                />
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCatModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingRub}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {savingRub ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{savingRub ? "Enregistrement..." : "Enregistrer"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE FAMILY CONFIRMATION */}
      {deleteFamilyTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deletingFamily && setDeleteFamilyTarget(null)}
        >
          <div
            className="bg-[#F8FAFC] rounded-3xl border border-slate-300/80 shadow-2xl w-full max-w-md overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200/80 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">
                  Supprimer la famille « {deleteFamilyTarget.name} » ?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Les catégories déjà créées ne seront pas supprimées, mais cette famille ne sera plus proposée dans les filtres.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingFamily}
                onClick={() => setDeleteFamilyTarget(null)}
                className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deletingFamily}
                onClick={confirmDeleteFamily}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingFamily ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CATEGORY CONFIRMATION */}
      {deleteRubTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deletingRub && setDeleteRubTarget(null)}
        >
          <div
            className="bg-[#F8FAFC] rounded-3xl border border-slate-300/80 shadow-2xl w-full max-w-md overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200/80 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900">
                  Supprimer la catégorie « {deleteRubTarget.name} » ?
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Cette action est irréversible. La catégorie et ses sous-catégories seront immédiatement retirées du catalogue public.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingRub}
                onClick={() => setDeleteRubTarget(null)}
                className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deletingRub}
                onClick={confirmDeleteRubrique}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deletingRub ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>Supprimer définitivement</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
