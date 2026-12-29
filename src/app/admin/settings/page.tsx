"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Settings,
  Lock,
  Key,
  CheckCircle2,
  AlertCircle,
  Info,
  Download,
  Database,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  Copy,
  Check,
  History,
} from "lucide-react";

interface SecurityStatus {
  totpEnabled: boolean;
  backupCodesRemaining: number;
  accessGateConfigured: boolean;
  hasCustomPassword: boolean;
}

interface SecurityLogEntry {
  timestamp: string;
  ipMasked: string;
  reason: string;
}

export default function AdminSettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloadingBackup, setDownloadingBackup] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // 2FA & Security State
  const [secStatus, setSecStatus] = useState<SecurityStatus | null>(null);
  const [secLogs, setSecLogs] = useState<SecurityLogEntry[]>([]);
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [twoFaError, setTwoFaError] = useState("");
  const [twoFaSuccess, setTwoFaSuccess] = useState("");
  const [setupData, setSetupData] = useState<{
    secret: string;
    qrDataUrl: string;
  } | null>(null);
  const [confirmCode, setConfirmCode] = useState("");
  const [newBackupCodes, setNewBackupCodes] = useState<string[] | null>(null);
  const [disablePassword, setDisablePassword] = useState("");
  const [showDisableForm, setShowDisableForm] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedBackups, setCopiedBackups] = useState(false);

  const loadSecurityStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth/2fa", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setSecStatus(data.status);
        setSecLogs(Array.isArray(data.logs) ? data.logs : []);
      }
    } catch {
      // Ignore fetch errors
    }
  }, []);

  useEffect(() => {
    void loadSecurityStatus();
  }, [loadSecurityStatus]);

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

  const handleStart2FA = async () => {
    setTwoFaError("");
    setTwoFaSuccess("");
    setNewBackupCodes(null);
    setTwoFaLoading(true);
    try {
      const res = await fetch("/api/admin/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup" }),
      });
      const data = await res.json();
      if (data.success && data.qrDataUrl && data.secret) {
        setSetupData({ secret: data.secret, qrDataUrl: data.qrDataUrl });
      } else {
        setTwoFaError(data.error || "Impossible d'initialiser la 2FA.");
      }
    } catch {
      setTwoFaError("Erreur réseau.");
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleConfirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError("");
    setTwoFaSuccess("");
    setTwoFaLoading(true);
    try {
      const res = await fetch("/api/admin/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", code: confirmCode }),
      });
      const data = await res.json();
      if (data.success) {
        setSetupData(null);
        setConfirmCode("");
        setNewBackupCodes(data.backupCodes || []);
        setTwoFaSuccess(
          "Double authentification (2FA) activée ! Sauvegardez vos 8 codes de secours ci-dessous."
        );
        await loadSecurityStatus();
      } else {
        setTwoFaError(data.error || "Code invalide.");
      }
    } catch {
      setTwoFaError("Erreur réseau.");
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFaError("");
    setTwoFaSuccess("");
    setTwoFaLoading(true);
    try {
      const res = await fetch("/api/admin/auth/2fa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "disable",
          currentPassword: disablePassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setDisablePassword("");
        setShowDisableForm(false);
        setNewBackupCodes(null);
        setTwoFaSuccess("Double authentification (2FA) désactivée.");
        await loadSecurityStatus();
      } else {
        setTwoFaError(data.error || "Mot de passe incorrect.");
      }
    } catch {
      setTwoFaError("Erreur réseau.");
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleCopyText = async (
    text: string,
    which: "secret" | "backups"
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "secret") {
        setCopiedSecret(true);
        setTimeout(() => setCopiedSecret(false), 2000);
      } else {
        setCopiedBackups(true);
        setTimeout(() => setCopiedBackups(false), 2000);
      }
    } catch {
      // Ignore clipboard error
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
          Gérez votre mot de passe, la double authentification (2FA), vos
          sauvegardes et le journal de sécurité.
        </p>
      </div>

      {/* 2FA Google Authenticator Card */}
      <div className="bg-white p-6 md:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#E7EFE0] text-[#4D7C0F] rounded-xl border border-[#C8DAB8]">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Double Authentification 2FA (Google Authenticator)
              </h2>
              <p className="text-xs text-slate-500">
                Exige un code à 6 chiffres depuis votre téléphone à chaque
                connexion.
              </p>
            </div>
          </div>

          {secStatus && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                secStatus.totpEnabled
                  ? "bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              {secStatus.totpEnabled ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Activée</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Désactivée</span>
                </>
              )}
            </span>
          )}
        </div>

        {twoFaError && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{twoFaError}</span>
          </div>
        )}

        {twoFaSuccess && (
          <div className="p-3.5 bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#4D7C0F] shrink-0" />
            <span>{twoFaSuccess}</span>
          </div>
        )}

        {/* Newly generated Backup Codes (shown once) */}
        {newBackupCodes && newBackupCodes.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black text-amber-900">
                Codes de secours (à conserver en lieu sûr — affichés une seule
                fois)
              </p>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(newBackupCodes.join("\n"), "backups")
                }
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                {copiedBackups ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#4D7C0F]" />
                    <span>Copiés !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier tout</span>
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {newBackupCodes.map((code) => (
                <div
                  key={code}
                  className="px-3 py-2 rounded-lg bg-white border border-amber-200 font-mono text-xs font-bold text-center text-slate-900"
                >
                  {code}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-amber-800">
              Chaque code fonctionne une seule fois si vous perdez votre
              téléphone.
            </p>
          </div>
        )}

        {/* Setup Flow (QR Code + 6-digit verification) */}
        {setupData ? (
          <div className="p-5 rounded-2xl bg-[#F4F6F9] border border-slate-200 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              <div className="flex flex-col items-center gap-2 bg-white p-4 rounded-xl border border-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={setupData.qrDataUrl}
                  alt="QR Code Google Authenticator"
                  className="w-48 h-48 object-contain"
                />
                <span className="text-[11px] text-slate-500 text-center">
                  Scannez avec Google Authenticator, Authy ou Microsoft
                  Authenticator
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-800">
                    1. Scannez le QR code (ou saisissez la clé manuellement) :
                  </p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-800 break-all">
                      {setupData.secret}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyText(setupData.secret, "secret")}
                      className="p-2 rounded-lg bg-white border border-slate-200 hover:border-[#4D7C0F] text-slate-600 hover:text-[#4D7C0F] cursor-pointer"
                      title="Copier la clé"
                    >
                      {copiedSecret ? (
                        <Check className="w-4 h-4 text-[#4D7C0F]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <form onSubmit={handleConfirm2FA} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      2. Entrez le code à 6 chiffres affiché dans
                      l&apos;application :
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={6}
                      value={confirmCode}
                      onChange={(e) =>
                        setConfirmCode(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="123456"
                      className="w-full text-center tracking-[0.3em] font-mono text-base font-bold p-2.5 bg-white border border-slate-300 focus:border-[#4D7C0F] rounded-xl text-slate-900 focus:ring-2 focus:ring-[#4D7C0F]/25 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={twoFaLoading || confirmCode.length !== 6}
                      className="flex-1 px-4 py-2.5 bg-[#4D7C0F] hover:bg-[#3F6212] text-white font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50"
                    >
                      {twoFaLoading ? "Vérification..." : "Confirmer et activer"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSetupData(null);
                        setConfirmCode("");
                        setTwoFaError("");
                      }}
                      className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        ) : secStatus?.totpEnabled ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200/70 text-xs">
              <span className="text-slate-700">
                Protection 2FA active •{" "}
                <strong>{secStatus.backupCodesRemaining}</strong> code(s) de
                secours restant(s)
              </span>
              {!showDisableForm && (
                <button
                  type="button"
                  onClick={() => setShowDisableForm(true)}
                  className="text-red-600 hover:text-red-700 font-bold cursor-pointer"
                >
                  Désactiver la 2FA
                </button>
              )}
            </div>

            {showDisableForm && (
              <form
                onSubmit={handleDisable2FA}
                className="p-4 rounded-xl bg-red-50/70 border border-red-200 space-y-3"
              >
                <p className="text-xs font-bold text-red-800">
                  Confirmez votre mot de passe administrateur pour désactiver la
                  2FA :
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="password"
                    required
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    placeholder="Mot de passe actuel"
                    className="flex-1 text-xs p-2.5 bg-white border border-red-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                  <button
                    type="submit"
                    disabled={twoFaLoading}
                    className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    Confirmer la désactivation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDisableForm(false);
                      setDisablePassword("");
                    }}
                    className="px-4 py-2.5 bg-white border border-slate-300 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-600 max-w-md leading-relaxed">
              Même si quelqu&apos;un découvre votre mot de passe, il ne pourra
              pas se connecter sans le code temporaire généré sur votre
              téléphone.
            </p>
            <button
              type="button"
              onClick={handleStart2FA}
              disabled={twoFaLoading}
              className="px-5 py-2.5 bg-[#0B1220] hover:bg-[#4D7C0F] text-white font-bold text-xs rounded-xl shadow-xs transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-[#A3E635]" />
              <span>{twoFaLoading ? "Préparation..." : "Activer la 2FA"}</span>
            </button>
          </div>
        )}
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
              Chiffré avec scrypt + sel aléatoire unique.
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

      {/* Security Audit Log Card */}
      <div className="bg-white p-6 md:p-7 rounded-2xl border border-slate-200/80 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#E7EFE0] text-[#4D7C0F] rounded-xl border border-[#C8DAB8]">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900">
                Journal de Sécurité
              </h2>
              <p className="text-xs text-slate-500">
                Blocage automatique après 5 tentatives échouées (15 min, puis
                60 min en cas de récidive).
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Protection active</span>
          </span>
        </div>

        {/* Recent failed login attempts */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <History className="w-4 h-4 text-[#4D7C0F]" />
            <span>Dernières tentatives échouées ({secLogs.length})</span>
          </div>

          {secLogs.length === 0 ? (
            <p className="text-xs text-slate-500 p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200/60">
              Aucune tentative suspecte enregistrée.
            </p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-200/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F6F9] text-slate-600 font-bold">
                  <tr>
                    <th className="px-3.5 py-2">Date</th>
                    <th className="px-3.5 py-2">IP</th>
                    <th className="px-3.5 py-2">Motif</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {secLogs.slice(0, 10).map((entry, idx) => (
                    <tr key={`${entry.timestamp}-${idx}`} className="bg-white">
                      <td className="px-3.5 py-2 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {new Date(entry.timestamp).toLocaleString("fr-FR")}
                      </td>
                      <td className="px-3.5 py-2 font-mono text-[11px] text-slate-800">
                        {entry.ipMasked}
                      </td>
                      <td className="px-3.5 py-2 text-red-700 font-medium">
                        {entry.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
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
              Proxy + HMAC + Rate-Limit Neon + 2FA TOTP
            </span>
          </div>
          <div className="p-3 bg-[#F4F6F9] rounded-xl border border-slate-200/70 flex flex-wrap justify-between gap-2">
            <span className="text-slate-500 font-medium">
              Session Cookie :
            </span>
            <span className="font-mono text-slate-800">
              HttpOnly, SameSite=Strict, Path: /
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
        </div>
      </div>
    </div>
  );
}
