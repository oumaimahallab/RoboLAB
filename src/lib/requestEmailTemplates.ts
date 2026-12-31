export interface QuoteRequestEmailItem {
  name: string;
  reference?: string;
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

function formatDateFr(input: Date | string): string {
  const d = new Date(input);
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return safe.toLocaleDateString("fr-FR", {
    timeZone: "Africa/Casablanca",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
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
 * Classic ISO-style Outlook-compatible HTML for an incoming CLIENT QUOTE REQUEST ("DEMANDE DE DEVIS").
 * Matches the standard Moroccan B2B layout:
 * - 3-column bordered header (Logo | DEMANDE DE DEVIS | Réf / Date / Page)
 * - Client details block (Company, ICE, Contact, Phone, Email, City)
 * - Greeting + "Nous avons le plaisir de vous demander votre offre de prix pour les articles suivants :"
 * - 4-column table: Qté | Désignation & Référence | PU/HT (empty) | PT/HT (empty)
 * - Zero external links to guarantee clean Outlook inbox delivery.
 */
export function buildQuoteRequestEmailHtml(
  input: QuoteRequestEmailInput
): string {
  const dateOnly = formatDateFr(input.createdAt);

  const itemsRowsHtml =
    input.items.length > 0
      ? input.items
          .map((it) => {
            const qty = Math.max(1, Number(it.quantity) || 1);
            const lines: string[] = [
              `<strong>${escapeHtml(it.name || "Équipement de laboratoire")}</strong>`,
            ];
            if (it.reference && it.reference !== "N/A") {
              lines.push(
                `<span style="font-size:11.5px;color:#111827;">Réf : ${escapeHtml(it.reference)}</span>`
              );
            }
            if (it.selectedVariant) {
              lines.push(
                `<span style="font-size:11.5px;color:#111827;">- ${escapeHtml(it.selectedVariant)}</span>`
              );
            }
            if (it.brand && it.brand.toUpperCase() !== "ROBOLAB") {
              lines.push(
                `<span style="font-size:11.5px;color:#111827;">- Marque : ${escapeHtml(it.brand)}</span>`
              );
            }

            return `
              <tr>
                <td align="center" valign="middle" width="12%" style="padding:18px 8px;border:1px solid #000000;font-size:13px;font-weight:700;color:#000000;">${qty}</td>
                <td align="center" valign="middle" width="58%" style="padding:18px 12px;border:1px solid #000000;font-size:12.5px;color:#000000;line-height:1.5;">
                  ${lines.join("<br/>")}
                </td>
                <td align="center" valign="middle" width="15%" style="padding:18px 8px;border:1px solid #000000;font-size:12px;color:#000000;">&nbsp;</td>
                <td align="center" valign="middle" width="15%" style="padding:18px 8px;border:1px solid #000000;font-size:12px;color:#000000;">&nbsp;</td>
              </tr>`;
          })
          .join("")
      : `
          <tr>
            <td align="center" valign="middle" width="12%" style="padding:18px 8px;border:1px solid #000000;font-size:12.5px;color:#000000;">—</td>
            <td align="center" valign="middle" width="58%" style="padding:18px 12px;border:1px solid #000000;font-size:12.5px;color:#000000;">
              Demande transmise via cahier des charges / précisions ci-dessous.
            </td>
            <td align="center" valign="middle" width="15%" style="padding:18px 8px;border:1px solid #000000;">&nbsp;</td>
            <td align="center" valign="middle" width="15%" style="padding:18px 8px;border:1px solid #000000;">&nbsp;</td>
          </tr>`;

  const logoBlock = input.logoSrc
    ? `<img src="${input.logoSrc}" alt="ROBOLAB TECHNOLOGY" width="145" style="display:block;max-width:145px;height:auto;border:0;margin:0 auto;" />`
    : `<strong style="font-size:14px;color:#000000;">ROBOLAB TECHNOLOGY</strong>`;

  const clientLines: string[] = [];
  if (input.company) {
    clientLines.push(
      `<div style="font-weight:700;text-transform:uppercase;">${escapeHtml(input.company)}</div>`
    );
  }
  if (input.fullName) {
    clientLines.push(
      `<div><strong>Contact :</strong> ${escapeHtml(input.fullName)}</div>`
    );
  }
  if (input.clientIce) {
    clientLines.push(
      `<div><strong>ICE :</strong> ${escapeHtml(input.clientIce)}</div>`
    );
  }
  if (input.city) {
    clientLines.push(
      `<div><strong>Ville :</strong> ${escapeHtml(input.city)}</div>`
    );
  }
  if (input.phone) {
    clientLines.push(
      `<div><strong>Tél :</strong> ${escapeHtml(input.phone)}</div>`
    );
  }
  if (input.email) {
    clientLines.push(
      `<div><strong>Email :</strong> ${escapeHtml(input.email)}</div>`
    );
  }
  if (input.paymentMethod) {
    clientLines.push(
      `<div><strong>Mode de règlement souhaité :</strong> ${escapeHtml(input.paymentMethod)}</div>`
    );
  }

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Demande de devis ${escapeHtml(input.reference)}</title>
</head>
<body style="margin:0;padding:18px;background-color:#FFFFFF;font-family:Calibri,Arial,Helvetica,sans-serif;color:#000000;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:740px;margin:0 auto;background-color:#FFFFFF;border-collapse:collapse;">
    <!-- 3-COLUMN CLASSIC HEADER BOX -->
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #000000;">
          <tr>
            <td width="27%" align="center" valign="middle" style="border-right:1px solid #000000;padding:10px 10px;">
              ${logoBlock}
            </td>
            <td width="50%" align="center" valign="middle" style="border-right:1px solid #000000;padding:12px 10px;">
              <span style="font-size:18px;font-weight:800;color:#000000;letter-spacing:0.6px;">DEMANDE DE DEVIS</span>
            </td>
            <td width="23%" valign="top" style="padding:0;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;font-size:11px;color:#000000;">
                <tr>
                  <td style="padding:4px 8px;border-bottom:1px solid #000000;font-weight:700;">N° : ${escapeHtml(input.reference)}</td>
                </tr>
                <tr>
                  <td style="padding:4px 8px;border-bottom:1px solid #000000;">Révision : 00</td>
                </tr>
                <tr>
                  <td style="padding:4px 8px;border-bottom:1px solid #000000;">Date : ${escapeHtml(dateOnly)}</td>
                </tr>
                <tr>
                  <td style="padding:4px 8px;">Page : 1/1</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- CLIENT DETAILS + REFERENCE + DATE -->
    <tr>
      <td style="padding:14px 0 8px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
          <tr>
            <td width="62%" valign="top" style="font-size:12px;line-height:1.55;color:#000000;">
              ${clientLines.join("")}
            </td>
            <td width="38%" valign="bottom" align="left" style="padding-left:16px;padding-bottom:2px;font-size:12.5px;font-weight:700;color:#000000;">
              ${escapeHtml(input.reference)}
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- DATE + GREETING -->
    <tr>
      <td style="padding:4px 0 8px 0;font-size:12.5px;color:#000000;line-height:1.55;">
        <div style="margin-bottom:6px;">Le : ${escapeHtml(dateOnly)}</div>
        <div style="margin-bottom:2px;">Bonjour,</div>
        <div>Nous avons le plaisir de vous demander <strong>votre offre de prix</strong> pour les articles suivants :</div>
      </td>
    </tr>

    <!-- 4-COLUMN DEMANDE DE DEVIS TABLE -->
    <tr>
      <td style="padding:4px 0 0 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #000000;">
          <thead>
            <tr>
              <th align="center" width="12%" style="padding:6px 6px;border:1px solid #000000;font-size:12px;font-weight:700;color:#000000;">Qté</th>
              <th align="center" width="58%" style="padding:6px 10px;border:1px solid #000000;font-size:12px;font-weight:700;color:#000000;">Désignation &amp; Référence</th>
              <th align="center" width="15%" style="padding:6px 6px;border:1px solid #000000;font-size:12px;font-weight:700;color:#000000;">PU/HT</th>
              <th align="center" width="15%" style="padding:6px 6px;border:1px solid #000000;font-size:12px;font-weight:700;color:#000000;">PT/HT</th>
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
      <td style="padding:14px 0 4px 0;font-size:12px;color:#000000;line-height:1.5;">
        <strong>Remarques / Précisions :</strong><br/>
        ${escapeHtml(input.notes).replace(/\n/g, "<br/>")}
      </td>
    </tr>`
        : ""
    }

    ${
      input.attachmentName
        ? `
    <tr>
      <td style="padding:10px 0 0 0;font-size:12px;color:#000000;">
        <strong>Pièce jointe :</strong> ${escapeHtml(input.attachmentName)} (disponible dans l'espace d'administration)
      </td>
    </tr>`
        : ""
    }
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
