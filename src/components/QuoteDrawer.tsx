"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  X,
  Trash2,
  Plus,
  Minus,
  Send,
  MessageCircle,
  FileCheck,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  CheckCircle,
  ArrowRight,
  Printer,
} from "lucide-react";
import { useQuote } from "@/context/QuoteContext";
import { siteConfig } from "@/config/site";

const LAB_FALLBACK = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' fill='%23f1f5f9'><rect width='100' height='100' fill='%23f1f5f9'/><path d='M45 20h10v15l15 25v20H30V60l15-25V20z' fill='%230284c7' opacity='0.7'/></svg>";

export default function QuoteDrawer() {
  const {
    items,
    totalItems,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    updateQuantity,
    removeFromQuote,
    clearQuote
  } = useQuote();

  const [step, setStep] = useState<"cart" | "form" | "success">("cart");
  const [formData, setFormData] = useState({
    fullName: "",
    company: "",
    clientIce: "",
    phone: "",
    email: "",
    city: "Casablanca",
    sector: "Agroalimentaire",
    notes: "",
  });
  const [quoteReference, setQuoteReference] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clearFieldError = (field: string) => {
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError("");
  };

  const validateDrawerForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (formData.fullName.trim().length < 2) {
      errs.fullName = "Le nom et prénom sont obligatoires.";
    }
    if (!formData.company.trim()) {
      errs.company = "Le nom de la société ou laboratoire est obligatoire.";
    }
    if (formData.clientIce.trim().length < 3) {
      errs.clientIce = "Le numéro ICE Client est obligatoire.";
    }
    if (formData.phone.trim().length < 6) {
      errs.phone = "Le numéro de téléphone est obligatoire.";
    }
    if (!formData.city.trim()) {
      errs.city = "La ville est obligatoire.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Veuillez saisir une adresse e-mail valide.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handlePrintPdfSummary = () => {
    const win = window.open("", "_blank", "width=900,height=1050");
    if (!win) return;
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const formattedDate = `${dd} / ${mm} / ${yyyy}`;
    const devisNum = quoteReference || `RB-${yyyy}-${Math.floor(1000 + Math.random() * 9000)}`;
    const clientAttention = formData.company
      ? `${formData.company}${formData.fullName ? ` — ${formData.fullName}` : ""}`
      : formData.fullName || "Service achat";

    const rowsHtml = items
      .map(
        (it, idx) => `
        <tr>
          <td class="c-center c-bold">${idx + 1}</td>
          <td class="c-center c-mono">${it.product.reference || ""}</td>
          <td class="c-left"><strong>${it.product.name}</strong>${it.selectedVariant ? `<div class="variant">Option : ${it.selectedVariant}</div>` : ""}</td>
          <td class="c-center">Unité</td>
          <td class="c-center c-bold">${it.quantity}</td>
          <td class="c-right">Sur devis</td>
          <td class="c-right">0,00</td>
          <td class="c-center c-bold">DISPO</td>
        </tr>`
      )
      .join("");

    // Keep table tall & structured like official A4 ROBOLAB Devis even with 1-2 items
    const fillerCount = Math.max(0, 6 - items.length);
    const fillerHtml = Array.from({ length: fillerCount })
      .map(
        () => `
        <tr class="filler-row">
          <td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
        </tr>`
      )
      .join("");

    win.document.write(`<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>DEVIS N° ${devisNum} — ROBOLAB TECHNOLOGY</title>
  <style>
    @page { size: A4 portrait; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; background: #fff; font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #111827; }
    .page { width: 210mm; min-height: 297mm; margin: 0 auto; position: relative; display: flex; flex-direction: column; justify-content: space-between; background: #fff; overflow: hidden; }
    .top-header { position: relative; padding: 14px 28px 0 28px; height: 92px; }
    .logo { height: 54px; width: auto; object-fit: contain; position: relative; z-index: 2; }
    .top-wave { position: absolute; top: 0; left: 0; width: 100%; height: 96px; z-index: 1; pointer-events: none; }
    .content { flex: 1; padding: 8px 28px 16px 28px; }
    .devis-title { font-size: 15px; font-weight: 800; color: #65AE18; margin: 4px 0 4px 0; letter-spacing: 0.02em; }
    .ice-self { font-size: 11px; font-weight: 700; color: #111827; margin-bottom: 8px; }
    .info-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 6px; }
    .client-boxes { width: 48%; }
    .box { border: 1.5px solid #111827; padding: 5px 8px; font-size: 11px; font-weight: 700; line-height: 1.55; margin-bottom: 5px; background: #fff; }
    .date-right { font-size: 11.5px; font-weight: 700; text-align: right; padding-bottom: 6px; }
    table.devis-table { width: 100%; border-collapse: collapse; border: 1.5px solid #111827; font-size: 11px; }
    table.devis-table thead th { background: #DCEAD3; color: #111827; font-weight: 700; text-align: center; padding: 6px 5px; border: 1px solid #111827; line-height: 1.25; }
    table.devis-table tbody td { border-left: 1px solid #111827; border-right: 1px solid #111827; border-bottom: 1px solid #e5e7eb; padding: 8px 6px; vertical-align: top; }
    table.devis-table tbody tr.filler-row td { border-bottom: none; height: 26px; }
    table.devis-table tbody tr:last-child td { border-bottom: 1.5px solid #111827; }
    .c-center { text-align: center; }
    .c-right { text-align: right; }
    .c-left { text-align: left; }
    .c-bold { font-weight: 700; }
    .c-mono { font-family: Consolas, monospace; font-size: 10px; }
    .variant { font-size: 10px; color: #4d7c0f; font-weight: 600; margin-top: 2px; }
    .totals-wrap { display: flex; justify-content: flex-end; margin-top: 6px; }
    .totals { width: 46%; font-size: 11.5px; border-collapse: collapse; }
    .totals td { padding: 4px 8px; }
    .totals .lbl { text-align: right; font-weight: 700; }
    .totals .val { text-align: right; font-weight: 700; width: 105px; }
    .totals .tva td { color: #4D7C0F; }
    .totals .ttc td { border-top: 1.5px solid #111827; padding-top: 6px; font-size: 12px; font-weight: 800; }
    .conditions { margin-top: 16px; font-size: 11px; line-height: 1.6; color: #1f2937; }
    .conditions-title { color: #58A012; font-style: italic; font-weight: 700; text-decoration: underline; margin-bottom: 8px; }
    .conditions-body { padding-left: 48px; }
    .conditions-body p { margin: 4px 0; }
    .bottom-footer { position: relative; padding-top: 26px; padding-bottom: 14px; text-align: center; }
    .bottom-wave { width: 100%; height: 34px; display: block; margin-bottom: 4px; }
    .legal { font-size: 10px; font-weight: 700; color: #111827; line-height: 1.5; padding: 0 24px; }
  </style>
</head>
<body>
  <div class="page">
    <div>
      <!-- Top Brand Header & Signature Green/Dark Swoosh -->
      <div class="top-header">
        <img src="${window.location.origin}/images/robolab-logo-clean.png" alt="ROBOLAB TECHNOLOGY" class="logo" />
        <svg class="top-wave" viewBox="0 0 800 96" preserveAspectRatio="none" aria-hidden="true">
          <path d="M 12 92 Q 260 66 470 22 Q 610 -2 800 4 L 800 18 Q 610 12 470 36 Q 260 76 12 92 Z" fill="#65AE18" />
          <path d="M 12 92 Q 260 72 475 28 Q 615 4 800 12 L 800 21 Q 615 14 475 38 Q 260 79 12 92 Z" fill="#111827" />
        </svg>
      </div>

      <!-- Main Devis Body -->
      <div class="content">
        <div class="devis-title">DEVIS N° : ${devisNum}</div>
        <div class="ice-self">N° ICE : 002114476000050</div>

        <div class="info-row">
          <div class="client-boxes">
            <div class="box">
              <div>ICE Client : ${formData.clientIce || "—"}</div>
              <div>A l'attention de : ${clientAttention}</div>
            </div>
            <div class="box">Mode de règlement : Virement</div>
          </div>
          <div class="date-right">Casablanca, le ${formattedDate}</div>
        </div>

        <table class="devis-table">
          <thead>
            <tr>
              <th style="width:36px;">Art</th>
              <th style="width:92px;">code</th>
              <th>Désignation</th>
              <th style="width:46px;">Emb</th>
              <th style="width:42px;">Qté</th>
              <th style="width:82px;">Prix U HT en DH</th>
              <th style="width:82px;">Prix T HT en DH</th>
              <th style="width:68px;">Délai</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            ${fillerHtml}
          </tbody>
        </table>

        <div class="totals-wrap">
          <table class="totals">
            <tr>
              <td class="lbl">Montant total HT (Dh)</td>
              <td class="val">0,00</td>
            </tr>
            <tr class="tva">
              <td class="lbl">T.V.A 20%</td>
              <td class="val">0,00</td>
            </tr>
            <tr class="ttc">
              <td class="lbl">Montant total TTC (Dh)</td>
              <td class="val">0,00</td>
            </tr>
          </table>
        </div>

        <div class="conditions">
          <div class="conditions-title">*Conditions commerciales</div>
          <div class="conditions-body">
            <p><strong>Validité de l'offre :</strong> 1 mois</p>
            <p><strong>Modalités de Paiement :</strong> Virement</p>
            <p style="margin-top:10px;">Nous vous souhaitons bonne réception, et restons à votre entière disposition pour tout renseignement complémentaire.</p>
            <p>Nous vous prions de croire, Monsieur, à l'expression de nos meilleures salutations.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Signature Wave & Official Legal Footer -->
    <div class="bottom-footer">
      <svg class="bottom-wave" viewBox="0 0 800 38" preserveAspectRatio="none" aria-hidden="true">
        <path d="M 16 32 Q 510 -4 784 34 Q 510 10 16 32 Z" fill="#111827" />
        <path d="M 16 34 Q 515 4 784 36 Q 515 16 16 34 Z" fill="#65AE18" />
      </svg>
      <div class="legal">
        <div>Siège Social : 86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5 - Casablanca 20390</div>
        <div>IF: 26080999 / CNSS: 2311997 / ICE: 002114476000050 / RC: 408881 / TP: 34700511</div>
        <div>Email: ${siteConfig.contact.email} / RIB (Banque Populaire): 190 780 2121112715490002 97 / Tél: ${siteConfig.contact.phoneDisplay}</div>
      </div>
    </div>
  </div>

  <script>window.onload = function() { setTimeout(function() { window.print(); }, 350); };</script>
</body>
</html>`);
    win.document.close();
  };

  if (!isDrawerOpen) {
    if (totalItems === 0) return null;
    return (
      <button
        type="button"
        onClick={openDrawer}
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold shadow-lg shadow-slate-900/20 border border-white/20 transition-all hover:scale-[1.02] cursor-pointer"
        aria-label="Ouvrir le panier de devis"
      >
        <FileCheck className="w-4 h-4 shrink-0" />
        <span>Mon Devis</span>
        <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-white text-[#3F6212] text-[11px] font-black">
          {totalItems}
        </span>
      </button>
    );
  }

  // Generate WhatsApp message
  const generateWhatsAppUrl = () => {
    let msg = `Bonjour ROBOLAB, je souhaite recevoir un devis officiel pour le matériel suivant :\n\n`;
    items.forEach((item, idx) => {
      msg += `${idx + 1}. *${item.product.name}* (Réf: ${item.product.reference})\n`;
      if (item.selectedVariant) {
        msg += `   - Option : ${item.selectedVariant}\n`;
      }
      msg += `   - Quantité : ${item.quantity}\n\n`;
    });
    if (formData.company) msg += `Société : ${formData.company}\n`;
    if (formData.clientIce) msg += `ICE : ${formData.clientIce}\n`;
    if (formData.fullName) msg += `Contact : ${formData.fullName}\n`;
    if (formData.phone) msg += `Téléphone : ${formData.phone}\n`;
    if (formData.city) msg += `Ville : ${formData.city}\n`;
    msg += `Merci de m'envoyer votre meilleure offre de prix et délais de livraison.`;

    return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(msg)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateDrawerForm()) {
      setSubmitError("Veuillez remplir tous les champs obligatoires en rouge.");
      return;
    }

    const ref = `RB-${Math.floor(100000 + Math.random() * 900000)}`;
    setQuoteReference(ref);
    setSubmitting(true);

    try {
      const res = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          company: formData.company.trim(),
          clientIce: formData.clientIce.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim(),
          city: formData.city.trim(),
          sector: formData.sector,
          notes: formData.notes.trim(),
          items: items,
          quoteReference: ref,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setSubmitError(
          data?.error || "Impossible d'envoyer la demande. Vérifiez les champs obligatoires."
        );
        return;
      }
      setStep("success");
    } catch (err) {
      console.error("Erreur transmission API :", err);
      setSubmitError("Erreur réseau lors de l'envoi. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    clearQuote();
    setStep("cart");
    closeDrawer();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 bg-[#E4E9F0] text-slate-900 flex items-center justify-between border-b border-slate-300/70">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-lg bg-[#E7EFE0] border border-[#C8DAB8]">
                <FileCheck className="w-4 h-4 text-[#4D7C0F]" />
              </div>
              <h2 className="text-sm font-black tracking-tight">
                {step === "cart" && `Panier de Devis (${totalItems})`}
                {step === "form" && "Coordonnées de l'Entreprise"}
                {step === "success" && "Demande Enregistrée"}
              </h2>
            </div>
            <button
              onClick={closeDrawer}
              className="text-slate-500 hover:text-slate-900 hover:bg-white/70 p-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {step === "cart" && (
              <>
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                      <FileCheck className="w-8 h-8" />
                    </div>
                    <h3 className="text-base font-bold text-slate-800">Votre panier de devis est vide</h3>
                    <p className="text-xs text-slate-500 max-w-xs mt-1 mb-6">
                      Parcourez notre catalogue et cliquez sur &quot;Ajouter au devis&quot; pour composer votre liste d&apos;équipements.
                    </p>
                    <div className="flex flex-col gap-2.5 w-full max-w-xs">
                      <button
                        onClick={closeDrawer}
                        className="px-5 py-2.5 bg-[#4D7C0F] text-white text-xs font-bold rounded-full shadow-xs hover:bg-[#3F6212] transition-colors cursor-pointer"
                      >
                        Explorer le catalogue
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
                      <span>{items.length} article(s) sélectionné(s)</span>
                      <button
                        onClick={clearQuote}
                        className="text-red-500 hover:text-red-600 font-medium"
                      >
                        Vider la liste
                      </button>
                    </div>

                    {items.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedVariant || "default"}`}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 flex gap-3 relative group"
                      >
                        <div className="w-16 h-16 rounded-lg bg-white border border-slate-200 overflow-hidden relative shrink-0">
                          <Image
                            src={item.product.image}
                            alt={item.product.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold tracking-wider text-sky-600 uppercase">
                            {item.product.brand}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 leading-snug truncate">
                            {item.product.name}
                          </h4>
                          <p className="text-[11px] text-slate-500">Réf: {item.product.reference}</p>
                          {item.selectedVariant && (
                            <span className="inline-block px-1.5 py-0.5 mt-0.5 bg-sky-100 text-sky-700 rounded text-[10px] font-medium">
                              {item.selectedVariant}
                            </span>
                          )}

                          {/* Quantity control */}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center border border-slate-300 rounded-lg bg-white">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity - 1,
                                    item.selectedVariant
                                  )
                                }
                                className="p-1 hover:bg-slate-100 text-slate-600 rounded-l"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 text-xs font-bold text-slate-800">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity + 1,
                                    item.selectedVariant
                                  )
                                }
                                className="p-1 hover:bg-slate-100 text-slate-600 rounded-r"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <button
                              onClick={() =>
                                removeFromQuote(item.product.id, item.selectedVariant)
                              }
                              className="text-slate-400 hover:text-red-500 transition-colors p-1"
                              title="Retirer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {step === "form" && (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <p className="text-xs text-slate-600 mb-2">
                  Renseignez vos coordonnées pour recevoir votre devis chiffré officiel sous 24h ouvrées.
                </p>

                {submitError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {submitError}
                  </div>
                )}

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${formErrors.fullName ? "text-red-600" : "text-slate-700"}`}>
                    Nom &amp; Prénom *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => {
                        setFormData({ ...formData, fullName: e.target.value });
                        clearFieldError("fullName");
                      }}
                      placeholder="Votre nom et prénom"
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg focus:outline-none transition-colors ${
                        formErrors.fullName
                          ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                          : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                      }`}
                    />
                    <User className={`w-4 h-4 absolute left-2.5 top-2.5 ${formErrors.fullName ? "text-red-500" : "text-slate-400"}`} />
                  </div>
                  {formErrors.fullName && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${formErrors.company ? "text-red-600" : "text-slate-700"}`}>
                    Société / Établissement / Laboratoire *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => {
                        setFormData({ ...formData, company: e.target.value });
                        clearFieldError("company");
                      }}
                      placeholder="Nom de votre établissement"
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg focus:outline-none transition-colors ${
                        formErrors.company
                          ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                          : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                      }`}
                    />
                    <Building2 className={`w-4 h-4 absolute left-2.5 top-2.5 ${formErrors.company ? "text-red-500" : "text-slate-400"}`} />
                  </div>
                  {formErrors.company && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.company}</p>
                  )}
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${formErrors.clientIce ? "text-red-600" : "text-slate-700"}`}>
                    ICE Client *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.clientIce}
                    onChange={(e) => {
                      setFormData({ ...formData, clientIce: e.target.value });
                      clearFieldError("clientIce");
                    }}
                    placeholder="Ex: 001234567000089"
                    className={`w-full px-3 py-2 text-xs font-mono rounded-lg focus:outline-none transition-colors ${
                      formErrors.clientIce
                        ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                        : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                    }`}
                  />
                  {formErrors.clientIce && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.clientIce}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={`block text-xs font-semibold mb-1 ${formErrors.phone ? "text-red-600" : "text-slate-700"}`}>
                      Téléphone *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          clearFieldError("phone");
                        }}
                        placeholder="+212 6 XX XX XX XX"
                        className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg focus:outline-none transition-colors ${
                          formErrors.phone
                            ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                            : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                        }`}
                      />
                      <Phone className={`w-4 h-4 absolute left-2.5 top-2.5 ${formErrors.phone ? "text-red-500" : "text-slate-400"}`} />
                    </div>
                    {formErrors.phone && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1 ${formErrors.city ? "text-red-600" : "text-slate-700"}`}>
                      Ville au Maroc *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={(e) => {
                          setFormData({ ...formData, city: e.target.value });
                          clearFieldError("city");
                        }}
                        placeholder="Votre ville"
                        className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg focus:outline-none transition-colors ${
                          formErrors.city
                            ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                            : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                        }`}
                      />
                      <MapPin className={`w-4 h-4 absolute left-2.5 top-2.5 ${formErrors.city ? "text-red-500" : "text-slate-400"}`} />
                    </div>
                    {formErrors.city && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.city}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1 ${formErrors.email ? "text-red-600" : "text-slate-700"}`}>
                    E-mail professionnel *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        clearFieldError("email");
                      }}
                      placeholder="votre.email@domaine.com"
                      className={`w-full pl-9 pr-3 py-2 text-xs rounded-lg focus:outline-none transition-colors ${
                        formErrors.email
                          ? "border-2 border-red-500 bg-red-50/40 focus:ring-2 focus:ring-red-500/25"
                          : "border border-slate-300 focus:ring-2 focus:ring-[#2E8B22]/30 focus:border-[#2E8B22]"
                      }`}
                    />
                    <Mail className={`w-4 h-4 absolute left-2.5 top-2.5 ${formErrors.email ? "text-red-500" : "text-slate-400"}`} />
                  </div>
                  {formErrors.email && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Secteur d&apos;activité
                  </label>
                  <select
                    value={formData.sector}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-lime-500 focus:outline-none"
                  >
                    <option value="Agroalimentaire">Agroalimentaire & Pêche</option>
                    <option value="Pharmaceutique">Pharmaceutique & Cosmétique</option>
                    <option value="Recherche">Recherche & Enseignement Supérieur</option>
                    <option value="Santé">Santé & Analyses Médicales</option>
                    <option value="Chimie">Industrie Chimique & Plasturgie</option>
                    <option value="Environnement">Eaux & Environnement</option>
                    <option value="Autre">Autre secteur</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Précisions ou besoins particuliers
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Certificat d'étalonnage requis, délai souhaité, etc."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
                  ></textarea>
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("cart")}
                    className="w-1/3 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
                  >
                    Retour
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 text-xs font-bold text-white bg-[#4D7C0F] hover:bg-[#3F6212] rounded-full shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? "Envoi..." : "Envoyer la Demande"}</span>
                  </button>
                </div>
              </form>
            )}

            {step === "success" && (
              <div className="h-full flex flex-col items-center justify-center text-center py-8">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Demande de devis transmise !</h3>
                <p className="text-xs font-mono bg-slate-100 text-slate-800 px-3 py-1 rounded-full font-bold my-2">
                  Dossier N° {quoteReference}
                </p>
                <div className="bg-lime-50 border border-lime-200 rounded-xl p-3 my-2 text-xs text-lime-900 text-left space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-lime-800">
                    <span>✓ Transmis à :</span>
                    <span className="font-mono">{siteConfig.contact.recipientEmail}</span>
                  </div>
                  <p className="text-[11px] text-lime-700">
                    Enregistré dans l&apos;espace de gestion ROBOLAB.
                  </p>
                </div>

                <div className="w-full space-y-2 mt-5">
                  <button
                    onClick={handleReset}
                    className="w-full py-3 bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold rounded-full shadow-xs transition-colors cursor-pointer"
                  >
                    Fermer et continuer ma visite
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer of the Drawer */}
          {step === "cart" && items.length > 0 && (
            <div className="p-4 bg-[#F8FAFC] border-t border-slate-200 space-y-2">
              <button
                onClick={() => setStep("form")}
                className="w-full py-3 bg-[#4D7C0F] hover:bg-[#3F6212] text-white rounded-full text-xs font-bold shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Finaliser ma Demande de Devis</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={generateWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 bg-[#E7EFE0] hover:bg-[#d8e8c8] text-[#3F6212] border border-[#C8DAB8] rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Envoyer par WhatsApp</span>
              </a>

              <p className="text-[11px] text-center text-slate-500 pt-1">
                ✓ Devis gratuit sous 24h • Option Cahier des charges PDF / Excel
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
