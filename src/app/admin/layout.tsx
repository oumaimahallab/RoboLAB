"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import {
  LayoutDashboard,
  Package,
  Inbox,
  Settings,
  Globe,
  LogOut,
  Menu,
  X,
  Sliders
} from "lucide-react";

export default function AdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, setViewMode } = useAdmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Clean login page without sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  // Simplified, clear navigation (Proposition 1)
  const navItems = [
    {
      name: "Accueil Admin",
      href: "/admin/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Mes Produits",
      href: "/admin/products",
      icon: Package
    },
    {
      name: "Demandes & Devis",
      href: "/admin/requests",
      icon: Inbox
    },
    {
      name: "Contenu du Site",
      href: "/admin/content",
      icon: Sliders
    },
    {
      name: "Paramètres",
      href: "/admin/settings",
      icon: Settings
    }
  ];

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  const handleGoToVisualEdit = () => {
    setViewMode("editor");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] text-slate-800 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#E4E9F0] border-b border-slate-300/70 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5">
          <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-[#F8FAFC] border border-slate-300/80 shrink-0">
            <Image
              src="/images/robolab-logo.png"
              alt="ROBOLAB"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <span className="font-black text-sm tracking-tight text-slate-900">
            <span className="text-[#4D7C0F]">ROBO</span>LAB{" "}
            <span className="text-slate-500 font-semibold text-xs">Admin</span>
          </span>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-300/40"
          aria-label="Menu"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Soft Satin Mineral Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#E4E9F0] border-r border-slate-300/70 flex flex-col justify-between transition-transform duration-200 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="p-5 space-y-7">
          {/* Logo & Brand */}
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[#F8FAFC] border border-slate-300/80 shrink-0 shadow-2xs">
              <Image
                src="/images/robolab-logo.png"
                alt="ROBOLAB"
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-[#4D7C0F]">ROBO</span>
                <span className="text-lg font-black text-slate-800">LAB</span>
              </div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider -mt-0.5">
                Espace Administration
              </p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" && pathname?.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-[#4D7C0F] text-white shadow-xs font-bold"
                      : "text-slate-700 hover:text-slate-900 hover:bg-[#F8FAFC]/80"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-white" : "text-slate-500"
                    }`}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-300/70 space-y-2">
          <button
            type="button"
            onClick={handleGoToVisualEdit}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-white text-slate-800 border border-slate-300/80 text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#4D7C0F]" />
            <span>Éditer le site en direct</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-slate-600 hover:text-red-700 hover:bg-red-50 text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Utility Header */}
        <header className="hidden md:flex items-center justify-between h-16 px-8 bg-[#F8FAFC]/80 backdrop-blur-sm border-b border-slate-300/60 sticky top-0 z-30">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="w-2 h-2 rounded-full bg-[#4D7C0F]" />
            <span>Session administrateur sécurisée</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleGoToVisualEdit}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Éditer le site en direct</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
