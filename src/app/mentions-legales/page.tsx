import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Building2, Lock, Mail, ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";
import { getStoredSiteSettings } from "@/lib/dataStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mentions Légales & Politique de Confidentialité",
  description:
    "Mentions légales, identification de ROBOLAB TECHNOLOGY SARL (ICE, siège Casablanca) et politique de protection des données personnelles (Loi marocaine 09-08).",
  alternates: {
    canonical: "/mentions-legales",
  },
};

export default async function MentionsLegalesPage() {
  const settings = await getStoredSiteSettings();
  const siegeAddress =
    settings.addressSiege ||
    siteConfig.siegeAddress ||
    "RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca";
  const address =
    settings.addressCasablanca ||
    siteConfig.branches[0]?.address ||
    "86 LT RIAD BERNOUSSI 2 ETG MG RIAD BERNOUSSI N 5, Casablanca 20390";
  const phone = settings.phoneCasablanca || siteConfig.contact.phoneCasablanca;
  const email = settings.contactEmail || siteConfig.contact.email;

  return (
    <div className="bg-[#EEF2F6] min-h-screen py-10 md:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#4D7C0F] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à l&apos;accueil</span>
          </Link>
        </div>

        {/* Header */}
        <div className="bg-white rounded-3xl p-7 md:p-10 border border-slate-200/80 shadow-xs space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E7EFE0] text-[#3F6212] text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Informations légales &amp; Loi 09-08</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Mentions Légales &amp; Politique de Confidentialité
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Transparence légale de <strong>{siteConfig.legalName}</strong> et
            engagement de confidentialité concernant les données collectées via
            nos formulaires de contact et de demande de devis.
          </p>
        </div>

        {/* 1. Éditeur du site */}
        <section className="bg-white rounded-3xl p-7 md:p-9 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2.5">
            <Building2 className="w-5 h-5 text-[#4D7C0F]" />
            <span>1. Éditeur du site</span>
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-700">
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Raison sociale
              </dt>
              <dd className="font-bold text-slate-900 mt-1">
                {siteConfig.legalName}
              </dd>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Identifiant Commun de l&apos;Entreprise (ICE)
              </dt>
              <dd className="font-mono font-bold text-slate-900 mt-1">
                002114476000050
              </dd>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 sm:col-span-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Siège social
              </dt>
              <dd className="font-semibold text-slate-900 mt-1">{siegeAddress}</dd>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70 sm:col-span-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Agence &amp; Showroom Casablanca
              </dt>
              <dd className="font-semibold text-slate-900 mt-1">{address}</dd>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Téléphone
              </dt>
              <dd className="font-mono font-semibold text-slate-900 mt-1">
                {phone}
              </dd>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                E-mail professionnel
              </dt>
              <dd className="font-mono font-semibold text-slate-900 mt-1">
                <a
                  href={`mailto:${email}`}
                  className="text-[#4D7C0F] hover:underline"
                >
                  {email}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        {/* 2. Protection des données personnelles */}
        <section className="bg-white rounded-3xl p-7 md:p-9 border border-slate-200/80 shadow-xs space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#4D7C0F]" />
            <span>2. Protection des données personnelles (Loi 09-08)</span>
          </h2>
          <p>
            Conformément à la loi marocaine <strong>n° 09-08</strong> relative à
            la protection des personnes physiques à l&apos;égard du traitement
            des données à caractère personnel, les informations recueillies via
            nos formulaires de <strong>demande de devis</strong> et de{" "}
            <strong>contact</strong> (nom, société, ICE, téléphone, adresse
            e-mail, ville et cahier des charges) sont traitées exclusivement par{" "}
            <strong>{siteConfig.legalName}</strong>.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Finalité :</strong> établissement de devis commerciaux,
              réponse aux demandes techniques, suivi de commande et service
              après-vente.
            </li>
            <li>
              <strong>Confidentialité :</strong> vos données et pièces jointes
              (cahiers des charges) ne sont jamais vendues ni cédées à des tiers
              et sont stockées de manière sécurisée avec accès restreint à notre
              équipe commerciale.
            </li>
            <li>
              <strong>Durée de conservation :</strong> conservées uniquement le
              temps nécessaire au traitement commercial et aux obligations
              légales comptables.
            </li>
            <li>
              <strong>Vos droits :</strong> vous disposez d&apos;un droit
              d&apos;accès, de rectification et de suppression de vos données en
              écrivant à{" "}
              <a
                href={`mailto:${email}`}
                className="font-semibold text-[#4D7C0F] hover:underline"
              >
                {email}
              </a>
              .
            </li>
          </ul>
        </section>

        {/* 3. Propriété intellectuelle & Cookies */}
        <section className="bg-white rounded-3xl p-7 md:p-9 border border-slate-200/80 shadow-xs space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#4D7C0F]" />
            <span>3. Propriété intellectuelle &amp; Cookies</span>
          </h2>
          <p>
            L&apos;ensemble des contenus présents sur ce site (textes, visuels,
            structure du catalogue, logo ROBOLAB) est la propriété de{" "}
            <strong>{siteConfig.legalName}</strong> ou de ses fabricants
            partenaires respectifs. Toute reproduction non autorisée est
            interdite.
          </p>
          <p>
            Ce site n&apos;utilise aucun cookie publicitaire ni traceur tiers.
            Seuls des stockages techniques strictement nécessaires au
            fonctionnement (panier de demande de devis) sont utilisés dans votre
            navigateur.
          </p>
        </section>
      </div>
    </div>
  );
}
