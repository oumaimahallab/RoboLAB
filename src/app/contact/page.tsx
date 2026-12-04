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
  ExternalLink
} from "lucide-react";
import { siteConfig } from "@/config/site";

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

  useEffect(() => {
    if (typeof window !== "undefined") {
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
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.id) {
        setTicketId(data.id);
      }
    } catch (err) {
      console.error("Erreur transmission formulaire contact :", err);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  const getWhatsAppMessageUrl = () => {
    const text = `Bonjour ROBOLAB, je vous contacte depuis le site web.\nNom: ${formData.name}\nSociété: ${formData.company}\nVille: ${formData.city}\nObjet: ${formData.subject}\nMessage: ${formData.message}`;
    return `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(text)}`;
  };

  const officialAddress =
    siteConfig.branches[0]?.address ||
    "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390";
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

        {/* 2. Unified 2-in-1 Architectural Split Card (Exact Equal Height) */}
        <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300/70 shadow-md shadow-slate-300/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel: Satin Mineral Direct Contact Info (5 cols) */}
          <div className="lg:col-span-5 bg-[#E4E9F0] p-8 md:p-10 lg:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-slate-300/70">
            <div className="space-y-8">
              <div className="space-y-2">
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Coordonnées Directes
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Notre équipe commerciale et métrologique vous répond sous 24h ouvrées.
                </p>
              </div>

              <div className="space-y-5">
                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-300/70 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#4D7C0F]" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      E-mail officiel
                    </span>
                    <strong className="font-mono text-xs text-slate-900">
                      {siteConfig.contact.recipientEmail}
                    </strong>
                  </div>
                </div>

                {/* Phone & WhatsApp */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-300/70 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#4D7C0F]" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Téléphone & WhatsApp
                    </span>
                    <strong className="text-xs text-slate-900 block">
                      {siteConfig.contact.whatsappDisplay}
                    </strong>
                    <span className="text-[11px] text-slate-600 block">
                      Fixe : {siteConfig.contact.phoneCasablanca}
                    </span>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-300/70 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#4D7C0F]" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Horaires d&apos;ouverture
                    </span>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      Lundi – Vendredi : 09h00 – 18h00 <br />
                      Samedi : 09h00 – 12h00
                    </p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-300/70 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#4D7C0F]" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                      Adresse Casablanca
                    </span>
                    <p className="text-xs text-slate-800 font-medium leading-relaxed">
                      {officialAddress}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quick WhatsApp CTA */}
            <div className="pt-6 border-t border-slate-300/70">
              <a
                href={`https://wa.me/${siteConfig.contact.whatsapp}?text=Bonjour%20Robolab`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs shadow-2xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Contacter directement sur WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Panel: Crisp Pearl Contact Form (7 cols) */}
          <div className="lg:col-span-7 bg-[#F8FAFC] p-8 md:p-10 lg:p-12">
            <div className="mb-7 space-y-1">
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Formulaire de Contact & Renseignements
              </h2>
              <p className="text-xs text-slate-500">
                Votre demande est transmise directement à{" "}
                <strong className="text-slate-800 font-mono">
                  {siteConfig.contact.recipientEmail}
                </strong>
                .
              </p>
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
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nom & Prénom *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Dr. Mohamed Benali"
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Société / Laboratoire *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="Laboratoire XYZ, Clinique, Usine..."
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Adresse E-mail *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="contact@exemple.ma"
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Numéro de Téléphone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+212 6..."
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Ville *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="Casablanca, Rabat, Tanger..."
                      className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                    />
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Votre Message / Références souhaitées *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Précisez les références, quantités, délais requis..."
                    className="w-full text-xs px-3.5 py-2.5 bg-white border border-slate-300/90 rounded-xl focus:ring-2 focus:ring-[#4D7C0F]/25 focus:border-[#4D7C0F] focus:outline-none transition-all"
                  ></textarea>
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

        {/* 3. Full-Width Panoramic Google Maps Showcase */}
        <div className="bg-[#F8FAFC] rounded-3xl border border-slate-300/70 shadow-sm overflow-hidden">
          <div className="w-full h-80 md:h-96 bg-slate-200">
            <iframe
              title="Localisation ROBOLAB TECHNOLOGY Casablanca"
              src={`https://maps.google.com/maps?q=${mapsQuery}&t=&z=17&ie=UTF8&iwloc=B&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="px-6 py-4 bg-[#F8FAFC] border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-[#4D7C0F] shrink-0" />
              <span>
                <strong className="text-slate-900">ROBOLAB TECHNOLOGY</strong> — {officialAddress}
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
