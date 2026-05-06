// Shared column option config for the CRM Talents table.
// Options must match those in EditTalentSheet so dropdowns are consistent.

export type ColumnOption = { value: string; label?: string; cls: string };

const BEIGE = 'bg-amber-50 text-amber-900 border-amber-200';
const ORANGE = 'bg-orange-100 text-orange-800 border-orange-200';
const PINK = 'bg-pink-100 text-pink-800 border-pink-200';
const PURPLE = 'bg-purple-100 text-purple-800 border-purple-200';
const GREEN = 'bg-green-100 text-green-800 border-green-200';
const BLUE = 'bg-blue-100 text-blue-800 border-blue-200';
const RED = 'bg-red-100 text-red-800 border-red-200';
const GRAY = 'bg-gray-200 text-gray-800 border-gray-300';

export const NATURE_LEAD_OPTIONS: ColumnOption[] = [
  { value: 'Je suis élève', cls: PINK },
  { value: 'Je suis parent', cls: ORANGE },
  { value: 'Autre', cls: BEIGE },
];

export const NIVEAU_ETUDES_OPTIONS: ColumnOption[] = [
  { value: 'Post-Bac', cls: PURPLE },
  { value: 'Terminale', cls: ORANGE },
  { value: 'Première', cls: PINK },
  { value: 'Seconde', cls: GREEN },
  { value: 'Autre', cls: BEIGE },
];

export const STATUT_CONTACT_OPTIONS: ColumnOption[] = [
  { value: 'Eu au téléphone', cls: GREEN },
  { value: 'Message sur le répondeur', cls: ORANGE },
  { value: 'SMS envoyé', cls: BEIGE },
  { value: 'Appelé sans réponse', cls: ORANGE },
  { value: 'Vu en direct', cls: PINK },
  { value: 'Faux numéro', cls: RED },
  { value: 'Mail envoyé', cls: GRAY },
  { value: 'Déchet', cls: GRAY },
];

export const QUALIFICATION_OPTIONS: ColumnOption[] = [
  { value: 'Déchet', cls: RED },
  { value: 'Deal mort', cls: RED },
  { value: 'Candidature refusée', cls: ORANGE },
  { value: 'Contact intéressant', cls: GRAY },
  { value: 'A qualifier', cls: GRAY },
  { value: 'MQL potentiel (dans 1 an min)', cls: PURPLE },
  { value: 'MQL potentiel (année pro)', cls: PURPLE },
  { value: 'MQL validé', cls: BLUE },
  { value: 'MQL validé +++', cls: BLUE },
  { value: 'Candidature en cours', cls: ORANGE },
  { value: 'Candidature effectuée', cls: ORANGE },
  { value: 'Entretien planifié', cls: PURPLE },
  { value: 'En attente de confirmation', cls: PURPLE },
  { value: 'Confirmation - sans acompte', cls: BLUE },
  { value: 'Confirmation finale', cls: GREEN },
];

export const ARTISTE_SPORTIF_OPTIONS: ColumnOption[] = [
  { value: 'Artiste', cls: ORANGE },
  { value: 'Sportif', cls: PURPLE },
  { value: 'Autre', cls: BEIGE },
];

export const PRIORITE_OPTIONS: ColumnOption[] = [
  { value: 'P1 MQL', label: 'P1 (MQL)', cls: GREEN },
  { value: 'P2 MQL potentiel', label: 'P2 (MQL potentiel)', cls: BLUE },
  { value: "P3 don't know", label: "P3 (don't know)", cls: PURPLE },
];

export const COLUMN_SELECT_OPTIONS: Record<string, ColumnOption[]> = {
  nature_lead: NATURE_LEAD_OPTIONS,
  niveau_etudes: NIVEAU_ETUDES_OPTIONS,
  statut_contact: STATUT_CONTACT_OPTIONS,
  qualification: QUALIFICATION_OPTIONS,
  artiste_sportif: ARTISTE_SPORTIF_OPTIONS,
  artiste_ou_sportif: ARTISTE_SPORTIF_OPTIONS,
  priorite: PRIORITE_OPTIONS,
};

export type ColumnKind = 'text' | 'date' | 'datetime' | 'select' | 'email' | 'phone';
