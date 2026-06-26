// Source unique de vérité des chiffres de la khûbe (ECG), consommée par les pages
// Khûbe, Résultats et Prépa ECG. Méthodologie (interne) : Refonte-Page-Khube-ECG.md
// + Khube-Stats-Progression-INTERNE.xlsx.
//
// Progression = note de khûbe − note de 2e année, en points/20, épreuve parisienne
// (ESSEC/HEC), voies approfondie/appliquée séparées, hors notes non communiquées.
// Chiffres « panachés » : pour chaque épreuve, le millésime vrai le plus parlant,
// avec sa période toujours affichée. Aucune note de méthodo n'est affichée en ligne.

export interface KhubeStat {
  key: string;
  value: string;
  label: string;
  detail: string;
  period: string;
}

export const KHUBE_MAX_EFFECTIF = 20;

// Chiffre phare : maths I, épreuve parisienne
export const khubeMathsAppro: KhubeStat = {
  key: 'maths-appro',
  value: '+7',
  label: 'points de moyenne en maths approfondies',
  detail: 'épreuve parisienne (ESSEC/HEC) · +6,7 en moyenne sur 3 promotions',
  period: '2026',
};

export const khubeMathsAppli: KhubeStat = {
  key: 'maths-appli',
  value: '+6',
  label: 'points de moyenne en maths appliquées',
  detail: 'épreuve parisienne (ESSEC/HEC)',
  period: '2026',
};

// Set panaché complet (grille de progression, 6 tuiles)
export const khubeProgressions: KhubeStat[] = [
  { key: 'maths-appro', value: '+7', label: 'Maths approfondies', detail: 'épreuve parisienne', period: '2026' },
  { key: 'maths-appli', value: '+6', label: 'Maths appliquées', detail: 'épreuve parisienne', period: '2026' },
  { key: 'hgg', value: '+2,5', label: 'HGG (HEC/ESCP)', detail: 'épreuve ESCP BS, comptée à HEC', period: '2026' },
  { key: 'esh', value: '+2,1', label: 'ESH (HEC/ESSEC)', detail: 'épreuve parisienne (ESSEC/HEC)', period: '2026' },
  { key: 'anglais', value: '+2', label: 'Anglais (LVA)', detail: 'épreuve ELVi', period: 'sur 3 ans' },
  { key: 'synthese', value: '+2', label: 'Synthèse de textes', detail: 'épreuve ELVi', period: 'sur 3 ans' },
];

// Niveau obtenu au concours (note absolue), pas une progression
export const khubeMathsConcours = {
  value: '16,3',
  unit: '/20',
  label: 'de moyenne au concours en maths approfondies',
  detail: 'épreuve parisienne · khûbes 2026 (et 16,3 sur 3 promotions)',
  period: '2026',
};

// Légende commune (sans note de méthodo : période uniquement)
export const KHUBE_PROGRESSION_NOTE =
  'Progression = écart de note entre la 2e année et la khûbe, à l’épreuve ESSEC/HEC. ' +
  'Maths 2026 ; anglais et synthèse sur 3 promotions (2024-2026).';
