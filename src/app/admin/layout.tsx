"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import {
  LayoutDashboard,
  Package,
  Layers,
  Inbox,
  Settings,
  LogOut,
  Menu,
  X,
  Sliders,
  Plus,
  Search,
  ArrowRight,
  Command,
  Award,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type QuickSubcategory = {
  rubriqueId: string;
  rubriqueName: string;
  familyLabel: string;
  name: string;
};

type QuickRequest = {
  id: string;
  fullName?: string;
  name?: string;
  company?: string;
  quoteReference?: string;
  status?: string;
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Live pending requests count for sidebar badge
  const [pendingCount, setPendingCount] = useState<number>(0);

  // Global Quick Search (Ctrl+K)
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quickSubcategories, setQuickSubcategories] = useState<QuickSubcategory[]>([]);
  const [quickRequests, setQuickRequests] = useState<QuickRequest[]>([]);
  const [searchLoaded, setSearchLoaded] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) return;
    let active = true;
    fetch("/api/admin/requests")
      .then((r) => r.json())
      .then((data) => {
        if (!active || !data?.success) return;
        const quotes = Array.isArray(data.quotes) ? data.quotes : [];
        const contacts = Array.isArray(data.contacts) ? data.contacts : [];
        const pendingQuotes = quotes.filter(
          (q: { status?: string }) => !q.status || q.status === "Nouveau"
        ).length;
        const pendingContacts = contacts.filter(
          (c: { status?: string }) => !c.status || c.status === "Nouveau"
        ).length;
        setPendingCount(pendingQuotes + pendingContacts);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname, isLoginPage]);

  useEffect(() => {
    if (isLoginPage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoginPage]);

  useEffect(() => {
    if (!searchOpen || searchLoaded) return;
    Promise.all([
      fetch("/api/admin/rubriques").then((r) => r.json()).catch(() => null),
      fetch("/api/admin/requests").then((r) => r.json()).catch(() => null),
    ]).then(([rubData, reqData]) => {
      if (rubData?.success && Array.isArray(rubData.rubriques)) {
        const flattened: QuickSubcategory[] = [];
        for (const rub of rubData.rubriques as Array<{
          id: string;
          name: string;
          familyLabel: string;
          subcategories?: string[];
        }>) {
          const subs = Array.isArray(rub.subcategories) ? rub.subcategories : [];
          for (const sub of subs) {
            flattened.push({
              rubriqueId: rub.id,
              rubriqueName: rub.name,
              familyLabel: rub.familyLabel || "",
              name: sub,
            });
          }
        }
        setQuickSubcategories(flattened);
      }
      if (reqData?.success) {
        const all = [
          ...(Array.isArray(reqData.quotes) ? reqData.quotes : []),
          ...(Array.isArray(reqData.contacts) ? reqData.contacts : []),
        ];
        setQuickRequests(all);
      }
      setSearchLoaded(true);
    });
  }, [searchOpen, searchLoaded]);

  const navItems = [
    {
      name: "Tableau de bord",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      matchPaths: ["/admin/dashboard"],
    },
    {
      name: "Demandes & Devis",
      href: "/admin/requests",
      icon: Inbox,
      badge: pendingCount,
      matchPaths: ["/admin/requests", "/admin/quotes"],
    },
    {
      name: "Catalogue",
      href: "/admin/rubriques",
      icon: Layers,
      matchPaths: ["/admin/rubriques"],
    },
    {
      name: "Customisation",
      href: "/admin/customisation",
      icon: Sparkles,
      matchPaths: ["/admin/customisation", "/admin/brands"],
    },
    {
      name: "Mon Site",
      href: "/admin/content",
      icon: Sliders,
      matchPaths: ["/admin/content", "/admin/settings"],
    },
  ];

  const isCustomisationSection =
    pathname?.startsWith("/admin/customisation") ||
    pathname?.startsWith("/admin/brands");

  const isSiteSection =
    pathname?.startsWith("/admin/content") ||
    pathname?.startsWith("/admin/settings");

  const breadcrumb = useMemo(() => {
    if (pathname?.startsWith("/admin/requests")) return ["Admin", "Demandes & Devis"];
    if (pathname?.startsWith("/admin/rubriques")) return ["Catalogue", "Sous-catégories"];
    if (pathname?.startsWith("/admin/brands")) return ["Customisation", "Fabricants"];
    if (pathname?.startsWith("/admin/customisation")) return ["Customisation", "Familles & Catégories"];
    if (pathname?.startsWith("/admin/content")) return ["Mon Site", "Contenu & Aperçu"];
    if (pathname?.startsWith("/admin/settings")) return ["Mon Site", "Sécurité & Paramètres"];
    return ["Admin", "Tableau de bord"];
  }, [pathname]);

  const filteredSubcategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quickSubcategories.slice(0, 4);
    return quickSubcategories
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rubriqueName.toLowerCase().includes(q) ||
          s.familyLabel.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [quickSubcategories, searchQuery]);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quickRequests.slice(0, 3);
    return quickRequests
      .filter(
        (r) =>
          (r.fullName || r.name || "").toLowerCase().includes(q) ||
          (r.company || "").toLowerCase().includes(q) ||
          (r.quoteReference || r.id || "").toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [quickRequests, searchQuery]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  const navigateFromSearch = (href: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    router.push(href);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#0B1220] text-white border-b border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="bg-white rounded-lg px-2 py-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/robolab-logo-clean.png"
              alt="ROBOLAB"
              className="h-6 w-auto object-contain"
            />
          </div>
          <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">
            Back-Office
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
            aria-label="Recherche rapide"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            href="/admin/rubriques"
            className="px-3 py-1.5 rounded-lg bg-[#4D7C0F] text-white text-[11px] font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Catalogue</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-slate-300 hover:text-white rounded-lg hover:bg-white/10"
            aria-label="Menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* EXECUTIVE DARK SLATE SIDEBAR (Stripe / Linear Style — Fixed/Sticky Full Viewport) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1220] text-slate-300 border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 shrink-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-5 space-y-6">
          {/* Crisp Brand Card */}
          <Link
            href="/admin/dashboard"
            className="flex items-center justify-between gap-2 bg-white rounded-2xl px-3.5 py-2.5 shadow-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/robolab-logo-clean.png"
              alt="ROBOLAB TECHNOLOGY"
              className="h-8 w-auto object-contain"
            />
            <span className="px-2 py-0.5 rounded-md bg-[#E7EFE0] text-[#3F6212] text-[9px] font-black uppercase tracking-wider">
              PRO
            </span>
          </Link>

          {/* Primary CTA */}
          <Link
            href="/admin/rubriques"
            onClick={() => setSidebarOpen(false)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D7C0F] hover:bg-[#5A9112] text-white text-xs font-bold shadow-md shadow-[#4D7C0F]/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un produit</span>
          </Link>

          {/* Navigation */}
          <div className="space-y-1.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              Navigation
            </p>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.matchPaths.some((p) =>
                  pathname?.startsWith(p)
                );

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group relative flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-white/10 text-white font-bold shadow-xs"
                        : "text-slate-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {/* Active Left Accent Indicator */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#84CC16]" />
                    )}

                    <span className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? "text-[#84CC16]"
                            : "text-slate-500 group-hover:text-slate-300"
                        }`}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>

                    {typeof item.badge === "number" && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 bg-red-500 text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Executive Profile & Logout Footer */}
        <div className="p-4 border-t border-white/10 space-y-2.5">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/5 border border-white/5">
            <div className="w-8 h-8 rounded-lg bg-[#4D7C0F] text-white font-black text-xs flex items-center justify-center shrink-0">
              RB
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                Administrateur
              </p>
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-[#84CC16]" />
                <span>Session sécurisée</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN LIGHT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Crisp White Top Header */}
        <header className="hidden md:flex items-center justify-between gap-4 h-16 px-8 bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
          {/* Dynamic Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-slate-400">
              {breadcrumb[0]}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            <span className="font-extrabold text-slate-900">
              {breadcrumb[1]}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Search (Ctrl+K) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center justify-between gap-6 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-slate-100 border border-slate-200/90 text-xs text-slate-500 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>Recherche rapide…</span>
              </span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono font-bold text-slate-500">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            {pendingCount > 0 && (
              <Link
                href="/admin/requests"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span>{pendingCount} à traiter</span>
              </Link>
            )}

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors shadow-2xs"
            >
              <span>Voir le site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#4D7C0F]" />
            </a>
          </div>
        </header>

        {/* Contextual Sub-Tabs Bar */}
        {isCustomisationSection && (
          <div className="bg-white border-b border-slate-200/80 px-4 sm:px-8">
            <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto">
              {[
                {
                  href: "/admin/customisation",
                  label: "Familles & Catégories",
                  icon: Sparkles,
                  active: pathname?.startsWith("/admin/customisation"),
                },
                {
                  href: "/admin/brands",
                  label: "Fabricants",
                  icon: Award,
                  active: pathname?.startsWith("/admin/brands"),
                },
              ].map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                      tab.active
                        ? "border-[#4D7C0F] text-[#3F6212]"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {isSiteSection && (
          <div className="bg-white border-b border-slate-200/80 px-4 sm:px-8">
            <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto">
              {[
                {
                  href: "/admin/content",
                  label: "Contenu & Aperçu Direct",
                  icon: Sliders,
                  active: pathname?.startsWith("/admin/content"),
                },
                {
                  href: "/admin/settings",
                  label: "Sécurité & Paramètres",
                  icon: Settings,
                  active: pathname?.startsWith("/admin/settings"),
                },
              ].map((tab) => {
                const TabIcon = tab.icon;
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-colors whitespace-nowrap ${
                      tab.active
                        ? "border-[#4D7C0F] text-[#3F6212]"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <TabIcon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* GLOBAL QUICK SEARCH PALETTE (CTRL + K) */}
      {searchOpen && (
        <div
          onClick={() => setSearchOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/50 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200">
              <Search className="w-4 h-4 text-[#4D7C0F] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tapez une référence, marque, produit ou nom de client…"
                className="flex-1 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {!searchQuery.trim() && (
                <div className="space-y-1.5">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Actions rapides
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => navigateFromSearch("/admin/rubriques")}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#E7EFE0]/70 hover:bg-[#E7EFE0] text-[#3F6212] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>+ Ajouter un produit</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateFromSearch("/admin/requests")}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>Demandes &amp; Devis</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {filteredSubcategories.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Produits / Sous-catégories ({filteredSubcategories.length})
                  </p>
                  {filteredSubcategories.map((item, idx) => (
                    <button
                      key={`${item.rubriqueId}-${item.name}-${idx}`}
                      type="button"
                      onClick={() =>
                        navigateFromSearch(
                          `/admin/rubriques?rubrique=${encodeURIComponent(item.rubriqueId)}`
                        )
                      }
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.rubriqueName} {item.familyLabel ? `• ${item.familyLabel}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-[#4D7C0F] shrink-0">
                        Ouvrir →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredRequests.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Demandes &amp; Clients ({filteredRequests.length})
                  </p>
                  {filteredRequests.map((r, i) => (
                    <button
                      key={r.id || i}
                      type="button"
                      onClick={() => navigateFromSearch("/admin/requests")}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-slate-100 text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {r.fullName || r.name || "Client"}{" "}
                          {r.company ? `• ${r.company}` : ""}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {r.quoteReference || r.id}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-600 shrink-0">
                        Ouvrir →
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filteredSubcategories.length === 0 && filteredRequests.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-500">
                  Aucun résultat pour « {searchQuery} ».
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
