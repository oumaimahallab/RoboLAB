"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Menu, X, MessageCircle, Search, ChevronDown, ShoppingCart } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { useAdmin } from "@/context/AdminContext";
import { useQuote } from "@/context/QuoteContext";
import EditableSection from "@/components/cms/EditableSection";
import CatalogueAlphabetIndex from "@/components/CatalogueAlphabetIndex";
import { PRODUCTS } from "@/data/products";
import { Product } from "@/types";

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { content } = useCms();
  const { refreshTrigger } = useAdmin();
  const { totalItems, openDrawer } = useQuote();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalogueDropdownOpen, setCatalogueDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [liveProducts, setLiveProducts] = useState<Product[]>(PRODUCTS);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHomePage = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.products) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {});
  }, [refreshTrigger]);

  const headerData = content?.header || {
    phoneDisplay: "06 79 70 62 24",
    whatsappNumber: "212679706224",
    email: "commercial@robolab-tech.com",
    tagline: "VOTRE PARTENAIRE EN SOLUTIONS DE LABORATOIRE"
  };

  const navLinks = [
    { name: "Accueil", href: "/" },
    { name: "Catalogue", href: "/catalogue", hasDropdown: true },
    { name: "Services", href: "/services" },
    { name: "À propos", href: "/a-propos" },
    { name: "Contact", href: "/contact" },
  ];

  // Close dropdown on route change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCatalogueDropdownOpen(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const handleMouseEnterCatalogue = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    setCatalogueDropdownOpen(true);
  };

  const handleMouseLeaveCatalogue = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setCatalogueDropdownOpen(false);
    }, 180);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerSearch.trim()) {
      router.push(`/catalogue?search=${encodeURIComponent(headerSearch.trim())}`);
      setHeaderSearch("");
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const transparentHeroHeader = isHomePage && !scrolled && !catalogueDropdownOpen && !mobileMenuOpen;

  return (
    <EditableSection
      sectionId="header"
      title="En-tête & Coordonnées"
      className={isHomePage ? "fixed top-0 left-0 right-0 z-40" : "sticky top-0 z-40"}
    >
      {/* Header — Transparent over Hero on Home, Crisp White/Mineral on Scroll & Inner Pages */}
      <header
        className={`w-full transition-all duration-300 ${
          transparentHeroHeader
            ? "bg-transparent border-b border-transparent"
            : "bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex items-center justify-between h-20 gap-6">
            {/* Left: Official Clean ROBOLAB TECHNOLOGY Logo */}
            <Link href="/" className="flex items-center shrink-0 group py-1">
              <img
                src="/images/robolab-logo-clean.png"
                alt="ROBOLAB TECHNOLOGY"
                className="h-12 sm:h-[52px] w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </Link>

            {/* Center: Minimal Text Navigation with A–Z Mega-Menu on Catalogue */}
            <nav className="hidden lg:flex items-center gap-9">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);

                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.href}
                      onMouseEnter={handleMouseEnterCatalogue}
                      onMouseLeave={handleMouseLeaveCatalogue}
                      className="py-6 -my-6"
                    >
                      <Link
                        href={link.href}
                        className={`relative py-2 text-[14px] tracking-wide transition-colors inline-flex items-center gap-1 ${
                          isActive || catalogueDropdownOpen
                            ? "text-[#2E8B22] font-semibold"
                            : "text-[#0B1B32] hover:text-[#2E8B22] font-medium"
                        }`}
                      >
                        <span>{link.name}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            catalogueDropdownOpen ? "rotate-180 text-[#2E8B22]" : "text-slate-400"
                          }`}
                        />
                        {(isActive || catalogueDropdownOpen) && (
                          <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#2E8B22]" />
                        )}
                      </Link>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative py-2 text-[14px] tracking-wide transition-colors ${
                      isActive
                        ? "text-[#2E8B22] font-semibold"
                        : "text-[#0B1B32] hover:text-[#2E8B22] font-medium"
                    }`}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#2E8B22]" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Clean Search | Quote Cart (Exact Mockup Shape) */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Expandable Search on Desktop */}
              <div className="hidden md:flex items-center">
                {searchOpen ? (
                  <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                    <input
                      type="text"
                      autoFocus
                      placeholder="Rechercher réf, produit..."
                      value={headerSearch}
                      onChange={(e) => setHeaderSearch(e.target.value)}
                      className="w-56 pl-9 pr-8 py-2 text-xs bg-white border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-[#65AE18]/30 focus:border-[#65AE18] text-slate-800 placeholder-slate-400 transition-all shadow-xs"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      className="absolute right-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label="Fermer la recherche"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="p-2.5 rounded-full text-[#0B1B32] hover:text-[#5C9E14] hover:bg-white/60 transition-colors cursor-pointer"
                    aria-label="Rechercher un produit"
                    title="Rechercher un produit"
                  >
                    <Search className="w-[19px] h-[19px]" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              {/* Vertical Divider + Quote Cart Icon (Matching Luminous Mockup) */}
              <span className="hidden md:inline-block h-5 w-px bg-slate-400/50 mx-1" />

              <button
                type="button"
                onClick={openDrawer}
                className="relative p-2.5 rounded-full text-[#0B1B32] hover:text-[#5C9E14] hover:bg-white/60 transition-colors cursor-pointer"
                aria-label="Panier de devis"
                title="Ouvrir mon panier de devis"
              >
                <ShoppingCart className="w-[19px] h-[19px]" strokeWidth={1.75} />
                {totalItems > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#2E8B22] text-white text-[10px] font-black flex items-center justify-center shadow-2xs">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-[#0B1B32] hover:bg-white/60 rounded-lg cursor-pointer"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* A–Z Alphabetical Mega-Menu Dropdown Panel (Matching Reference Screenshot) */}
          {catalogueDropdownOpen && (
            <div
              onMouseEnter={handleMouseEnterCatalogue}
              onMouseLeave={handleMouseLeaveCatalogue}
              className="hidden lg:block absolute left-4 right-4 top-full z-50"
            >
              <CatalogueAlphabetIndex
                products={liveProducts}
                isDropdown
                onClose={() => setCatalogueDropdownOpen(false)}
              />
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-300/70 bg-[#EEF2F6] px-4 py-4 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Réf, marque, produit..."
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                className="w-full pl-9 pr-16 py-2.5 text-xs bg-[#F8FAFC] border border-slate-300 rounded-xl focus:outline-none focus:border-[#4D7C0F]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-[#4D7C0F] text-white rounded-lg text-xs font-semibold"
              >
                OK
              </button>
            </form>

            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`py-2 px-3 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-[#E4E9F0] text-[#4D7C0F] font-bold"
                        : "text-slate-700 hover:bg-[#E4E9F0]/60 font-medium"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>
    </EditableSection>
  );
}
