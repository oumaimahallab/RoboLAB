"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Plus,
  Search,
  Trash2,
  Edit3,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Copy,
  Check,
  X,
} from "lucide-react";
import { Product, Category } from "@/types";
import ProductForm from "@/components/admin/ProductForm";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "inStock" | "outOfStock">("all");

  // Inline quick price edit
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [savingPrice, setSavingPrice] = useState(false);

  // Duplicate state
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  // Slide-Over Drawer state (Create / Edit without leaving the page)
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerProduct, setDrawerProduct] = useState<Product | null>(null);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  // Delete modal state
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const stockParam = params.get("stock");
      if (stockParam === "outOfStock" || stockParam === "inStock") {
        setStockFilter(stockParam);
      }
      if (params.get("new") === "1") {
        setDrawerProduct(null);
        setDrawerOpen(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Open slide-over when ?edit=<id> is passed from Ctrl+K search
  useEffect(() => {
    if (typeof window === "undefined" || products.length === 0) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const editId = params.get("edit");
      if (editId) {
        const found = products.find((p) => p.id === editId || p.slug === editId);
        if (found) {
          setDrawerProduct(found);
          setDrawerOpen(true);
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [products]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success) {
        setProducts(data.products || []);
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Erreur chargement produits:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const flashNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  const handleToggleStock = async (product: Product) => {
    const updated = { ...product, inStock: !product.inStock };
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? updated : p))
        );
        flashNotification(
          `Stock mis à jour : "${product.name}" est désormais ${
            updated.inStock ? "en stock" : "sur commande"
          }.`
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startPriceEdit = (product: Product) => {
    setEditingPriceId(product.id);
    setPriceDraft(product.price || "Sur devis");
  };

  const handleSavePrice = async (product: Product) => {
    const nextPrice = priceDraft.trim() || "Sur devis";
    setSavingPrice(true);
    try {
      const updated = { ...product, price: nextPrice };
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (data.success) {
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? updated : p))
        );
        setEditingPriceId(null);
        flashNotification(`Prix mis à jour pour "${product.name}" : ${nextPrice}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPrice(false);
    }
  };

  const handleDuplicate = async (product: Product) => {
    setDuplicatingId(product.id);
    try {
      const { id: _oldId, slug: _oldSlug, ...rest } = product;
      void _oldId;
      void _oldSlug;
      const suffix = Math.floor(100 + Math.random() * 900);
      const copyPayload = {
        ...rest,
        name: `${product.name} (Copie)`,
        reference: `${product.reference}-${suffix}`,
      };
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(copyPayload),
      });
      const data = await res.json();
      if (data.success) {
        await loadProducts();
        flashNotification(
          `Produit dupliqué : "${copyPayload.name}" (${copyPayload.reference}).`
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDuplicatingId(null);
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length && filteredProducts.length > 0) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p.id));
    }
  };

  const handleBulkStock = async (inStock: boolean) => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const targets = products.filter((p) => selectedIds.includes(p.id));
      await Promise.all(
        targets.map((p) =>
          fetch("/api/admin/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...p, inStock }),
          })
        )
      );
      setProducts((prev) =>
        prev.map((p) => (selectedIds.includes(p.id) ? { ...p, inStock } : p))
      );
      flashNotification(
        `${targets.length} produit(s) passé(s) ${
          inStock ? "En Stock" : "Sur Commande"
        }.`
      );
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
    } finally {
      setBulkBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(productToDelete.id)}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (data.success) {
        setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
        flashNotification(
          `Le produit "${productToDelete.name}" a été définitivement supprimé.`
        );
        setProductToDelete(null);
      } else {
        alert(data.error || "Erreur lors de la suppression.");
      }
    } catch {
      alert("Erreur de connexion lors de la suppression.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (selectedCategory !== "all" && p.category !== selectedCategory)
      return false;
    if (stockFilter === "inStock" && p.inStock === false) return false;
    if (stockFilter === "outOfStock" && p.inStock !== false) return false;

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      return (
        p.name.toLowerCase().includes(query) ||
        p.reference.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query) ||
        (p.categoryLabel && p.categoryLabel.toLowerCase().includes(query))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Package className="w-6 h-6 text-[#4D7C0F]" />
            <span>Mes Produits &amp; Équipements</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Cliquez sur un prix pour le modifier en direct, basculez le stock ou
            dupliquez un produit en 1 clic.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDrawerProduct(null);
            setDrawerOpen(true);
          }}
          className="px-5 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs rounded-full shadow-2xs transition-colors flex items-center justify-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un Produit</span>
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
          <span className="text-xs font-semibold">{notification}</span>
        </div>
      )}

      {/* Search & Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher nom, réf, marque (ex: PX224, Ohaus)..."
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
          >
            <option value="all">Toutes les Catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) =>
              setStockFilter(e.target.value as "all" | "inStock" | "outOfStock")
            }
            className="text-xs p-2.5 bg-white border border-slate-300 rounded-xl text-slate-700 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
          >
            <option value="all">Tous les stocks</option>
            <option value="inStock">En Stock uniquement</option>
            <option value="outOfStock">Sur Commande uniquement</option>
          </select>

          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="p-2.5 bg-white border border-slate-300 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-50 transition-colors shrink-0 self-center cursor-pointer"
            title="Rafraîchir"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        <span className="text-xs text-slate-600 self-center">
          <strong className="text-slate-900">{filteredProducts.length}</strong>{" "}
          produit(s)
        </span>
      </div>

      {/* Mobile Cards View (Thumb-Friendly) */}
      <div className="md:hidden space-y-3">
        {filteredProducts.map((p) => (
          <div
            key={p.id}
            className="bg-[#F8FAFC] rounded-2xl border border-slate-300/60 p-4 space-y-3 shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <div className="relative w-14 h-14 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0">
                {p.image ? (
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Package className="w-5 h-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 line-clamp-2">
                  {p.name}
                </p>
                <p className="text-[11px] font-mono text-[#4D7C0F] font-semibold mt-0.5">
                  {p.reference} • {p.brand}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => handleToggleStock(p)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                  p.inStock !== false
                    ? "bg-[#E7EFE0] text-[#3F6212] border-[#C8DAB8]"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {p.inStock !== false ? "✓ En Stock" : "⏳ Sur Commande"}
              </button>

              <span className="text-xs font-mono font-bold text-slate-700">
                {p.price || "Sur devis"}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDuplicate(p)}
                disabled={duplicatingId === p.id}
                className="py-2 px-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#4D7C0F]" />
                <span>Dupliquer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerProduct(p);
                  setDrawerOpen(true);
                }}
                className="py-2 px-2 rounded-xl bg-[#4D7C0F] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Modifier</span>
              </button>
              <button
                type="button"
                onClick={() => setProductToDelete(p)}
                className="py-2 px-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Suppr.</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Products Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 divide-y divide-slate-200/80">
            <thead className="bg-[#F8FAFC] text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-3.5 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={
                      filteredProducts.length > 0 &&
                      selectedIds.length === filteredProducts.length
                    }
                    onChange={toggleSelectAll}
                    className="w-4 h-4 accent-[#4D7C0F] rounded cursor-pointer"
                    aria-label="Tout sélectionner"
                  />
                </th>
                <th className="py-3.5 px-3">Photo</th>
                <th className="py-3.5 px-4">Référence</th>
                <th className="py-3.5 px-4">Désignation</th>
                <th className="py-3.5 px-4">Marque</th>
                <th className="py-3.5 px-4">Prix (clic = éditer)</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => (
                <tr
                  key={p.id}
                  className={`transition-colors ${
                    selectedIds.includes(p.id)
                      ? "bg-[#E7EFE0]/35"
                      : "hover:bg-[#F8FAFC]"
                  }`}
                >
                  {/* Checkbox */}
                  <td className="py-3 pl-4 pr-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(p.id)}
                      onChange={() => toggleSelect(p.id)}
                      className="w-4 h-4 accent-[#4D7C0F] rounded cursor-pointer"
                      aria-label={`Sélectionner ${p.name}`}
                    />
                  </td>
                  {/* Photo */}
                  <td className="py-3 px-3">
                    <div className="relative w-11 h-11 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0">
                      {p.image ? (
                        <Image
                          src={p.image}
                          alt={p.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <Package className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Ref */}
                  <td className="py-3 px-4 font-mono font-semibold text-[#4D7C0F]">
                    {p.reference}
                  </td>

                  {/* Name */}
                  <td className="py-3 px-4 max-w-xs font-semibold text-slate-900">
                    <p className="line-clamp-2">{p.name}</p>
                    <span className="text-[10px] text-slate-500 font-normal">
                      {p.categoryLabel || p.category}
                    </span>
                  </td>

                  {/* Brand */}
                  <td className="py-3 px-4 text-slate-700 font-medium">
                    <span className="bg-[#EEF2F6] px-2.5 py-1 rounded-md border border-slate-200 text-[11px]">
                      {p.brand}
                    </span>
                  </td>

                  {/* Inline Quick Price Edit */}
                  <td className="py-3 px-4">
                    {editingPriceId === p.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          autoFocus
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSavePrice(p);
                            if (e.key === "Escape") setEditingPriceId(null);
                          }}
                          className="w-28 px-2 py-1 text-xs font-mono bg-white border border-[#4D7C0F] rounded-lg focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={savingPrice}
                          onClick={() => handleSavePrice(p)}
                          className="p-1 rounded-lg bg-[#4D7C0F] text-white hover:bg-[#3F6212] cursor-pointer"
                          title="Valider"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="p-1 rounded-lg bg-slate-200 text-slate-600 hover:bg-slate-300 cursor-pointer"
                          title="Annuler"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startPriceEdit(p)}
                        title="Cliquer pour modifier le prix rapidement"
                        className={`font-mono font-semibold text-xs cursor-pointer transition-colors ${
                          p.price && p.price !== "Sur devis"
                            ? "text-[#3F6212] bg-[#E7EFE0] hover:bg-[#dce8d1] border border-[#C8DAB8] px-2 py-0.5 rounded-md inline-block"
                            : "text-slate-500 hover:text-slate-900 hover:underline"
                        }`}
                      >
                        {p.price || "Sur devis"}
                      </button>
                    )}
                  </td>

                  {/* Stock Toggle */}
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(p)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                        p.inStock !== false
                          ? "bg-[#E7EFE0] text-[#3F6212] border-[#C8DAB8] hover:bg-[#dce8d1]"
                          : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                      }`}
                      title="Cliquer pour basculer la disponibilité"
                    >
                      {p.inStock !== false ? "✓ En Stock" : "⏳ Sur Commande"}
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleDuplicate(p)}
                        disabled={duplicatingId === p.id}
                        className="p-2 text-slate-500 hover:text-[#4D7C0F] hover:bg-[#E7EFE0] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        title="Dupliquer ce produit en 1 clic"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <Link
                        href={`/produit/${p.id}`}
                        target="_blank"
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Voir la fiche publique"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          setDrawerProduct(p);
                          setDrawerOpen(true);
                        }}
                        className="p-2 text-slate-500 hover:text-[#4D7C0F] hover:bg-[#E7EFE0] rounded-lg transition-colors cursor-pointer"
                        title="Modifier ce produit (tiroir latéral)"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setProductToDelete(p)}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Supprimer définitivement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-12 text-center text-slate-500 text-xs"
                  >
                    Aucun produit trouvé correspondant à vos critères de
                    recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FLOATING BULK ACTIONS BAR */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-3 max-w-[95vw]">
          <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0B1220] text-white border border-white/15 shadow-2xl text-xs">
            <span className="font-black text-[#A3E635] pr-2 border-r border-white/15">
              {selectedIds.length} sélectionné(s)
            </span>

            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => handleBulkStock(true)}
              className="px-3 py-1.5 rounded-xl bg-[#4D7C0F] hover:bg-[#5A9112] text-white font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
            >
              ✓ Passer En Stock
            </button>

            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => handleBulkStock(false)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 font-bold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
            >
              ⏳ Passer Sur Commande
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Tout désélectionner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* SLIDE-OVER DRAWER : CREATE / EDIT WITHOUT LEAVING THE LIST */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl h-full bg-[#EEF2F6] border-l border-slate-300 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  {drawerProduct
                    ? `Modifier : ${drawerProduct.name}`
                    : "Ajouter un Nouvel Équipement"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {drawerProduct
                    ? `Réf. ${drawerProduct.reference} • Sans quitter votre liste`
                    : "Mode Ajout Express • Sans quitter votre liste"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Fermer le panneau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              <ProductForm
                key={drawerProduct?.id || "new-product"}
                initialProduct={drawerProduct || undefined}
                isEdit={Boolean(drawerProduct)}
                onCancel={() => setDrawerOpen(false)}
                onSuccess={async () => {
                  setDrawerOpen(false);
                  await loadProducts();
                  flashNotification(
                    drawerProduct
                      ? "Produit mis à jour avec succès !"
                      : "Nouveau produit publié sur le catalogue !"
                  );
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Clean Light Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] border border-slate-300/80 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Confirmer la suppression ?
                </h3>
                <p className="text-xs text-slate-600">
                  Êtes-vous sûr de vouloir supprimer définitivement ce produit
                  du catalogue ROBOLAB ?
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border border-slate-200 flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                {productToDelete.image ? (
                  <Image
                    src={productToDelete.image}
                    alt={productToDelete.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Package className="w-5 h-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 text-xs">
                <p className="font-bold text-slate-900 truncate">
                  {productToDelete.name}
                </p>
                <p className="text-slate-500 font-mono text-[11px]">
                  {productToDelete.reference}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <span>Suppression...</span>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer Définitivement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
