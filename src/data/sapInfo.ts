/**
 * Informations réglementaires SAP (Services à la Personne)
 * Centralisées ici pour faciliter la mise à jour.
 *
 * L'activité SAP est portée par WeiD Mentorat (SAS), entité juridique
 * distincte de WeiD Education, conformément à l'obligation d'exclusivité
 * de l'article L.7232-1-2 du Code du travail.
 */

export const SAP_INFO = {
  declarationNumber: "SAP 951157262",
  siren: "951157262",
  siret: "95115726200019",
  tvaIntracom: "FR03951157262",
  codeNaf: "8559B",
  codeNafLibelle: "Autres enseignements",
  raisonSociale: "WeiD Mentorat",
  formeJuridique: "SAS (société par actions simplifiée)",
  capitalSocial: "[À COMPLÉTER — montant du capital social]",
  rcs: "RCS Paris 951 157 262",
  adresse: "67, avenue Raymond Poincaré",
  codePostal: "75116",
  ville: "Paris",
  ddets: "DDETS de Paris (75)",
  dateImmatriculation: "31/03/2023",
  dateDeclaration: "[À COMPLÉTER — date d'obtention du numéro SAP]",
  activitesCouvertes: [
    "Soutien scolaire à domicile",
    "Cours particuliers à domicile",
  ],
  email: "contact@weid.one",
  telephone: "+33 (0) 7 56 84 67 57",
  // À repasser à `true` une fois la convention API URSSAF signée
  aiciActive: false,
} as const;

/**
 * Grille tarifaire des cours particuliers.
 * Quatre niveaux de professeurs, avec tarifs bruts par heure (avant crédit d'impôt de 50 %).
 */
export type ProfessorTier = "etudiant" | "professeur" | "engage" | "hors_classe";

export const PRICING_TIERS: Record<
  ProfessorTier,
  {
    id: ProfessorTier;
    label: string;
    shortLabel: string;
    hourlyRate: number;
    description: string;
  }
> = {
  etudiant: {
    id: "etudiant",
    label: "Étudiant en grande école",
    shortLabel: "Étudiant GE",
    hourlyRate: 80,
    description:
      "Étudiant en école d'ingénieur ou école de commerce, ancien préparationnaire, sélectionné sur son parcours académique.",
  },
  professeur: {
    id: "professeur",
    label: "Professeur",
    shortLabel: "Professeur",
    hourlyRate: 95,
    description:
      "Professeur expérimenté, enseignant en lycée ou intervenant régulièrement en classe préparatoire.",
  },
  engage: {
    id: "engage",
    label: "Professeur engagé",
    shortLabel: "Prof engagé",
    hourlyRate: 115,
    description:
      "Professeur pleinement engagé en prépa : colles, corrections aux concours, plusieurs années d'expérience du programme.",
  },
  hors_classe: {
    id: "hors_classe",
    label: "Professeur hors classe",
    shortLabel: "Hors classe",
    hourlyRate: 130,
    description:
      "Professeur de référence : agrégé, docteur, auteur, correcteur historique des concours. Le plus haut niveau d'expertise.",
  },
};

export const PRICING = {
  creditImpotRate: 0.5,
  plafondAnnuelBase: 12000,
  plafondMajorationParEnfant: 1500,
  plafondAnnuelMax: 15000,
  hourlyRateMin: 80,
  hourlyRateMax: 130,
} as const;
