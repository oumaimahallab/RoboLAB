"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import QuoteDrawer from "@/components/QuoteDrawer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useAdmin } from "@/context/AdminContext";

// Lazy-load admin overlays so public visitors never download admin editor JS
const AdminTopBar = dynamic(() => import("@/components/AdminTopBar"), {
  ssr: false,
});
const AdminVisualModals = dynamic(
  () => import("@/components/AdminVisualModals"),
  { ssr: false }
);
const AdminClientModePill = dynamic(
  () => import("@/components/AdminClientModePill"),
  { ssr: false }
);
const VisualCmsDrawer = dynamic(
  () => import("@/components/cms/VisualCmsDrawer"),
  { ssr: false }
);

export default function PublicSiteWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { isAdmin } = useAdmin();
  const isAdminSection = pathname?.startsWith("/admin");

  if (isAdminSection) {
    // In dedicated admin back-office, public layout (Header, Footer, Drawers) is omitted
    return <>{children}</>;
  }

  return (
    <>
      {isAdmin && <AdminTopBar />}
      <Header />
      <main className="flex-1">{children}</main>
      <QuoteDrawer />
      <WhatsAppButton />
      <Footer />
      {isAdmin && (
        <>
          <AdminVisualModals />
          <AdminClientModePill />
          <VisualCmsDrawer />
        </>
      )}
    </>
  );
}
