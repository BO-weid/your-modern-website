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
  { value: 'Eu au téléphone', cls: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]' },
  { value: 'Message sur le répondeur', cls: 'bg-[#FBE0CC] text-[#9C5A1B] border-[#F4D6AB]' },
  { value: 'SMS envoyé', cls: 'bg-[#FBF0C8] text-[#8A6D1B] border-[#EFE3A6]' },
  { value: 'Appelé sans réponse', cls: 'bg-[#FBDBC8] text-[#A8451B] border-[#F4C4A8]' },
  { value: 'Vu en direct', cls: 'bg-[#CCE9E8] text-[#1F6F6B] border-[#AFD9D8]' },
  { value: 'Faux numéro', cls: 'bg-[#FCE4E4] text-[#A8302D] border-[#F5C9C9]' },
  { value: 'Mail envoyé', cls: 'bg-[#D0E8F5] text-[#1B6B9C] border-[#B2D6EC]' },
  { value: 'Déchet', cls: 'bg-[#EFEFEF] text-[#3F3F3F] border-[#DCDCDC]' },
];

export const QUALIFICATION_OPTIONS: ColumnOption[] = [
  { value: 'Déchet', cls: 'bg-[#FCE4E4] text-[#A8302D] border-[#F5C9C9]' },
  { value: 'Deal mort', cls: 'bg-[#F8D7DB] text-[#9B2D4F] border-[#F0BFC6]' },
  { value: 'Candidature refusée', cls: 'bg-[#FBE4D0] text-[#9C4A1B] border-[#F4CFAF]' },
  { value: 'Contact intéressant', cls: 'bg-[#EFEFEF] text-[#3F3F3F] border-[#DCDCDC]' },
  { value: 'A qualifier', cls: 'bg-[#F5EFE0] text-[#7A6027] border-[#E6DCC0]' },
  { value: 'MQL potentiel (dans 1 an min)', cls: 'bg-[#FBF8C8] text-[#8A6D1B] border-[#EFE8A6]' },
  { value: 'MQL potentiel (année pro)', cls: 'bg-[#EADEF5] text-[#6B3FA0] border-[#D6C4ED]' },
  { value: 'MQL validé', cls: 'bg-[#D6E4F5] text-[#1E4A8C] border-[#BBD0EC]' },
  { value: 'MQL validé +++', cls: 'bg-[#CCE9E3] text-[#1F6F6B] border-[#AFD9D2]' },
  { value: 'Candidature en cours', cls: 'bg-[#FBDBC8] text-[#A8451B] border-[#F4C4A8]' },
  { value: 'Candidature effectuée', cls: 'bg-[#E8DAF5] text-[#4F3F8C] border-[#D2C0EC]' },
  { value: 'Entretien planifié', cls: 'bg-[#F8D2E2] text-[#A03868] border-[#F0B8CD]' },
  { value: 'En attente de confirmation', cls: 'bg-[#FBE8CC] text-[#9C5A1B] border-[#F4D6AB]' },
  { value: 'Confirmation - sans acompte', cls: 'bg-[#D0E8F5] text-[#1B6B9C] border-[#B2D6EC]' },
  { value: 'Confirmation finale', cls: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]' },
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
  artiste_ou_sportif: ARTISTE_SPORTIF_OPTIONS,
  priorite: PRIORITE_OPTIONS,
};

export type ColumnKind = 'text' | 'date' | 'datetime' | 'select' | 'email' | 'phone';
