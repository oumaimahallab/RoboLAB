"use client";

import React, { useState, useEffect } from "react";
import {
  Inbox,
  MessageCircle,
  Mail,
  Phone,
  Building2,
  MapPin,
  Trash2,
  Search,
  RefreshCw,
  Paperclip,
  Download,
  FileSpreadsheet,
  Check,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Printer,
  Save,
  Loader2,
  X,
} from "lucide-react";
import {
  buildRobolabQuoteHtml,
  normalizeQuoteItems,
  parseNumericPrice,
  formatMad,
} from "@/lib/quoteTemplate";

const QUICK_REPLIES = [
  {
    id: "received",
    label: "Bien reçu (Devis 24h)",
    buildMessage: (name: string, ticket: string) =>
      `Bonjour ${name}, nous avons bien reçu votre demande ROBOLAB (${ticket}). Notre équipe technique prépare votre offre chiffrée sous 24h ouvrées.`,
  },
  {
    id: "stock",
    label: "En stock à Casablanca",
    buildMessage: (name: string, ticket: string) =>
      `Bonjour ${name}, suite à votre demande ROBOLAB (${ticket}), les références souhaitées sont disponibles en stock à Casablanca (expédition 24/48h). Pouvez-vous nous confirmer les quantités ?`,
  },
  {
    id: "ready",
    label: "Votre devis est prêt",
    buildMessage: (name: string, ticket: string) =>
      `Bonjour ${name}, votre devis ROBOLAB (${ticket}) est prêt ! Souhaitez-vous le recevoir par e-mail ou directement ici sur WhatsApp ?`,
  },
];

interface AdminQuoteLineItem {
  name?: string;
  reference?: string;
  quantity?: number;
  unitPriceHt?: number | string | null;
  price?: number | string;
  available?: boolean;
  delay?: string;
  emb?: string;
  selectedVariant?: string;
  product?: {
    name?: string;
    reference?: string;
    brand?: string;
    price?: string | number;
    inStock?: boolean;
  };
}

interface AdminRequestItem {
  id: string;
  type?: string;
  quoteReference?: string;
  fullName?: string;
  name?: string;
  company?: string;
  clientIce?: string;
  paymentMethod?: string;
  phone?: string;
  email?: string;
  city?: string;
  sector?: string;
  subject?: string;
  notes?: string;
  message?: string;
  status?: string;
  createdAt?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  items?: AdminQuoteLineItem[];
  totalItems?: number;
}

const AVAILABILITY_OPTIONS = [
  { value: "Disponible", label: "Disponible", available: true },
  { value: "Non dispo", label: "Non disponible", available: false },
  { value: "Sur commande", label: "Sur commande", available: true },
];

export default function AdminRequestsPage() {
  const [quotes, setQuotes] = useState<AdminRequestItem[]>([]);
  const [contacts, setContacts] = useState<AdminRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "quotes" | "contacts">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<
    "pending" | "in_progress" | "done" | "all"
  >("all");
  const [selectedItem, setSelectedItem] = useState<AdminRequestItem | null>(null);
  const [draftItems, setDraftItems] = useState<AdminQuoteLineItem[]>([]);
  const [draftClientIce, setDraftClientIce] = useState("");
  const [draftPaymentMethod, setDraftPaymentMethod] = useState("Virement");
  const [savingQuote, setSavingQuote] = useState(false);
  const [hasUnsavedQuoteChanges, setHasUnsavedQuoteChanges] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminRequestItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState("");

  const selectRequest = (item: AdminRequestItem) => {
    setSelectedItem(item);
    const clonedItems: AdminQuoteLineItem[] = (item.items || []).map((it) => {
      const parsedPrice = parseNumericPrice(
        it.unitPriceHt ?? it.product?.price ?? it.price
      );
      const isAvail =
        it.available !== undefined
          ? it.available
          : !(it.delay || "").toLowerCase().includes("non dispo");
      const rawDelay = it.delay || (isAvail ? "Disponible" : "Non dispo");
      const delayVal = rawDelay.toLowerCase().startsWith("sur cmd")
        ? "Sur commande"
        : rawDelay.toUpperCase() === "DISPO"
        ? "Disponible"
        : rawDelay;
      return {
        ...it,
        quantity: Math.max(1, Number(it.quantity) || 1),
        unitPriceHt: parsedPrice !== null ? String(parsedPrice) : "",
        available: isAvail,
        delay: delayVal,
      };
    });
    setDraftItems(clonedItems);
    setDraftClientIce(item.clientIce || "");
    setDraftPaymentMethod(item.paymentMethod || "Virement");
    setHasUnsavedQuoteChanges(false);
  };

  const updateDraftItem = (
    index: number,
    patch: Partial<AdminQuoteLineItem>
  ) => {
    setDraftItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it))
    );
    setHasUnsavedQuoteChanges(true);
  };

  const buildCleanedItemsPayload = (): AdminQuoteLineItem[] => {
    return draftItems.map((it) => {
      const isAvail =
        it.available !== undefined
          ? it.available
          : !(it.delay || "").toLowerCase().includes("non dispo");
      const parsed = parseNumericPrice(it.unitPriceHt);
      return {
        ...it,
        quantity: Math.max(1, Number(it.quantity) || 1),
        unitPriceHt: isAvail ? parsed : null,
        available: isAvail,
        delay: it.delay || (isAvail ? "Disponible" : "Non dispo"),
      };
    });
  };

  const saveQuotePricing = async (
    target: AdminRequestItem
  ): Promise<AdminRequestItem | null> => {
    setSavingQuote(true);
    try {
      const cleanedItems = buildCleanedItemsPayload();
      const res = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: target.id,
          items: cleanedItems,
          clientIce: draftClientIce.trim(),
          paymentMethod: draftPaymentMethod.trim() || "Virement",
        }),
      });
      const data = await res.json();
      if (data.success) {
        const merged: AdminRequestItem = {
          ...target,
          items: cleanedItems,
          clientIce: draftClientIce.trim(),
          paymentMethod: draftPaymentMethod.trim() || "Virement",
        };
        setQuotes((prev) =>
          prev.map((q) =>
            q.id === target.id || q.quoteReference === target.id
              ? {
                  ...q,
                  items: cleanedItems,
                  clientIce: merged.clientIce,
                  paymentMethod: merged.paymentMethod,
                }
              : q
          )
        );
        setSelectedItem(merged);
        setHasUnsavedQuoteChanges(false);
        flashToast("Prix et disponibilités enregistrés pour ce devis !");
        return merged;
      }
      alert(data.error || "Impossible d'enregistrer le chiffrage.");
      return null;
    } catch {
      alert("Erreur réseau lors de l'enregistrement du chiffrage.");
      return null;
    } finally {
      setSavingQuote(false);
    }
  };

  // Live totals for the currently selected quote
  const quoteTotals = draftItems.reduce(
    (acc, it) => {
      const isAvail =
        it.available !== undefined
          ? it.available
          : !(it.delay || "").toLowerCase().includes("non dispo");
      if (!isAvail) return acc;
      const unit = parseNumericPrice(it.unitPriceHt);
      if (unit !== null) {
        const qty = Math.max(1, Number(it.quantity) || 1);
        acc.totalHt += unit * qty;
        acc.pricedCount += 1;
      }
      return acc;
    },
    { totalHt: 0, pricedCount: 0 }
  );
  const quoteTva = quoteTotals.totalHt * 0.2;
  const quoteTtc = quoteTotals.totalHt + quoteTva;

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/requests");
      const data = await res.json();
      if (data.success) {
        const qList = data.quotes || [];
        const cList = data.contacts || [];
        setQuotes(qList);
        setContacts(cList);

        // Default to "À traiter" if there are pending requests
        const hasPending =
          qList.some((q: AdminRequestItem) => !q.status || q.status === "Nouveau") ||
          cList.some((c: AdminRequestItem) => !c.status || c.status === "Nouveau");
        setStatusFilter((prev) =>
          prev === "all" && hasPending ? "pending" : prev
        );
      }
    } catch (err) {
      console.error("Erreur chargement demandes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRequests();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (data.success) {
        setQuotes((prev) =>
          prev.map((q) =>
            q.id === id || q.quoteReference === id ? { ...q, status } : q
          )
        );
        setContacts((prev) =>
          prev.map((c) => (c.id === id ? { ...c, status } : c))
        );
        if (selectedItem?.id === id) {
          setSelectedItem((prev) => (prev ? { ...prev, status } : null));
        }
        flashToast(`Statut mis à jour : "${status}".`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/admin/requests?id=${encodeURIComponent(deleteTarget.id)}`,
        {
          method: "DELETE",
        }
      );
      const data = await res.json();
      if (data.success) {
        setQuotes((prev) =>
          prev.filter(
            (q) => q.id !== deleteTarget.id && q.quoteReference !== deleteTarget.id
          )
        );
        setContacts((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        if (selectedItem?.id === deleteTarget.id) setSelectedItem(null);
        setDeleteTarget(null);
        flashToast("Demande supprimée.");
      }
    } catch {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeleting(false);
    }
  };

  const allRequests = [
    ...quotes.map((q) => ({ ...q, status: q.status || "Nouveau", type: "quote" })),
    ...contacts.map((c) => ({
      id: c.id,
      quoteReference: c.id,
      fullName: c.name,
      company: c.company || "Particulier",
      phone: c.phone,
      email: c.email,
      city: c.city,
      sector: c.subject,
      notes: c.message,
      items: [],
      totalItems: 0,
      status: c.status || "Nouveau",
      createdAt: c.createdAt,
      type: "contact",
    })),
  ].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  const uniqueRequests = allRequests.filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id)
  );

  const pendingCount = uniqueRequests.filter(
    (r) => !r.status || r.status === "Nouveau"
  ).length;
  const inProgressCount = uniqueRequests.filter(
    (r) => r.status === "En cours" || r.status === "Devis envoyé"
  ).length;
  const doneCount = uniqueRequests.filter((r) => r.status === "Traité").length;

  const filteredRequests = uniqueRequests.filter((item) => {
    if (typeFilter === "quotes" && item.type !== "quote") return false;
    if (typeFilter === "contacts" && item.type !== "contact") return false;

    if (statusFilter === "pending" && item.status !== "Nouveau") return false;
    if (
      statusFilter === "in_progress" &&
      item.status !== "En cours" &&
      item.status !== "Devis envoyé"
    )
      return false;
    if (statusFilter === "done" && item.status !== "Traité") return false;

    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      return (
        item.fullName?.toLowerCase().includes(query) ||
        item.company?.toLowerCase().includes(query) ||
        item.id?.toLowerCase().includes(query) ||
        item.city?.toLowerCase().includes(query) ||
        item.phone?.toLowerCase().includes(query) ||
        item.email?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getWhatsAppUrl = (item: AdminRequestItem, customMsg?: string) => {
    const cleanPhone = (item.phone || "").replace(/[^0-9]/g, "");
    const formattedPhone = cleanPhone.startsWith("0")
      ? `212${cleanPhone.slice(1)}`
      : cleanPhone;
    const msg =
      customMsg ||
      `Bonjour ${item.fullName || ""}, suite à votre demande ROBOLAB (Ticket ${
        item.quoteReference || item.id
      })…`;
    return formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/212679706224?text=${encodeURIComponent(msg)}`;
  };

  const handleOpenOfficialQuote = (
    item: AdminRequestItem,
    overrideItems?: AdminQuoteLineItem[],
    overrideIce?: string,
    overridePayment?: string
  ) => {
    const itemsToPrint = overrideItems ?? item.items ?? [];
    const html = buildRobolabQuoteHtml(
      {
        quoteReference: item.quoteReference || item.id || "RB-DEV",
        clientIce: overrideIce !== undefined ? overrideIce : item.clientIce || "",
        attentionTo: item.fullName || "Service achat",
        company: item.company || "",
        phone: item.phone || "",
        email: item.email || "",
        city: item.city || "",
        paymentMethod:
          overridePayment !== undefined
            ? overridePayment
            : item.paymentMethod || "Virement",
        date: item.createdAt || new Date(),
        items: normalizeQuoteItems(itemsToPrint),
        notes: item.notes || "",
      },
      { logoSrc: "/images/robolab-logo-devis.png", forPrint: true }
    );

    const win = window.open("", "_blank", "width=900,height=1050");
    if (!win) {
      alert("Veuillez autoriser l'ouverture de la fenêtre pour imprimer le devis.");
      return;
    }
    const toolbar = `<div class="no-print" style="max-width:794px;margin:0 auto 12px auto;display:flex;justify-content:flex-end;gap:8px;font-family:sans-serif;">
      <button onclick="window.print()" style="background:#4D7C0F;color:#fff;border:none;padding:9px 18px;border-radius:999px;font-weight:700;font-size:12px;cursor:pointer;">Imprimer / Enregistrer en PDF</button>
    </div>`;
    win.document.open();
    win.document.write(
      html.replace('<div class="quote-sheet">', toolbar + '<div class="quote-sheet">')
    );
    win.document.close();
  };

  const handleSaveAndPrintQuote = async (item: AdminRequestItem) => {
    if (draftItems.length > 0 || hasUnsavedQuoteChanges) {
      const saved = await saveQuotePricing(item);
      if (saved) {
        handleOpenOfficialQuote(
          saved,
          saved.items,
          saved.clientIce,
          saved.paymentMethod
        );
      }
      return;
    }
    handleOpenOfficialQuote(item, draftItems, draftClientIce, draftPaymentMethod);
  };

  const handleExportCsv = () => {
    const headers = [
      "Ticket",
      "Type",
      "Statut",
      "Client",
      "Société",
      "Téléphone",
      "Email",
      "Ville",
      "Date",
      "Message",
    ];
    const escapeCell = (val: unknown) =>
      `"${String(val ?? "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    const rows = filteredRequests.map((r) =>
      [
        r.quoteReference || r.id,
        r.type === "quote" ? "Devis" : "Contact",
        r.status || "Nouveau",
        r.fullName || "",
        r.company || "",
        r.phone || "",
        r.email || "",
        r.city || "",
        r.createdAt ? new Date(r.createdAt).toLocaleString("fr-FR") : "",
        r.notes || r.sector || "",
      ]
        .map(escapeCell)
        .join(";")
    );
    const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `robolab-demandes-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    flashToast(`${filteredRequests.length} demande(s) exportée(s) en CSV.`);
  };

  return (
    <div className="space-y-5">
      {/* Toast */}
      {toast && (
        <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-2xl flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Inbox className="w-6 h-6 text-[#4D7C0F]" />
            <span>Demandes &amp; Devis Clients</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Répondez en 1 clic sur WhatsApp ou e-mail et exportez votre suivi en
            CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRequests.length === 0}
            className="px-4 py-2 rounded-full bg-white hover:bg-[#E7EFE0] border border-slate-300 hover:border-[#C8DAB8] text-slate-700 hover:text-[#3F6212] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#4D7C0F]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={loadRequests}
            className="px-4 py-2 rounded-full bg-[#F8FAFC] hover:bg-white border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Status Priority Tabs + Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: "pending", label: `À traiter (${pendingCount})` },
              { key: "in_progress", label: `En cours (${inProgressCount})` },
              { key: "done", label: `Traités (${doneCount})` },
              { key: "all", label: `Tous (${uniqueRequests.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() =>
                  setStatusFilter(
                    tab.key as "pending" | "in_progress" | "done" | "all"
                  )
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === tab.key
                    ? "bg-[#4D7C0F] text-white shadow-2xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#E4E9F0] border border-slate-300/70">
            {(["all", "quotes", "contacts"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  typeFilter === tab
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "all"
                  ? "Tout"
                  : tab === "quotes"
                  ? "Devis"
                  : "Contacts"}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input */}
        <div className="relative max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher client, société, ticket, téléphone..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Full-Width Requests List (click any row to open the Quote/Request Modal) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            Chargement…
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">
              Aucune demande dans cette vue.
            </p>
            {statusFilter !== "all" && (
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className="text-[#4D7C0F] font-bold hover:underline cursor-pointer"
              >
                Voir toutes les demandes →
              </button>
            )}
          </div>
        ) : (
          filteredRequests.map((item) => {
            const isNew = !item.status || item.status === "Nouveau";
            const itemCount = item.items?.length || 0;
            const dateLabel = item.createdAt
              ? new Date(item.createdAt).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectRequest(item)}
                className="w-full text-left px-5 py-4 hover:bg-[#F8FAFC] transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]">
                      {item.type === "quote" ? "Devis" : "Contact"}
                    </span>
                    {isNew ? (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
                        Nouveau
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {item.status}
                      </span>
                    )}
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      {item.quoteReference || item.id}
                    </span>
                    {dateLabel && (
                      <span className="text-[11px] text-slate-400">
                        • {dateLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-bold text-slate-900 truncate">
                    {item.fullName || "Client"}{" "}
                    {item.company ? `• ${item.company}` : ""}
                  </p>

                  <p className="text-xs text-slate-500 line-clamp-1">
                    {item.city ? `${item.city} • ` : ""}
                    {item.sector || item.notes || "Demande de renseignements"}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {itemCount > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-[#F4F6F9] border border-slate-200 text-[11px] font-bold text-slate-700">
                      {itemCount} équipement{itemCount > 1 ? "s" : ""}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#E7EFE0] text-[#3F6212] text-xs font-bold">
                    Ouvrir →
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* QUOTE / REQUEST DETAIL & PRICING MODAL */}
      {selectedItem && (
        <div
          onClick={() => setSelectedItem(null)}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden my-4"
          >
            {/* Sticky Modal Header */}
            <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="space-y-0.5 min-w-0">
                <span className="text-[11px] font-mono font-bold text-[#4D7C0F]">
                  Ticket {selectedItem.quoteReference || selectedItem.id}
                </span>
                <h2 className="text-lg font-black text-slate-900 truncate">
                  {selectedItem.fullName || "Client"}
                </h2>
                {selectedItem.company && (
                  <p className="text-xs text-slate-600 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#4D7C0F]" />
                    <span>{selectedItem.company}</span>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedItem.status || "Nouveau"}
                  onChange={(e) =>
                    handleUpdateStatus(selectedItem.id, e.target.value)
                  }
                  className="text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-[#4D7C0F]"
                >
                  <option value="Nouveau">Nouveau</option>
                  <option value="En cours">En cours</option>
                  <option value="Devis envoyé">Devis envoyé</option>
                  <option value="Traité">Traité</option>
                </select>

                {selectedItem.status !== "Traité" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateStatus(selectedItem.id, "Traité")
                    }
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Traité</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">

              {/* Client Contact Info (Clickable Phone & Email) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {selectedItem.phone && (
                  <a
                    href={`tel:${selectedItem.phone}`}
                    className="p-3 rounded-xl bg-white hover:bg-[#E7EFE0]/60 border border-slate-200 flex items-center gap-2 text-slate-700 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="font-mono truncate">
                      {selectedItem.phone}
                    </span>
                  </a>
                )}
                {selectedItem.email && (
                  <a
                    href={`mailto:${selectedItem.email}?subject=${encodeURIComponent(
                      `Suite à votre demande ROBOLAB (${
                        selectedItem.quoteReference || selectedItem.id
                      })`
                    )}`}
                    className="p-3 rounded-xl bg-white hover:bg-[#E7EFE0]/60 border border-slate-200 flex items-center gap-2 text-slate-700 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="truncate">{selectedItem.email}</span>
                  </a>
                )}
                {selectedItem.city && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="truncate">{selectedItem.city}</span>
                  </div>
                )}
              </div>

              {/* 1-CLICK QUICK REPLIES (WHATSAPP) */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#3F6212]">
                  <Zap className="w-3.5 h-3.5 text-[#4D7C0F]" />
                  <span>Réponses rapides WhatsApp (1 clic)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_REPLIES.map((tpl) => {
                    const text = tpl.buildMessage(
                      selectedItem.fullName || "Madame/Monsieur",
                      selectedItem.quoteReference || selectedItem.id
                    );
                    return (
                      <a
                        key={tpl.id}
                        href={getWhatsAppUrl(selectedItem, text)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7EFE0] hover:bg-[#d8e8c8] border border-[#C8DAB8] text-[#3F6212] text-[11px] font-bold transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>{tpl.label}</span>
                      </a>
                    );
                  })}
                </div>
              </div>

              {/* Message / Notes */}
              {selectedItem.notes && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Message du client
                  </h4>
                  <p className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedItem.notes}
                  </p>
                </div>
              )}

              {/* Attached Cahier des Charges / Excel / PDF */}
              {selectedItem.attachmentUrl && (
                <div className="space-y-1.5">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pièce jointe (Cahier des charges / Liste)
                  </h4>
                  <a
                    href={selectedItem.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#E7EFE0] hover:bg-[#d8e8c8] border border-[#C8DAB8] text-[#3F6212] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Paperclip className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-bold truncate">
                        {selectedItem.attachmentName ||
                          "Télécharger le document joint"}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0">
                      <Download className="w-3.5 h-3.5" />
                      <span>Télécharger</span>
                    </span>
                  </a>
                </div>
              )}

              {/* Requested Items (Editable Pricing & Availability per Quote) */}
              {draftItems.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Chiffrage du devis — Équipements demandés ({draftItems.length})
                    </h4>
                    {hasUnsavedQuoteChanges && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-bold">
                        Modifications non enregistrées
                      </span>
                    )}
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
                    {draftItems.map((prod, i: number) => {
                      const isAvail =
                        prod.available !== undefined
                          ? prod.available
                          : !(prod.delay || "").toLowerCase().includes("non dispo");
                      const unitVal = parseNumericPrice(prod.unitPriceHt);
                      const qtyVal = Math.max(1, Number(prod.quantity) || 1);
                      const lineTotal =
                        isAvail && unitVal !== null ? unitVal * qtyVal : null;

                      return (
                        <div
                          key={i}
                          className={`p-4 space-y-3 transition-colors ${
                            isAvail ? "bg-white" : "bg-red-50/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">
                                {prod.name || prod.product?.name || "Équipement"}
                              </p>
                              <p className="text-[11px] font-mono text-slate-500">
                                {prod.reference || prod.product?.reference || "—"}
                              </p>
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                                !isAvail
                                  ? "bg-red-100 text-red-700"
                                  : ["DISPO", "DISPONIBLE"].includes(
                                      (prod.delay || "Disponible").toUpperCase()
                                    )
                                  ? "bg-[#E7EFE0] text-[#3F6212]"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {prod.delay || (isAvail ? "Disponible" : "Non dispo")}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                            {/* Quantité */}
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                Qté
                              </label>
                              <input
                                type="number"
                                min={1}
                                value={prod.quantity ?? 1}
                                onChange={(e) =>
                                  updateDraftItem(i, {
                                    quantity: Math.max(
                                      1,
                                      Number.parseInt(e.target.value, 10) || 1
                                    ),
                                  })
                                }
                                className="w-full px-2.5 py-2 text-xs font-bold bg-[#F8FAFC] focus:bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-[#4D7C0F]"
                              />
                            </div>

                            {/* Disponibilité / Délai */}
                            <div className="sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                Disponibilité / Délai
                              </label>
                              <select
                                value={prod.delay || (isAvail ? "Disponible" : "Non dispo")}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const matched = AVAILABILITY_OPTIONS.find(
                                    (o) => o.value === val
                                  );
                                  const nextAvail = matched ? matched.available : true;
                                  updateDraftItem(i, {
                                    delay: val,
                                    available: nextAvail,
                                  });
                                }}
                                className="w-full px-2.5 py-2 text-xs font-semibold bg-[#F8FAFC] focus:bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:border-[#4D7C0F]"
                              >
                                {AVAILABILITY_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Prix U HT */}
                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                                Prix U HT (DH)
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                disabled={!isAvail}
                                value={isAvail ? String(prod.unitPriceHt ?? "") : ""}
                                onChange={(e) =>
                                  updateDraftItem(i, {
                                    unitPriceHt: e.target.value,
                                  })
                                }
                                placeholder={isAvail ? "Ex: 4500" : "Non dispo"}
                                className="w-full px-2.5 py-2 text-xs font-mono font-bold bg-[#F8FAFC] focus:bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#4D7C0F] disabled:opacity-50 disabled:bg-slate-100"
                              />
                            </div>

                            {/* Total Ligne HT */}
                            <div className="sm:col-span-3 text-right">
                              <span className="block text-[10px] font-bold text-slate-400 mb-1">
                                Total HT
                              </span>
                              <div className="px-2.5 py-2 rounded-xl bg-[#F4F6F9] border border-slate-200 text-xs font-mono font-black text-slate-900">
                                {lineTotal !== null ? `${formatMad(lineTotal)} DH` : "—"}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* ICE Client & Mode de règlement */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        ICE Client (optionnel)
                      </label>
                      <input
                        type="text"
                        value={draftClientIce}
                        onChange={(e) => {
                          setDraftClientIce(e.target.value);
                          setHasUnsavedQuoteChanges(true);
                        }}
                        placeholder="Ex: 001234567000089"
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Mode de règlement
                      </label>
                      <select
                        value={draftPaymentMethod}
                        onChange={(e) => {
                          setDraftPaymentMethod(e.target.value);
                          setHasUnsavedQuoteChanges(true);
                        }}
                        className="w-full px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
                      >
                        <option value="Virement">Virement</option>
                        <option value="Chèque">Chèque</option>
                        <option value="Espèces">Espèces</option>
                        <option value="Effet (LCN)">Effet (LCN)</option>
                        <option value="50% commande / 50% livraison">
                          50% commande / 50% livraison
                        </option>
                      </select>
                    </div>
                  </div>

                  {/* Live Totals Bar */}
                  <div className="p-4 rounded-2xl bg-[#F2F7EC] border border-[#C8DAB8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5 text-xs">
                      <div className="flex items-center gap-3 text-slate-600">
                        <span>Total HT :</span>
                        <strong className="font-mono text-slate-900">
                          {formatMad(quoteTotals.totalHt)} DH
                        </strong>
                        <span>•</span>
                        <span>TVA 20% :</span>
                        <strong className="font-mono text-slate-900">
                          {formatMad(quoteTva)} DH
                        </strong>
                      </div>
                      <div className="text-sm font-black text-[#3F6212]">
                        Total TTC :{" "}
                        <span className="font-mono">{formatMad(quoteTtc)} DH</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={savingQuote}
                      onClick={() => saveQuotePricing(selectedItem)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                    >
                      {savingQuote ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {savingQuote ? "Enregistrement..." : "Enregistrer les prix"}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={savingQuote}
                    onClick={() => handleSaveAndPrintQuote(selectedItem)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {savingQuote ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#A3E635]" />
                    ) : (
                      <Printer className="w-3.5 h-3.5 text-[#A3E635]" />
                    )}
                    <span>Enregistrer &amp; Imprimer (PDF)</span>
                  </button>

                  <a
                    href={getWhatsAppUrl(selectedItem)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold transition-colors shadow-2xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Ouvrir WhatsApp</span>
                  </a>

                  {selectedItem.email && (
                    <a
                      href={`mailto:${selectedItem.email}?subject=${encodeURIComponent(
                        `Devis ROBOLAB - ${
                          selectedItem.quoteReference || selectedItem.id
                        }`
                      )}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#4D7C0F]" />
                      <span>E-mail</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedItem)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Light Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-[#F8FAFC] border border-slate-300/80 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3.5">
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  Supprimer cette demande ?
                </h3>
                <p className="text-xs text-slate-600">
                  La demande de{" "}
                  <strong>{deleteTarget.fullName || "ce client"}</strong> (
                  {deleteTarget.quoteReference || deleteTarget.id}) sera
                  définitivement effacée.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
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
