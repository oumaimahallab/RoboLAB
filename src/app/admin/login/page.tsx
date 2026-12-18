"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Lock,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { useAdmin } from "@/context/AdminContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { login } = useAdmin();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        login(data.token);
        router.push("/admin/dashboard");
      } else {
        setError(data.error || "Mot de passe administrateur incorrect.");
      }
    } catch {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT EXECUTIVE BRAND PANEL */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0B1220] text-white flex-col justify-between p-12 overflow-hidden">
        {/* Subtle Lab Photo Backdrop */}
        <Image
          src="/images/robolab-labo-analytique.jpg"
          alt="ROBOLAB TECHNOLOGY"
          fill
          unoptimized
          priority
          className="object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B1220]/95 via-[#0B1220]/85 to-[#2C4A08]/40" />

        {/* Top Logo Card */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-3 bg-white rounded-2xl px-4 py-2.5 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/robolab-logo-clean.png"
              alt="ROBOLAB TECHNOLOGY"
              className="h-9 w-auto object-contain"
            />
            <span className="px-2 py-0.5 rounded-md bg-[#E7EFE0] text-[#3F6212] text-[10px] font-black uppercase tracking-wider">
              ADMIN
            </span>
          </div>
        </div>

        {/* Center Executive Value Prop */}
        <div className="relative z-10 space-y-5 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#A3E635] text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Portail Direction &amp; Opérations</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight leading-tight">
            Pilotez votre catalogue et vos devis en un seul espace.
          </h1>

          <p className="text-xs text-slate-300 leading-relaxed">
            Accès chiffré au back-office ROBOLAB TECHNOLOGY : suivi des demandes
            clients, gestion du catalogue, fabricants partenaires et aperçu du
            site en temps réel.
          </p>

          <ul className="space-y-2.5 pt-2">
            {[
              "Authentification sécurisée par cookie HttpOnly & HMAC",
              "Mise à jour instantanée du catalogue & des stocks",
              "Réponses rapides clients WhatsApp & suivi centralisé",
            ].map((item, i) => (
              <li
                key={i}
                className="flex items-center gap-2.5 text-xs text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Copyright */}
        <div className="relative z-10 text-[11px] text-slate-400">
          © {new Date().getFullYear()} ROBOLAB TECHNOLOGY SARL — Casablanca,
          Maroc.
        </div>
      </div>

      {/* RIGHT CLEAN LOGIN FORM */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile-only Logo */}
          <div className="lg:hidden flex justify-center">
            <div className="inline-flex items-center gap-2.5 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/robolab-logo-clean.png"
                alt="ROBOLAB TECHNOLOGY"
                className="h-8 w-auto object-contain"
              />
              <span className="px-2 py-0.5 rounded-md bg-[#E7EFE0] text-[#3F6212] text-[10px] font-black uppercase tracking-wider">
                ADMIN
              </span>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-900/5 p-7 sm:p-9 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4D7C0F] uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" />
                <span>Connexion sécurisée</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Accéder au Back-Office
              </h2>
              <p className="text-xs text-slate-500">
                Saisissez votre mot de passe administrateur pour ouvrir votre
                session.
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mot de passe administrateur
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full text-sm p-3.5 pr-11 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                    tabIndex={-1}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#0B1220] hover:bg-[#4D7C0F] text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Vérification en cours...</span>
                  </span>
                ) : (
                  <>
                    <span>Ouvrir le tableau de bord</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-slate-900 font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour au site public ROBOLAB</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
