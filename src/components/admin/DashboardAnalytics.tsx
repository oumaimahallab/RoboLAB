"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  Inbox,
  CheckCircle2,
  Clock,
  Award,
  Layers,
  TrendingUp,
} from "lucide-react";
import { CatalogueRubrique } from "@/data/catalogueRubriques";

interface AnalyticsRequestItem {
  id?: string;
  status?: string;
  createdAt?: string;
  items?: unknown[];
  totalItems?: number;
  [key: string]: unknown;
}

interface DashboardAnalyticsProps {
  rubriques: CatalogueRubrique[];
  familiesCount: number;
  quotes: AnalyticsRequestItem[];
  contacts: AnalyticsRequestItem[];
  brandsCount: number;
  loading: boolean;
}

const DONUT_COLORS = [
  "#4D7C0F", // Robolab green
  "#0EA5E9", // Sky blue
  "#6366F1", // Indigo
  "#F59E0B", // Amber
  "#EC4899", // Rose
  "#14B8A6", // Teal
];

function CircularRing({
  percent,
  color,
  size = 54,
  stroke = 5.5,
  ready,
}: {
  percent: number;
  color: string;
  size?: number;
  stroke?: number;
  ready: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = ready
    ? circumference - (clamped / 100) * circumference
    : circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <span className="absolute text-[11px] font-black text-slate-800">
        {clamped}%
      </span>
    </div>
  );
}

export default function DashboardAnalytics({
  rubriques,
  familiesCount,
  quotes,
  contacts,
  brandsCount,
  loading,
}: DashboardAnalyticsProps) {
  const [ready, setReady] = useState(false);
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);
  const [barFilter, setBarFilter] = useState<"all" | "quotes">("all");

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Subcategories are the products in the Robolab catalogue
  const { totalSubcategories, enrichedSubcategories } = useMemo(() => {
    let total = 0;
    let enriched = 0;
    rubriques.forEach((rub) => {
      const subs = Array.isArray(rub.subcategories) ? rub.subcategories : [];
      total += subs.length;
      const details = rub.subcategoryDetails || {};
      subs.forEach((subName) => {
        const d = details[subName];
        if (d && (d.image?.trim() || d.description?.trim())) {
          enriched += 1;
        }
      });
    });
    return { totalSubcategories: total, enrichedSubcategories: enriched };
  }, [rubriques]);

  const rubriquesCount = rubriques.length;
  const enrichedPct =
    totalSubcategories > 0
      ? Math.round((enrichedSubcategories / totalSubcategories) * 100)
      : 100;

  const allRequests = useMemo(
    () => [
      ...quotes.map((q) => ({ ...q, _type: "quote" })),
      ...contacts.map((c) => ({ ...c, _type: "contact" })),
    ],
    [quotes, contacts]
  );

  const pendingCount = allRequests.filter(
    (r) => !r.status || r.status === "Nouveau"
  ).length;
  const handledCount = allRequests.length - pendingCount;
  const handledPct =
    allRequests.length > 0
      ? Math.round((handledCount / allRequests.length) * 100)
      : 100;
  const pendingPct =
    allRequests.length > 0
      ? Math.round((pendingCount / allRequests.length) * 100)
      : 0;
  const quotesSharePct =
    allRequests.length > 0
      ? Math.round((quotes.length / allRequests.length) * 100)
      : 100;

  // Family breakdown of subcategories (= products) for the interactive Donut Chart
  const categoryStats = useMemo(() => {
    const map = new Map<string, { id: string; label: string; count: number }>();
    rubriques.forEach((rub) => {
      const id = rub.familyId || "autres";
      const label = rub.familyLabel || rub.familyId || "Autres";
      const subCount = Array.isArray(rub.subcategories) ? rub.subcategories.length : 0;
      const prev = map.get(id);
      if (prev) {
        prev.count += subCount;
      } else {
        map.set(id, { id, label, count: subCount });
      }
    });
    const sorted = Array.from(map.values()).sort((a, b) => b.count - a.count);
    return sorted.slice(0, 6).map((c, idx) => ({
      ...c,
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
      pct:
        totalSubcategories > 0
          ? Math.round((c.count / totalSubcategories) * 100)
          : 0,
    }));
  }, [rubriques, totalSubcategories]);

  // Last 7 days bar chart data (Devis vs Contacts)
  const weeklyBars = useMemo(() => {
    const days: { key: string; label: string; quotes: number; contacts: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "2-digit",
      });
      days.push({ key, label, quotes: 0, contacts: 0 });
    }
    quotes.forEach((q) => {
      const k = (q.createdAt || "").slice(0, 10);
      const slot = days.find((d) => d.key === k);
      if (slot) slot.quotes += 1;
    });
    contacts.forEach((c) => {
      const k = (c.createdAt || "").slice(0, 10);
      const slot = days.find((d) => d.key === k);
      if (slot) slot.contacts += 1;
    });
    return days;
  }, [quotes, contacts]);

  const maxBarVal = Math.max(
    1,
    ...weeklyBars.map((b) => Math.max(b.quotes, b.contacts))
  );

  // Donut SVG geometry
  const donutSize = 156;
  const donutStroke = 22;
  const donutR = (donutSize - donutStroke) / 2;
  const donutCirc = 2 * Math.PI * donutR;

  const activeCategory = categoryStats.find((c) => c.id === hoveredCat);

  const gradientCards = [
    {
      label: "Produits (Sous-catégories)",
      value: loading ? "—" : totalSubcategories,
      sub: `${enrichedSubcategories} avec photo ou fiche`,
      href: "/admin/rubriques",
      gradient: "from-[#4D7C0F] via-[#5A9112] to-[#365314]",
      icon: Package,
      wave: "M0,38 C28,18 52,46 82,24 C112,8 142,36 180,14 L180,55 L0,55 Z",
    },
    {
      label: "Demandes & Devis",
      value: loading ? "—" : allRequests.length,
      sub: `${quotes.length} devis • ${contacts.length} contacts`,
      href: "/admin/requests",
      gradient: "from-[#0284C7] via-[#0EA5E9] to-[#2563EB]",
      icon: Inbox,
      wave: "M0,34 C35,48 65,12 100,28 C135,44 155,16 180,20 L180,55 L0,55 Z",
    },
    {
      label: "Fabricants Partenaires",
      value: loading ? "—" : brandsCount,
      sub: "Affichés dans le bandeau",
      href: "/admin/brands",
      gradient: "from-[#7C3AED] via-[#8B5CF6] to-[#6366F1]",
      icon: Award,
      wave: "M0,40 C30,20 60,36 95,18 C130,6 155,30 180,16 L180,55 L0,55 Z",
    },
    {
      label: "Catégories A–Z",
      value: loading ? "—" : rubriquesCount,
      sub: `${familiesCount} familles principales`,
      href: "/admin/customisation",
      gradient: "from-[#EA580C] via-[#F97316] to-[#F59E0B]",
      icon: Layers,
      wave: "M0,30 C32,46 68,16 104,32 C136,44 158,18 180,24 L180,55 L0,55 Z",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ============================================================ */}
      {/* ROW 1 : 4 KPI CARDS WITH ANIMATED CIRCULAR GAUGES            */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Subcategories (= Products) */}
        <Link
          href="/admin/rubriques"
          className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#4D7C0F]/50 p-5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#E7EFE0] text-[#4D7C0F] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight leading-none pt-1">
              {loading ? "—" : totalSubcategories}
            </p>
            <p className="text-xs font-semibold text-slate-500 truncate">
              Produits (Sous-catégories)
            </p>
          </div>
          <CircularRing percent={enrichedPct} color="#4D7C0F" ready={ready} />
        </Link>

        {/* Card 2: Handled Requests */}
        <Link
          href="/admin/requests"
          className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 p-5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight leading-none pt-1">
              {loading ? "—" : handledCount}
            </p>
            <p className="text-xs font-semibold text-slate-500 truncate">
              Demandes traitées
            </p>
          </div>
          <CircularRing percent={handledPct} color="#10B981" ready={ready} />
        </Link>

        {/* Card 3: Pending Requests */}
        <Link
          href="/admin/requests"
          className="group bg-white rounded-2xl border border-slate-200/80 hover:border-amber-400 p-5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 tracking-tight leading-none pt-1">
              {loading ? "—" : pendingCount}
            </p>
            <p className="text-xs font-semibold text-slate-500 truncate">
              En attente d&apos;action
            </p>
          </div>
          <CircularRing percent={pendingPct} color="#F59E0B" ready={ready} />
        </Link>

        {/* Card 4: Quotes Ratio */}
        <Link
          href="/admin/requests"
          className="group bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-400 p-5 shadow-2xs hover:shadow-md transition-all flex items-center justify-between gap-3"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="space-y-1 text-[11px] font-semibold">
              <div className="flex items-center gap-1.5 text-slate-700">
                <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                <span>Devis ({quotes.length})</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-[#0EA5E9]" />
                <span>Contacts ({contacts.length})</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
                <span>Familles ({familiesCount})</span>
              </div>
            </div>
          </div>
          <CircularRing
            percent={quotesSharePct}
            color="#6366F1"
            ready={ready}
          />
        </Link>
      </div>

      {/* ============================================================ */}
      {/* ROW 2 : 4 VIBRANT GRADIENT SPARKLINE CARDS + DONUT CHART     */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left (6 cols): 2x2 Gradient Wave Cards */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {gradientCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className={`group relative rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between min-h-[148px]`}
              >
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-3xl font-black tracking-tight leading-none">
                      {card.value}
                    </p>
                    <p className="text-xs font-bold text-white/95 mt-1.5">
                      {card.label}
                    </p>
                    <p className="text-[11px] text-white/80 mt-0.5">
                      {card.sub}
                    </p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/15 backdrop-blur-sm">
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                </div>

                {/* Animated Translucent Sparkline Wave */}
                <svg
                  viewBox="0 0 180 55"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-14 opacity-30 group-hover:opacity-45 transition-opacity"
                >
                  <path d={card.wave} fill="#FFFFFF" />
                </svg>
              </Link>
            );
          })}
        </div>

        {/* Right (6 cols): Interactive Category Donut Chart */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900">
                Répartition du Catalogue par Famille
              </h3>
              <p className="text-[11px] text-slate-500">
                Sous-catégories (produits) réparties par famille
              </p>
            </div>
            <Link
              href="/admin/rubriques"
              className="text-[11px] font-bold text-[#4D7C0F] hover:underline"
            >
              Gérer →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            {/* Legend Table */}
            <div className="sm:col-span-7 space-y-2">
              {categoryStats.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Aucun produit enregistré.
                </p>
              ) : (
                categoryStats.map((cat) => {
                  const isActive = hoveredCat === cat.id;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setHoveredCat(cat.id)}
                      onMouseLeave={() => setHoveredCat(null)}
                      className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                        isActive ? "bg-[#F4F6F9]" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="font-semibold text-slate-700 truncate">
                          {cat.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                        <span className="font-bold text-slate-900">
                          {cat.count}
                        </span>
                        <span className="text-slate-400 w-8 text-right">
                          {cat.pct}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Interactive SVG Multi-Segment Donut */}
            <div className="sm:col-span-5 flex items-center justify-center">
              <div
                className="relative flex items-center justify-center"
                style={{ width: donutSize, height: donutSize }}
              >
                <svg
                  width={donutSize}
                  height={donutSize}
                  className="-rotate-90"
                >
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutR}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth={donutStroke}
                  />
                  {categoryStats.map((cat, idx) => {
                    const fraction =
                      totalSubcategories > 0 ? cat.count / totalSubcategories : 0;
                    const segLen = fraction * donutCirc;
                    const prevCount = categoryStats
                      .slice(0, idx)
                      .reduce((sum, item) => sum + item.count, 0);
                    const dashOffset =
                      totalSubcategories > 0
                        ? -(prevCount / totalSubcategories) * donutCirc
                        : 0;
                    const dashArray = `${ready ? Math.max(0, segLen - 3) : 0} ${donutCirc}`;
                    const isActive = hoveredCat === cat.id;

                    return (
                      <circle
                        key={cat.id}
                        cx={donutSize / 2}
                        cy={donutSize / 2}
                        r={donutR}
                        fill="none"
                        stroke={cat.color}
                        strokeWidth={isActive ? donutStroke + 4 : donutStroke}
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        onMouseEnter={() => setHoveredCat(cat.id)}
                        onMouseLeave={() => setHoveredCat(null)}
                        className="cursor-pointer transition-all duration-500"
                      />
                    );
                  })}
                </svg>

                {/* Center Metric */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                  <span className="text-2xl font-black text-slate-900 leading-none">
                    {activeCategory ? activeCategory.count : totalSubcategories}
                  </span>
                  <span className="text-[10px] font-bold text-[#4D7C0F] mt-1 line-clamp-1">
                    {activeCategory
                      ? `${activeCategory.pct}%`
                      : "Sous-catégories"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* ROW 3 : ANIMATED 7-DAY ACTIVITY BAR CHART                    */}
      {/* ============================================================ */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#4D7C0F]" />
              <span>Activité des 7 Derniers Jours</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Évolution quotidienne des demandes de devis et messages clients
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F6F9] border border-slate-200 text-[11px] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setBarFilter("all")}
              className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                barFilter === "all"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Devis &amp; Contacts
            </button>
            <button
              type="button"
              onClick={() => setBarFilter("quotes")}
              className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                barFilter === "quotes"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Devis uniquement
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-36 pt-4">
          {weeklyBars.map((day) => {
            const qHeight = ready
              ? Math.max(8, Math.round((day.quotes / maxBarVal) * 100))
              : 6;
            const cHeight = ready
              ? Math.max(8, Math.round((day.contacts / maxBarVal) * 100))
              : 6;

            return (
              <div
                key={day.key}
                className="flex flex-col items-center justify-end h-full gap-2 group"
              >
                <div className="flex items-end justify-center gap-1.5 h-24 w-full">
                  {/* Quotes Bar */}
                  <div
                    className="relative w-3 sm:w-4 rounded-t-full bg-gradient-to-t from-[#4D7C0F] to-[#84CC16] transition-all duration-700 ease-out"
                    style={{ height: `${day.quotes > 0 ? qHeight : 10}%`, opacity: day.quotes > 0 ? 1 : 0.25 }}
                    title={`${day.label} : ${day.quotes} devis`}
                  />
                  {/* Contacts Bar */}
                  {barFilter === "all" && (
                    <div
                      className="relative w-3 sm:w-4 rounded-t-full bg-gradient-to-t from-sky-500 to-cyan-300 transition-all duration-700 ease-out"
                      style={{ height: `${day.contacts > 0 ? cHeight : 10}%`, opacity: day.contacts > 0 ? 1 : 0.25 }}
                      title={`${day.label} : ${day.contacts} contact(s)`}
                    />
                  )}
                </div>

                <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-800 transition-colors">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-5 pt-3 mt-2 border-t border-slate-100 text-[11px] font-semibold text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4D7C0F]" />
            Devis reçus
          </span>
          {barFilter === "all" && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              Messages Contact
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
