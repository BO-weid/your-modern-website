import { CERT_LOGO_DATA_URL } from "./certificateAssets";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProformaEcheance {
  libelle: string;
  /** YYYY-MM-DD ou null */
  date: string | null;
  montantCents: number | null;
}

export interface ProformaData {
  /** Destinataire (l'étudiant) */
  clientName: string;
  clientAddress: string;
  clientPostalCode: string;
  clientCity: string;
  clientEmail: string;
  /** Ligne de facturation */
  designation: string;
  description: string;
  montantCents: number;
  /** Année scolaire, ex. "2026/2027" */
  academicYear: string;
  /** Échéancier prévisionnel (vide = non affiché) */
  echeances: ProformaEcheance[];
  /** Date d'émission formatée, ex. "10 août 2026" */
  issueDateFr: string;
  /** Pour le nom de fichier */
  lastName: string;
  firstName: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const formatEuroCents = (cents: number | null): string =>
  cents == null
    ? "—"
    : `${(cents / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

const formatDateFr = (iso: string | null): string => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

// ─── HTML ─────────────────────────────────────────────────────────────────────

const th = (label: string, align = "left"): string =>
  `<th style="padding:7px 10px;background:#f1f5f9;border-bottom:1px solid #cbd5e1;font-weight:600;text-align:${align};white-space:nowrap">${label}</th>`;

const td = (value: string, align = "left"): string =>
  `<td style="padding:7px 10px;border-bottom:1px solid #e2e8f0;text-align:${align}">${value}</td>`;

export const buildProformaHTML = (d: ProformaData): string => {
  const totalEcheancesCents = d.echeances.reduce((sum, e) => sum + (e.montantCents ?? 0), 0);

  const echeancierSection =
    d.echeances.length === 0
      ? ""
      : `
  <div style="margin-top:22px">
    <div style="font-size:12px;font-weight:700;margin-bottom:6px">Échéancier prévisionnel de règlement</div>
    <table style="width:100%;border-collapse:collapse;font-size:10.5px">
      <tr>${th("Échéance")}${th("Date", "center")}${th("Montant", "right")}</tr>
      ${d.echeances
        .map(
          (e) =>
            `<tr>${td(esc(e.libelle || "—"))}${td(formatDateFr(e.date), "center")}${td(formatEuroCents(e.montantCents), "right")}</tr>`,
        )
        .join("")}
      <tr>
        <td style="padding:7px 10px;font-weight:700" colspan="2">Total</td>
        <td style="padding:7px 10px;font-weight:700;text-align:right">${formatEuroCents(totalEcheancesCents)}</td>
      </tr>
    </table>
    <div style="font-size:9px;color:#475569;margin-top:5px">
      Échéancier communiqué à titre indicatif&nbsp;: les factures correspondant à chaque échéance seront émises et adressées
      par l'établissement conformément aux modalités prévues lors de l'inscription.
    </div>
  </div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Facture pro forma</title>
<style>
  @page { size: A4; margin: 0; }
  html, body { margin: 0; padding: 0; }
  body { padding: 14mm 16mm; box-sizing: border-box; font-family: 'Helvetica Neue', Arial, sans-serif; color: #0f172a; font-size: 11px; line-height: 1.5; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
</style>
</head>
<body>

  <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px">
    <img src="${CERT_LOGO_DATA_URL}" alt="WeiD" style="height:52px" />
    <div style="text-align:right">
      <div style="font-size:19px;font-weight:800;letter-spacing:0.5px">FACTURE PRO FORMA</div>
      <div style="font-size:11px;color:#334155;margin-top:2px">Frais de scolarité — Année scolaire ${esc(d.academicYear)}</div>
      <div style="font-size:10.5px;color:#334155;margin-top:6px">Date d'émission&nbsp;: ${esc(d.issueDateFr)}</div>
    </div>
  </div>

  <div style="border:1px solid #f59e0b;background:#fffbeb;border-radius:4px;padding:9px 12px;font-size:9.5px;color:#78350f;margin-bottom:18px">
    <strong>Document établi à titre informatif.</strong> La présente facture pro forma ne constitue pas une facture au sens
    comptable et fiscal et ne vaut pas demande de paiement. Les factures définitives seront émises par l'établissement
    conformément à l'échéancier de règlement des frais de scolarité.
  </div>

  <div style="display:flex;gap:24px;margin-bottom:18px">
    <div style="flex:1">
      <div style="font-size:9.5px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Émetteur</div>
      <div style="font-weight:700">WEID</div>
      <div>Établissement d'enseignement supérieur privé</div>
      <div>67 avenue Raymond Poincaré</div>
      <div>75116 Paris - France</div>
      <div>compta@weid.one</div>
      <div>+33 6 52 50 45 69</div>
    </div>
    <div style="flex:1">
      <div style="font-size:9.5px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Destinataire</div>
      <div style="font-weight:700">${esc(d.clientName)}</div>
      ${d.clientAddress ? `<div>${esc(d.clientAddress)}</div>` : ""}
      ${d.clientPostalCode || d.clientCity ? `<div>${esc(`${d.clientPostalCode} ${d.clientCity}`.trim())} - France</div>` : ""}
      ${d.clientEmail ? `<div>${esc(d.clientEmail)}</div>` : ""}
    </div>
  </div>

  <table style="width:100%;border-collapse:collapse;font-size:10.5px">
    <tr>${th("Désignation")}${th("Qté", "center")}${th("Prix u. HT", "right")}${th("TVA (%)", "center")}${th("Total HT", "right")}</tr>
    <tr>
      <td style="padding:7px 10px;border-bottom:1px solid #e2e8f0">
        <div style="font-weight:600">${esc(d.designation)}</div>
        ${d.description ? `<div style="color:#475569;font-size:9.5px;margin-top:3px">${esc(d.description)}</div>` : ""}
      </td>
      ${td("1 unité", "center")}${td(formatEuroCents(d.montantCents), "right")}${td("Aucune", "center")}${td(formatEuroCents(d.montantCents), "right")}
    </tr>
  </table>

  <div style="display:flex;justify-content:flex-end;margin-top:14px">
    <table style="border-collapse:collapse;font-size:10.5px;min-width:230px">
      <tr>${td("Total HT")}${td(formatEuroCents(d.montantCents), "right")}</tr>
      <tr>${td("Total TVA")}${td(formatEuroCents(0), "right")}</tr>
      <tr>
        <td style="padding:7px 10px;font-weight:800;background:#f1f5f9">Total TTC</td>
        <td style="padding:7px 10px;font-weight:800;background:#f1f5f9;text-align:right">${formatEuroCents(d.montantCents)}</td>
      </tr>
    </table>
  </div>

  ${echeancierSection}

  <div style="margin-top:26px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:8.5px;color:#64748b;text-align:center">
    <div>Exonération de TVA, article 261-4-4° du code général des impôts (CGI)</div>
    <div style="margin-top:2px">WEID | SAS, société par actions simplifiée au capital social de 1 277,00 € | N° SIREN 914.277.355 | N° de TVA FR34914277355</div>
  </div>

</body>
</html>`;
};

// ─── Export principal ─────────────────────────────────────────────────────────

/**
 * Génère la facture pro forma en ouvrant la boîte de dialogue d'impression du
 * navigateur (l'utilisateur choisit « Enregistrer au format PDF »). Même
 * mécanique que le générateur de certificats : iframe caché pour éviter les
 * blocages de popups.
 */
export const generateProformaPDF = async (data: ProformaData): Promise<void> => {
  const filename = `Facture_proforma_${data.academicYear.replace("/", "_")}_${data.lastName}_${data.firstName}`;
  const html = buildProformaHTML(data).replace(/<title>[^<]*<\/title>/, `<title>${filename}</title>`);

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  iframe.setAttribute("aria-hidden", "true");
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    throw new Error("Impossible de générer la facture pro forma.");
  }

  doc.open();
  doc.write(html);
  doc.close();

  const previousTitle = document.title;
  document.title = filename;

  await new Promise<void>((resolve) => {
    const triggerPrint = () => {
      try {
        const win = iframe.contentWindow!;
        win.focus();
        win.print();
      } catch (e) {
        console.error("Print error", e);
      }
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
        document.title = previousTitle;
        resolve();
      }, 1500);
    };

    if (iframe.contentWindow?.document.readyState === "complete") {
      setTimeout(triggerPrint, 300);
    } else {
      iframe.onload = () => setTimeout(triggerPrint, 300);
      setTimeout(triggerPrint, 1200);
    }
  });
};
