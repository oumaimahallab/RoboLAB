"use client";

import React, { useState, useEffect } from "react";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { siteConfig, buildGoogleMapsQuery } from "@/config/site";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    city: "Casablanca",
    subject: "Demande d'information générale",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [liveSettings, setLiveSettings] = useState<Record<string, string>>({});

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

  const validateContactForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (formData.name.trim().length < 2) {
      errs.name = "Le nom et prénom sont obligatoires.";
    }
    if (!formData.company.trim()) {
      errs.company = "La société ou laboratoire est obligatoire.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Veuillez saisir une adresse e-mail valide.";
    }
    if (formData.phone.trim().length < 6) {
      errs.phone = "Le numéro de téléphone est obligatoire.";
    }
    if (!formData.city.trim()) {
      errs.city = "La ville est obligatoire.";
    }
    if (formData.message.trim().length < 3) {
      errs.message = "Veuillez saisir votre message.";
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  useEffect(() => {
    let active = true;
    fetch("/api/content", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.success && data.settings) {
          setLiveSettings(data.settings);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const contactEmail = liveSettings.contactEmail || siteConfig.contact.recipientEmail;
  const contactPhoneDisplay = liveSettings.contactPhone || siteConfig.contact.whatsappDisplay;
  const contactWhatsapp = liveSettings.contactWhatsApp || siteConfig.contact.whatsapp;
  const contactLandline = liveSettings.phoneCasablanca || siteConfig.contact.phoneCasablanca;
  const contactHours = liveSettings.hours || "";
  const siegeAddress =
    liveSettings.addressSiege ||
    siteConfig.siegeAddress ||
    "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca";
  const officialAddress =
    liveSettings.addressCasablanca ||
    siteConfig.branches[0]?.address ||
    "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390";

  const handleOpenEmail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const email = contactEmail;
    const subject = encodeURIComponent("Demande d'information — ROBOLAB TECHNOLOGY");
    const isMobile =
      typeof navigator !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
      // Native mail app opens reliably on mobile
      return;
    }

    // On desktop PC, open a ready-to-write webmail compose window directly
    e.preventDefault();
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${subject}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const sub = params.get("subject");
      if (sub === "etalonnage") {
        setFormData((prev) => ({ ...prev, subject: "Étalonnage et Métrologie" }));
      } else if (sub === "installation") {
        setFormData((prev) => ({ ...prev, subject: "Installation et Mise en Service" }));
      } else if (sub === "sav") {
        setFormData((prev) => ({ ...prev, subject: "Service Après-Vente / Réclamation" }));
      } else if (sub === "qualification") {
        setFormData((prev) => ({ ...prev, subject: "Formation et Qualification QI/QO" }));
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateContactForm()) {
      setSubmitError("Veuillez remplir tous les champs obligatoires marqués en rouge.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          company: formData.company.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          city: formData.city.trim(),
          message: formData.message.trim(),
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        setSubmitError(
          data?.error || "Impossible d'envoyer le message. Vérifiez les champs obligatoires."
        );
        return;
      }
      if (data.id) {
        setTicketId(data.id);
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Erreur transmission formulaire contact :", err);
      setSubmitError("Erreur réseau lors de l'envoi. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppMessageUrl = () => {
    const text = `Bonjour ROBOLAB, je vous contacte depuis le site web.\nNom: ${formData.name}\nSociété: ${formData.company}\nTéléphone: ${formData.phone}\nEmail: ${formData.email}\nVille: ${formData.city}\nObjet: ${formData.subject}\nMessage: ${formData.message}`;
    return `https://wa.me/${contactWhatsapp}?text=${encodeURIComponent(text)}`;
  };

  const siegeMapsQuery = buildGoogleMapsQuery(siegeAddress);
  const mapsQuery = encodeURIComponent(`ROBOLAB TECHNOLOGY, ${officialAddress}`);

  return (
    <div className="bg-[#EEF2F6] min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 1. Centered Editorial Header (Chic & Harmonized with À Propos) */}
        <div className="max-w-3xl mx-auto text-center space-y-3.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4D7C0F]">
            Contactez Nos Équipes
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.12]">
            À Votre Service Partout au{" "}
            <span className="text-[#4D7C0F]">Maroc</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Une demande de devis, une vérification de stock ou un besoin d&apos;étalonnage ? Nos spécialistes sont disponibles par téléphone, e-mail ou WhatsApp.
          </p>
        </div>

        {/* 2. Unified 2-in-1 Executive Split Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-900/5 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Executive Dark Slate Direct Contact Info (5 cols) */}
          <div className="lg:col-span-5 relative bg-[#0B1220] text-white p-8 md:p-10 lg:p-11 flex flex-col justify-between gap-10 overflow-hidden">
            {/* Subtle Ambient Green Glow */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#4D7C0F]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

            <div className="relative z-10 space-y-8">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#A3E635] text-[10px] font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse" />
                  Réponse sous 24h ouvrées
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Coordonnées Directes
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Cliquez directement sur un numéro ou notre e-mail pour joindre
                  notre équipe commerciale et métrologique.
                </p>
              </div>

              <div className="space-y-4">
                {/* Clickable Email (Opens email composer directly) */}
                <a
                  href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                    "Demande d'information — ROBOLAB TECHNOLOGY"
                  )}`}
                  onClick={handleOpenEmail}
                  className="group flex items-start gap-3.5 p-3 -mx-3 rounded-2xl hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-[#4D7C0F] transition-colors">
                    <Mail className="w-4 h-4 text-[#A3E635] group-hover:text-white" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      E-mail officiel
                    </span>
                    <strong className="font-mono text-xs text-white group-hover:text-[#A3E635] transition-colors break-all block">
                      {contactEmail}
                    </strong>
                  </div>
                </a>

                {/* Clickable Phone & Landline */}
                <div className="flex items-start gap-3.5 p-3 -mx-3 rounded-2xl hover:bg-white/5 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#A3E635]" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Téléphone &amp; WhatsApp
                    </span>
                    <a
                      href={`tel:${contactPhoneDisplay.replace(/[^0-9+]/g, "")}`}
                      className="text-xs font-bold text-white hover:text-[#A3E635] transition-colors block"
                    >
                      {contactPhoneDisplay}
                    </a>
                    <a
                      href={`tel:${contactLandline.replace(/[^0-9+]/g, "")}`}
                      className="text-[11px] text-slate-300 hover:text-white transition-colors block"
                    >
                      Fixe : {contactLandline}
                    </a>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-3.5 p-3 -mx-3 rounded-2xl">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#A3E635]" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Horaires d&apos;ouverture
                    </span>
                    <p className="text-xs text-slate-200 font-medium leading-relaxed">
                      {contactHours ? (
                        contactHours
                      ) : (
                        <>
                          Lundi – Vendredi : 09h00 – 18h00 <br />
                          Samedi : 09h00 – 12h00
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {/* Clickable Siège Social Address -> Google Maps */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${siegeMapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Ouvrir le Siège Social sur Google Maps"
                  className="group flex items-start gap-3.5 p-3 -mx-3 rounded-2xl hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-[#4D7C0F] transition-colors">
                    <MapPin className="w-4 h-4 text-[#A3E635] group-hover:text-white" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Siège Social
                    </span>
                    <p className="text-xs text-slate-200 group-hover:text-[#A3E635] font-medium leading-relaxed transition-colors">
                      {siegeAddress}
                    </p>
                  </div>
                </a>

                {/* Clickable Agence Casablanca Address -> Google Maps */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Ouvrir l'adresse sur Google Maps"
                  className="group flex items-start gap-3.5 p-3 -mx-3 rounded-2xl hover:bg-white/5 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0 group-hover:bg-[#4D7C0F] transition-colors">
                    <MapPin className="w-4 h-4 text-[#A3E635] group-hover:text-white" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Agence &amp; Showroom Casablanca
                    </span>
                    <p className="text-xs text-slate-200 group-hover:text-[#A3E635] font-medium leading-relaxed transition-colors">
                      {officialAddress}
                    </p>
                  </div>
                </a>
              </div>
            </div>

            {/* Bottom 1-Click Actions */}
            <div className="relative z-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <a
                href={`https://wa.me/${contactWhatsapp}?text=Bonjour%20Robolab`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-[#4D7C0F] hover:bg-[#5A9112] text-white font-bold text-xs shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contacter sur WhatsApp</span>
              </a>
              <a
                href={`tel:${contactPhoneDisplay.replace(/[^0-9+]/g, "")}`}
                className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#A3E635]" />
                <span>Appeler maintenant</span>
              </a>
            </div>
          </div>

          {/* Right Panel: Crisp Pure-White Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-white p-8 md:p-10 lg:p-12">
            <div className="mb-7">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Formulaire de Contact & Renseignements
              </h2>
            </div>

            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#E7EFE0] text-[#4D7C0F] border border-[#C8DAB8] mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h4 className="text-xl font-black text-slate-900">
                  Message transmis avec succès !
                </h4>
                {ticketId && (
                  <span className="inline-block px-3.5 py-1 bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8] rounded-full font-mono font-bold text-xs">
                    Ticket N° {ticketId}
                  </span>
                )}
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Merci {formData.name}. Votre demande a bien été transmise à notre équipe commerciale. Nous vous répondrons sous 24h ouvrées.
                </p>

                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={getWhatsAppMessageUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold rounded-full flex items-center justify-center gap-2 transition-colors shadow-2xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Accélérer sur WhatsApp</span>
                  </a>

                  <button
                    onClick={() => setSubmitted(false)}
                    className="w-full sm:w-auto px-5 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-full transition-colors cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {submitError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${formErrors.name ? "text-red-600" : "text-slate-700"}`}>
                      Nom &amp; Prénom *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        clearFieldError("name");
                      }}
                      placeholder="Votre nom et prénom"
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                        formErrors.name
                          ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                          : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                      }`}
                    />
                    {formErrors.name && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${formErrors.company ? "text-red-600" : "text-slate-700"}`}>
                      Société / Laboratoire *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => {
                        setFormData({ ...formData, company: e.target.value });
                        clearFieldError("company");
                      }}
                      placeholder="Nom de votre établissement"
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                        formErrors.company
                          ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                          : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                      }`}
                    />
                    {formErrors.company && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.company}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${formErrors.email ? "text-red-600" : "text-slate-700"}`}>
                      Adresse E-mail *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        clearFieldError("email");
                      }}
                      placeholder="contact@exemple.ma"
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                        formErrors.email
                          ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                          : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                      }`}
                    />
                    {formErrors.email && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${formErrors.phone ? "text-red-600" : "text-slate-700"}`}>
                      Numéro de Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => {
                        setFormData({ ...formData, phone: e.target.value });
                        clearFieldError("phone");
                      }}
                      placeholder="+212 6..."
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                        formErrors.phone
                          ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                          : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                      }`}
                    />
                    {formErrors.phone && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-semibold mb-1.5 ${formErrors.city ? "text-red-600" : "text-slate-700"}`}>
                      Ville *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => {
                        setFormData({ ...formData, city: e.target.value });
                        clearFieldError("city");
                      }}
                      placeholder="Casablanca, Rabat, Tanger..."
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                        formErrors.city
                          ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                          : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                      }`}
                    />
                    {formErrors.city && (
                      <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Objet de la demande
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    >
                      <option value="Demande d'information générale">Information générale</option>
                      <option value="Demande de devis spécifique">Demande de devis spécifique</option>
                      <option value="Étalonnage et Métrologie">Étalonnage et Métrologie</option>
                      <option value="Installation et Mise en Service">Installation et Mise en Service</option>
                      <option value="Service Après-Vente / Réclamation">Service Après-Vente (SAV)</option>
                      <option value="Formation et Qualification QI/QO">Formation et Qualification QI/QO</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-semibold mb-1.5 ${formErrors.message ? "text-red-600" : "text-slate-700"}`}>
                    Votre Message / Références souhaitées *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => {
                      setFormData({ ...formData, message: e.target.value });
                      clearFieldError("message");
                    }}
                    placeholder="Précisez les références, quantités, délais requis..."
                    className={`w-full text-xs px-3.5 py-2.5 rounded-xl focus:outline-none transition-all ${
                      formErrors.message
                        ? "bg-red-50/40 border-2 border-red-500 focus:ring-2 focus:ring-red-500/25"
                        : "bg-white border border-slate-300/90 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F]"
                    }`}
                  ></textarea>
                  {formErrors.message && (
                    <p className="text-[11px] font-semibold text-red-600 mt-1">{formErrors.message}</p>
                  )}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 px-6 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs rounded-full shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{loading ? "Envoi en cours..." : "Envoyer le Message"}</span>
                  </button>

                  <a
                    href={getWhatsAppMessageUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!validateContactForm()) {
                        e.preventDefault();
                        setSubmitError(
                          "Veuillez remplir tous les champs obligatoires marqués en rouge."
                        );
                      }
                    }}
                    className="py-3 px-6 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-xs rounded-full transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 text-[#4D7C0F]" />
                    <span>Envoyer via WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* 3. Full-Width Panoramic Google Maps Showcase (Agence & Showroom Casablanca) */}
        <div
          id="localisation"
          className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden scroll-mt-24"
        >
          <div className="w-full h-80 md:h-96 bg-slate-200">
            <iframe
              title="Localisation Agence & Showroom ROBOLAB TECHNOLOGY Casablanca"
              src={`https://maps.google.com/maps?q=${mapsQuery}&t=&z=17&ie=UTF8&iwloc=B&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="px-6 py-4 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-[#4D7C0F] shrink-0" />
              <span>
                <strong className="text-slate-900">ROBOLAB TECHNOLOGY (Agence &amp; Showroom Casablanca)</strong> — {officialAddress}
              </span>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E7EFE0] hover:bg-[#dce8d1] text-[#3F6212] border border-[#C8DAB8] text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto"
            >
              <span>Ouvrir l&apos;itinéraire Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
