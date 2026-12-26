"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Upload,
  Plus,
  Trash2,
  Image as ImageIcon,
  Check,
  ArrowLeft,
  Save,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Zap,
} from "lucide-react";
import { Product, Category } from "@/types";
import { CATEGORIES } from "@/data/products";
import { CATALOGUE_RUBRIQUES, CatalogueRubrique } from "@/data/catalogueRubriques";

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  balances: "instruments",
  optique: "instruments",
  appareils: "equipements",
  chimie: "produits-chimiques",
  mobilier: "mobiliers-laboratoires",
  consommables: "filtration",
};

function normalizeCategoryId(raw?: string): string {
  if (!raw) return CATEGORIES[0].id;
  if (CATEGORIES.some((c) => c.id === raw)) return raw;
  return LEGACY_CATEGORY_MAP[raw] || CATEGORIES[0].id;
}

interface ProductFormProps {
  initialProduct?: Partial<Product>;
  isEdit?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function ProductForm({
  initialProduct,
  isEdit = false,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const router = useRouter();
  const [showAdvanced, setShowAdvanced] = useState<boolean>(isEdit);

  const initialCatId = normalizeCategoryId(initialProduct?.category);
  const initialCatObj =
    CATEGORIES.find((c) => c.id === initialCatId) || CATEGORIES[0];

  const [categoriesList, setCategoriesList] = useState<Category[]>(CATEGORIES);
  const [rubriquesList, setRubriquesList] =
    useState<CatalogueRubrique[]>(CATALOGUE_RUBRIQUES);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/rubriques").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/categories").then((r) => r.json()).catch(() => null),
    ]).then(([rubData, catData]) => {
      if (!active) return;
      if (rubData?.success && Array.isArray(rubData.rubriques) && rubData.rubriques.length > 0) {
        setRubriquesList(rubData.rubriques);
      }
      if (catData?.success && Array.isArray(catData.categories) && catData.categories.length > 0) {
        setCategoriesList(catData.categories);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: initialProduct?.name || "",
    reference: initialProduct?.reference || "",
    brand: initialProduct?.brand || "",
    category: initialCatObj.id,
    categoryLabel: initialCatObj.name,
    rubriqueId: initialProduct?.rubriqueId || "",
    subcategory: initialProduct?.subcategory || initialCatObj.subcategories[0] || "Général",
    price: initialProduct?.price || "Sur devis",
    inStock:
      initialProduct?.inStock !== undefined ? initialProduct.inStock : true,
    isPopular: initialProduct?.isPopular || false,
    image: initialProduct?.image || "",
    shortDescription: initialProduct?.shortDescription || "",
    description: initialProduct?.description || "",
    specifications: initialProduct?.specifications || [
      { name: "Portée max", value: "220 g" },
      { name: "Précision", value: "0.1 mg" },
    ],
    features: initialProduct?.features || [
      "Conforme ISO / BPF",
      "Écran tactile couleur",
    ],
    applications: initialProduct?.applications || [
      "Contrôle Qualité",
      "Recherche",
    ],
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleAddSpec = () => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...(prev.specifications || []), { name: "", value: "" }],
    }));
  };

  const handleUpdateSpec = (
    index: number,
    field: "name" | "value",
    val: string
  ) => {
    setFormData((prev) => {
      const list = [...(prev.specifications || [])];
      list[index] = { ...list[index], [field]: val };
      return { ...prev, specifications: list };
    });
  };

  const handleRemoveSpec = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const body = new FormData();
    body.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (data.success) {
        setFormData((prev) => ({ ...prev, image: data.url }));
      } else {
        alert(data.error || "Erreur upload");
      }
    } catch {
      alert("Erreur réseau lors de l'upload de l'image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    if (!formData.name || !formData.reference) {
      setError("Le nom et la référence du produit sont obligatoires.");
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        id: initialProduct?.id || formData.id,
      };

      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        if (onSuccess) {
          setTimeout(() => {
            onSuccess();
          }, 450);
        } else {
          setTimeout(() => {
            router.push("/admin/products");
            router.refresh();
          }, 900);
        }
      } else {
        setError(data.error || "Erreur lors de l'enregistrement du produit.");
      }
    } catch {
      setError("Erreur réseau.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={onCancel ? "space-y-5 pb-6" : "max-w-4xl space-y-5 pb-20"}>
      {/* Top bar (only shown in full-page mode) */}
      {!onCancel && (
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/admin/products"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour au catalogue</span>
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-full shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>
              {submitting
                ? "Enregistrement..."
                : isEdit
                ? "Enregistrer"
                : "Publier le Produit"}
            </span>
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-xs font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl text-xs font-semibold flex items-center gap-2.5">
          <Check className="w-5 h-5 text-[#4D7C0F] shrink-0" />
          <span>Produit enregistré avec succès ! Redirection en cours...</span>
        </div>
      )}

      {/* CARD 1 : AJOUT EXPRESS (Essential Fields Only) */}
      <div className="bg-[#F8FAFC] p-6 md:p-7 rounded-3xl border border-slate-300/60 shadow-2xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#E7EFE0] text-[#4D7C0F]">
              <Zap className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Informations Essentielles (Ajout Express)
              </h2>
              <p className="text-[11px] text-slate-500">
                Remplissez ces champs clés pour publier en 20 secondes.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nom */}
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Désignation / Nom du Produit *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="ex: Balance Analytique Ohaus Pioneer PX224"
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
          </div>

          {/* Référence */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Référence Catalogue *
            </label>
            <input
              type="text"
              required
              value={formData.reference}
              onChange={(e) =>
                setFormData({ ...formData, reference: e.target.value })
              }
              placeholder="ex: PX224 / RB-OH-01"
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
          </div>

          {/* Marque */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Marque Fabricant (optionnel)
            </label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) =>
                setFormData({ ...formData, brand: e.target.value })
              }
              placeholder="ex: Ohaus, Sartorius, Memmert, Testo"
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
          </div>

          {/* Catégorie */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Catégorie Principale *
            </label>
            <select
              value={formData.category}
              onChange={(e) => {
                const val = e.target.value;
                const matched = categoriesList.find((c) => c.id === val);
                const currentRub = rubriquesList.find(
                  (r) => r.id === formData.rubriqueId
                );
                const keepRub = currentRub && currentRub.familyId === val;
                setFormData({
                  ...formData,
                  category: val,
                  categoryLabel: matched?.name || val,
                  rubriqueId: keepRub ? formData.rubriqueId : undefined,
                });
              }}
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            >
              {categoriesList.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Rubrique A-Z (filtrée automatiquement sur la catégorie choisie) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Rubrique A–Z (Index Catalogue)
            </label>
            <select
              value={formData.rubriqueId || ""}
              onChange={(e) => {
                const rubId = e.target.value;
                const matchedRub = rubriquesList.find((r) => r.id === rubId);
                setFormData({
                  ...formData,
                  rubriqueId: rubId || undefined,
                  ...(matchedRub ? { subcategory: matchedRub.name } : {}),
                });
              }}
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            >
              <option value="">— Choisir une rubrique A–Z —</option>
              {(() => {
                const matching = rubriquesList.filter(
                  (r) => r.familyId === formData.category
                );
                const listToShow = matching.length > 0 ? matching : rubriquesList;
                return listToShow.map((r) => (
                  <option key={r.id} value={r.id}>
                    [{r.letter}] {r.name}
                  </option>
                ));
              })()}
            </select>
          </div>

          {/* Prix */}
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Prix (MAD HT ou &quot;Sur devis&quot;)
            </label>
            <input
              type="text"
              value={formData.price || ""}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              placeholder='ex: 18 500 DH HT ou "Sur devis"'
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 font-mono focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
          </div>

          {/* Stock & Popular Toggles */}
          <div className="md:col-span-2 flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.inStock !== false}
                onChange={(e) =>
                  setFormData({ ...formData, inStock: e.target.checked })
                }
                className="w-4 h-4 accent-[#4D7C0F] rounded"
              />
              <span className="text-xs font-bold text-slate-800">
                Produit En Stock (Expédition 24/48h)
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formData.isPopular)}
                onChange={(e) =>
                  setFormData({ ...formData, isPopular: e.target.checked })
                }
                className="w-4 h-4 accent-[#4D7C0F] rounded"
              />
              <span className="text-xs font-semibold text-slate-600">
                Mettre en avant sur l&apos;accueil (Populaire)
              </span>
            </label>
          </div>
        </div>

        {/* Photo Upload Section */}
        <div className="space-y-3 pt-4 border-t border-slate-200/80">
          <label className="block text-xs font-bold text-slate-700">
            Photo de l&apos;Équipement
          </label>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative w-24 h-24 rounded-2xl bg-white border border-slate-200 overflow-hidden shrink-0">
              {formData.image ? (
                <Image
                  src={formData.image}
                  alt="Aperçu"
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1 text-[10px]">
                  <ImageIcon className="w-5 h-5" />
                  <span>Aucune photo</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 flex-1 w-full">
              <div className="flex flex-wrap items-center gap-3">
                <label className="px-4 py-2 bg-white hover:bg-[#E7EFE0] text-slate-800 hover:text-[#3F6212] font-bold text-xs rounded-xl border border-slate-300 hover:border-[#C8DAB8] transition-colors flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#4D7C0F]" />
                  <span>
                    {uploadingImage
                      ? "Upload en cours..."
                      : "Choisir une Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>

                {formData.image && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: "" })}
                    className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    Supprimer la photo
                  </button>
                )}
              </div>

              <input
                type="text"
                value={formData.image || ""}
                onChange={(e) =>
                  setFormData({ ...formData, image: e.target.value })
                }
                placeholder="Ou coller une URL directe d'image (https://...)"
                className="w-full text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* CARD 2 : COLLAPSIBLE ADVANCED DETAILS */}
      <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300/60 shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white transition-colors cursor-pointer"
        >
          <div>
            <h3 className="text-sm font-black text-slate-900">
              Détails Techniques &amp; Descriptions (Optionnel)
            </h3>
            <p className="text-[11px] text-slate-500">
              Sous-catégorie, descriptions et tableau de spécifications.
            </p>
          </div>
          <span className="p-1.5 rounded-lg bg-slate-200/70 text-slate-600">
            {showAdvanced ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </span>
        </button>

        {showAdvanced && (
          <div className="p-6 pt-2 space-y-5 border-t border-slate-200/80">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Sous-catégorie (Précision)
              </label>
              <input
                type="text"
                value={formData.subcategory || ""}
                onChange={(e) =>
                  setFormData({ ...formData, subcategory: e.target.value })
                }
                placeholder="ex: Balances Analytiques (0.1 mg)"
                className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Description Courte (Aperçu fiche &amp; catalogue)
              </label>
              <input
                type="text"
                value={formData.shortDescription || ""}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    shortDescription: e.target.value,
                  })
                }
                placeholder="ex: Balance analytique 220g / 0.1mg avec cage de pesée en verre"
                className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Description Détaillée
              </label>
              <textarea
                rows={4}
                value={formData.description || ""}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Description technique complète, fonctionnement, avantages..."
                className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
              />
            </div>

            {/* Specifications Table */}
            <div className="space-y-3 pt-2 border-t border-slate-200/80">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Spécifications Techniques
                </label>
                <button
                  type="button"
                  onClick={handleAddSpec}
                  className="px-3 py-1.5 bg-[#E7EFE0] hover:bg-[#dce8d1] text-[#3F6212] font-bold text-xs rounded-lg border border-[#C8DAB8] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter une ligne</span>
                </button>
              </div>

              <div className="space-y-2">
                {(formData.specifications || []).map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={spec.name}
                      onChange={(e) =>
                        handleUpdateSpec(idx, "name", e.target.value)
                      }
                      placeholder="Paramètre (ex: Précision)"
                      className="w-1/2 text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={spec.value}
                      onChange={(e) =>
                        handleUpdateSpec(idx, "value", e.target.value)
                      }
                      placeholder="Valeur (ex: 0.1 mg)"
                      className="w-1/2 text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSpec(idx)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0 cursor-pointer"
                      title="Supprimer la ligne"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Save Bar */}
      <div className="mt-6 flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-white border border-slate-300/80 shadow-sm">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Fermer
          </button>
        ) : (
          <Link
            href="/admin/products"
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            Annuler
          </Link>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-full shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>
            {submitting
              ? "Enregistrement..."
              : isEdit
              ? "Enregistrer les Modifications"
              : "Créer & Publier le Produit"}
          </span>
        </button>
      </div>
    </form>
  );
}
