"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MessageSquareText,
  FileSpreadsheet,
  Microscope,
  BadgeCheck,
  Scale,
  Settings,
  Wrench,
  Clock,
  FileCheck2,
  ArrowRight,
  PhoneCall,
  Pause,
  Play,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { siteConfig } from "@/config/site";

type ServiceModeKey = "etalonnage" | "installation" | "sav";

type StepDetail = {
  num: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  sla: string;
  deliverable: string;
  highlight: string;
  icon: React.ComponentType<{ className?: string }>;
};

type ServiceMode = {
  key: ServiceModeKey;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  contactSubject: string;
  whatsappText: string;
  steps: [StepDetail, StepDetail, StepDetail, StepDetail];
};

const SERVICE_MODES: ServiceMode[] = [
  {
    key: "installation",
    label: "Installation & QI/QO",
    shortLabel: "Installation",
    icon: Settings,
    contactSubject: "installation",
    whatsappText:
      "Bonjour ROBOLAB, je souhaite planifier une installation et qualification QI/QO dans notre laboratoire.",
    steps: [
      {
        num: "01",
        title: "Étude Pré-Installation",
        shortDesc: "Vérification des prérequis techniques et de votre paillasse.",
        fullDesc:
          "Nous validons avec votre équipe l'implantation sur paillasse, les alimentations électriques, la ventilation et l'environnement climatique avant l'arrivée de l'équipement.",
        sla: "Sous 24h",
        deliverable: "Check-list de pré-installation",
        highlight: "Zéro mauvaise surprise le jour J",
        icon: MessageSquareText,
      },
      {
        num: "02",
        title: "Planification & Protocole",
        shortDesc: "Offre complète et protocoles QI/QO dédiés constructeur.",
        fullDesc:
          "Validation du devis et préparation du dossier réglementaire de Qualification d'Installation (QI) et Qualification Opérationnelle (QO) conforme aux référentiels BPF / GMP.",
        sla: "Sous 24h ouvrées",
        deliverable: "Planning & protocoles QI/QO",
        highlight: "Conforme BPF / GMP & ISO 17025",
        icon: FileSpreadsheet,
      },
      {
        num: "03",
        title: "Mise en Service & Formation",
        shortDesc: "Installation, essais à blanc et formation de vos équipes.",
        fullDesc:
          "Déballage sécurisé, mise à niveau de précision, raccordements, essais à blanc avec étalons de contrôle et formation pratique de vos laborantins aux bonnes pratiques d'utilisation.",
        sla: "Sur rendez-vous (Maroc entier)",
        deliverable: "Équipement opérationnel + formation",
        highlight: "Transfert de compétences sur site",
        icon: Microscope,
      },
      {
        num: "04",
        title: "PV & Dossier QI/QO",
        shortDesc: "Remise du PV officiel et des attestations de formation.",
        fullDesc:
          "Signature du Procès-Verbal officiel de réception, remise du dossier QI/QO complet et délivrance des attestations nominatives de formation pour vos audits qualité.",
        sla: "Clôture immédiate",
        deliverable: "PV de réception + Attestations",
        highlight: "Garantie constructeur activée",
        icon: BadgeCheck,
      },
    ],
  },
  {
    key: "etalonnage",
    label: "Étalonnage ISO 17025",
    shortLabel: "Étalonnage",
    icon: Scale,
    contactSubject: "etalonnage",
    whatsappText:
      "Bonjour ROBOLAB, je souhaite planifier un étalonnage certifié pour nos instruments de laboratoire.",
    steps: [
      {
        num: "01",
        title: "Expression du Besoin",
        shortDesc: "Inventaire de vos instruments via formulaire ou WhatsApp.",
        fullDesc:
          "Transmettez-nous la liste de vos balances, étuves, pH-mètres ou micropipettes (marques, modèles, étendues de mesure) via notre formulaire en ligne ou directement sur WhatsApp.",
        sla: "Prise en charge immédiate",
        deliverable: "Accusé de réception & fiche parc",
        highlight: "Formulaire en ligne ou WhatsApp direct",
        icon: MessageSquareText,
      },
      {
        num: "02",
        title: "Devis Chiffré sous 24h",
        shortDesc: "Offre technique détaillée, normes et planning d'intervention.",
        fullDesc:
          "Nos ingénieurs métrologues établissent une offre chiffrée claire en MAD précisant les points de mesure, les normes appliquées (ISO 17025, OIML, ISO 8655) et la date d'intervention.",
        sla: "Sous 24h ouvrées",
        deliverable: "Devis technique détaillé (MAD)",
        highlight: "Calendrier adapté à votre production",
        icon: FileSpreadsheet,
      },
      {
        num: "03",
        title: "Intervention sur Site",
        shortDesc: "Contrôle dans votre labo avec nos étalons certifiés.",
        fullDesc:
          "Nos métrologues interviennent directement dans votre laboratoire partout au Maroc avec des poids OIML E2/F1, chaînes Pt100 et CRM raccordés COFRAC / DAkkS — sans immobiliser vos appareils.",
        sla: "Intervention 24 / 48h",
        deliverable: "Étalonnage & vignette de conformité",
        highlight: "Étalons certifiés raccordés COFRAC / DAkkS",
        icon: Microscope,
      },
      {
        num: "04",
        title: "Certificats & Clôture",
        shortDesc: "Remise des fiches et certificats officiels traçables.",
        fullDesc:
          "Remise immédiate des constats de vérification et envoi de vos certificats d'étalonnage officiels avec calcul d'incertitudes, prêts pour vos audits ISO 9001, ISO 17025, ONSSA et BPF.",
        sla: "Remise le jour même / 24h",
        deliverable: "Certificats d'étalonnage officiels",
        highlight: "Traçabilité complète prête pour audit",
        icon: BadgeCheck,
      },
    ],
  },
  {
    key: "sav",
    label: "Dépannage & SAV",
    shortLabel: "SAV / Dépannage",
    icon: Wrench,
    contactSubject: "sav",
    whatsappText:
      "Bonjour ROBOLAB, j'ai besoin d'une assistance technique / dépannage SAV pour un équipement de laboratoire.",
    steps: [
      {
        num: "01",
        title: "Signalement Rapide",
        shortDesc: "Diagnostic initial immédiat par téléphone ou WhatsApp.",
        fullDesc:
          "Décrivez-nous le symptôme ou envoyez une photo/vidéo du code erreur sur WhatsApp : un ingénieur SAV ROBOLAB analyse l'incident en temps réel pour tenter un déblocage immédiat.",
        sla: "Réponse prioritaire < 2h",
        deliverable: "Ticket SAV & pré-diagnostic",
        highlight: "Assistance directe ingénieur SAV",
        icon: MessageSquareText,
      },
      {
        num: "02",
        title: "Devis & Pièces d'Origine",
        shortDesc: "Vérification du stock de pièces et offre transparente.",
        fullDesc:
          "Identification exacte des pièces constructeur nécessaires (capteurs, cartes électroniques, joints, lampes) depuis notre stock à Casablanca avec devis clair avant intervention.",
        sla: "Sous 24h ouvrées",
        deliverable: "Devis réparation & pièces d'origine",
        highlight: "100% pièces d'origine constructeur",
        icon: FileSpreadsheet,
      },
      {
        num: "03",
        title: "Réparation sur Site",
        shortDesc: "Intervention curative rapide et tests de performance.",
        fullDesc:
          "Nos techniciens interviennent dans votre laboratoire sous 24/48h pour remplacer les composants défectueux, nettoyer l'instrument et exécuter une batterie complète de tests de conformité.",
        sla: "Intervention 24 / 48h",
        deliverable: "Appareil réparé & vérifié",
        highlight: "Continuité de vos analyses préservée",
        icon: Microscope,
      },
      {
        num: "04",
        title: "Rapport & Garantie SAV",
        shortDesc: "Fiche d'intervention détaillée et garantie sur pièces.",
        fullDesc:
          "Remise de la fiche d'intervention complète, recommandations de maintenance préventive et activation de la garantie SAV sur les pièces remplacées et la main-d'œuvre.",
        sla: "Remise immédiate",
        deliverable: "Fiche SAV & certificat de test",
        highlight: "Suivi préventif & traçabilité",
        icon: BadgeCheck,
      },
    ],
  },
];

const AUTO_CYCLE_MS = 2600;

export default function ServiceWorkflowLive() {
  const [modeKey, setModeKey] = useState<ServiceModeKey>("installation");
  const [activeStep, setActiveStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  const currentMode =
    SERVICE_MODES.find((m) => m.key === modeKey) ?? SERVICE_MODES[0];
  const currentStep = currentMode.steps[activeStep];
  const ActiveIcon = currentStep.icon;

  // Smooth automatic cycle through steps 01 -> 04 so the section feels alive
  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, AUTO_CYCLE_MS);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, modeKey]);

  const handleModeChange = (nextMode: ServiceModeKey) => {
    setModeKey(nextMode);
    setActiveStep(0);
  };

  const progressPercent = (activeStep / 3) * 100;

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative rounded-3xl bg-white border border-slate-200/90 shadow-xs overflow-hidden text-slate-900"
    >
      {/* Soft Sage Ambient Accents matching the Services Page Palette */}
      <div className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#E7EFE0]/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-lime-100/60 blur-3xl" />

      {/* Inline Keyframes for Live Beam & Step Progress Bar */}
      <style jsx>{`
        @keyframes robolabBeam {
          0% {
            transform: translateX(-100%);
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            transform: translateX(400%);
            opacity: 0;
          }
        }
        @keyframes robolabFill {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
        .animate-robolab-beam {
          animation: robolabBeam 1.5s linear infinite;
        }
        .animate-robolab-fill {
          animation: robolabFill ${AUTO_CYCLE_MS}ms linear forwards;
        }
      `}</style>

      <div className="relative z-10 p-6 sm:p-8 lg:p-10 space-y-8">
        {/* ============================================================ */}
        {/* 1. HEADER + INTERACTIVE SERVICE MODE SWITCHER                */}
        {/* ============================================================ */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] text-[11px] font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4D7C0F] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4D7C0F]" />
              </span>
              Méthodologie Éprouvée • Parcours Interactif
            </div>

            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Comment se Déroule une Intervention ROBOLAB ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Sélectionnez votre besoin et cliquez sur chaque étape pour
              découvrir nos délais garantis et les documents officiels délivrés.
            </p>
          </div>

          {/* Interactive Service Mode Pills + Auto-Play Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-[#EEF2F6] border border-slate-200/90">
              {SERVICE_MODES.map((mode) => {
                const ModeIcon = mode.icon;
                const isSelected = mode.key === modeKey;
                return (
                  <button
                    key={mode.key}
                    type="button"
                    onClick={() => handleModeChange(mode.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? "bg-[#4D7C0F] text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white/80"
                    }`}
                  >
                    <ModeIcon className="w-3.5 h-3.5" />
                    <span>{mode.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={
                isPlaying
                  ? "Mettre en pause l'animation"
                  : "Reprendre l'animation"
              }
              title={isPlaying ? "Pause auto" : "Lecture auto"}
              className="p-2.5 rounded-xl bg-[#EEF2F6] hover:bg-[#E7EFE0] border border-slate-200/90 text-slate-600 hover:text-[#3F6212] transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. LIVE 4-STEP PIPELINE WITH ANIMATED ENERGY TRACK           */}
        {/* ============================================================ */}
        <div className="relative">
          {/* Desktop Horizontal Connecting Track behind the 4 cards */}
          <div className="hidden lg:block pointer-events-none absolute top-11 left-[12%] right-[12%] h-[3px] bg-slate-200 rounded-full overflow-hidden">
            {/* Filled progress bar */}
            <div
              className="h-full bg-gradient-to-r from-[#4D7C0F] to-[#65A30D] transition-all duration-500 ease-out rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
            {/* Continuous flowing light pulse */}
            <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#84CC16] to-transparent animate-robolab-beam" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            {currentMode.steps.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeStep;
              const isCompleted = idx < activeStep;

              return (
                <button
                  key={`${modeKey}-${step.num}`}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  onMouseEnter={() => setActiveStep(idx)}
                  className={`group relative text-left rounded-2xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between overflow-hidden ${
                    isActive
                      ? "bg-white border-[#4D7C0F]/60 shadow-lg shadow-lime-900/10 ring-1 ring-[#4D7C0F]/15 -translate-y-1"
                      : "bg-[#F8FAFC] border-slate-200/90 hover:border-[#C8DAB8] hover:bg-white"
                  }`}
                >
                  {/* Top Row: Step Number + Animated Icon Node */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div
                      className={`relative w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? "bg-[#4D7C0F] text-white scale-110 shadow-md shadow-[#4D7C0F]/30"
                          : isCompleted
                          ? "bg-[#E7EFE0] text-[#3F6212] border border-[#C8DAB8]"
                          : "bg-white text-slate-500 border border-slate-200 group-hover:border-[#C8DAB8] group-hover:text-[#4D7C0F]"
                      }`}
                    >
                      {isActive && (
                        <span className="animate-ping absolute inset-0 rounded-2xl bg-[#4D7C0F]/25" />
                      )}
                      <Icon className="relative z-10 w-5 h-5" />
                    </div>

                    <div className="flex flex-col items-end">
                      <span
                        className={`text-2xl font-black tracking-tight leading-none transition-colors ${
                          isActive
                            ? "text-[#4D7C0F]"
                            : isCompleted
                            ? "text-[#65A30D]"
                            : "text-slate-300 group-hover:text-slate-400"
                        }`}
                      >
                        {step.num}
                      </span>
                      <span
                        className={`text-[10px] font-bold mt-1 ${
                          isActive
                            ? "text-[#3F6212]"
                            : isCompleted
                            ? "text-lime-700/80"
                            : "text-slate-400"
                        }`}
                      >
                        {isActive
                          ? "En cours"
                          : isCompleted
                          ? "Validée"
                          : "Étape"}
                      </span>
                    </div>
                  </div>

                  {/* Step Title & Concise Copy */}
                  <div className="space-y-1.5">
                    <h3
                      className={`text-sm sm:text-base font-extrabold tracking-tight transition-colors ${
                        isActive ? "text-slate-900" : "text-slate-800"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {step.shortDesc}
                    </p>
                  </div>

                  {/* SLA Mini-Badge */}
                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                        isActive ? "text-[#4D7C0F]" : "text-slate-500"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{step.sla}</span>
                    </span>
                  </div>

                  {/* Active Auto-Progress Bar at the Bottom of the Active Card */}
                  <div className="absolute inset-x-0 bottom-0 h-[3px] bg-slate-100">
                    {isActive && (
                      <div
                        key={`bar-${modeKey}-${activeStep}-${isPlaying}-${isHovered}`}
                        className={`h-full bg-gradient-to-r from-[#4D7C0F] to-[#84CC16] ${
                          isPlaying && !isHovered
                            ? "animate-robolab-fill"
                            : "w-full"
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ============================================================ */}
        {/* 3. LIVE EXPANDED DETAIL DOCK (LIGHT ALUMINIUM SATINÉ)        */}
        {/* ============================================================ */}
        <div
          key={`dock-${modeKey}-${activeStep}`}
          className="rounded-2xl bg-[#F8FAFC] border border-slate-200/90 p-5 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center transition-all duration-300"
        >
          {/* Left: Full Step Narrative */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E7EFE0] border border-[#C8DAB8] text-[#3F6212] text-[11px] font-bold">
                <ActiveIcon className="w-3.5 h-3.5 text-[#4D7C0F]" />
                Étape {currentStep.num} / 04 — {currentMode.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                <Sparkles className="w-3.5 h-3.5 text-[#4D7C0F]" />
                {currentStep.highlight}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              {currentStep.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {currentStep.fullDesc}
            </p>
          </div>

          {/* Right: Concrete Proof + Direct Conversion Actions */}
          <div className="lg:col-span-5 flex flex-col gap-3.5 lg:border-l lg:border-slate-200 lg:pl-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white border border-slate-200/80 p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-[#4D7C0F]" />
                  Délai garanti
                </div>
                <p className="text-xs font-extrabold text-slate-900 mt-1">
                  {currentStep.sla}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 p-3 shadow-2xs">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#4D7C0F]" />
                  Livrable remis
                </div>
                <p className="text-xs font-extrabold text-slate-900 mt-1">
                  {currentStep.deliverable}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/contact?subject=${currentMode.contactSubject}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold transition-colors shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Lancer ma demande</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <a
                href={`https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
                  currentMode.whatsappText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-lime-50 border border-slate-200 hover:border-lime-300 text-slate-800 hover:text-[#3F6212] text-xs font-bold transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#4D7C0F]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
