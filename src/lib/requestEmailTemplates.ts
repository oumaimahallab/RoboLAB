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

function buildInfoRow(label: string, valueHtml: string): string {
  return `
    <tr>
      <td width="34%" valign="top" style="padding:7px 12px;border:1px solid #CBD5E1;font-size:12px;font-weight:700;color:#111827;background-color:#F8FAFC;">
        ${escapeHtml(label)}
      </td>
      <td valign="top" style="padding:7px 12px;border:1px solid #CBD5E1;font-size:12px;color:#111827;">
        ${valueHtml}
      </td>
    </tr>`;
}

/**
 * Clean Outlook-compatible HTML for an incoming CLIENT QUOTE REQUEST.
 * - Zero prices / HT / TVA / TTC / RIB / commercial terms (those belong only to the priced quote).
 * - Zero external links (wa.me, vercel.app, etc.) to avoid spam filters before DNS verification.
 */
export function buildQuoteRequestEmailHtml(
  input: QuoteRequestEmailInput
): string {
  const dateLabel = formatDateTimeFr(input.createdAt);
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
                <td align="center" width="8%" style="padding:8px 6px;border:1px solid #111827;font-size:12px;font-weight:700;color:#111827;">${idx + 1}</td>
                <td align="left" style="padding:8px 10px;border:1px solid #111827;font-size:12px;color:#111827;line-height:1.4;">
                  ${escapeHtml(it.name || "Équipement de laboratoire")}${variantHtml}
                </td>
                <td align="center" width="14%" style="padding:8px 6px;border:1px solid #111827;font-size:12px;font-weight:700;color:#111827;">${qty}</td>
              </tr>`;
          })
          .join("")
      : `
          <tr>
            <td colspan="3" style="padding:12px;border:1px solid #111827;font-size:12px;color:#475569;text-align:center;">
              Demande transmise via cahier des charges / message client ci-dessous.
            </td>
          </tr>`;

  const logoBlock = input.logoSrc
    ? `<img src="${input.logoSrc}" alt="ROBOLAB TECHNOLOGY" width="180" style="display:block;max-width:180px;height:auto;border:0;" />`
    : `<strong style="font-size:15px;color:#111827;">ROBOLAB TECHNOLOGY</strong>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Demande de devis N° ${escapeHtml(input.reference)}</title>
</head>
<body style="margin:0;padding:16px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:680px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;">
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="height:6px;background-color:#85CE06;width:60%;"></td>
            <td style="height:6px;background-color:#191A18;width:40%;"></td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 12px 24px;border-bottom:2px solid #85CE06;">
        ${logoBlock}
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 8px 24px;">
        <div style="font-size:15px;font-weight:800;color:#418C0E;margin-bottom:4px;">
          DEMANDE DE DEVIS N° : <span style="color:#111827;">${escapeHtml(input.reference)}</span>
        </div>
        <div style="font-size:12px;color:#475569;">
          Reçue le ${escapeHtml(dateLabel)} — Demande client à traiter depuis l'espace d'administration.
        </div>
      </td>
    </tr>

    <tr>
      <td style="padding:10px 24px 6px 24px;">
        <div style="font-size:12px;font-weight:700;color:#111827;margin-bottom:6px;">
          Coordonnées du client
        </div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #CBD5E1;">
          ${buildInfoRow("Nom et prénom", escapeHtml(input.fullName || "—"))}
          ${buildInfoRow("Société / Laboratoire", escapeHtml(input.company || "—"))}
          ${buildInfoRow("ICE Client", escapeHtml(input.clientIce || "—"))}
          ${buildInfoRow("Téléphone", escapeHtml(input.phone || "—"))}
          ${buildInfoRow("E-mail", escapeHtml(input.email || "—"))}
          ${buildInfoRow("Ville", escapeHtml(input.city || "—"))}
          ${input.sector ? buildInfoRow("Secteur", escapeHtml(input.sector)) : ""}
          ${input.paymentMethod ? buildInfoRow("Mode de règlement souhaité", escapeHtml(input.paymentMethod)) : ""}
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:14px 24px 6px 24px;">
        <div style="font-size:12px;font-weight:700;color:#111827;margin-bottom:6px;">
          Équipements demandés (${totalUnits} unité${totalUnits > 1 ? "s" : ""})
        </div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #111827;">
          <thead>
            <tr style="background-color:#E2EFDA;">
              <th align="center" width="8%" style="padding:7px 6px;border:1px solid #111827;font-size:11px;font-weight:800;color:#111827;">N°</th>
              <th align="left" style="padding:7px 10px;border:1px solid #111827;font-size:11px;font-weight:800;color:#111827;">Produit / Équipement demandé</th>
              <th align="center" width="14%" style="padding:7px 6px;border:1px solid #111827;font-size:11px;font-weight:800;color:#111827;">Qté</th>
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
    <tr>
      <td style="padding:12px 24px 4px 24px;">
        <div style="padding:10px 12px;background-color:#F8FAFC;border-left:3px solid #85CE06;font-size:12px;color:#111827;line-height:1.5;">
          <strong>Précisions du client :</strong><br/>
          ${escapeHtml(input.notes).replace(/\n/g, "<br/>")}
        </div>
      </td>
    </tr>`
        : ""
    }

    ${
      input.attachmentName
        ? `
    <tr>
      <td style="padding:10px 24px 0 24px;font-size:12px;color:#111827;">
        <strong>Pièce jointe :</strong> ${escapeHtml(input.attachmentName)} (disponible dans l'espace d'administration)
      </td>
    </tr>`
        : ""
    }

    <tr>
      <td style="padding:16px 24px 18px 24px;font-size:11px;color:#475569;border-top:1px solid #E2E8F0;">
        Vous pouvez répondre directement à cet e-mail pour contacter le client (${escapeHtml(input.email || "—")}), ou établir le devis officiel depuis votre espace d'administration ROBOLAB.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Clean Outlook-compatible HTML for an incoming CONTACT MESSAGE.
 */
export function buildContactMessageEmailHtml(
  input: ContactMessageEmailInput
): string {
  const dateLabel = formatDateTimeFr(input.createdAt);
  const logoBlock = input.logoSrc
    ? `<img src="${input.logoSrc}" alt="ROBOLAB TECHNOLOGY" width="180" style="display:block;max-width:180px;height:auto;border:0;" />`
    : `<strong style="font-size:15px;color:#111827;">ROBOLAB TECHNOLOGY</strong>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Message de contact N° ${escapeHtml(input.reference)}</title>
</head>
<body style="margin:0;padding:16px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:680px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;">
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="height:6px;background-color:#191A18;width:40%;"></td>
            <td style="height:6px;background-color:#85CE06;width:60%;"></td>
          </tr>
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 12px 24px;border-bottom:2px solid #85CE06;">
        ${logoBlock}
      </td>
    </tr>

    <tr>
      <td style="padding:18px 24px 8px 24px;">
        <div style="font-size:15px;font-weight:800;color:#418C0E;margin-bottom:4px;">
          MESSAGE DE CONTACT N° : <span style="color:#111827;">${escapeHtml(input.reference)}</span>
        </div>
        <div style="font-size:12px;color:#475569;">
          Reçu le ${escapeHtml(dateLabel)} via le formulaire Contact.
        </div>
      </td>
    </tr>

    <tr>
      <td style="padding:10px 24px 6px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #CBD5E1;">
          ${buildInfoRow("Nom et prénom", escapeHtml(input.name || "—"))}
          ${buildInfoRow("Société", escapeHtml(input.company || "—"))}
          ${buildInfoRow("Téléphone", escapeHtml(input.phone || "—"))}
          ${buildInfoRow("E-mail", escapeHtml(input.email || "—"))}
          ${buildInfoRow("Ville", escapeHtml(input.city || "—"))}
          ${buildInfoRow("Objet", escapeHtml(input.subject || "Demande d'information"))}
        </table>
      </td>
    </tr>

    <tr>
      <td style="padding:14px 24px 12px 24px;">
        <div style="padding:12px 14px;background-color:#F8FAFC;border-left:3px solid #85CE06;font-size:12.5px;color:#111827;line-height:1.55;">
          <strong>Message :</strong><br/>
          ${escapeHtml(input.message).replace(/\n/g, "<br/>")}
        </div>
      </td>
    </tr>

    <tr>
      <td style="padding:14px 24px 18px 24px;font-size:11px;color:#475569;border-top:1px solid #E2E8F0;">
        Vous pouvez répondre directement à cet e-mail pour contacter ${escapeHtml(input.email || "l'expéditeur")}.
      </td>
    </tr>
  </table>
</body>
</html>`;
}
