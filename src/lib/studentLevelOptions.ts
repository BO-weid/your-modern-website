/**
 * Options de niveau scolaire déclaré, partagées par TOUS les formulaires de
 * demande de brochure (site + landing pages) afin d'unifier les valeurs.
 *
 * IMPORTANT : la valeur envoyée à `send-brochure` sert à la fois
 *   - `interactions.student_level`
 *   - `contacts.classe` (lu par le badge Niveau du CRM via normalizeNiveau)
 * Les valeurs doivent donc rester alignées avec `normalizeNiveau` (src/lib/niveau.ts)
 * et avec le select prépa historique de BrochureRequestForm.
 */
export interface StudentLevelOption {
  value: string;
  label: string;
}

export const STUDENT_LEVEL_OPTIONS: StudentLevelOption[] = [
  { value: 'seconde', label: 'Seconde' },
  { value: 'premiere', label: 'Première' },
  { value: 'terminale', label: 'Terminale' },
  { value: 'superieur', label: 'Études supérieures' },
  { value: 'autre', label: 'Autre' },
];
