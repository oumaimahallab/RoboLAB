import { NextRequest, NextResponse, after } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { isAuthenticatedAdmin } from "@/lib/authServer";
import { getStoredContacts, saveStoredContact } from "@/lib/dataStore";
import {
  checkRateLimit,
  getClientIp,
  sanitizeHeaderValue,
} from "@/lib/security";

const ContactBodySchema = z.object({
  name: z.string().trim().min(2, "Nom requis").max(160),
  company: z.string().trim().max(200).optional().default("Non spécifiée"),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide")
    .max(160)
    .or(z.literal(""))
    .optional()
    .default(""),
  phone: z.string().trim().max(40).optional().default(""),
  city: z.string().trim().max(100).optional().default("Casablanca"),
  subject: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default("Demande d'information générale"),
  message: z.string().trim().min(3, "Message requis").max(4000),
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
    const contacts = await getStoredContacts();
    return NextResponse.json({ success: true, contacts });
  } catch (error) {
    console.error("Erreur GET /api/contact:", error);
    return NextResponse.json(
      { success: false, error: "Erreur lecture des contacts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    // Rate limit: max 8 contact messages per 15 minutes per IP
    const ip = getClientIp(req);
    const limit = checkRateLimit(`contact-submit:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Trop de messages envoyés. Merci de réessayer dans quelques minutes.",
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const rawBody = await req.json();
    const parsed = ContactBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Données de contact invalides.",
        },
        { status: 400 }
      );
    }

    const { name, company, email, phone, city, subject, message } = parsed.data;
    const id = `CT-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();

    const contactRecord = {
      id,
      name,
      company: company || "Non spécifiée",
      email,
      phone,
      city: city || "Casablanca",
      subject: subject || "Demande d'information générale",
      message,
      createdAt,
      recipientEmail: siteConfig.contact.recipientEmail,
    };

    // 1. Save to Neon PostgreSQL (or local atomic JSON fallback)
    await saveStoredContact(contactRecord);

    const safeSubject = sanitizeHeaderValue(
      `[Contact ROBOLAB #${id}] ${subject} - ${name} (${company})`,
      220
    );
    const safeReplyTo = email ? sanitizeHeaderValue(email, 160) : undefined;

    // 2. Dispatch email in background via after()
    after(async () => {
      const smtpHost = process.env.SMTP_HOST || "smtp.office365.com";
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      if (smtpUser && smtpPass) {
        try {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === "true",
            auth: { user: smtpUser, pass: smtpPass },
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
          });

          await transporter.sendMail({
            from: `"ROBOLAB Contact" <${smtpUser}>`,
            to: siteConfig.contact.recipientEmail,
            replyTo: safeReplyTo,
            subject: safeSubject,
            text: `Nouveau message de contact ROBOLAB\n\nNom : ${name}\nSociété : ${company}\nTél : ${phone}\nEmail : ${email}\nVille : ${city}\nObjet : ${subject}\n\nMessage :\n${message}`,
          });
        } catch (smtpErr) {
          console.error("Erreur SMTP direct Outlook :", smtpErr);
        }
      } else {
        try {
          const emailEndpoint = `https://formsubmit.co/ajax/${siteConfig.contact.recipientEmail}`;
          const payload = {
            _subject: safeSubject,
            _replyto: safeReplyTo || siteConfig.contact.recipientEmail,
            _template: "table",
            _captcha: "false",
            Reference: id,
            Nom_Prenom: name,
            Societe_Etablissement: company,
            Telephone: phone,
            Email_Client: email,
            Ville: city,
            Objet: subject,
            Message: message,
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
        } catch (err) {
          console.error("Erreur relay email contact :", err);
        }
      }
    });

    return NextResponse.json({
      success: true,
      id,
      emailRelayed: true,
      recipientEmail: siteConfig.contact.recipientEmail,
      message: `Votre message a été transmis vers ${siteConfig.contact.recipientEmail}.`,
    });
  } catch (error) {
    console.error("Erreur API /api/contact :", error);
    return NextResponse.json(
      { success: false, error: "Erreur lors de l'envoi du message." },
      { status: 500 }
    );
  }
}
