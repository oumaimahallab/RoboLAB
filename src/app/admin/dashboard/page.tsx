"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Package,
  Plus,
  Inbox,
  AlertCircle,
  MessageCircle,
  ChevronRight,
  Globe,
  RefreshCw
} from "lucide-react";
import { Product } from "@/types";
import { useAdmin } from "@/context/AdminContext";
import { siteConfig } from "@/config/site";

export default function AdminDashboardPage() {
  const router = useRouter();
  const { setViewMode } = useAdmin();
  const [products, setProducts] = useState<Product[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, reqRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/admin/requests")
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
  const allRequests = [
    ...quotes.map((q) => ({ ...q, _type: "Devis" })),
    ...contacts.map((c) => ({ ...c, _type: "Contact" }))
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const pendingRequests = allRequests.filter(
    (r) => !r.status || r.status === "Nouveau"
  ).length;

  const handleGoToVisualEdit = () => {
    setViewMode("editor");
    router.push("/");
  };

  return (
    <div className="space-y-8">
      {/* Clean Welcome Header */}
      <div className="bg-[#F8FAFC] p-6 md:p-8 rounded-3xl border border-slate-300/60 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8] uppercase tracking-wider">
            Vue d&apos;ensemble
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Bonjour, Administrateur ROBOLAB
          </h1>
          <p className="text-xs text-slate-600 max-w-xl">
            Pilotez votre catalogue, répondez aux demandes de devis et ajustez vos contenus en toute simplicité.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/admin/products/create"
            className="px-5 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs transition-colors shadow-2xs inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un produit</span>
          </Link>

          <button
            type="button"
            onClick={handleGoToVisualEdit}
            className="px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#4D7C0F]" />
            <span>Éditer le site</span>
          </button>
        </div>
      </div>

      {/* 3 Essential KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {/* KPI 1: Products */}
        <Link
          href="/admin/products"
          className="group bg-[#F8FAFC] hover:bg-white p-6 rounded-2xl border border-slate-300/60 hover:border-[#4D7C0F]/50 shadow-2xs transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Produits actifs</span>
            <div className="p-2 rounded-xl bg-[#E7EFE0] text-[#4D7C0F]">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">
              {loading ? "—" : totalProducts}
            </span>
            <span className="text-xs font-semibold text-[#4D7C0F] inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>Gérer</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Visibles dans le catalogue et l&apos;index A–Z
          </p>
        </Link>

        {/* KPI 2: Requests & Quotes */}
        <Link
          href="/admin/requests"
          className="group bg-[#F8FAFC] hover:bg-white p-6 rounded-2xl border border-slate-300/60 hover:border-[#4D7C0F]/50 shadow-2xs transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Demandes & Devis</span>
            <div className="p-2 rounded-xl bg-[#E7EFE0] text-[#4D7C0F]">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">
              {loading ? "—" : allRequests.length}
            </span>
            <span className="text-xs font-semibold text-[#4D7C0F] inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
              <span>Ouvrir</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            {pendingRequests} nouvelle(s) demande(s) en attente
          </p>
        </Link>

        {/* KPI 3: Stock alerts */}
        <Link
          href="/admin/products"
          className="group bg-[#F8FAFC] hover:bg-white p-6 rounded-2xl border border-slate-300/60 hover:border-[#4D7C0F]/50 shadow-2xs transition-all space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">Sur commande</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-900">
              {loading ? "—" : outOfStockProducts}
            </span>
            <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-0.5 group-hover:text-[#4D7C0F]">
              <span>Vérifier</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-[11px] text-slate-500">
            Produits marqués hors stock / sur commande
          </p>
        </Link>
      </div>

      {/* Recent Requests Inbox Preview */}
      <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300/60 shadow-2xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200/80 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Dernières Demandes Clients
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Messages reçus depuis le formulaire de contact et le panier de devis.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Actualiser"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <Link
              href="/admin/requests"
              className="text-xs font-semibold text-[#4D7C0F] hover:underline"
            >
              Tout voir →
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            Chargement des demandes…
          </div>
        ) : allRequests.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              Aucune demande enregistrée pour le moment
            </p>
            <p className="text-xs text-slate-500">
              Dès qu&apos;un visiteur envoie un message ou un devis, il apparaîtra ici.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80">
            {allRequests.slice(0, 5).map((req, idx) => {
              const clientName = req.name || req.client?.name || "Client";
              const clientPhone = req.phone || req.client?.phone || "";
              const company = req.company || req.client?.company || "";
              const cleanPhone = clientPhone.replace(/[^0-9]/g, "");
              const waLink = cleanPhone
                ? `https://wa.me/${cleanPhone.startsWith("0") ? "212" + cleanPhone.slice(1) : cleanPhone}?text=${encodeURIComponent(
                    `Bonjour ${clientName}, suite à votre demande ROBOLAB (Ticket ${req.id || ""})…`
                  )}`
                : `https://wa.me/${siteConfig.contact.whatsapp}`;

              return (
                <div
                  key={req.id || idx}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]">
                        {req._type}
                      </span>
                      {req.id && (
                        <span className="text-[11px] font-mono text-slate-500">
                          #{req.id}
                        </span>
                      )}
                      <strong className="text-xs font-bold text-slate-900">
                        {clientName}
                      </strong>
                      {company && (
                        <span className="text-xs text-slate-500">• {company}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-1">
                      {req.subject || req.message || `${req.items?.length || 1} équipement(s) demandé(s)`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-[11px] font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Répondre WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
