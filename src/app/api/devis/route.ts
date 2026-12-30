import { NextRequest, NextResponse, after } from "next/server";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import { getStoredQuotes, saveStoredQuote } from "@/lib/dataStore";
import {
  checkRateLimit,
  getClientIp,
  sanitizeHeaderValue,
} from "@/lib/security";
import { buildQuoteRequestEmailHtml } from "@/lib/requestEmailTemplates";
import { isResendConfigured, sendEmailWithResend } from "@/lib/emailSender";

const QuoteItemSchema = z.object({
  product: z
    .object({
      id: z.string().max(120).optional(),
      name: z.string().max(300).optional(),
      reference: z.string().max(120).optional(),
      brand: z.string().max(120).optional(),
      price: z.union([z.string().max(100), z.number()]).optional(),
      inStock: z.boolean().optional(),
    })
    .passthrough()
    .optional(),
  name: z.string().max(300).optional(),
  reference: z.string().max(120).optional(),
  selectedVariant: z.string().max(200).optional(),
  quantity: z.coerce.number().int().min(1).max(10000).default(1),
});

const DevisBodySchema = z.object({
  fullName: z.string().trim().min(2, "Nom complet requis").max(160),
  company: z.string().trim().min(1, "Société / laboratoire requis").max(200),
  clientIce: z.string().trim().min(3, "ICE Client requis").max(60),
  paymentMethod: z.string().trim().max(80).optional().default("Virement"),
  phone: z.string().trim().min(6, "Téléphone requis").max(40),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide")
    .max(160),
  city: z.string().trim().min(1, "Ville requise").max(100),
  sector: z.string().trim().max(120).optional().default("Général"),
  notes: z.string().trim().max(4000).optional().default(""),
  items: z.array(QuoteItemSchema).max(200).optional().default([]),
  quoteReference: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{3,40}$/)
    .optional(),
  attachmentUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (val) =>
        val === "" ||
        val.startsWith("/api/admin/devis-files/") ||
        val.startsWith("/uploads/devis/"),
      "URL de pièce jointe non autorisée"
    )
    .optional()
    .default(""),
  attachmentName: z.string().trim().max(200).optional().default(""),
  // Optional honeypot field for bots
  website: z.string().max(0).optional(),
});

export async function GET() {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json(
      { success: false, error: "Accès refusé. Session administrateur requise." },
      { status: 401 }
    );
  }
  try {
    const quotes = await getStoredQuotes();
    return NextResponse.json({ success: true, quotes });
  } catch (error) {
    console.error("Erreur GET /api/devis:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lecture des devis" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    // Rate limit: max 8 quote submissions per 15 minutes per IP
    const ip = getClientIp(req);
    const limit = checkRateLimit(`devis-submit:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Trop de demandes envoyées. Merci de réessayer dans quelques minutes.",
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const rawBody = await req.json();
    const parsed = DevisBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Données de devis invalides.",
        },
        { status: 400 }
      );
    }

    const {
      fullName,
      company,
      clientIce,
      paymentMethod,
      phone,
      email,
      city,
      sector,
      notes,
      items,
      quoteReference,
      attachmentUrl,
      attachmentName,
    } = parsed.data;

    const ref =
      quoteReference || `RB-DEV-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();

    const quoteRecord = {
      id: ref,
      quoteReference: ref,
      fullName: fullName || "Non spécifié",
      company: company || "Particulier",
      clientIce,
      paymentMethod: paymentMethod || "Virement",
      phone,
      email,
      city: city || "Non précisée",
      sector: sector || "Général",
      notes,
      items,
      attachmentUrl,
      attachmentName,
      totalItems: items.reduce((acc, it) => acc + (it.quantity || 1), 0),
      status: "Nouveau",
      createdAt,
      recipientEmail: siteConfig.contact.recipientEmail,
    };

    // 1. Save to Neon PostgreSQL (or local atomic JSON fallback)
    await saveStoredQuote(quoteRecord);

    // 2. Format Items text list (request only — no prices)
    const itemsFormattedText =
      items.length > 0
        ? items
            .map(
              (it, index) =>
                `${index + 1}. ${it.product?.name || it.name || "Équipement"}${it.selectedVariant ? ` [Option: ${it.selectedVariant}]` : ""} — Quantité : ${it.quantity}`
            )
            .join("\n")
        : "Demande via cahier des charges / message client";

    const safeSubject = sanitizeHeaderValue(
      `[Nouvelle Demande de Devis #${ref}] ${company || fullName || "Client"} (${city || "Maroc"})`,
      220
    );
    const safeReplyTo = email ? sanitizeHeaderValue(email, 160) : undefined;
    const siteBaseUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "https://robo-lab-omega.vercel.app";
    const adminRequestsUrl = `${siteBaseUrl}/admin/requests`;

    // 3. Dispatch request notification email in background via Next.js after()
    after(async () => {
      const tasks: Promise<unknown>[] = [];
      const recipientEmail =
        process.env.CONTACT_RECIPIENT_EMAIL?.trim() ||
        siteConfig.contact.recipientEmail;
      const logoPath = path.join(
        process.cwd(),
        "public",
        "images",
        "robolab-logo-devis.png"
      );
      const hasLogo = fs.existsSync(logoPath);
      const textBody = `NOUVELLE DEMANDE DE DEVIS #${ref}\n\nClient : ${fullName}\nSociété : ${company}\nICE Client : ${quoteRecord.clientIce}\nTél : ${phone}\nEmail : ${email}\nVille : ${city}\nSecteur : ${sector}\nMode de règlement souhaité : ${quoteRecord.paymentMethod}\n\nÉquipements demandés :\n${itemsFormattedText}\n${attachmentName ? `\nPièce jointe : ${attachmentName} (téléchargeable depuis l'Admin)\n` : ""}\nNotes client : ${notes || "—"}\n\nÉtablir le devis officiel : ${adminRequestsUrl}`;

      const buildHtml = () =>
        buildQuoteRequestEmailHtml({
          reference: ref,
          createdAt,
          fullName: quoteRecord.fullName,
          company: quoteRecord.company,
          clientIce: quoteRecord.clientIce,
          phone: quoteRecord.phone,
          email: quoteRecord.email,
          city: quoteRecord.city,
          sector: quoteRecord.sector,
          paymentMethod: quoteRecord.paymentMethod,
          notes: quoteRecord.notes,
          attachmentName: quoteRecord.attachmentName,
          items: items.map((it) => ({
            name: it.product?.name || it.name || "Équipement de laboratoire",
            brand: it.product?.brand,
            selectedVariant: it.selectedVariant,
            quantity: Math.max(1, Number(it.quantity) || 1),
          })),
          adminUrl: adminRequestsUrl,
          logoSrc: hasLogo ? "cid:robolab-logo" : undefined,
        });

      const smtpHost = process.env.SMTP_HOST;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      // Priority 1: Resend API (no SMTP password required)
      if (isResendConfigured()) {
        tasks.push(
          sendEmailWithResend({
            to: recipientEmail,
            replyTo: safeReplyTo,
            fromName: "ROBOLAB TECHNOLOGY",
            subject: safeSubject,
            text: textBody,
            html: buildHtml(),
            inlineLogoPath: hasLogo ? logoPath : undefined,
            inlineLogoCid: "robolab-logo",
          })
        );
      } else if (smtpHost && smtpUser && smtpPass) {
        // Priority 2: Direct SMTP (optional)
        tasks.push(
          (async () => {
            try {
              const transporter = nodemailer.createTransport({
                host: smtpHost,
                port: Number(process.env.SMTP_PORT) || 465,
                secure: process.env.SMTP_SECURE !== "false",
                auth: { user: smtpUser, pass: smtpPass },
                connectionTimeout: 10000,
                greetingTimeout: 10000,
                socketTimeout: 15000,
              });

              const attachments: Array<{
                filename: string;
                path: string;
                cid?: string;
              }> = [];
              if (hasLogo) {
                attachments.push({
                  filename: "robolab-logo.png",
                  path: logoPath,
                  cid: "robolab-logo",
                });
              }

              await transporter.sendMail({
                from: `"ROBOLAB TECHNOLOGY" <${smtpUser}>`,
                to: recipientEmail,
                replyTo: safeReplyTo,
                subject: safeSubject,
                text: textBody,
                html: buildHtml(),
                attachments,
              });
            } catch (err) {
              console.error("Erreur SMTP devis :", err);
            }
          })()
        );
      } else {
        // Priority 3: Fallback relay only when neither Resend nor SMTP is configured
        tasks.push(
          (async () => {
            try {
              const emailEndpoint = `https://formsubmit.co/ajax/${recipientEmail}`;
              const payload = {
                _subject: sanitizeHeaderValue(
                  `[DEVIS ROBOLAB #${ref}] ${company || "Client"} - ${city || "Maroc"}`
                ),
                _replyto: safeReplyTo || siteConfig.contact.recipientEmail,
                _template: "table",
                _captcha: "false",
                Reference_Dossier: ref,
                Nom_Prenom_Client: fullName,
                Societe_Laboratoire: company,
                Telephone: phone,
                Email_Client: email,
                Ville_Livraison: city,
                Secteur_Activite: sector,
                Materiel_et_Quantites:
                  itemsFormattedText ||
                  "Demande via cahier des charges / catalogue général",
                ...(attachmentName
                  ? {
                      Piece_Jointe_Cahier_des_Charges: `${attachmentName} (téléchargeable depuis votre Admin > Demandes & Devis)`,
                    }
                  : {}),
                Commentaires_Delais: notes || "Aucun commentaire spécifique",
                Date_Reception: new Date().toLocaleString("fr-FR", {
                  timeZone: "Africa/Casablanca",
                }),
              };

              await fetch(emailEndpoint, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json",
                  Referer: "https://robolab-tech.com",
                  Origin: "https://robolab-tech.com",
                },
                body: JSON.stringify(payload),
                signal: AbortSignal.timeout(8000),
              });
            } catch (deliveryError) {
              console.error("Erreur d'envoi direct par FormSubmit :", deliveryError);
            }
          })()
        );
      }

      await Promise.allSettled(tasks);
    });

    return NextResponse.json({
      success: true,
      quoteReference: ref,
      directDeliverySuccess: true,
      recipientEmail: siteConfig.contact.recipientEmail,
      message: `Votre devis a bien été transmis vers ${siteConfig.contact.recipientEmail}.`,
    });
  } catch (error) {
    console.error("Erreur API devis :", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de l'enregistrement du devis." },
      { status: 500 }
    );
  }
}
