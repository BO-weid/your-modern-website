export const NIVEAU_OPTIONS = ['Première', 'Seconde', 'Terminale', 'Post-Bac', 'Autre'];
export const SOURCE_OPTIONS = ['Bulldozer', 'Téléc', 'Organique'];
export const ARTISTE_SPORTIF_OPTIONS = ['Artiste', 'Sportif', 'Autre'];
export const CLASSE_OPTIONS = ['Première', 'Seconde', 'Terminale', 'Post-Bac', 'Autre'];

export type TalentFormFields = {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  commentaire: string;
  nature_lead: string;
  discipline: string;
  niveau_etudes: string;
  statut_contact: string;
  qualification: string;
  source: string;
  artiste_sportif: string;
  commentaires: string;
  date_next_step: string;
  artiste_ou_sportif: string;
  dernier_contact: string;
  next_step: string;
  quelle_classe: string;
  boucle_mail: string;
  priorite: string;
};
