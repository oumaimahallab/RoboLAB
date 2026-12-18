"use client";

import React from "react";
import ProductForm from "@/components/admin/ProductForm";
import { PlusCircle } from "lucide-react";

export default function AdminProductCreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-2.5">
          <PlusCircle className="w-6 h-6 text-[#4D7C0F]" />
          <span>Ajouter un Nouvel Équipement</span>
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Mode Ajout Express : complétez l&apos;essentiel pour publier
          immédiatement sur le catalogue ROBOLAB.
        </p>
      </div>

      <ProductForm isEdit={false} />
    </div>
  );
}
