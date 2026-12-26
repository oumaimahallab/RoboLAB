"use client";

import React, { useState } from "react";
import {
  Settings,
  Lock,
  Key,
  CheckCircle2,
  AlertCircle,
  Info,
  Download,
  Database,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (newPassword.length < 8) {
      setError(
        "Le nouveau mot de passe doit comporter au moins 8 caractères."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Mot de passe administrateur modifié avec succès !");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(data.error || "Erreur lors du changement de mot de passe.");
      }
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBackup = async () => {
    setDownloadingBackup(true);
    setError("");
    try {
      const res = await fetch("/api/admin/backup");
      if (!res.ok) {
        setError("Impossible de générer la sauvegarde.");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `robolab-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setSuccess("Sauvegarde complète téléchargée avec succès !");
    } catch {
      setError("Erreur réseau lors du téléchargement de la sauvegarde.");
    } finally {
      setDownloadingBackup(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
          <Settings className="w-6 h-6 text-[#4D7C0F]" />
          <span>Paramètres &amp; Sécurité</span>
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Gérez votre mot de passe administrateur, vos sauvegardes et l&apos;état
          du système.
        </p>
      </div>

      {/* Change Password Card */}
      <div className="bg-white p-6 md:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-[#E7EFE0] text-[#4D7C0F] rounded-xl border border-[#C8DAB8]">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900">
              Modifier le Mot de Passe Administrateur
            </h2>
            <p className="text-xs text-slate-500">
              Ce mot de passe protège l&apos;accès à /admin et au mode édition
              visuelle.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mot de passe actuel
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Entrez votre mot de passe actuel"
              className="w-full text-xs p-3 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nouveau mot de passe
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Au moins 8 caractères"
                className="w-full text-xs p-3 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Confirmer le nouveau mot de passe
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez le mot de passe"
                className="w-full text-xs p-3 bg-[#F4F6F9] focus:bg-white border border-slate-200 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Key className="w-4 h-4" />
            <span>
              {loading ? "Mise à jour..." : "Enregistrer le Nouveau Mot de Passe"}
            </span>
          </button>
        </form>
      </div>

      {/* 1-Click Full Backup Card */}
      <div className="bg-white p-6 md:p-7 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-[#E7EFE0] text-[#4D7C0F] rounded-xl border border-[#C8DAB8] shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900">
              Sauvegarde Complète des Données (1 clic)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Exportez en un seul fichier JSON tous vos produits, fabricants,
              rubriques A–Z, devis, contacts et paramètres.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadBackup}
          disabled={downloadingBackup}
          className="px-5 py-2.5 bg-[#0B1220] hover:bg-[#4D7C0F] text-white font-bold text-xs rounded-xl shadow-xs transition-colors inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>
            {downloadingBackup ? "Export..." : "Télécharger Backup (.json)"}
          </span>
        </button>
      </div>

      {/* System Information Card */}
      <div className="bg-white p-6 md:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl border border-slate-200">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-900">
              Informations Système &amp; Sécurité
            </h2>
            <p className="text-xs text-slate-500">
              Architecture ROBOLAB Back-Office
            </p>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-700">
          <div className="p-3 bg-[#F4F6F9] rounded-xl border border-slate-200/70 flex flex-wrap justify-between gap-2">
            <span className="text-slate-500 font-medium">
              Protection Serveur :
            </span>
            <span className="font-mono text-[#3F6212] font-bold">
              Actif (Next.js Middleware + HMAC)
            </span>
          </div>
          <div className="p-3 bg-[#F4F6F9] rounded-xl border border-slate-200/70 flex flex-wrap justify-between gap-2">
            <span className="text-slate-500 font-medium">
              Session Cookie :
            </span>
            <span className="font-mono text-slate-800">
              HttpOnly, Lax, Path: /
            </span>
          </div>
          <div className="p-3 bg-[#F4F6F9] rounded-xl border border-slate-200/70 flex flex-wrap justify-between gap-2">
            <span className="text-slate-500 font-medium">
              Stockage Données :
            </span>
            <span className="font-mono text-slate-800">
              Neon PostgreSQL (Serverless)
            </span>
          </div>
          <div className="p-3 bg-[#F4F6F9] rounded-xl border border-slate-200/70 flex flex-wrap justify-between gap-2">
            <span className="text-slate-500 font-medium">Stockage Médias :</span>
            <span className="font-mono text-slate-800">
              Neon media_uploads + /uploads/
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
