import Link from "next/link";
import { ArrowLeft, Search, FlaskConical } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-[#EEF2F6] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-[#E7EFE0] text-[#3F6212] flex items-center justify-center">
          <FlaskConical className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#4D7C0F]">
            Erreur 404
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Page ou équipement introuvable
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            La référence ou la page que vous recherchez a peut-être été déplacée
            ou n&apos;existe plus dans notre catalogue.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/catalogue"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#4D7C0F] hover:bg-[#3F6212] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Explorer le catalogue</span>
          </Link>
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
