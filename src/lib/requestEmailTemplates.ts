export interface QuoteRequestEmailItem {
  name: string;
  brand?: string;
  selectedVariant?: string;
  quantity: number;
}

export interface QuoteRequestEmailInput {
  reference: string;
  createdAt: Date | string;
  fullName: string;
  company: string;
  clientIce: string;
  phone: string;
  email: string;
  city: string;
  sector?: string;
  paymentMethod?: string;
  notes?: string;
  attachmentName?: string;
  items: QuoteRequestEmailItem[];
  adminUrl: string;
  logoSrc?: string;
}

export interface ContactMessageEmailInput {
  reference: string;
  createdAt: Date | string;
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  subject: string;
  message: string;
  adminUrl: string;
  logoSrc?: string;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDateTimeFr(input: Date | string): string {
  const d = new Date(input);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return safe.toLocaleString("fr-FR", {
    timeZone: "Africa/Casablanca",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWhatsAppPhone(raw: string): string {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0") && digits.length === 10) {
    return `212${digits.slice(1)}`;
  }
  return digits;
}

function buildInfoRow(label: string, valueHtml: string): string {
  return `
    <tr>
      <td width="34%" valign="top" style="padding:7px 12px;border-bottom:1px solid #E2E8F0;font-size:12px;font-weight:700;color:#475569;background-color:#F8FAFC;">
        ${escapeHtml(label)}
      </td>
      <td valign="top" style="padding:7px 12px;border-bottom:1px solid #E2E8F0;font-size:12.5px;color:#0F172A;">
        ${valueHtml}
      </td>
    </tr>`;
}

/**
 * Outlook-compatible HTML notification for an incoming CLIENT QUOTE REQUEST.
 * Intentionally excludes prices, HT/TVA/TTC, RIB, and commercial terms —
 * those belong solely to the official priced quote issued from /admin/requests.
 */
export function buildQuoteRequestEmailHtml(
  input: QuoteRequestEmailInput
): string {
  const dateLabel = formatDateTimeFr(input.createdAt);
  const waDigits = formatWhatsAppPhone(input.phone);
  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Bonjour ${input.fullName || ""}, nous avons bien reçu votre demande de devis N° ${input.reference} sur ROBOLAB TECHNOLOGY. Nous revenons vers vous très rapidement.`
      )}`
    : "";

  const totalUnits = input.items.reduce(
    (sum, it) => sum + Math.max(1, Number(it.quantity) || 1),
    0
  );

  const itemsRowsHtml =
    input.items.length > 0
      ? input.items
          .map((it, idx) => {
            const qty = Math.max(1, Number(it.quantity) || 1);
            const variantHtml = it.selectedVariant
              ? `<br/><span style="font-size:11px;color:#475569;">Option : ${escapeHtml(it.selectedVariant)}</span>`
              : "";
            return `
              <tr>
                <td align="center" width="8%" style="padding:9px 8px;border:1px solid #CBD5E1;font-size:12px;font-weight:700;color:#334155;">${idx + 1}</td>
                <td align="left" style="padding:9px 12px;border:1px solid #CBD5E1;font-size:12.5px;color:#0F172A;line-height:1.4;">
                  <strong>${escapeHtml(it.name || "Équipement de laboratoire")}</strong>${variantHtml}
                </td>
                <td align="center" width="14%" style="padding:9px 8px;border:1px solid #CBD5E1;font-size:13px;font-weight:800;color:#3F6212;">${qty}</td>
              </tr>`;
          })
          .join("")
      : `
          <tr>
            <td colspan="3" style="padding:14px 12px;border:1px solid #CBD5E1;font-size:12px;color:#475569;text-align:center;">
              Demande transmise via cahier des charges / message client ci-dessous.
            </td>
          </tr>`;

  const phoneHtml = input.phone
    ? `<a href="tel:${escapeHtml(input.phone.replace(/[^0-9+]/g, ""))}" style="color:#0F172A;text-decoration:none;font-weight:700;">${escapeHtml(input.phone)}</a>${
        waLink
          ? ` &nbsp;·&nbsp; <a href="${waLink}" style="color:#4D7C0F;font-weight:700;text-decoration:underline;">Contacter sur WhatsApp</a>`
          : ""
      }`
    : "—";

  const emailHtml = input.email
    ? `<a href="mailto:${escapeHtml(input.email)}" style="color:#4D7C0F;font-weight:700;text-decoration:none;">${escapeHtml(input.email)}</a>`
    : "—";

  const logoBlock = input.logoSrc
    ? `<img src="${input.logoSrc}" alt="ROBOLAB TECHNOLOGY" width="150" style="display:block;max-width:150px;height:auto;border:0;" />`
    : `<span style="font-size:16px;font-weight:900;color:#0F172A;">ROBOLAB TECHNOLOGY</span>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nouvelle demande de devis ${escapeHtml(input.reference)}</title>
</head>
<body style="margin:0;padding:20px 12px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#0F172A;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:10px;overflow:hidden;">
    <!-- TOP ACCENT -->
    <tr>
      <td style="height:5px;background-color:#4D7C0F;font-size:0;line-height:0;">&nbsp;</td>
    </tr>

    <!-- HEADER -->
    <tr>
      <td style="padding:20px 24px 16px 24px;border-bottom:1px solid #E2E8F0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="left" valign="middle">${logoBlock}</td>
            <td align="right" valign="middle">
              <span style="display:inline-block;padding:4px 10px;background-color:#E7EFE0;border:1px solid #C8DAB8;color:#3F6212;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;border-radius:999px;">
                Nouvelle demande de devis
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- INTRO -->
    <tr>
      <td style="padding:20px 24px 10px 24px;">
        <h1 style="margin:0 0 6px 0;font-size:19px;font-weight:800;color:#0F172A;">
          Demande client <span style="color:#4D7C0F;">#${escapeHtml(input.reference)}</span>
        </h1>
        <p style="margin:0;font-size:12.5px;color:#475569;line-height:1.5;">
          Un client a soumis une <strong>demande de devis</strong> depuis le site web le <strong>${escapeHtml(dateLabel)}</strong>.
          Cette notification récapitule son besoin — le devis officiel chiffré est à établir depuis votre espace d'administration.
        </p>
      </td>
    </tr>

    <!-- CLIENT DETAILS -->
    <tr>
      <td style="padding:12px 24px 6px 24px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#4D7C0F;margin-bottom:6px;">
          Coordonnées du client
        </div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #E2E8F0;">
          ${buildInfoRow("Nom &amp; prénom", `<strong>${escapeHtml(input.fullName || "—")}</strong>`)}
          ${buildInfoRow("Société / Laboratoire", `<strong>${escapeHtml(input.company || "—")}</strong>`)}
          ${buildInfoRow("ICE Client", `<span style="font-family:Consolas,monospace;font-weight:700;">${escapeHtml(input.clientIce || "—")}</span>`)}
          ${buildInfoRow("Téléphone", phoneHtml)}
          ${buildInfoRow("E-mail", emailHtml)}
          ${buildInfoRow("Ville", escapeHtml(input.city || "—"))}
          ${input.sector ? buildInfoRow("Secteur", escapeHtml(input.sector)) : ""}
          ${input.paymentMethod ? buildInfoRow("Mode de règlement souhaité", escapeHtml(input.paymentMethod)) : ""}
        </table>
      </td>
    </tr>

    <!-- REQUESTED ITEMS (NO PRICES) -->
    <tr>
      <td style="padding:18px 24px 6px 24px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#4D7C0F;margin-bottom:6px;">
          Équipements demandés (${totalUnits} unité${totalUnits > 1 ? "s" : ""})
        </div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #CBD5E1;">
          <thead>
            <tr style="background-color:#E7EFE0;">
              <th align="center" width="8%" style="padding:8px 6px;border:1px solid #CBD5E1;font-size:11px;font-weight:800;color:#1E293B;">N°</th>
              <th align="left" style="padding:8px 12px;border:1px solid #CBD5E1;font-size:11px;font-weight:800;color:#1E293B;">Produit / Équipement demandé</th>
              <th align="center" width="14%" style="padding:8px 6px;border:1px solid #CBD5E1;font-size:11px;font-weight:800;color:#1E293B;">Qté</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRowsHtml}
          </tbody>
        </table>
      </td>
    </tr>

    ${
      input.notes
        ? `
    <!-- CLIENT NOTES -->
    <tr>
      <td style="padding:14px 24px 4px 24px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#475569;margin-bottom:5px;">
          Précisions / Message du client
        </div>
        <div style="padding:11px 14px;background-color:#F8FAFC;border-left:3px solid #4D7C0F;font-size:12.5px;color:#1E293B;line-height:1.5;">
          ${escapeHtml(input.notes).replace(/\n/g, "<br/>")}
        </div>
      </td>
    </tr>`
        : ""
    }

    ${
      input.attachmentName
        ? `
    <!-- ATTACHMENT NOTICE -->
    <tr>
      <td style="padding:12px 24px 0 24px;">
        <div style="padding:10px 14px;background-color:#FEF9C3;border:1px solid #FDE047;border-radius:6px;font-size:12px;color:#713F12;">
          <strong>Pièce jointe :</strong> ${escapeHtml(input.attachmentName)} (téléchargeable depuis votre espace Admin &gt; Demandes &amp; Devis).
        </div>
      </td>
    </tr>`
        : ""
    }

    <!-- CTA BUTTON -->
    <tr>
      <td align="center" style="padding:22px 24px 18px 24px;">
        <a href="${escapeHtml(input.adminUrl)}" style="display:inline-block;padding:12px 24px;background-color:#4D7C0F;color:#FFFFFF;font-size:13px;font-weight:700;text-decoration:none;border-radius:999px;">
          Ouvrir dans l'Admin pour établir le devis &rarr;
        </a>
        <div style="font-size:11px;color:#64748B;margin-top:8px;">
          Astuce : cliquez simplement sur <strong>Répondre</strong> pour écrire directement à ${escapeHtml(input.email || "ce client")}.
        </div>
      </td>
    </tr>

    <!-- DISCREET FOOTER -->
    <tr>
      <td align="center" style="padding:12px 24px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;">
        Notification automatique — Demande reçue via le site web ROBOLAB TECHNOLOGY
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Outlook-compatible HTML notification for an incoming CONTACT MESSAGE.
 */
export function buildContactMessageEmailHtml(
  input: ContactMessageEmailInput
): string {
  const dateLabel = formatDateTimeFr(input.createdAt);
  const waDigits = formatWhatsAppPhone(input.phone);
  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Bonjour ${input.name || ""}, suite à votre message sur ROBOLAB TECHNOLOGY (${input.reference}), je reviens vers vous.`
      )}`
    : "";

  const phoneHtml = input.phone
    ? `<a href="tel:${escapeHtml(input.phone.replace(/[^0-9+]/g, ""))}" style="color:#0F172A;text-decoration:none;font-weight:700;">${escapeHtml(input.phone)}</a>${
        waLink
          ? ` &nbsp;·&nbsp; <a href="${waLink}" style="color:#4D7C0F;font-weight:700;text-decoration:underline;">Contacter sur WhatsApp</a>`
          : ""
      }`
    : "—";

  const emailHtml = input.email
    ? `<a href="mailto:${escapeHtml(input.email)}" style="color:#4D7C0F;font-weight:700;text-decoration:none;">${escapeHtml(input.email)}</a>`
    : "—";

  const logoBlock = input.logoSrc
    ? `<img src="${input.logoSrc}" alt="ROBOLAB TECHNOLOGY" width="150" style="display:block;max-width:150px;height:auto;border:0;" />`
    : `<span style="font-size:16px;font-weight:900;color:#0F172A;">ROBOLAB TECHNOLOGY</span>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nouveau message de contact ${escapeHtml(input.reference)}</title>
</head>
<body style="margin:0;padding:20px 12px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#0F172A;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;border-radius:10px;overflow:hidden;">
    <tr>
      <td style="height:5px;background-color:#0B1220;font-size:0;line-height:0;">&nbsp;</td>
    </tr>

    <tr>
      <td style="padding:20px 24px 16px 24px;border-bottom:1px solid #E2E8F0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="left" valign="middle">${logoBlock}</td>
            <td align="right" valign="middle">
              <span style="display:inline-block;padding:4px 10px;background-color:#EEF2F6;border:1px solid #CBD5E1;color:#0F172A;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;border-radius:999px;">
                Nouveau message
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:20px 24px 10px 24px;">
        <h1 style="margin:0 0 6px 0;font-size:19px;font-weight:800;color:#0F172A;">
          Contact <span style="color:#4D7C0F;">#${escapeHtml(input.reference)}</span>
        </h1>
        <p style="margin:0;font-size:12.5px;color:#475569;">
          Reçu depuis le formulaire Contact le <strong>${escapeHtml(dateLabel)}</strong>.
        </p>
      </td>
    </tr>

    <tr>
      <td style="padding:12px 24px 6px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #E2E8F0;">
          ${buildInfoRow("Nom &amp; prénom", `<strong>${escapeHtml(input.name || "—")}</strong>`)}
          ${buildInfoRow("Société", `<strong>${escapeHtml(input.company || "—")}</strong>`)}
          ${buildInfoRow("Téléphone", phoneHtml)}
          ${buildInfoRow("E-mail", emailHtml)}
          ${buildInfoRow("Ville", escapeHtml(input.city || "—"))}
          ${buildInfoRow("Objet", `<strong>${escapeHtml(input.subject || "Demande d'information")}</strong>`)}
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:16px 24px 6px 24px;">
        <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.6px;color:#4D7C0F;margin-bottom:6px;">
          Message
        </div>
        <div style="padding:14px 16px;background-color:#F8FAFC;border-left:3px solid #4D7C0F;font-size:13px;color:#0F172A;line-height:1.55;">
          ${escapeHtml(input.message).replace(/\n/g, "<br/>")}
        </div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:20px 24px 18px 24px;">
        <a href="${escapeHtml(input.adminUrl)}" style="display:inline-block;padding:11px 22px;background-color:#0B1220;color:#FFFFFF;font-size:12.5px;font-weight:700;text-decoration:none;border-radius:999px;">
          Voir dans l'espace Admin &rarr;
        </a>
        <div style="font-size:11px;color:#64748B;margin-top:8px;">
          Cliquez simplement sur <strong>Répondre</strong> pour répondre directement à ${escapeHtml(input.email || "cet expéditeur")}.
        </div>
      </td>
    </tr>

    <tr>
      <td align="center" style="padding:12px 24px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;">
        Notification automatique — Message reçu via le site web ROBOLAB TECHNOLOGY
      </td>
    </tr>
  </table>
</body>
</html>`;
}
