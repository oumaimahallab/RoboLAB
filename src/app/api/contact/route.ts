import { NextRequest, NextResponse, after } from "next/server";
import fs from "fs";
import path from "path";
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
import { isResendConfigured, sendEmailWithResend } from "@/lib/emailSender";
import { buildContactMessageEmailHtml } from "@/lib/requestEmailTemplates";

const ContactBodySchema = z.object({
  name: z.string().trim().min(2, "Nom et prénom requis").max(160),
  company: z.string().trim().min(1, "Société / laboratoire requis").max(200),
  email: z
    .string()
    .trim()
    .email("Adresse e-mail invalide")
    .max(160),
  phone: z.string().trim().min(6, "Numéro de téléphone requis").max(40),
  city: z.string().trim().min(1, "Ville requise").max(100),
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
    const siteBaseUrl =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "https://robo-lab-omega.vercel.app";
    const adminRequestsUrl = `${siteBaseUrl}/admin/requests`;

    after(async () => {
      const textBody = `Nouveau message de contact ROBOLAB\n\nRéférence : ${id}\nNom : ${name}\nSociété : ${company}\nTél : ${phone}\nEmail : ${email}\nVille : ${city}\nObjet : ${subject}\n\nMessage :\n${message}\n\nAdmin : ${adminRequestsUrl}`;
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
      const htmlBody = buildContactMessageEmailHtml({
        reference: id,
        createdAt,
        name,
        company,
        phone,
        email,
        city,
        subject,
        message,
        adminUrl: adminRequestsUrl,
        logoSrc: hasLogo ? "cid:robolab-logo" : undefined,
      });

      // Priority 1: Resend API (no SMTP password required)
      if (isResendConfigured()) {
        await sendEmailWithResend({
          to: recipientEmail,
          replyTo: safeReplyTo,
          fromName: "ROBOLAB Contact",
          subject: safeSubject,
          text: textBody,
          html: htmlBody,
          inlineLogoPath: hasLogo ? logoPath : undefined,
          inlineLogoCid: "robolab-logo",
        });
        return;
      }

      const smtpHost = process.env.SMTP_HOST || "mail.robolab-tech.com";
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      // Priority 2: Direct SMTP (optional)
      if (smtpUser && smtpPass) {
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
            from: `"ROBOLAB Contact" <${smtpUser}>`,
            to: recipientEmail,
            replyTo: safeReplyTo,
            subject: safeSubject,
            text: textBody,
            html: htmlBody,
            attachments,
          });
        } catch (smtpErr) {
          console.error("Erreur SMTP direct :", smtpErr);
        }
      } else {
        // Priority 3: FormSubmit fallback
        try {
          const emailEndpoint = `https://formsubmit.co/ajax/${recipientEmail}`;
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
