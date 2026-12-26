export interface QuoteTemplateItem {
  code?: string;
  designation: string;
  emb?: string;
  quantity: number;
  unitPriceHt?: number | null;
  available?: boolean;
  delay?: string;
}

export interface QuoteTemplateInput {
  quoteReference: string;
  clientIce?: string;
  attentionTo?: string;
  company?: string;
  phone?: string;
  email?: string;
  city?: string;
  paymentMethod?: string;
  date?: Date | string;
  items: QuoteTemplateItem[];
  notes?: string;
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function parseNumericPrice(raw: unknown): number | null {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  if (typeof raw !== "string") return null;
  const cleaned = raw
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function formatMad(amount: number): string {
  return amount
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function formatDateFr(dateInput?: Date | string): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const dd = String(safe.getDate()).padStart(2, "0");
  const mm = String(safe.getMonth() + 1).padStart(2, "0");
  const yyyy = safe.getFullYear();
  return `${dd} / ${mm} / ${yyyy}`;
}

interface RawQuoteItemLike {
  product?: {
    name?: string;
    brand?: string;
    reference?: string;
    price?: string | number;
    inStock?: boolean;
  };
  name?: string;
  reference?: string;
  selectedVariant?: string;
  emb?: string;
  quantity?: number | string;
  unitPriceHt?: number | string | null;
  price?: string | number;
  available?: boolean;
  delay?: string;
}

export function normalizeQuoteItems(rawItems: unknown[]): QuoteTemplateItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return [
      {
        code: "—",
        designation: "Demande via cahier des charges / catalogue général",
        emb: "U",
        quantity: 1,
        unitPriceHt: null,
        available: true,
        delay: "DISPO",
      },
    ];
  }

  return rawItems.map((raw) => {
    const it = (raw ?? {}) as RawQuoteItemLike;
    const prod = it.product || it;
    const baseName = prod?.name || it.name || "Équipement de laboratoire";
    const brand = it.product?.brand ? ` (${it.product.brand})` : "";
    const variant = it.selectedVariant ? ` — ${it.selectedVariant}` : "";
    const inStock =
      it.available !== undefined ? it.available : it.product?.inStock !== false;
    const rawUnit =
      it.unitPriceHt !== undefined
        ? it.unitPriceHt
        : prod?.price ?? it.price;

    return {
      code: prod?.reference || it.reference || "—",
      designation: `${baseName}${brand}${variant}`,
      emb: it.emb || "U",
      quantity: Math.max(1, Number(it.quantity) || 1),
      unitPriceHt: parseNumericPrice(rawUnit),
      available: inStock,
      delay: it.delay || (inStock ? "DISPO" : "Non dispo"),
    };
  });
}

/**
 * Generates an Outlook-compatible (table-based, inline CSS) official ROBOLAB quote HTML
 * matching the official ROBOLAB TECHNOLOGY letterhead, 8-column table, totals, conditions & footer.
 */
export function buildRobolabQuoteHtml(
  input: QuoteTemplateInput,
  options?: { logoSrc?: string; forPrint?: boolean }
): string {
  const logoSrc = options?.logoSrc || "cid:robolab-logo";
  const dateStr = formatDateFr(input.date);
  const paymentMethod = input.paymentMethod || "Virement";
  const attentionLabel = [input.attentionTo, input.company]
    .filter(Boolean)
    .join(" — ") || "Service achat";

  let totalHt = 0;
  let hasAnyPrice = false;

  const rowsHtml = input.items
    .map((item, idx) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const isUnavailable = item.available === false || (item.delay || "").toLowerCase().includes("non dispo");
      const unit = item.unitPriceHt ?? null;
      const lineTotal = !isUnavailable && unit !== null ? unit * qty : null;
      if (lineTotal !== null) {
        totalHt += lineTotal;
        hasAnyPrice = true;
      }
      const delayLabel = item.delay || (isUnavailable ? "Non dispo" : "DISPO");
      const delayColor = isUnavailable
        ? "#DC2626"
        : delayLabel.toUpperCase() === "DISPO"
        ? "#3F6212"
        : "#B45309";

      return `
        <tr>
          <td align="center" style="border:1px solid #111827;padding:8px 6px;font-weight:700;font-size:12px;color:#111827;">${idx + 1}</td>
          <td align="center" style="border:1px solid #111827;padding:8px 6px;font-family:Consolas,monospace;font-size:11px;color:#111827;">${escapeHtml(item.code || "—")}</td>
          <td align="left" style="border:1px solid #111827;padding:8px 10px;font-size:12px;color:#111827;line-height:1.4;">${escapeHtml(item.designation)}</td>
          <td align="center" style="border:1px solid #111827;padding:8px 6px;font-size:11px;color:#111827;">${escapeHtml(item.emb || "U")}</td>
          <td align="center" style="border:1px solid #111827;padding:8px 6px;font-weight:700;font-size:12px;color:#111827;">${qty}</td>
          <td align="right" style="border:1px solid #111827;padding:8px 8px;font-size:12px;color:#111827;white-space:nowrap;">${!isUnavailable && unit !== null ? formatMad(unit) : "—"}</td>
          <td align="right" style="border:1px solid #111827;padding:8px 8px;font-weight:700;font-size:12px;color:#111827;white-space:nowrap;">${lineTotal !== null ? formatMad(lineTotal) : "—"}</td>
          <td align="center" style="border:1px solid #111827;padding:8px 6px;font-weight:700;font-size:11px;color:${delayColor};">${escapeHtml(delayLabel)}</td>
        </tr>`;
    })
    .join("");

  const tva = hasAnyPrice ? totalHt * 0.2 : 0;
  const totalTtc = hasAnyPrice ? totalHt + tva : 0;

  const contactLine = [
    input.phone ? `Tél : ${escapeHtml(input.phone)}` : "",
    input.email ? `Email : ${escapeHtml(input.email)}` : "",
    input.city ? `Ville : ${escapeHtml(input.city)}` : "",
  ]
    .filter(Boolean)
    .join(" &nbsp;|&nbsp; ");

  const notesBlock = input.notes
    ? `
      <tr>
        <td style="padding:12px 24px 0 24px;">
          <div style="background-color:#F8FAFC;border-left:3px solid #65A30D;padding:10px 12px;font-size:11px;color:#334155;">
            <strong style="color:#111827;">Notes / Précisions client :</strong><br/>
            ${escapeHtml(input.notes).replace(/\n/g, "<br/>")}
          </div>
        </td>
      </tr>`
    : "";

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DEVIS N° ${escapeHtml(input.quoteReference)} - ROBOLAB TECHNOLOGY</title>
  ${
    options?.forPrint
      ? `<style>
          @page { size: A4; margin: 12mm; }
          @media print { .no-print { display: none !important; } body { background: #ffffff !important; padding: 0 !important; } }
        </style>`
      : ""
  }
</head>
<body style="margin:0;padding:16px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#111827;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:780px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;">
    <!-- TOP GREEN & DARK LETTERHEAD BAR -->
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="height:6px;background-color:#65A30D;width:55%;"></td>
            <td style="height:6px;background-color:#111827;width:45%;"></td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- HEADER LOGO + BRAND ACCENT -->
    <tr>
      <td style="padding:20px 24px 12px 24px;border-bottom:3px solid #65A30D;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td align="left" valign="middle">
              <img src="${logoSrc}" alt="ROBOLAB TECHNOLOGY" width="190" style="display:block;max-width:190px;height:auto;border:0;" />
            </td>
            <td align="right" valign="bottom" style="font-size:11px;color:#475569;line-height:1.4;">
              <strong style="color:#4D7C0F;font-size:13px;letter-spacing:0.5px;">ROBOLAB TECHNOLOGY</strong><br/>
              Équipements &amp; Solutions de Laboratoire<br/>
              Casablanca — Maroc
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- DEVIS TITLE + CLIENT BOX + DATE -->
    <tr>
      <td style="padding:18px 24px 8px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td valign="top" width="58%">
              <div style="font-size:15px;font-weight:800;color:#4D7C0F;margin-bottom:4px;">
                DEVIS N° : <span style="color:#111827;">${escapeHtml(input.quoteReference)}</span>
              </div>
              <div style="font-size:11px;font-weight:700;color:#111827;margin-bottom:10px;">
                N° ICE : 002114476000050
              </div>

              <!-- Boxed Client Info -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1.5px solid #111827;margin-bottom:8px;">
                <tr>
                  <td style="padding:7px 10px;font-size:12px;line-height:1.55;color:#111827;">
                    <strong>ICE Client :</strong> ${escapeHtml(input.clientIce || "—")}<br/>
                    <strong>A l'attention de :</strong> ${escapeHtml(attentionLabel)}
                    ${contactLine ? `<br/><span style="font-size:11px;color:#475569;">${contactLine}</span>` : ""}
                  </td>
                </tr>
              </table>

              <!-- Boxed Payment Mode -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1.5px solid #111827;">
                <tr>
                  <td style="padding:5px 10px;font-size:12px;color:#111827;">
                    <strong>Mode de réglement :</strong> ${escapeHtml(paymentMethod)}
                  </td>
                </tr>
              </table>
            </td>

            <td valign="bottom" align="right" width="42%" style="padding-left:16px;padding-bottom:2px;">
              <div style="font-size:12px;font-weight:700;color:#111827;">
                Casablanca, le ${dateStr}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- 8-COLUMN OFFICIAL QUOTE TABLE -->
    <tr>
      <td style="padding:8px 24px 0 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1.5px solid #111827;">
          <thead>
            <tr style="background-color:#E2EFDA;">
              <th align="center" width="5%" style="border:1px solid #111827;padding:7px 4px;font-size:11px;font-weight:800;color:#111827;">Art</th>
              <th align="center" width="13%" style="border:1px solid #111827;padding:7px 5px;font-size:11px;font-weight:800;color:#111827;">code</th>
              <th align="center" width="36%" style="border:1px solid #111827;padding:7px 8px;font-size:11px;font-weight:800;color:#111827;">Désignation</th>
              <th align="center" width="7%" style="border:1px solid #111827;padding:7px 4px;font-size:11px;font-weight:800;color:#111827;">Emb</th>
              <th align="center" width="6%" style="border:1px solid #111827;padding:7px 4px;font-size:11px;font-weight:800;color:#111827;">Qté</th>
              <th align="center" width="11%" style="border:1px solid #111827;padding:7px 5px;font-size:11px;font-weight:800;color:#111827;">Prix U HT en DH</th>
              <th align="center" width="12%" style="border:1px solid #111827;padding:7px 5px;font-size:11px;font-weight:800;color:#111827;">Prix T HT en DH</th>
              <th align="center" width="10%" style="border:1px solid #111827;padding:7px 4px;font-size:11px;font-weight:800;color:#111827;">Délai</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </td>
    </tr>

    <!-- TOTALS BLOCK (RIGHT ALIGNED) -->
    <tr>
      <td style="padding:10px 24px 0 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td width="52%"></td>
            <td width="48%">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:12px;color:#111827;">
                <tr>
                  <td align="left" style="padding:4px 8px;font-weight:700;">Montant total HT (Dh)</td>
                  <td align="right" style="padding:4px 8px;font-weight:700;white-space:nowrap;">${formatMad(totalHt)}</td>
                </tr>
                <tr>
                  <td align="left" style="padding:4px 8px;font-weight:700;">T.V.A 20%</td>
                  <td align="right" style="padding:4px 8px;font-weight:700;white-space:nowrap;">${formatMad(tva)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="border-top:1.5px solid #111827;height:4px;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
                <tr style="background-color:#F8FAFC;">
                  <td align="left" style="padding:6px 8px;font-weight:800;font-size:13px;">Montant total TTC (Dh)</td>
                  <td align="right" style="padding:6px 8px;font-weight:800;font-size:13px;color:#3F6212;white-space:nowrap;">${formatMad(totalTtc)}</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    ${notesBlock}

    <!-- CONDITIONS COMMERCIALES -->
    <tr>
      <td style="padding:18px 24px 24px 24px;font-size:12px;color:#111827;line-height:1.6;">
        <div style="color:#4D7C0F;font-style:italic;font-weight:700;text-decoration:underline;margin-bottom:8px;">
          *Conditions commerciales
        </div>
        <div style="padding-left:24px;">
          <div><strong>Validité de l'offre :</strong> 1 mois</div>
          <div><strong>Modalités de Paiement :</strong> ${escapeHtml(paymentMethod)}</div>
          <div style="margin-top:8px;">
            Nous vous souhaitons bonne réception, et restons à votre entière disposition pour tout renseignement complémentaire.
          </div>
          <div style="margin-top:6px;">
            Nous vous prions de croire, Monsieur, à l'expression de nos meilleures salutations.
          </div>
        </div>
      </td>
    </tr>

    <!-- OFFICIAL LEGAL FOOTER -->
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="height:5px;background-color:#111827;width:45%;"></td>
            <td style="height:5px;background-color:#65A30D;width:55%;"></td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding:12px 18px 16px 18px;font-size:10px;font-weight:700;color:#111827;line-height:1.55;background-color:#FFFFFF;">
        Siege Social: RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca<br/>
        IF: 26080999 / CNSS: 2311997 / ICE: 002114476000050 / RC: 408881 / TP: 34700511<br/>
        Email: robolab_tech@outlook.fr / RIB (Banque Populaire): 190 780 2121112715490002 97 / Tel: 06.66.69.51.46-06.67.78.60.79
      </td>
    </tr>
  </table>
</body>
</html>`;
}
