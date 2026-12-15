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
  Download
} from "lucide-react";

export default function AdminRequestsPage() {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "quotes" | "contacts">("all");
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/requests");
      const data = await res.json();
      if (data.success) {
        setQuotes(data.quotes || []);
        setContacts(data.contacts || []);
      }
    } catch (err) {
      console.error("Erreur chargement demandes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      const data = await res.json();
      if (data.success) {
        setQuotes((prev) =>
          prev.map((q) => (q.id === id || q.quoteReference === id ? { ...q, status } : q))
        );
        if (selectedItem?.id === id) {
          setSelectedItem((prev: any) => (prev ? { ...prev, status } : null));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Voulez-vous supprimer définitivement cette demande ?")) return;

    try {
      const res = await fetch(`/api/admin/requests?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setQuotes((prev) => prev.filter((q) => q.id !== id && q.quoteReference !== id));
        setContacts((prev) => prev.filter((c) => c.id !== id));
        if (selectedItem?.id === id) setSelectedItem(null);
      }
    } catch (err) {
      alert("Erreur lors de la suppression.");
    }
  };

  const allRequests = [
    ...quotes.map((q) => ({ ...q, type: "quote" })),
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
      status: "Message Contact",
      createdAt: c.createdAt,
      type: "contact"
    }))
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  const uniqueRequests = allRequests.filter(
    (item, index, self) => index === self.findIndex((t) => t.id === item.id)
  );

  const filteredRequests = uniqueRequests.filter((item) => {
    if (typeFilter === "quotes" && item.type !== "quote") return false;
    if (typeFilter === "contacts" && item.type !== "contact") return false;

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

  const getWhatsAppReplyUrl = (item: any) => {
    const cleanPhone = (item.phone || "").replace(/[^0-9]/g, "");
    const formattedPhone = cleanPhone.startsWith("0") ? `212${cleanPhone.slice(1)}` : cleanPhone;
    const msg = `Bonjour ${item.fullName || ""}, suite à votre demande ROBOLAB (Ticket ${item.quoteReference || item.id})…`;
    return formattedPhone
      ? `https://wa.me/${formattedPhone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/212679706224?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Inbox className="w-6 h-6 text-[#4D7C0F]" />
            <span>Demandes & Devis Clients</span>
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Boîte de réception unifiée pour tous les devis et messages du site.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          className="px-4 py-2 rounded-full bg-[#F8FAFC] hover:bg-white border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Actualiser</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-[#F8FAFC] p-4 rounded-2xl border border-slate-300/60 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher client, société, ticket..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F]"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-[#E4E9F0] border border-slate-300/70">
          {(["all", "quotes", "contacts"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTypeFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                typeFilter === tab
                  ? "bg-[#4D7C0F] text-white shadow-2xs"
                  : "text-slate-700 hover:text-slate-900"
              }`}
            >
              {tab === "all" ? "Tout" : tab === "quotes" ? "Devis" : "Contacts"}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Clean Inbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List (5 cols) */}
        <div className="lg:col-span-5 bg-[#F8FAFC] rounded-3xl border border-slate-300/60 shadow-2xs overflow-hidden divide-y divide-slate-200/80">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">Chargement…</div>
          ) : filteredRequests.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Aucune demande trouvée.
            </div>
          ) : (
            filteredRequests.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                    isSelected ? "bg-[#E7EFE0]/70" : "hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]">
                      {item.type === "quote" ? "Devis" : "Contact"}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {item.quoteReference || item.id}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {item.fullName || "Client"} {item.company ? `• ${item.company}` : ""}
                  </p>
                  <p className="text-[11px] text-slate-600 line-clamp-1">
                    {item.sector || item.notes || "Demande de renseignements"}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel (7 cols) */}
        <div className="lg:col-span-7 bg-[#F8FAFC] rounded-3xl border border-slate-300/60 shadow-2xs p-6 md:p-8">
          {!selectedItem ? (
            <div className="py-16 text-center space-y-2">
              <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                Sélectionnez une demande à gauche
              </p>
              <p className="text-xs text-slate-500">
                Vous pourrez consulter tous les détails du client et répondre directement sur WhatsApp.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200/80">
                <div className="space-y-1">
                  <span className="text-[11px] font-mono font-bold text-[#4D7C0F]">
                    Ticket {selectedItem.quoteReference || selectedItem.id}
                  </span>
                  <h2 className="text-lg font-black text-slate-900">
                    {selectedItem.fullName || "Client"}
                  </h2>
                  {selectedItem.company && (
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#4D7C0F]" />
                      <span>{selectedItem.company}</span>
                    </p>
                  )}
                </div>

                {selectedItem.type === "quote" && (
                  <select
                    value={selectedItem.status || "Nouveau"}
                    onChange={(e) => handleUpdateStatus(selectedItem.id, e.target.value)}
                    className="text-xs font-semibold px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 focus:outline-none focus:border-[#4D7C0F]"
                  >
                    <option value="Nouveau">Nouveau</option>
                    <option value="En cours">En cours</option>
                    <option value="Devis envoyé">Devis envoyé</option>
                    <option value="Traité">Traité</option>
                  </select>
                )}
              </div>

              {/* Client Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {selectedItem.phone && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2 text-slate-700">
                    <Phone className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="font-mono truncate">{selectedItem.phone}</span>
                  </div>
                )}
                {selectedItem.email && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2 text-slate-700">
                    <Mail className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="truncate">{selectedItem.email}</span>
                  </div>
                )}
                {selectedItem.city && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center gap-2 text-slate-700">
                    <MapPin className="w-3.5 h-3.5 text-[#4D7C0F] shrink-0" />
                    <span className="truncate">{selectedItem.city}</span>
                  </div>
                )}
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
                        {selectedItem.attachmentName || "Télécharger le document joint"}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0">
                      <Download className="w-3.5 h-3.5" />
                      <span>Télécharger</span>
                    </span>
                  </a>
                </div>
              )}

              {/* Requested Items (if Quote) */}
              {selectedItem.items && selectedItem.items.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Équipements demandés ({selectedItem.items.length})
                  </h4>
                  <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
                    {selectedItem.items.map((prod: any, i: number) => (
                      <div key={i} className="px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {prod.name || prod.product?.name || "Équipement"}
                          </p>
                          <p className="text-[11px] font-mono text-slate-500">
                            {prod.reference || prod.product?.reference || "—"}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#E7EFE0] text-[#3F6212] font-bold text-[11px]">
                          Qté : {prod.quantity || 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={getWhatsAppReplyUrl(selectedItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Répondre sur WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleDelete(selectedItem.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
