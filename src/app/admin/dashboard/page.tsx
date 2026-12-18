"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Inbox,
  AlertCircle,
  MessageCircle,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  Phone,
  Sliders,
  Check,
  TrendingUp,
  Award,
  Layers,
  Settings,
} from "lucide-react";
import { Product } from "@/types";
import { siteConfig } from "@/config/site";

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [inboxMode, setInboxMode] = useState<"pending" | "all">("pending");
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, reqRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/admin/requests"),
      ]);

      const prodData = await prodRes.json();
      if (prodData.success) {
        setProducts(prodData.products || []);
      }

      const reqData = await reqRes.json();
      if (reqData.success) {
        setQuotes(reqData.quotes || []);
        setContacts(reqData.contacts || []);
      }
    } catch (err) {
      console.error("Erreur chargement dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalProducts = products.length;
  const outOfStockProducts = products.filter((p) => p.inStock === false).length;
  const inStockProducts = totalProducts - outOfStockProducts;
  const inStockPercent =
    totalProducts > 0 ? Math.round((inStockProducts / totalProducts) * 100) : 100;

  const allRequests = [
    ...quotes.map((q) => ({ ...q, _type: "Devis" as const })),
    ...contacts.map((c) => ({ ...c, _type: "Contact" as const })),
  ].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  const pendingList = allRequests.filter(
    (r) => !r.status || r.status === "Nouveau"
  );
  const pendingRequests = pendingList.length;
  const handledCount = allRequests.length - pendingRequests;
  const handledRate =
    allRequests.length > 0
      ? Math.round((handledCount / allRequests.length) * 100)
      : 100;

  const visibleRequests =
    inboxMode === "pending" && pendingRequests > 0
      ? pendingList.slice(0, 6)
      : allRequests.slice(0, 6);

  const handleMarkDone = async (id: string) => {
    setMarkingId(id);
    try {
      const res = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "Traité" }),
      });
      const data = await res.json();
      if (data.success) {
        setQuotes((prev) =>
          prev.map((q) =>
            q.id === id || q.quoteReference === id
              ? { ...q, status: "Traité" }
              : q
          )
        );
        setContacts((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status: "Traité" } : c))
        );
        flashToast("Demande marquée comme traitée.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setMarkingId(null);
    }
  };

  const todayLabel = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl flex items-center gap-2.5 text-xs font-semibold shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Executive Top Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 capitalize">
            <span className="inline-flex items-center gap-1.5 text-[#3F6212] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
              Système opérationnel
            </span>
            <span>•</span>
            <span>{todayLabel}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Tableau de bord ROBOLAB
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/products?new=1"
            className="px-4 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs transition-colors shadow-xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un produit</span>
          </Link>

          <Link
            href="/admin/content"
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors shadow-2xs inline-flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5 text-[#4D7C0F]" />
            <span>Mon Site &amp; Aperçu</span>
          </Link>
        </div>
      </div>

      {/* 4 EXECUTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <Link
          href="/admin/requests"
          className="group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-[#4D7C0F]/50 shadow-2xs hover:shadow-md transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Demandes à traiter
            </span>
            <div
              className={`p-2 rounded-xl ${
                pendingRequests > 0
                  ? "bg-red-50 text-red-600 border border-red-100"
                  : "bg-[#E7EFE0] text-[#4D7C0F]"
              }`}
            >
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {loading ? "—" : pendingRequests}
            </span>
            <span className="text-[11px] font-bold text-[#4D7C0F] inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>Traiter</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Sur {allRequests.length} demande(s) reçue(s)
          </p>
        </Link>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Taux de traitement
            </span>
            <div className="p-2 rounded-xl bg-[#E7EFE0] text-[#4D7C0F]">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {loading ? "—" : `${handledRate}%`}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">
              {handledCount}/{allRequests.length}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#4D7C0F] transition-all duration-500"
              style={{ width: `${handledRate}%` }}
            />
          </div>
        </div>

        {/* KPI 3 */}
        <Link
          href="/admin/products"
          className="group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-[#4D7C0F]/50 shadow-2xs hover:shadow-md transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Produits actifs
            </span>
            <div className="p-2 rounded-xl bg-[#E7EFE0] text-[#4D7C0F]">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {loading ? "—" : totalProducts}
            </span>
            <span className="text-[11px] font-bold text-[#4D7C0F] inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>Catalogue</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            {inStockProducts} en stock immédiat
          </p>
        </Link>

        {/* KPI 4 */}
        <Link
          href="/admin/products?stock=outOfStock"
          className="group bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-amber-300 shadow-2xs hover:shadow-md transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Sur commande
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900 tracking-tight">
              {loading ? "—" : outOfStockProducts}
            </span>
            <span className="text-[11px] font-bold text-slate-500 group-hover:text-amber-700 inline-flex items-center gap-0.5">
              <span>Vérifier</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Équipements hors stock immédiat
          </p>
        </Link>
      </div>

      {/* 2-COLUMN EXECUTIVE WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT (8 COLS) : PRIORITY ACTION QUEUE */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-black text-slate-900">
                {pendingRequests > 0 && inboxMode === "pending"
                  ? `File d'action prioritaire (${pendingRequests})`
                  : "Dernières Demandes Clients"}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Traitez vos leads en 1 clic sans ouvrir de nouvelle fenêtre.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-xl bg-[#F4F6F9] border border-slate-200 text-[11px]">
                <button
                  type="button"
                  onClick={() => setInboxMode("pending")}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    inboxMode === "pending"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  À traiter ({pendingRequests})
                </button>
                <button
                  type="button"
                  onClick={() => setInboxMode("all")}
                  className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                    inboxMode === "all"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Toutes ({allRequests.length})
                </button>
              </div>

              <button
                type="button"
                onClick={loadData}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Actualiser"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                />
              </button>

              <Link
                href="/admin/requests"
                className="text-xs font-bold text-[#4D7C0F] hover:underline"
              >
                Tout voir →
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-xs text-slate-500">
              Chargement des demandes…
            </div>
          ) : visibleRequests.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <div className="w-11 h-11 rounded-2xl bg-[#E7EFE0] text-[#4D7C0F] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-900">
                Tout est à jour !
              </p>
              <p className="text-xs text-slate-500">
                Aucune nouvelle demande client en attente.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleRequests.map((req, idx) => {
                const clientName =
                  req.fullName || req.name || req.client?.name || "Client";
                const initials = clientName
                  .split(" ")
                  .map((s: string) => s[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const clientPhone = req.phone || req.client?.phone || "";
                const company = req.company || req.client?.company || "";
                const cleanPhone = clientPhone.replace(/[^0-9]/g, "");
                const formattedPhone = cleanPhone.startsWith("0")
                  ? `212${cleanPhone.slice(1)}`
                  : cleanPhone;
                const ticketId = req.quoteReference || req.id || "";
                const waLink = formattedPhone
                  ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(
                      `Bonjour ${clientName}, bien reçu votre demande ROBOLAB (${ticketId}). Notre équipe la traite immédiatement.`
                    )}`
                  : `https://wa.me/${siteConfig.contact.whatsapp}`;
                const isDone = req.status === "Traité";

                return (
                  <div
                    key={req.id || idx}
                    className="px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#0B1220] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {initials || "CL"}
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <strong className="text-xs font-bold text-slate-900">
                            {clientName}
                          </strong>
                          {company && (
                            <span className="text-[11px] text-slate-500">
                              • {company}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E7EFE0] text-[#3F6212]">
                            {req._type}
                          </span>
                          {ticketId && (
                            <span className="text-[10px] font-mono text-slate-400">
                              #{ticketId}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-1">
                          {req.subject ||
                            req.notes ||
                            req.message ||
                            `${req.items?.length || 1} équipement(s) demandé(s)`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {clientPhone && (
                        <a
                          href={`tel:${clientPhone}`}
                          className="p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                          title={`Appeler ${clientPhone}`}
                        >
                          <Phone className="w-3.5 h-3.5 text-[#4D7C0F]" />
                        </a>
                      )}

                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-[11px] font-bold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      {!isDone && req.id && (
                        <button
                          type="button"
                          disabled={markingId === req.id}
                          onClick={() => handleMarkDone(req.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#E7EFE0] hover:bg-[#d8e8c8] text-[#3F6212] text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                          title="Marquer comme traité"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Traité</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT (4 COLS) : STOCK HEALTH + QUICK ACCESS */}
        <div className="lg:col-span-4 space-y-4">
          {/* Stock Health Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
                Disponibilité Catalogue
              </h3>
              <span className="text-xs font-black text-[#4D7C0F]">
                {inStockPercent}% en stock
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-amber-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#4D7C0F] transition-all duration-500"
                style={{ width: `${inStockPercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
              <div className="p-2.5 rounded-xl bg-[#F4F6F9] border border-slate-200/70">
                <span className="text-[10px] font-semibold text-slate-500 block">
                  En stock
                </span>
                <strong className="text-base font-black text-slate-900">
                  {loading ? "—" : inStockProducts}
                </strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F4F6F9] border border-slate-200/70">
                <span className="text-[10px] font-semibold text-slate-500 block">
                  Sur commande
                </span>
                <strong className="text-base font-black text-amber-700">
                  {loading ? "—" : outOfStockProducts}
                </strong>
              </div>
            </div>
          </div>

          {/* Fast Navigation Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-500">
              Accès Rapides
            </h3>
            <div className="space-y-1.5">
              {[
                {
                  href: "/admin/brands",
                  label: "Gérer les Fabricants",
                  desc: "Ajouter ou retirer un logo",
                  icon: Award,
                },
                {
                  href: "/admin/rubriques",
                  label: "Rubriques A–Z",
                  desc: "Organiser les familles",
                  icon: Layers,
                },
                {
                  href: "/admin/content",
                  label: "Contenu & Aperçu Direct",
                  desc: "Textes, WhatsApp & vue live",
                  icon: Sliders,
                },
                {
                  href: "/admin/settings",
                  label: "Sécurité & Mot de passe",
                  desc: "Accès administrateur",
                  icon: Settings,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-[#F4F6F9] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-[#E7EFE0] text-[#4D7C0F] shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#4D7C0F] shrink-0 transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
