"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/context/AdminContext";
import { useCms } from "@/context/CmsContext";
import {
  Eye,
  Edit3,
  LayoutDashboard,
  Rocket,
  Check,
} from "lucide-react";

export default function AdminTopBar() {
  const pathname = usePathname();
  const { isAdmin, viewMode, setViewMode } = useAdmin();
  const {
    hasUnpublishedChanges,
    publishChanges,
    isPublishing,
    statusMessage,
  } = useCms();

  const [inIframe, setInIframe] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setInIframe(window.self !== window.top);
      } catch {
        setInIframe(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Hide inside /admin/*, for non-admins, or inside the admin live preview iframe
  if (pathname?.startsWith("/admin") || !isAdmin || inIframe) {
    return null;
  }

  return (
    <aside
      aria-label="Barre flottante Administration ROBOLAB"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3 max-w-[95vw]"
    >
      <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-full bg-slate-900/92 backdrop-blur-md text-white border border-white/15 shadow-2xl text-xs">
        {/* Compact Mode Switch */}
        <button
          type="button"
          onClick={() =>
            setViewMode(viewMode === "editor" ? "client" : "editor")
          }
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
            viewMode === "editor"
              ? "bg-[#4D7C0F] text-white"
              : "bg-white/10 hover:bg-white/20 text-slate-200"
          }`}
          title={
            viewMode === "editor"
              ? "Passer en aperçu client"
              : "Activer l'édition directe sur cette page"
          }
        >
          {viewMode === "editor" ? (
            <>
              <Edit3 className="w-3.5 h-3.5" />
              <span>Édition active</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-[#A3E635]" />
              <span>Éditer la page</span>
            </>
          )}
        </button>

        {/* Publish Button (only when unpublished edits exist) */}
        {hasUnpublishedChanges && (
          <button
            type="button"
            disabled={isPublishing}
            onClick={() => publishChanges()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black transition-colors cursor-pointer disabled:opacity-50"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{isPublishing ? "Publication..." : "Publier"}</span>
          </button>
        )}

        {/* Brief Status Confirmation */}
        {statusMessage && !hasUnpublishedChanges && (
          <span className="hidden sm:inline-flex items-center gap-1 px-2 text-[11px] text-[#A3E635] font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Enregistré</span>
          </span>
        )}

        <div className="h-4 w-px bg-white/15 mx-0.5" />

        {/* Single Clean Back to Admin */}
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors"
        >
          <LayoutDashboard className="w-3.5 h-3.5 text-[#A3E635]" />
          <span>Admin</span>
        </Link>
      </div>
    </aside>
  );
}
