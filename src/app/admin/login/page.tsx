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
  const [totpCode, setTotpCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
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
        body: JSON.stringify({
          password,
          ...(requires2FA ? { totpCode } : {}),
        }),
      });

      const data = await res.json();

      if (data.success) {
        login();
        router.push("/admin/dashboard");
      } else if (data.requires2FA) {
        setRequires2FA(true);
        if (data.error) {
          setError(data.error);
        }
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
    <div className="min-h-screen bg-[#F4F6F9] grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
      {/* Live Background Keyframes */}
      <style jsx>{`
        @keyframes orbFloatA {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(45px, -35px) scale(1.12);
          }
          66% {
            transform: translate(-30px, 30px) scale(0.94);
          }
        }
        @keyframes orbFloatB {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(-50px, 40px) scale(1.08);
          }
          66% {
            transform: translate(35px, -25px) scale(0.92);
          }
        }
        @keyframes kenBurns {
          0%, 100% {
            transform: scale(1) translate(0, 0);
          }
          50% {
            transform: scale(1.08) translate(-1.5%, -1%);
          }
        }
        @keyframes bubbleRise {
          0% {
            transform: translateY(20px) scale(0.7);
            opacity: 0;
          }
          20% {
            opacity: 0.55;
          }
          80% {
            opacity: 0.35;
          }
          100% {
            transform: translateY(-260px) scale(1.15);
            opacity: 0;
          }
        }
        @keyframes ringSpin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        .animate-orb-a {
          animation: orbFloatA 12s ease-in-out infinite;
        }
        .animate-orb-b {
          animation: orbFloatB 15s ease-in-out infinite;
        }
        .animate-ken-burns {
          animation: kenBurns 22s ease-in-out infinite;
        }
        .animate-bubble-1 {
          animation: bubbleRise 9s ease-in-out infinite;
        }
        .animate-bubble-2 {
          animation: bubbleRise 13s ease-in-out 2.5s infinite;
        }
        .animate-bubble-3 {
          animation: bubbleRise 11s ease-in-out 5s infinite;
        }
        .animate-ring-slow {
          animation: ringSpin 38s linear infinite;
        }
      `}</style>

      {/* LEFT EXECUTIVE BRAND PANEL (Living Lab Backdrop + Rising Particles) */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#0B1220] text-white flex-col justify-between p-12 overflow-hidden">
        {/* Slow Ken-Burns Lab Photo */}
        <div className="pointer-events-none absolute inset-0 animate-ken-burns">
          <Image
            src="/images/robolab-labo-analytique.jpg"
            alt="ROBOLAB TECHNOLOGY"
            fill
            unoptimized
            priority
            className="object-cover opacity-25"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B1220]/92 via-[#0B1220]/80 to-[#2C4A08]/45" />

        {/* Living Green Glow Orbs on Dark Panel */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#84CC16]/20 blur-3xl animate-orb-a" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/20 blur-3xl animate-orb-b" />

        {/* Subtle Rising Lab Particles */}
        <div className="pointer-events-none absolute bottom-12 left-16 w-2.5 h-2.5 rounded-full bg-[#A3E635]/60 animate-bubble-1" />
        <div className="pointer-events-none absolute bottom-8 left-1/2 w-2 h-2 rounded-full bg-white/50 animate-bubble-2" />
        <div className="pointer-events-none absolute bottom-16 right-20 w-3 h-3 rounded-full bg-[#84CC16]/45 animate-bubble-3" />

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

      {/* RIGHT PANEL WITH LIVING ANIMATED AURORA + SCIENTIFIC GRID BACKGROUND */}
      <div className="lg:col-span-7 relative flex flex-col justify-center items-center p-6 sm:p-10 overflow-hidden bg-gradient-to-br from-[#F4F7FA] via-[#EEF3F0] to-[#EAF1EC]">
        {/* Crisp Subtle Scientific Dot Grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(77, 124, 15, 0.16) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Drifting Living Aurora Mesh Orbs */}
        <div className="pointer-events-none absolute -top-24 -left-16 w-[360px] h-[360px] rounded-full bg-[#84CC16]/25 blur-3xl animate-orb-a" />
        <div className="pointer-events-none absolute -bottom-28 -right-16 w-[400px] h-[400px] rounded-full bg-emerald-400/20 blur-3xl animate-orb-b" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full border border-[#4D7C0F]/10 border-dashed animate-ring-slow" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] h-[360px] rounded-full border border-emerald-500/10" />

        <div className="relative z-10 w-full max-w-md space-y-7">
          {/* Mobile-only Logo */}
          <div className="lg:hidden flex justify-center">
            <div className="inline-flex items-center gap-2.5 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl px-4 py-2.5 shadow-xs">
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

          <div className="bg-white/90 backdrop-blur-xl rounded-3xl border border-white/80 shadow-2xl shadow-slate-900/10 p-7 sm:p-9 space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4D7C0F] uppercase tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4D7C0F] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4D7C0F]" />
                </span>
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
              {!requires2FA ? (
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
                      className="w-full text-sm p-3.5 pr-11 bg-[#F4F6F9]/90 focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-all"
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
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#E7EFE0]/70 border border-[#C8DAB8] text-xs text-[#3F6212] font-semibold flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#4D7C0F] shrink-0" />
                    <span>
                      Double authentification (2FA) requise — ouvrez Google
                      Authenticator
                    </span>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Code à 6 chiffres (ou code de secours XXXX-XXXX)
                    </label>
                    <input
                      type="text"
                      inputMode="text"
                      autoComplete="one-time-code"
                      required
                      autoFocus
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full text-center tracking-[0.25em] font-mono text-lg font-bold p-3.5 bg-[#F4F6F9]/90 focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRequires2FA(false);
                      setTotpCode("");
                      setError("");
                    }}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    ← Revenir au mot de passe
                  </button>
                </div>
              )}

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
                    <span>
                      {requires2FA
                        ? "Valider le code 2FA"
                        : "Ouvrir le tableau de bord"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center">
            <Link
              href="/"
              className="text-xs text-slate-600 hover:text-slate-900 font-semibold transition-colors inline-flex items-center gap-1.5"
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
