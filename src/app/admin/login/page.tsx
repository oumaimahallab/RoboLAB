"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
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
        body: JSON.stringify({ password })
      });

      const data = await res.json();

      if (data.success) {
        login(data.token);
        router.push("/admin/dashboard");
      } else {
        setError(data.error || "Mot de passe administrateur incorrect.");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-[#F8FAFC] border border-slate-300/70 rounded-3xl p-8 md:p-10 shadow-lg shadow-slate-300/40 space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-3">
          <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-[#E4E9F0] border border-slate-300/80 mx-auto">
            <Image
              src="/images/robolab-logo.png"
              alt="ROBOLAB TECHNOLOGY"
              fill
              unoptimized
              className="object-cover"
              priority
            />
          </div>
          <div>
            <div className="flex items-center justify-center gap-1">
              <span className="text-2xl font-black text-[#4D7C0F]">ROBO</span>
              <span className="text-2xl font-black text-slate-900">LAB</span>
              <span className="text-[10px] font-bold bg-[#E7EFE0] text-[#3F6212] px-2.5 py-0.5 rounded-full border border-[#C8DAB8] uppercase tracking-wider ml-1.5">
                Admin
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto">
              Espace sécurisé de gestion des produits, devis clients et contenus du site.
            </p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Mot de passe administrateur
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Entrez votre mot de passe"
                className="w-full text-xs p-3 pr-10 bg-white border border-slate-300 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/30 focus:border-[#4D7C0F] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              Mot de passe par défaut :{" "}
              <code className="bg-[#E4E9F0] text-[#3F6212] px-1.5 py-0.5 rounded font-mono font-semibold">
                robolab2026
              </code>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-semibold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Connexion en cours...</span>
              </span>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Se connecter</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-3 border-t border-slate-200/80">
          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-[#4D7C0F] font-medium transition-colors inline-flex items-center gap-1.5"
          >
            ← Retour au site public
          </Link>
        </div>
      </div>
    </div>
  );
}
