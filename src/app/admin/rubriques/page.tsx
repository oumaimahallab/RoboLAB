"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Upload,
  X,
  Check,
  Layers,
  Loader2,
  Image as ImageIcon,
  Save,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from "lucide-react";
import { CatalogueRubrique, SubcategoryDetail } from "@/data/catalogueRubriques";
import { CATEGORIES } from "@/data/products";

export default function AdminRubriquesPage() {
  const [rubriques, setRubriques] = useState<CatalogueRubrique[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all");
  const [letterFilter, setLetterFilter] = useState("all");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formFamilyId, setFormFamilyId] = useState("equipements");
  const [formImage, setFormImage] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formSubcategories, setFormSubcategories] = useState<string[]>([]);
  const [formSubcategoryDetails, setFormSubcategoryDetails] = useState<
    Record<string, SubcategoryDetail>
  >({});
  const [expandedSubcat, setExpandedSubcat] = useState<string | null>(null);
  const [uploadingSubcat, setUploadingSubcat] = useState<string | null>(null);
  const [newSubcatInput, setNewSubcatInput] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CatalogueRubrique | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchRubriques = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/rubriques");
      const data = await res.json();
      if (data.success && Array.isArray(data.rubriques)) {
        setRubriques(data.rubriques);
      }
    } catch (err) {
      console.error("Erreur chargement rubriques:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRubriques();
  }, []);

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
        const hay = `${r.name} ${r.familyLabel} ${r.description} ${r.subcategories.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rubriques, familyFilter, letterFilter, searchQuery]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormName("");
    setFormFamilyId("equipements");
    setFormImage("/images/hero-lab-modern.jpg");
    setFormDescription("");
    setFormSubcategories([]);
    setFormSubcategoryDetails({});
    setExpandedSubcat(null);
    setNewSubcatInput("");
    setIsModalOpen(true);
  };

  const openEditModal = (rub: CatalogueRubrique) => {
    setEditingId(rub.id);
    setFormName(rub.name);
    setFormFamilyId(rub.familyId);
    setFormImage(rub.image);
    setFormDescription(rub.description);
    setFormSubcategories([...rub.subcategories]);
    setFormSubcategoryDetails(rub.subcategoryDetails ? { ...rub.subcategoryDetails } : {});
    setExpandedSubcat(null);
    setNewSubcatInput("");
    setIsModalOpen(true);
  };

  const handleSubcatImageUpload = async (
    subName: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSubcat(subName);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormSubcategoryDetails((prev) => ({
          ...prev,
          [subName]: {
            ...(prev[subName] || {}),
            image: data.url,
          },
        }));
        showToast(`Photo ajoutée pour « ${subName} »`);
      } else {
        alert(data.error || "Erreur lors de l'upload");
      }
    } catch (err) {
      console.error("Erreur upload sous-catégorie:", err);
      alert("Erreur réseau lors de l'upload");
    } finally {
      setUploadingSubcat(null);
    }
  };

  const updateSubcatDetail = (
    subName: string,
    field: "image" | "description",
    value: string
  ) => {
    setFormSubcategoryDetails((prev) => ({
      ...prev,
      [subName]: {
        ...(prev[subName] || {}),
        [field]: value,
      },
    }));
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
    } catch (err) {
      console.error("Erreur upload:", err);
      alert("Erreur réseau lors de l'upload");
    } finally {
      setUploading(false);
    }
  };

  const handleAddSubcategory = () => {
    const val = newSubcatInput.trim();
    if (!val) return;
    if (!formSubcategories.includes(val)) {
      setFormSubcategories((prev) => [...prev, val]);
    }
    setNewSubcatInput("");
  };

  const handleRemoveSubcategory = (idx: number) => {
    setFormSubcategories((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    setSaving(true);
    try {
      const familyObj = CATEGORIES.find((c) => c.id === formFamilyId);
      const payload = {
        id: editingId || undefined,
        name: formName.trim(),
        familyId: formFamilyId,
        familyLabel: familyObj?.name || "Équipements",
        image: formImage.trim() || "/images/hero-lab-modern.jpg",
        description: formDescription.trim(),
        subcategories: formSubcategories.length > 0 ? formSubcategories : [formName.trim()],
        subcategoryDetails: formSubcategoryDetails,
      };

      const res = await fetch("/api/admin/rubriques", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        await fetchRubriques();
        setIsModalOpen(false);
        showToast(editingId ? "Rubrique mise à jour !" : "Nouvelle rubrique ajoutée !");
      } else {
        alert(data.error || "Erreur lors de l'enregistrement");
      }
    } catch (err) {
      console.error("Erreur sauvegarde rubrique:", err);
      alert("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (rub: CatalogueRubrique) => {
    setDeleteTarget(rub);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/rubriques?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        const deletedName = deleteTarget.name;
        setRubriques((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        setDeleteTarget(null);
        showToast(`Rubrique « ${deletedName} » supprimée`);
      }
    } catch (err) {
      console.error("Erreur suppression:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#4D7C0F] text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-[#F8FAFC] rounded-3xl p-6 border border-slate-300/60 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#4D7C0F]">
            Catalogue Public A–Z
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5 flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-[#4D7C0F]" />
            <span>Gestion des Rubriques A–Z & Photos</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Modifiez la photo générale, la description et les sous-catégories de chaque gamme. Les changements apparaissent immédiatement sur le site.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-sm transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle Rubrique</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#F8FAFC] rounded-2xl p-4 border border-slate-300/60 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Rechercher une rubrique ou sous-catégorie (ex: Balances, Memmert, Hottes)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          {/* Family Filter */}
          <select
            value={familyFilter}
            onChange={(e) => setFamilyFilter(e.target.value)}
            className="text-xs px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
          >
            <option value="all">Toutes les familles ({rubriques.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Alphabet Quick Filter */}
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

      {/* Rubriques Grid */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-[#4D7C0F]" />
          <span className="text-xs font-semibold">Chargement des rubriques…</span>
        </div>
      ) : filteredRubriques.length === 0 ? (
        <div className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 p-12 text-center">
          <p className="text-sm font-bold text-slate-700">Aucune rubrique trouvée</p>
          <p className="text-xs text-slate-500 mt-1">
            Modifiez vos filtres ou ajoutez une nouvelle rubrique.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredRubriques.map((rub) => (
            <div
              key={rub.id}
              className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 shadow-2xs hover:border-[#4D7C0F]/50 hover:shadow-sm transition-all overflow-hidden flex flex-col"
            >
              {/* Photo */}
              <div className="relative aspect-[16/10] bg-[#E4E9F0] overflow-hidden">
                <img
                  src={rub.image}
                  alt={rub.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#4D7C0F] text-white text-xs font-black flex items-center justify-center shadow-xs">
                  {rub.letter}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/92 border border-slate-200 text-[10px] font-bold text-slate-700">
                  {rub.familyLabel}
                </span>
              </div>

              {/* Body */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900 leading-snug">
                    {rub.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {rub.description}
                  </p>
                  <p className="text-[11px] font-bold text-[#4D7C0F] mt-2">
                    {rub.subcategories.length} catégorie{rub.subcategories.length > 1 ? "s" : ""}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(rub)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#E7EFE0] hover:bg-[#4D7C0F] text-[#3F6212] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Modifier photo & infos</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rub)}
                    className="p-2 rounded-xl bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
                    title="Supprimer cette rubrique"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EDIT / CREATE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300 shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#E4E9F0] border-b border-slate-300/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-[#E7EFE0] border border-[#C8DAB8]">
                  <ImageIcon className="w-4 h-4 text-[#4D7C0F]" />
                </div>
                <h2 className="text-sm font-black text-slate-900">
                  {editingId ? `Modifier : ${formName}` : "Nouvelle Rubrique Catalogue"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Photo Upload + Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200">
                <div className="sm:col-span-5">
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#E4E9F0] border border-slate-200">
                    {formImage ? (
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
                    Photo générale de la rubrique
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
                    placeholder="Ou coller une URL d'image (/uploads/...)"
                    className="w-full px-3 py-2 text-[11px] bg-[#F8FAFC] border border-slate-300 rounded-lg focus:outline-none focus:border-[#4D7C0F]"
                  />
                </div>
              </div>

              {/* Name & Family */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nom de la rubrique *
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
                    {CATEGORIES.map((c) => (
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
                  rows={2}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Courte présentation technique de cette gamme d'équipements..."
                  className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
                />
              </div>

              {/* Subcategories List Manager */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  Sous-catégories affichées après « Voir plus » ({formSubcategories.length})
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubcatInput}
                    onChange={(e) => setNewSubcatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSubcategory();
                      }
                    }}
                    placeholder="Ex: Balances Sartorius, Balances Ohaus..."
                    className="flex-1 px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                  />
                  <button
                    type="button"
                    onClick={handleAddSubcategory}
                    className="px-4 py-2 rounded-xl bg-[#E7EFE0] hover:bg-[#4D7C0F] text-[#3F6212] hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    + Ajouter
                  </button>
                </div>

                {formSubcategories.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {formSubcategories.map((sub, idx) => {
                      const detail = formSubcategoryDetails[sub] || {};
                      const isExpanded = expandedSubcat === sub;
                      const isUp = uploadingSubcat === sub;

                      return (
                        <div
                          key={`${sub}-${idx}`}
                          className="rounded-xl bg-white border border-slate-200/90 overflow-hidden"
                        >
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              {detail.image ? (
                                <img
                                  src={detail.image}
                                  alt={sub}
                                  className="w-8 h-8 rounded-lg object-contain bg-[#F8FAFC] border border-slate-200 shrink-0 p-0.5"
                                />
                              ) : (
                                <span className="w-7 h-7 rounded-lg bg-[#E7EFE0] text-[#3F6212] text-[10px] font-black flex items-center justify-center shrink-0">
                                  {String(idx + 1).padStart(2, "0")}
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {sub}
                                </p>
                                {(detail.image || detail.description) && (
                                  <p className="text-[10px] text-[#4D7C0F] font-semibold">
                                    {[
                                      detail.image ? "Photo ajoutée" : "",
                                      detail.description ? "Infos renseignées" : "",
                                    ]
                                      .filter(Boolean)
                                      .join(" • ")}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSubcat(isExpanded ? null : sub)
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                                  isExpanded
                                    ? "bg-[#4D7C0F] text-white"
                                    : "bg-[#EEF2F6] hover:bg-[#E7EFE0] text-slate-700 hover:text-[#3F6212]"
                                }`}
                              >
                                <span>Photo & Infos</span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSubcategory(idx)}
                                className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                                title="Retirer cette sous-catégorie"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          {/* Expandable Per-Subcategory Photo & Info Editor */}
                          {isExpanded && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 bg-[#F8FAFC] space-y-3">
                              <div className="flex flex-wrap items-center gap-3">
                                {detail.image && (
                                  <img
                                    src={detail.image}
                                    alt={sub}
                                    className="w-16 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
                                  />
                                )}
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-[11px] font-bold cursor-pointer transition-colors">
                                  {isUp ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Upload className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {isUp
                                      ? "Upload..."
                                      : detail.image
                                      ? "Changer la photo"
                                      : "Ajouter une photo (optionnel)"}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleSubcatImageUpload(sub, e)}
                                    className="hidden"
                                    disabled={isUp}
                                  />
                                </label>
                                {detail.image && (
                                  <button
                                    type="button"
                                    onClick={() => updateSubcatDetail(sub, "image", "")}
                                    className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                                  >
                                    Retirer la photo
                                  </button>
                                )}
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                  Informations / caractéristiques de « {sub} »
                                </label>
                                <textarea
                                  rows={2}
                                  value={detail.description || ""}
                                  onChange={(e) =>
                                    updateSubcatDetail(sub, "description", e.target.value)
                                  }
                                  placeholder="Ex: Vitesse 100–1500 tr/min, plateau céramique résistant aux produits chimiques..."
                                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#4D7C0F]"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROFESSIONAL DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="bg-[#F8FAFC] rounded-3xl border border-slate-300/80 shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-5">
              {/* Icon & Title */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200/80 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-black text-slate-900">
                    Supprimer cette rubrique ?
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Cette action est irréversible. La rubrique et ses sous-catégories seront immédiatement retirées du catalogue public.
                  </p>
                </div>
              </div>

              {/* Target Rubrique Preview Card */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-slate-200/90">
                <img
                  src={deleteTarget.image}
                  alt={deleteTarget.name}
                  className="w-14 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 truncate">
                    {deleteTarget.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {deleteTarget.familyLabel} • {deleteTarget.subcategories.length} catégorie
                    {deleteTarget.subcategories.length > 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>{deleting ? "Suppression..." : "Supprimer définitivement"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
