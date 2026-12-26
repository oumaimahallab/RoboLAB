"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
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
  Save,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { CatalogueRubrique, SubcategoryDetail } from "@/data/catalogueRubriques";
import { CATEGORIES } from "@/data/products";
import { Category } from "@/types";

export default function AdminRubriquesPage() {
  const [rubriques, setRubriques] = useState<CatalogueRubrique[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>(CATEGORIES);
  const [loading, setLoading] = useState(true);

  // Grid filters
  const [searchQuery, setSearchQuery] = useState("");
  const [familyFilter, setFamilyFilter] = useState("all");
  const [letterFilter, setLetterFilter] = useState("all");

  // Subcategories Modal state (edits ONLY subcategories of an existing Category from Customisation)
  const [activeRubrique, setActiveRubrique] = useState<CatalogueRubrique | null>(null);
  const [formSubcategories, setFormSubcategories] = useState<string[]>([]);
  const [formSubcategoryDetails, setFormSubcategoryDetails] = useState<
    Record<string, SubcategoryDetail>
  >({});
  const [expandedSubcat, setExpandedSubcat] = useState<string | null>(null);
  const [uploadingSubcat, setUploadingSubcat] = useState<string | null>(null);

  // New subcategory inline box
  const [newSubcatInput, setNewSubcatInput] = useState("");
  const [newSubcatDesc, setNewSubcatDesc] = useState("");
  const [newSubcatImage, setNewSubcatImage] = useState("");
  const [uploadingNewSubcat, setUploadingNewSubcat] = useState(false);
  const [showAddSubcatBox, setShowAddSubcatBox] = useState(false);
  const [subcatError, setSubcatError] = useState("");
  const subcatInputRef = React.useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [rubRes, catRes] = await Promise.all([
        fetch("/api/admin/rubriques", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      const [rubData, catData] = await Promise.all([rubRes.json(), catRes.json()]);
      if (rubData?.success && Array.isArray(rubData.rubriques)) {
        setRubriques(rubData.rubriques);
      }
      if (catData?.success && Array.isArray(catData.categories) && catData.categories.length > 0) {
        setCategoriesList(catData.categories);
      }
    } catch (err) {
      console.error("Erreur chargement catalogue:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchAll();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const openSubcategoriesModal = (rub: CatalogueRubrique, openAddForm = false) => {
    setActiveRubrique(rub);
    setFormSubcategories([...rub.subcategories]);
    setFormSubcategoryDetails(
      rub.subcategoryDetails ? { ...rub.subcategoryDetails } : {}
    );
    setExpandedSubcat(null);
    setNewSubcatInput("");
    setNewSubcatDesc("");
    setNewSubcatImage("");
    setSubcatError("");
    setShowAddSubcatBox(openAddForm);
    if (openAddForm) {
      window.setTimeout(() => subcatInputRef.current?.focus(), 60);
    }
  };

  // Support deep link ?rubrique=<id> from Customisation page
  useEffect(() => {
    if (typeof window === "undefined" || rubriques.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("rubrique");
    if (!targetId) return;
    const found = rubriques.find((r) => r.id === targetId);
    if (found) {
      const timer = window.setTimeout(() => {
        openSubcategoriesModal(found, false);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [rubriques]);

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
    } catch {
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

  const handleNewSubcatImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingNewSubcat(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setNewSubcatImage(data.url);
        showToast("Photo de la nouvelle sous-catégorie chargée !");
      } else {
        alert(data.error || "Erreur lors de l'upload de la photo");
      }
    } catch {
      alert("Erreur réseau lors de l'upload");
    } finally {
      setUploadingNewSubcat(false);
      e.target.value = "";
    }
  };

  const handleOpenAddSubcatBox = () => {
    setShowAddSubcatBox(true);
    setSubcatError("");
    window.setTimeout(() => subcatInputRef.current?.focus(), 30);
  };

  const handleAddSubcategory = () => {
    const raw = newSubcatInput.trim();
    if (!raw) {
      setSubcatError("Veuillez saisir le nom de la sous-catégorie.");
      subcatInputRef.current?.focus();
      return;
    }
    setSubcatError("");
    const entries = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const added: string[] = [];
    for (const val of entries) {
      if (!formSubcategories.includes(val) && !added.includes(val)) {
        added.push(val);
      }
    }
    if (added.length === 0) {
      setExpandedSubcat(entries[0]);
      setShowAddSubcatBox(false);
      showToast(`« ${entries[0]} » existe déjà dans cette catégorie.`);
      setNewSubcatInput("");
      setNewSubcatDesc("");
      setNewSubcatImage("");
      return;
    }
    setFormSubcategories((prev) => [...added, ...prev]);
    if (newSubcatImage || newSubcatDesc.trim()) {
      setFormSubcategoryDetails((prev) => {
        const next = { ...prev };
        for (const name of added) {
          next[name] = {
            ...(newSubcatImage ? { image: newSubcatImage } : {}),
            ...(newSubcatDesc.trim() ? { description: newSubcatDesc.trim() } : {}),
          };
        }
        return next;
      });
    }
    setExpandedSubcat(added[0]);
    setNewSubcatInput("");
    setNewSubcatDesc("");
    setNewSubcatImage("");
    setShowAddSubcatBox(false);
    showToast(
      added.length === 1
        ? `« ${added[0]} » ajoutée ! Cliquez sur Enregistrer en bas.`
        : `${added.length} sous-catégories ajoutées ! Cliquez sur Enregistrer.`
    );
  };

  const handleRenameSubcategory = (oldName: string, newNameRaw: string) => {
    const newName = newNameRaw.trim();
    if (!newName || newName === oldName || formSubcategories.includes(newName)) return;
    setFormSubcategories((prev) =>
      prev.map((s) => (s === oldName ? newName : s))
    );
    setFormSubcategoryDetails((prev) => {
      if (!prev[oldName]) return prev;
      const next = { ...prev };
      next[newName] = next[oldName];
      delete next[oldName];
      return next;
    });
    if (expandedSubcat === oldName) {
      setExpandedSubcat(newName);
    }
  };

  const handleRemoveSubcategory = (idx: number) => {
    setFormSubcategories((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveSubcategories = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRubrique) return;

    setSaving(true);
    try {
      const pendingSub = newSubcatInput.trim();
      const finalSubcategories =
        pendingSub && !formSubcategories.includes(pendingSub)
          ? [pendingSub, ...formSubcategories]
          : formSubcategories;

      const payload: CatalogueRubrique = {
        ...activeRubrique,
        subcategories: finalSubcategories,
        subcategoryDetails: formSubcategoryDetails,
      };

      const res = await fetch("/api/admin/rubriques", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        await fetchAll();
        setActiveRubrique(null);
        showToast(`Sous-catégories de « ${activeRubrique.name} » enregistrées !`);
      } else {
        alert(data.error || "Erreur lors de l'enregistrement");
      }
    } catch {
      alert("Erreur réseau lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-2xl bg-[#4D7C0F] text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#4D7C0F]">
            Catalogue Public A–Z
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5 flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-[#4D7C0F]" />
            <span>Gestion des Sous-catégories</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Choisissez une <strong>Famille</strong> et une <strong>Catégorie</strong> créées dans{" "}
            <strong>Customisation</strong> pour ajouter ou modifier leurs sous-catégories (photos et fiches).
          </p>
        </div>

        <Link
          href="/admin/customisation"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#E7EFE0] hover:bg-[#d8e8c8] text-[#3F6212] border border-[#C8DAB8] text-xs font-bold transition-colors shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>Gérer Familles &amp; Catégories</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Rechercher une catégorie ou sous-catégorie (ex: Balances, Memmert, Hottes)..."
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

      {/* Categories Grid (click any card to manage its subcategories) */}
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-7 h-7 animate-spin text-[#4D7C0F]" />
          <span className="text-xs font-semibold">Chargement du catalogue…</span>
        </div>
      ) : filteredRubriques.length === 0 ? (
        <div className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 p-12 text-center space-y-2">
          <p className="text-sm font-bold text-slate-700">Aucune catégorie trouvée</p>
          <p className="text-xs text-slate-500">
            Modifiez vos filtres ou ajoutez une nouvelle catégorie dans{" "}
            <Link href="/admin/customisation" className="text-[#4D7C0F] font-bold underline">
              Customisation
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredRubriques.map((rub) => (
            <div
              key={rub.id}
              onClick={() => openSubcategoriesModal(rub, false)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openSubcategoriesModal(rub, false);
                }
              }}
              className="group bg-[#F8FAFC] rounded-2xl border border-slate-300/60 shadow-2xs hover:border-[#4D7C0F]/60 hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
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
                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-[11px] font-semibold">
                    Aucune photo
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 w-7 h-7 rounded-full bg-[#4D7C0F] text-white text-xs font-black flex items-center justify-center shadow-xs">
                  {rub.letter}
                </span>
                <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/92 border border-slate-200 text-[10px] font-bold text-slate-700">
                  {rub.familyLabel}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900 group-hover:text-[#4D7C0F] transition-colors leading-snug">
                    {rub.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                    {rub.subcategories.slice(0, 3).join(" • ")}
                    {rub.subcategories.length > 3 ? ` +${rub.subcategories.length - 3}` : ""}
                  </p>
                  <p className="text-[11px] font-bold text-[#4D7C0F] mt-2">
                    {rub.subcategories.length} sous-catégorie
                    {rub.subcategories.length > 1 ? "s" : ""}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/80">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openSubcategoriesModal(rub, false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#E7EFE0] hover:bg-[#4D7C0F] text-[#3F6212] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Gérer les sous-catégories</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUBCATEGORIES MANAGER MODAL */}
      {activeRubrique && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300 shadow-2xl w-full max-w-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#E4E9F0] border-b border-slate-300/70 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {activeRubrique.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeRubrique.image}
                    alt={activeRubrique.name}
                    className="w-11 h-9 rounded-lg object-cover border border-slate-300 shrink-0"
                  />
                ) : (
                  <div className="w-11 h-9 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-[10px] font-black text-[#4D7C0F] shrink-0">
                    {activeRubrique.letter}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-black text-slate-900 truncate">
                      {activeRubrique.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-slate-300 text-[10px] font-bold text-slate-700">
                      {activeRubrique.familyLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Gestion des sous-catégories •{" "}
                    <Link
                      href="/admin/customisation"
                      className="text-[#4D7C0F] font-semibold hover:underline"
                    >
                      Modifier la catégorie dans Customisation
                    </Link>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveRubrique(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleSaveSubcategories}
              className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Sous-catégories affichées après « Voir plus » ({formSubcategories.length})
                  </label>
                  {!showAddSubcatBox && (
                    <button
                      type="button"
                      onClick={handleOpenAddSubcatBox}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter une sous-catégorie</span>
                    </button>
                  )}
                </div>

                {/* Add Subcategory Inline Box */}
                {showAddSubcatBox && (
                  <div className="p-4 rounded-2xl bg-[#F2F7EC] border-2 border-[#4D7C0F]/40 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#3F6212]">
                        Nouvelle sous-catégorie dans « {activeRubrique.name} »
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddSubcatBox(false);
                          setSubcatError("");
                        }}
                        className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <input
                        ref={subcatInputRef}
                        type="text"
                        value={newSubcatInput}
                        onChange={(e) => {
                          setNewSubcatInput(e.target.value);
                          if (subcatError) setSubcatError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSubcategory();
                          }
                        }}
                        placeholder="Nom de la sous-catégorie (ex: Agitateur magnétique chauffant)"
                        className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                      />
                      {subcatError && (
                        <p className="text-[11px] font-semibold text-red-600 mt-1">
                          {subcatError}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {newSubcatImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={newSubcatImage}
                          alt="Aperçu"
                          className="w-12 h-10 rounded-lg object-cover border border-slate-300"
                        />
                      )}
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer">
                        {uploadingNewSubcat ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4D7C0F]" />
                        ) : (
                          <Upload className="w-3.5 h-3.5 text-[#4D7C0F]" />
                        )}
                        <span>
                          {uploadingNewSubcat
                            ? "Upload..."
                            : newSubcatImage
                            ? "Changer la photo"
                            : "Photo (optionnel)"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleNewSubcatImageUpload}
                          className="hidden"
                          disabled={uploadingNewSubcat}
                        />
                      </label>
                      {newSubcatImage && (
                        <button
                          type="button"
                          onClick={() => setNewSubcatImage("")}
                          className="text-[11px] font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Retirer
                        </button>
                      )}
                    </div>

                    <textarea
                      rows={2}
                      value={newSubcatDesc}
                      onChange={(e) => setNewSubcatDesc(e.target.value)}
                      placeholder="Informations / caractéristiques (optionnel)..."
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddSubcatBox(false)}
                        className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-600 text-xs font-bold cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        onClick={handleAddSubcategory}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter à la liste</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Existing Subcategories List */}
                {formSubcategories.length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-4 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                    Aucune sous-catégorie pour le moment. Cliquez sur « Ajouter une sous-catégorie ».
                  </p>
                ) : (
                  <div className="space-y-2">
                    {formSubcategories.map((sub, idx) => {
                      const detail = formSubcategoryDetails[sub] || {};
                      const isExpanded = expandedSubcat === sub;
                      const isUp = uploadingSubcat === sub;

                      return (
                        <div
                          key={`${sub}-${idx}`}
                          className="rounded-2xl bg-white border border-slate-200 overflow-hidden"
                        >
                          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedSubcat(isExpanded ? null : sub)
                              }
                              className="flex-1 flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                            >
                              {detail.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={detail.image}
                                  alt={sub}
                                  className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                              ) : (
                                <span className="w-8 h-8 rounded-lg bg-[#E7EFE0] text-[#3F6212] text-[10px] font-black flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {sub}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {detail.image ? "Photo ✓" : "Sans photo"} •{" "}
                                  {detail.description ? "Infos ✓" : "Sans infos"}
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSubcat(isExpanded ? null : sub)
                                }
                                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                                title="Modifier photo et infos"
                              >
                                {isExpanded ? (
                                  <ChevronUp className="w-4 h-4" />
                                ) : (
                                  <ChevronDown className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveSubcategory(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                title="Supprimer cette sous-catégorie"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-4 pb-4 pt-2 border-t border-slate-100 bg-[#F8FAFC] space-y-3">
                              <div>
                                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                  Nom de la sous-catégorie
                                </label>
                                <input
                                  type="text"
                                  defaultValue={sub}
                                  onBlur={(e) =>
                                    handleRenameSubcategory(sub, e.target.value)
                                  }
                                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#4D7C0F]"
                                />
                              </div>

                              <div className="flex flex-wrap items-center gap-3">
                                {detail.image && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={detail.image}
                                    alt={sub}
                                    className="w-14 h-12 rounded-lg object-cover border border-slate-200"
                                  />
                                )}
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7EFE0] hover:bg-[#d8e8c8] text-[#3F6212] text-[11px] font-bold cursor-pointer">
                                  {isUp ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Upload className="w-3.5 h-3.5" />
                                  )}
                                  <span>
                                    {isUp
                                      ? "Téléchargement..."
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
                  onClick={() => setActiveRubrique(null)}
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
    </div>
  );
}
