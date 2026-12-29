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
        delay: "Disponible",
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
      delay:
        it.delay && it.delay.toUpperCase() === "DISPO"
          ? "Disponible"
          : it.delay && it.delay.toLowerCase().startsWith("sur cmd")
          ? "Sur commande"
          : it.delay || (inStock ? "Disponible" : "Non dispo"),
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
      const rawDelay = item.delay || (isUnavailable ? "Non dispo" : "Disponible");
      const delayLabel =
        rawDelay.toUpperCase() === "DISPO"
          ? "Disponible"
          : rawDelay.toLowerCase().startsWith("sur cmd")
          ? "Sur commande"
          : rawDelay;
      const delayColor = isUnavailable ? "#DC2626" : "#000000";

      return `
        <tr>
          <td align="center" valign="middle" style="border-left:1.5px solid #000000;border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 6px;font-weight:700;font-size:12px;color:#000000;">${idx + 1}</td>
          <td align="center" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 6px;font-family:Calibri,Arial,sans-serif;font-size:11px;color:#000000;">${escapeHtml(item.code || "—")}</td>
          <td align="left" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 10px;font-size:12px;color:#000000;line-height:1.4;">${escapeHtml(item.designation)}</td>
          <td align="center" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 6px;font-size:11px;color:#000000;">${escapeHtml(item.emb || "U")}</td>
          <td align="center" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 6px;font-weight:700;font-size:12px;color:#000000;">${qty}</td>
          <td align="right" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 8px;font-size:12px;color:#000000;white-space:nowrap;">${!isUnavailable && unit !== null ? formatMad(unit) : ""}</td>
          <td align="right" valign="middle" style="border-right:1px solid #000000;border-bottom:1px solid #000000;padding:10px 8px;font-weight:700;font-size:12px;color:#000000;white-space:nowrap;">${lineTotal !== null ? formatMad(lineTotal) : "0,00"}</td>
          <td align="center" valign="middle" style="border-right:1.5px solid #000000;border-bottom:1px solid #000000;padding:10px 6px;font-weight:700;font-size:11px;color:${delayColor};">${escapeHtml(delayLabel)}</td>
        </tr>`;
    })
    .join("");

  // Extend vertical grid lines down on printed A4 quotes to match the official ROBOLAB letterhead proportions
  const fillerHeight = Math.max(0, 290 - input.items.length * 46);
  const fillerRowHtml =
    options?.forPrint && fillerHeight > 20
      ? `
        <tr style="height:${fillerHeight}px;">
          <td style="border-left:1.5px solid #000000;border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
          <td style="border-right:1.5px solid #000000;border-bottom:1.5px solid #000000;font-size:0;line-height:0;">&nbsp;</td>
        </tr>`
      : "";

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
        <td style="padding:10px 26px 0 26px;">
          <div style="border-left:3px solid #85CE06;padding:6px 10px;font-size:11px;color:#191A18;">
            <strong style="color:#000000;">Notes / Précisions client :</strong><br/>
            ${escapeHtml(input.notes).replace(/\n/g, "<br/>")}
          </div>
        </td>
      </tr>`
    : "";

  const topHeaderHtml = options?.forPrint
    ? `
    <!-- TOP EXACT LETTERHEAD WAVE (#85CE06 lime green over #191A18 black) -->
    <tr>
      <td style="padding:0;position:relative;background:#FFFFFF;">
        <div style="position:relative;width:100%;height:118px;overflow:hidden;">
          <svg viewBox="0 0 800 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;display:block;">
            <!-- Lower deep black curve (#191A18) -->
            <path d="M 195,97 C 325,86 415,52 520,38 C 605,27 695,25 800,25 L 800,35 C 695,35 605,37 520,47 C 415,59 325,90 195,98 Z" fill="#191A18" />
            <!-- Upper electric lime green curve (#85CE06) -->
            <path d="M 28,99 C 225,96 355,62 505,33 C 600,16 690,15 800,15 L 800,25 C 690,25 600,27 505,42 C 355,69 225,98 28,100 Z" fill="#85CE06" />
          </svg>
          <div style="position:relative;z-index:2;padding:22px 0 0 46px;">
            <img src="${logoSrc}" alt="ROBOLAB TECHNOLOGY" width="200" style="display:block;max-width:200px;height:auto;border:0;" />
          </div>
        </div>
      </td>
    </tr>`
    : `
    <!-- TOP GREEN & BLACK LETTERHEAD BAR (Email fallback) -->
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
      <td style="padding:22px 26px 14px 26px;border-bottom:3px solid #85CE06;">
        <img src="${logoSrc}" alt="ROBOLAB TECHNOLOGY" width="205" style="display:block;max-width:205px;height:auto;border:0;" />
      </td>
    </tr>`;

  const bottomWaveHtml = options?.forPrint
    ? `
    <!-- BOTTOM EXACT ASYMMETRIC SWOOSH (#191A18 black over #85CE06 lime green) -->
    <tr>
      <td style="padding:0;background:#FFFFFF;">
        <svg viewBox="0 0 800 46" preserveAspectRatio="none" style="width:100%;height:40px;display:block;">
          <!-- Upper deep black swoosh (#191A18) -->
          <path d="M 18,38 C 190,22 405,6 565,6 C 655,6 705,18 776,43 C 702,22 652,14 565,14 C 405,14 190,30 18,41 Z" fill="#191A18" />
          <!-- Lower electric lime green swoosh (#85CE06) -->
          <path d="M 18,41 C 190,30 405,14 565,14 C 652,14 702,22 776,43 C 702,28 650,24 565,24 C 405,24 190,36 18,44 Z" fill="#85CE06" />
        </svg>
      </td>
    </tr>`
    : `
    <tr>
      <td style="padding:0;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td style="height:5px;background-color:#191A18;width:45%;"></td>
            <td style="height:5px;background-color:#85CE06;width:55%;"></td>
          </tr>
        </table>
      </td>
    </tr>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DEVIS N° ${escapeHtml(input.quoteReference)} - ROBOLAB TECHNOLOGY</title>
  ${
    options?.forPrint
      ? `<style>
          @page { size: A4 portrait; margin: 8mm; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-sizing: border-box; }
          body { margin: 0; padding: 18px; background: #EEF2F6; }
          .quote-sheet {
            max-width: 794px;
            min-height: 1122px;
            margin: 0 auto;
            background: #FFFFFF;
            border: 1px solid #CBD5E1;
            box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          @media print {
            .no-print { display: none !important; }
            body { background: #FFFFFF !important; padding: 0 !important; }
            .quote-sheet { border: none !important; box-shadow: none !important; max-width: 100% !important; min-height: 280mm !important; }
          }
        </style>`
      : ""
  }
</head>
<body style="margin:0;padding:16px;background-color:#EEF2F6;font-family:Calibri,Arial,Helvetica,sans-serif;color:#000000;">
  ${options?.forPrint ? `<div class="quote-sheet">` : ""}
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="${options?.forPrint ? "width:100%;flex:1;" : "max-width:794px;margin:0 auto;background-color:#FFFFFF;border:1px solid #CBD5E1;"}">
    ${topHeaderHtml}

    <!-- DEVIS TITLE + CLIENT BOX + DATE -->
    <tr>
      <td style="padding:18px 26px 4px 26px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td valign="top" width="44%">
              <div style="font-size:15px;font-weight:800;color:#418C0E;margin-bottom:5px;letter-spacing:0.2px;">
                DEVIS N° : <span style="color:#000000;">${escapeHtml(input.quoteReference)}</span>
              </div>
              <div style="font-size:11px;font-weight:700;color:#000000;margin-bottom:8px;">
                N° ICE : 002114476000050
              </div>

              <!-- Boxed Client Info -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1.5px solid #000000;margin-bottom:6px;">
                <tr>
                  <td style="padding:5px 8px;font-size:11.5px;line-height:1.45;color:#000000;">
                    <strong>ICE Client :</strong> ${escapeHtml(input.clientIce || "")}<br/>
                    <strong>A l'attention de :</strong> ${escapeHtml(attentionLabel)}
                    ${contactLine ? `<br/><span style="font-size:10px;color:#334155;">${contactLine}</span>` : ""}
                  </td>
                </tr>
              </table>

              <!-- Boxed Payment Mode -->
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1.5px solid #000000;">
                <tr>
                  <td style="padding:4px 8px;font-size:11.5px;color:#000000;">
                    <strong>Mode de réglement :</strong> ${escapeHtml(paymentMethod)}
                  </td>
                </tr>
              </table>
            </td>

            <td valign="bottom" align="center" width="56%" style="padding-left:40px;padding-bottom:1px;">
              <div style="font-size:11.5px;font-weight:700;color:#000000;">
                Casablanca, le ${dateStr}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- 8-COLUMN OFFICIAL QUOTE TABLE -->
    <tr>
      <td style="padding:2px 26px 0 26px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1.5px solid #000000;">
          <thead>
            <tr style="background-color:#E2EFDA;">
              <th align="center" width="5%" style="border:1.5px solid #000000;border-right:1px solid #000000;padding:7px 4px;font-size:11px;font-weight:800;color:#000000;">Art</th>
              <th align="center" width="11%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 5px;font-size:11px;font-weight:800;color:#000000;">code</th>
              <th align="center" width="38%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 8px;font-size:11px;font-weight:800;color:#000000;">Désignation</th>
              <th align="center" width="7%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 4px;font-size:11px;font-weight:800;color:#000000;">Emb</th>
              <th align="center" width="6%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 4px;font-size:11px;font-weight:800;color:#000000;">Qté</th>
              <th align="center" width="11%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 4px;font-size:10.5px;font-weight:800;color:#000000;line-height:1.2;">Prix U HT en<br/>DH</th>
              <th align="center" width="11%" style="border-top:1.5px solid #000000;border-bottom:1.5px solid #000000;border-right:1px solid #000000;padding:7px 4px;font-size:10.5px;font-weight:800;color:#000000;line-height:1.2;">Prix T HT en<br/>DH</th>
              <th align="center" width="11%" style="border:1.5px solid #000000;border-left:none;padding:7px 4px;font-size:11px;font-weight:800;color:#000000;">Délai</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
            ${fillerRowHtml}
          </tbody>
        </table>
      </td>
    </tr>

    <!-- TOTALS BLOCK (MATCHING OFFICIAL ALIGNMENT & PURE BLACK BOLD TEXT) -->
    <tr>
      <td style="padding:4px 26px 0 26px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
          <tr>
            <td width="48%"></td>
            <td width="41%">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:11.5px;color:#000000;">
                <tr>
                  <td align="center" style="padding:3px 6px;font-weight:700;">Montant total HT (Dh)</td>
                  <td align="center" style="padding:3px 6px;font-weight:700;white-space:nowrap;width:95px;">${formatMad(totalHt)}</td>
                </tr>
                <tr>
                  <td align="center" style="padding:3px 6px;font-weight:700;">T.V.A 20%</td>
                  <td align="center" style="padding:3px 6px;font-weight:700;white-space:nowrap;">${formatMad(tva)}</td>
                </tr>
                <tr>
                  <td colspan="2" style="border-top:1.5px solid #000000;height:6px;font-size:0;line-height:0;">&nbsp;</td>
                </tr>
                <tr>
                  <td align="center" style="padding:3px 6px;font-weight:800;font-size:12px;color:#000000;">Montant total TTC (Dh)</td>
                  <td align="center" style="padding:3px 6px;font-weight:800;font-size:12px;color:#000000;white-space:nowrap;">${formatMad(totalTtc)}</td>
                </tr>
              </table>
            </td>
            <td width="11%"></td>
          </tr>
        </table>
      </td>
    </tr>

    ${notesBlock}

    <!-- CONDITIONS COMMERCIALES -->
    <tr>
      <td style="padding:14px 26px 18px 26px;font-size:11.5px;color:#000000;line-height:1.55;">
        <div style="color:#00B050;font-style:italic;font-weight:700;text-decoration:underline;margin-bottom:8px;">
          *Conditions commerciales
        </div>
        <div style="padding-left:64px;font-size:11.5px;">
          <div style="margin-bottom:5px;">Validité de l'offre : 1 mois</div>
          <div style="margin-bottom:6px;">Modalités de Paiement : ${escapeHtml(paymentMethod)}</div>
          <div style="margin-bottom:6px;">
            Nous vous souhaitons bonne réception, et restons à votre entière disposition pour tout renseignement complémentaire.
          </div>
          <div>
            Nous vous prions de croire, Monsieur, à l'expression de nos meilleures salutations.
          </div>
        </div>
      </td>
    </tr>
  </table>

  <!-- OFFICIAL SWOOSH + LEGAL FOOTER (Anchored to bottom of A4 sheet) -->
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="${options?.forPrint ? "width:100%;" : "max-width:794px;margin:0 auto;background-color:#FFFFFF;border-left:1px solid #CBD5E1;border-right:1px solid #CBD5E1;border-bottom:1px solid #CBD5E1;"}">
    ${bottomWaveHtml}
    <tr>
      <td align="center" style="padding:0 18px 14px 18px;font-size:10px;font-weight:700;color:#000000;line-height:1.38;background-color:#FFFFFF;">
        Siege Social: RES AL FATH 217 BD BRAHIM ROUDANI PROLONGE, 1er Etage N°3 - Casablanca<br/>
        IF: 26080999 / CNSS: 2311997 / ICE: 002114476000050 / RC: 408881 / TP: 34700511<br/>
        Email: robolab_tech@outlook.fr / RIB (Banque Populaire): 190 780 2121112715490002 97 / Tel: 06.66.69.51.46-06.67.78.60.79
      </td>
    </tr>
  </table>
  ${options?.forPrint ? `</div>` : ""}
</body>
</html>`;
}
