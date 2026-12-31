"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Product } from "@/types";

export type AdminViewMode = "editor" | "client";

interface AdminContextType {
  isAdmin: boolean;
  viewMode: AdminViewMode;
  setViewMode: (mode: AdminViewMode) => void;
  toggleViewMode: () => void;
  // Backward compatibility: editMode is true when isAdmin && viewMode === "editor"
  editMode: boolean;
  setEditMode: (val: boolean) => void;
  login: () => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;

  // Modal states for direct CRUD on page
  editingProduct: Partial<Product> | null;
  setEditingProduct: React.Dispatch<React.SetStateAction<Partial<Product> | null>>;
  productToDelete: Product | null;
  setProductToDelete: React.Dispatch<React.SetStateAction<Product | null>>;
  isTextEditorOpen: boolean;
  setIsTextEditorOpen: React.Dispatch<React.SetStateAction<boolean>>;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewMode, setViewModeState] = useState<AdminViewMode>("client");
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isTextEditorOpen, setIsTextEditorOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const checkAuth = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/admin/auth/me", { cache: "no-store" });
      const data = await res.json();
      const authenticated = Boolean(data.authenticated);
      setIsAdmin(authenticated);
      return authenticated;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedMode = localStorage.getItem("robolab_admin_view_mode") as AdminViewMode;
      if (savedMode === "client" || savedMode === "editor") {
        setViewModeState(savedMode);
      }
      // Only probe admin auth inside /admin/* routes so public visitors don't trigger an extra serverless request
      if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) {
        void checkAuth();
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkAuth]);

  const setViewMode = (mode: AdminViewMode) => {
    setViewModeState(mode);
    localStorage.setItem("robolab_admin_view_mode", mode);
  };

  const toggleViewMode = () => {
    const next = viewMode === "editor" ? "client" : "editor";
    setViewMode(next);
  };

  const setEditMode = (val: boolean) => {
    setViewMode(val ? "editor" : "client");
  };

  const login = () => {
    setIsAdmin(true);
    setViewMode("editor");
  };

  const logout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Erreur logout:", e);
    }
    localStorage.removeItem("robolab_admin_view_mode");
    setIsAdmin(false);
    setViewModeState("editor");
    setEditingProduct(null);
    setProductToDelete(null);
    setIsTextEditorOpen(false);
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const editMode = false;

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        viewMode,
        setViewMode,
        toggleViewMode,
        editMode,
        setEditMode,
        login,
        logout,
        checkAuth,
        editingProduct,
        setEditingProduct,
        productToDelete,
        setProductToDelete,
        isTextEditorOpen,
        setIsTextEditorOpen,
        refreshTrigger,
        triggerRefresh
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}
