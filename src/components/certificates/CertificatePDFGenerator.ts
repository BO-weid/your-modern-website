import { CERT_LOGO_DATA_URL, CERT_SIGNATURE_DATA_URL } from "./certificateAssets";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CertificateVariant = "scolarite" | "inscription";

export interface CertificateData {
  /** "scolarite" : année en cours — "inscription" : inscription pour l'année suivante */
  variant: CertificateVariant;
  civility: string; // "Monsieur" | "Madame"
  firstName: string;
  lastName: string;
  /** Date de naissance affichée telle quelle (ex. "06/11/2006") */
  birthDate: string;
  birthPlace: string;
  /** Libellé du programme, ex. "Bachelor en Management de WeiD School Talents" */
  programFr: string;
  programEn: string;
  /** Année académique, ex. "2026/2027" */
  academicYear: string;
  /** Ville d'édition, ex. "Paris" */
  city: string;
  /** Date d'édition formatée, ex. "16 juillet 2026" / "July 16, 2026" */
  dateFr: string;
  dateEn: string;
  signatoryName: string; // "David COLLE"
  signatoryTitleFr: string; // "Président et Doyen de WeiD"
  signatoryTitleEn: string; // "Dean and President of WeiD"
}

export const civilityToEnglish = (civility: string): string => {
  const c = civility.trim().toLowerCase();
  if (c.startsWith("mme") || c.startsWith("mad")) return "Ms";
  return "Mr";
};

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ─── HTML ─────────────────────────────────────────────────────────────────────

const studentTable = (headers: string[], values: string[]): string => `
  <table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:10.5px">
    <tr>${headers.map((h) => `<th style="border:1px solid #1e293b;padding:6px 8px;background:#f1f5f9;font-weight:700;text-align:center">${esc(h)}</th>`).join("")}</tr>
    <tr>${values.map((v) => `<td style="border:1px solid #1e293b;padding:6px 8px;text-align:center">${esc(v)}</td>`).join("")}</tr>
  </table>`;

export const buildCertificateHTML = (d: CertificateData): string => {
  const civEn = civilityToEnglish(d.civility);
  const isInscription = d.variant === "inscription";

  const titleFr = isInscription ? "CERTIFICAT D'INSCRIPTION" : "CERTIFICAT DE SCOLARITÉ";
  const titleEn = isInscription ? "CERTIFICATE OF ENROLLMENT" : "ACADEMIC CERTIFICATE";

  const sentenceFr = isInscription
    ? `est inscrit(e) à WeiD pour l'année scolaire à venir au programme : <strong>${esc(d.programFr)} – Année Académique ${esc(d.academicYear)}</strong>.`
    : `est inscrit(e) à WeiD pour la présente année scolaire au programme : <strong>${esc(d.programFr)} – Année Académique ${esc(d.academicYear)}</strong>.`;

  const sentenceEn = isInscription
    ? `is enrolled at WeiD for the upcoming academic year in the program: <strong>${esc(d.programEn)} – Academic Year ${esc(d.academicYear)}</strong>.`
    : `is enrolled for the current academic year at WeiD in the program: <strong>${esc(d.programEn)} – Academic Year ${esc(d.academicYear)}</strong>.`;

  const sectionTitle = (label: string) =>
    `<div style="font-size:10px;font-style:italic;text-decoration:underline;margin-bottom:10px">${label}</div>`;

  const heading = (title: string, subtitle: string) => `
    <div style="text-align:center;margin-bottom:12px">
      <div style="font-size:15px;font-weight:700;letter-spacing:0.5px">${title}</div>
      <div style="font-size:10px;margin-top:2px">${subtitle}</div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Certificat</title>
<style>
  @page { size: A4; margin: 0; }
  html, body { margin: 0; padding: 0; }
  body { padding: 14mm 16mm; box-sizing: border-box; font-family: 'Times New Roman', Georgia, serif; color: #0f172a; font-size: 11px; line-height: 1.55; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  p { margin: 8px 0; }
</style>
</head>
<body>
  <div style="margin-bottom:14px">
    <img src="${CERT_LOGO_DATA_URL}" alt="WeiD" style="height:52px" />
  </div>

  <!-- Version française -->
  ${sectionTitle("Version Française")}
  ${heading(titleFr, "Établissement d'Enseignement Supérieur Privé")}
  <div style="text-align:right;margin:10px 0">${esc(d.city)}, le ${esc(d.dateFr)}</div>

  <p>Je soussigné ${esc(d.signatoryName)}, ${esc(d.signatoryTitleFr)}, certifie que&nbsp;:</p>
  ${studentTable(
    ["Civilité de l'étudiant", "Prénom", "Nom", "Date de naissance", "Lieu de naissance"],
    [d.civility, d.firstName, d.lastName, d.birthDate, d.birthPlace]
  )}
  <p>${sentenceFr}</p>
  <p>En foi de quoi, le présent certificat est délivré pour servir ce que de droit.</p>

  <div style="border-top:1px solid #0f172a;margin:16px 0"></div>

  <!-- English version -->
  ${sectionTitle("English Version")}
  ${heading(titleEn, "Private Higher Education Institution")}
  <div style="text-align:right;margin:10px 0">${esc(d.city)}, ${esc(d.dateEn)}</div>
  <p>To whom it may concern,</p>
  <p>I the undersigned, ${esc(d.signatoryName)}, ${esc(d.signatoryTitleEn)}, certify that:</p>
  ${studentTable(
    ["Student civility", "First name", "Name", "Birth date", "Birth place"],
    [civEn, d.firstName, d.lastName, d.birthDate, d.birthPlace]
  )}
  <p>${sentenceEn}</p>

  <div style="display:flex;justify-content:flex-end;margin-top:18px">
    <div style="text-align:center">
      <img src="${CERT_SIGNATURE_DATA_URL}" alt="Signature" style="height:70px" />
      <div style="font-size:10px;margin-top:2px">${esc(d.signatoryName)}<br/>${esc(d.signatoryTitleFr)}</div>
    </div>
  </div>
</body>
</html>`;
};

// ─── Export principal ─────────────────────────────────────────────────────────

/**
 * Génère le certificat en ouvrant la boîte de dialogue d'impression du
 * navigateur (l'utilisateur choisit « Enregistrer au format PDF »). Même
 * mécanique que le générateur de bulletins : iframe caché pour éviter les
 * blocages de popups.
 */
export const generateCertificatePDF = async (data: CertificateData): Promise<void> => {
  const prefix = data.variant === "inscription" ? "Certificat_inscription" : "Certificat_scolarite";
  const filename = `${prefix}_${data.academicYear.replace("/", "_")}_${data.lastName}_${data.firstName}`;
  const html = buildCertificateHTML(data).replace(/<title>[^<]*<\/title>/, `<title>${filename}</title>`);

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
    throw new Error("Impossible de générer le certificat.");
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
