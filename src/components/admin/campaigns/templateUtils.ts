// Renders {{var}} with smart fallbacks. Used both in preview and on server.
const PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

export const AVAILABLE_VARIABLES: { name: string; description: string }[] = [
  { name: 'prenom', description: 'Prénom du destinataire' },
  { name: 'nom', description: 'Nom du destinataire' },
  { name: 'niveau_etudes', description: 'Classe (depuis contact ou talent)' },
  { name: 'discipline', description: 'Discipline artistique ou sportive' },
  { name: 'nature_lead', description: 'Nature du lead (élève, parent…)' },
  { name: 'artiste_ou_sportif', description: 'Profil artiste ou sportif' },
];

export function renderTemplate(input: string, vars: Record<string, string | null | undefined>): string {
  if (!input) return '';
  return input.replace(PATTERN, (m, name) => {
    if (name === 'RDV_CARD' || name === 'UNSUBSCRIBE_URL') return m;
    const v = vars[name];
    if (v === undefined || v === null || String(v).trim() === '') return '';
    return String(v);
  });
}

// Replaces {{RDV_CARD}} (or surrounding <p>) with the card HTML when include=true,
// strips the token when include=false, and appends the card at the end if the
// token is absent (legacy behavior).
export function injectRdvCard(html: string, cardHtml: string, include: boolean): string {
  const TOKEN = /\{\{\s*RDV_CARD\s*\}\}/g;
  if (!include) return html.replace(TOKEN, '');
  if (TOKEN.test(html)) {
    return html
      .replace(/<p[^>]*>\s*\{\{\s*RDV_CARD\s*\}\}\s*<\/p>/g, cardHtml)
      .replace(TOKEN, cardHtml);
  }
  return html + cardHtml;
}

export function buildVarsFromContact(c: any | null | undefined): Record<string, string> {
  if (!c) return {};
  return {
    prenom: c.first_name ?? c.prenom ?? '',
    nom: c.last_name ?? c.nom ?? '',
    niveau_etudes: c.classe ?? c.niveau_etudes_talent ?? c.niveau_etudes ?? '',
    discipline: c.discipline_artistique ?? c.discipline_talent ?? c.discipline ?? '',
    nature_lead: c.nature_lead ?? '',
    artiste_ou_sportif: c.artiste_ou_sportif ?? '',
  };
}
