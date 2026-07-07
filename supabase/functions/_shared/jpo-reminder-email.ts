import { getEmailWrapper } from "./email-templates.ts";

// "18:00" / "18:00:00" / "18h30" -> "18h" / "20h30"
export const formatHeure = (h?: string | null): string => {
  if (!h) return "";
  if (h.includes("h")) return h;
  if (h.includes(":")) {
    const [hh, mm = "00"] = h.split(":");
    return mm === "00" ? `${parseInt(hh)}h` : `${parseInt(hh)}h${mm}`;
  }
  return h;
};

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

// "Mercredi 8 juillet 2026"
export const formatLongDate = (iso: string): string =>
  cap(new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  }));

export const dayCountdown = (eventIso: string): { label: string; days: number } => {
  const event = new Date(eventIso);
  event.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((event.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: "passée", days };
  if (days === 0) return { label: "aujourd'hui", days };
  if (days === 1) return { label: "demain", days };
  return { label: `dans ${days} jours (J-${days})`, days };
};

// Format « soir » (réunion d'information) : compact, direction + Q&A + visite, sans profs ni étudiants
const reunionProgram = (): string => `
  <div style="margin: 28px 0; padding: 20px 22px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px;">
    <p style="font-family: Georgia, serif; font-size: 15px; color: #1a1a2e; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; margin: 0 0 12px 0;">Au programme</p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 12px 0;">Un format volontairement compact et convivial, animé par la direction :</p>
    <ul style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 12px 0; padding-left: 20px;">
      <li style="margin-bottom: 8px;"><strong style="color: #1a1a2e;">La présentation de WeiD</strong> — notre projet, notre vision et les spécificités du campus.</li>
      <li style="margin-bottom: 8px;"><strong style="color: #1a1a2e;">Un temps de questions / réponses</strong> — la prépa au quotidien, nos spécificités, et les modalités de candidature (hors Parcoursup).</li>
      <li style="margin-bottom: 0;"><strong style="color: #1a1a2e;">La visite des locaux</strong> (environ 1h30), pour découvrir nos espaces.</li>
    </ul>
    <p style="font-family: Georgia, serif; font-size: 13px; line-height: 1.6; color: #888; margin: 0;">Il s'agit d'une réunion d'information, distincte de nos Journées Portes Ouvertes : vous y rencontrez la direction. Les professeurs et nos étudiants, eux, vous accueillent lors des JPO.</p>
  </div>
`;

// Format « après-midi » (Journée Portes Ouvertes) : déroulé complet avec professeurs, khôlle et étudiants
const jpoProgram = (): string => `
  <div style="margin: 28px 0; padding: 20px 22px; background-color: #faf7f2; border-left: 3px solid #b8860b; border-radius: 6px;">
    <p style="font-family: Georgia, serif; font-size: 15px; color: #1a1a2e; font-weight: bold; letter-spacing: 0.5px; text-transform: uppercase; margin: 0 0 16px 0;">Déroulé de l'après-midi</p>

    <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">14h30 — Accueil</strong></p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">David Colle et Simon Chaussende, les fondateurs de WeiD, ouvriront la session en vous présentant notre projet, notre vision et les spécificités de notre campus.</p>

    <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">15h00 — Le mot des professeurs</strong></p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">Nos enseignants viendront présenter leur approche pédagogique et le quotidien des élèves en classe.</p>

    <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">15h45 — Questions / Réponses</strong></p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 6px 0;">Un temps d'échange structuré autour de trois sujets :</p>
    <ul style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0; padding-left: 20px;">
      <li style="margin-bottom: 6px;"><strong>La prépa au quotidien</strong> : emploi du temps type, rythme, organisation des mathématiques en ECG, option SI en MPSI.</li>
      <li style="margin-bottom: 6px;"><strong>Nos spécificités</strong> : méthodologie, majeures &amp; cartes blanches, accompagnement individualisé, météo de la semaine, état d'esprit (séminaire, semaine au ski), sport, intégration des outils d'IA.</li>
      <li style="margin-bottom: 0;"><strong>Les candidatures</strong> : processus, articulation avec Parcoursup, et l'accompagnement que nous proposons dès février ainsi que pendant le Summer Camp.</li>
    </ul>

    <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">16h00 — Khôlle en direct</strong></p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0 0 14px 0;">La khôlle est un <strong>oral individuel d'une vingtaine de minutes</strong> face à un professeur, au cours duquel l'élève répond à un sujet qui lui est posé, en dix minutes, avant que l'examinateur ne lui pose des questions. C'est l'occasion d'avoir une démonstration en conditions réelles et de vous plonger dans l'un des moments-clés de la vie en prépa.</p>

    <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #333; margin: 0 0 4px 0;"><strong style="color: #1a1a2e;">16h30 — Échange avec nos étudiants &amp; visite du campus</strong></p>
    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #555; margin: 0;">Un moment plus informel pour discuter librement avec nos étudiants actuels et découvrir nos espaces.</p>
  </div>
`;

export interface ReminderParams {
  firstName?: string;
  civilite?: string;
  lastName?: string;
  eventDate: string;
  heureDebut?: string | null;
  heureFin?: string | null;
  eventType?: string | null;
  confirmUrl: string;
  declineUrl: string;
}

// Construit l'email de relance complet, en s'adaptant à l'horaire et au format réels (lus dans jpo_dates).
export const buildReminderEmail = (p: ReminderParams): { subject: string; html: string } => {
  const countdown = dayCountdown(p.eventDate);
  const longDate = formatLongDate(p.eventDate);
  const isSoiree = (p.heureDebut ? parseInt(p.heureDebut) >= 17 : false) || p.eventType === "reunion_info";
  const horaire = (p.heureDebut && p.heureFin) ? `${formatHeure(p.heureDebut)} – ${formatHeure(p.heureFin)}` : "";
  const typeLabel = isSoiree ? "réunion d'information" : "Journée Portes Ouvertes";
  const program = isSoiree ? reunionProgram() : jpoProgram();

  const content = `
    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Nous avons hâte de vous accueillir à notre prochaine <strong>${typeLabel}</strong>, qui aura lieu <strong>${countdown.label}</strong>.
    </p>

    <div style="margin: 24px 0; padding: 20px; background-color: #1a1a2e; border-radius: 10px; text-align: center;">
      <p style="font-family: Georgia, serif; font-size: 14px; color: #b8860b; letter-spacing: 1px; text-transform: uppercase; margin: 0 0 6px 0;">📅 ${countdown.days <= 0 ? "C'est aujourd'hui" : `J-${countdown.days}`}</p>
      <p style="font-family: Georgia, serif; font-size: 20px; color: #ffffff; font-weight: bold; margin: 0;">${longDate}</p>
      ${horaire ? `<p style="font-family: Georgia, serif; font-size: 17px; color: #b8860b; font-weight: bold; margin: 6px 0 0 0;">${horaire}</p>` : ""}
      <p style="font-family: Georgia, serif; font-size: 14px; color: #cccccc; margin: 8px 0 0 0;">67 avenue Raymond Poincaré, 75016 Paris</p>
    </div>

    ${program}

    <p style="font-family: Georgia, serif; font-size: 16px; line-height: 1.6; color: #333; margin: 0 0 16px 0;">
      Pour nous aider à bien vous accueillir, pouvez-vous nous confirmer votre présence en un clic ?
    </p>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0;">
      <tr>
        <td align="center" style="padding: 0 8px;">
          <a href="${p.confirmUrl}" style="background: linear-gradient(135deg, #2e8b57 0%, #3cb371 100%); color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; display: inline-block; font-family: Georgia, serif;">✓ Je confirme ma présence</a>
        </td>
      </tr>
      <tr>
        <td align="center" style="padding: 12px 8px 0 8px;">
          <a href="${p.declineUrl}" style="color: #666; text-decoration: underline; font-size: 14px; font-family: Georgia, serif;">Je ne pourrai finalement pas venir</a>
        </td>
      </tr>
    </table>

    <p style="font-family: Georgia, serif; font-size: 14px; line-height: 1.6; color: #666; margin: 24px 0 0 0;">
      Vous pouvez aussi simplement répondre à ce mail si vous avez la moindre question.
    </p>
  `;

  const html = getEmailWrapper(content, p.firstName || "", p.civilite || "", p.lastName || "");
  const shortType = isSoiree ? "Réunion d'info WeiD" : "JPO WeiD";
  const subject = countdown.days <= 0
    ? `Votre ${typeLabel} WeiD est aujourd'hui — confirmez votre présence`
    : `${shortType} ${countdown.days === 1 ? "demain" : `dans ${countdown.days} jours`} — confirmez votre présence`;

  return { subject, html };
};
