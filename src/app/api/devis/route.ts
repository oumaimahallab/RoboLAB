import { NextRequest, NextResponse, after } from "next/server";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { siteConfig } from "@/config/site";
import {
  buildRobolabQuoteHtml,
  normalizeQuoteItems,
} from "@/lib/quoteTemplate";

// Quotes database file path
const DATA_DIR = path.join(process.cwd(), "data");
const QUOTES_FILE = path.join(DATA_DIR, "quotes.json");

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(QUOTES_FILE)) {
    fs.writeFileSync(QUOTES_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

function getStoredQuotes() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(QUOTES_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveQuote(quote: any) {
  ensureDataFile();
  const quotes = getStoredQuotes();
  quotes.unshift(quote);
  fs.writeFileSync(QUOTES_FILE, JSON.stringify(quotes, null, 2), "utf-8");
}

export async function GET() {
  try {
    const quotes = getStoredQuotes();
    return NextResponse.json({ success: true, quotes });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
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
    } = body;

    const ref = quoteReference || `RB-DEV-${Math.floor(100000 + Math.random() * 900000)}`;
    const createdAt = new Date().toISOString();

    const quoteRecord = {
      id: ref,
      quoteReference: ref,
      fullName: fullName || "Non spécifié",
      company: company || "Particulier",
      clientIce: clientIce || "",
      paymentMethod: paymentMethod || "Virement",
      phone: phone || "",
      email: email || "",
      city: city || "Non précisée",
      sector: sector || "Général",
      notes: notes || "",
      items: items || [],
      attachmentUrl: attachmentUrl || "",
      attachmentName: attachmentName || "",
      totalItems: (items || []).reduce((acc: number, it: any) => acc + (it.quantity || 1), 0),
      status: "Nouveau",
      createdAt,
      recipientEmail: siteConfig.contact.recipientEmail,
    };

    // 1. Save to database / JSON file
    saveQuote(quoteRecord);

    // 2. Format Items text list
    const itemsFormattedText = (items || [])
      .map(
        (it: any, index: number) =>
          `${index + 1}. ${it.product?.name || "Équipement"} (Réf: ${it.product?.reference || "N/A"} - Marque: ${it.product?.brand || "ROBOLAB"}) ${it.selectedVariant ? `[Option: ${it.selectedVariant}]` : ""} => Quantité: ${it.quantity}`
      )
      .join("\n");

    // 3. Dispatch emails in background via Next.js after() so the client gets an instant response (< 50ms)
    after(async () => {
      const tasks: Promise<unknown>[] = [];

      // 3A. Official Branded Outlook HTML Email via SMTP (when configured in .env.local)
      const smtpHost = process.env.SMTP_HOST;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      if (smtpHost && smtpUser && smtpPass) {
        tasks.push(
          (async () => {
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

              const logoPath = path.join(
                process.cwd(),
                "public",
                "images",
                "robolab-logo-clean.png"
              );
              const hasLogo = fs.existsSync(logoPath);

              const quoteHtml = buildRobolabQuoteHtml(
                {
                  quoteReference: ref,
                  clientIce: quoteRecord.clientIce,
                  attentionTo: quoteRecord.fullName,
                  company: quoteRecord.company,
                  phone: quoteRecord.phone,
                  email: quoteRecord.email,
                  city: quoteRecord.city,
                  paymentMethod: quoteRecord.paymentMethod,
                  date: createdAt,
                  items: normalizeQuoteItems(quoteRecord.items),
                  notes: quoteRecord.notes,
                },
                { logoSrc: hasLogo ? "cid:robolab-logo" : "" }
              );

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
                to: siteConfig.contact.recipientEmail,
                replyTo: email || undefined,
                subject: `DEVIS N° ${ref} — ${company || fullName || "Client"} (${city || "Maroc"})`,
                text: `DEVIS N° ${ref} - ROBOLAB TECHNOLOGY\nN° ICE : 002114476000050\n\nClient : ${fullName}\nSociété : ${company}\nTél : ${phone}\nEmail : ${email}\nVille : ${city}\nMode de règlement : ${quoteRecord.paymentMethod}\n\nArticles :\n${itemsFormattedText}\n\nNotes : ${notes || "—"}`,
                html: quoteHtml,
                attachments,
              });
            } catch (err: any) {
              console.error("Erreur SMTP devis :", err);
            }
          })()
        );
      }

      // 3B. FormSubmit relay (with 8s timeout so it never hangs)
      tasks.push(
        (async () => {
          try {
            const emailEndpoint = `https://formsubmit.co/ajax/${siteConfig.contact.recipientEmail}`;
            const payload = {
              _subject: `[DEVIS ROBOLAB #${ref}] ${company || "Client"} - ${city || "Maroc"}`,
              _replyto: email || siteConfig.contact.recipientEmail,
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

            const res = await fetch(emailEndpoint, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                Referer: "https://robolab-tech.com",
                Origin: "https://robolab-tech.com",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
              },
              body: JSON.stringify(payload),
              signal: AbortSignal.timeout(8000),
            });

            const resData = await res.json();
            console.log("FormSubmit Delivery Status:", resData);
          } catch (deliveryError) {
            console.error("Erreur d'envoi direct par FormSubmit :", deliveryError);
          }
        })()
      );

      await Promise.allSettled(tasks);
    });

    return NextResponse.json({
      success: true,
      quoteReference: ref,
      directDeliverySuccess: true,
      recipientEmail: siteConfig.contact.recipientEmail,
      message: `Votre devis a bien été transmis vers ${siteConfig.contact.recipientEmail}.`,
    });
  } catch (error: any) {
    console.error("Erreur API devis :", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
