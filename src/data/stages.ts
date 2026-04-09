export interface Stage {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  target: string;
  price: string;
  pricingTiers?: { label: string; price: string }[];
  duration: string;
  location: string;
  dates: string;
  features: string[];
  benefits: string[];
  professor?: {
    name: string;
    bio: string;
  };
  imageUrl?: string;
  calendlyUrl?: string;
  formUrl?: string;
}

export const stages: Stage[] = [
  {
    id: 'pre-rentree',
    title: 'Stage Pré-rentrée',
    subtitle: 'Préparer votre réussite en classe prépa ECG',
    description: "Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, WeiD a rassemblé les professeurs les plus expérimentés pour lancer pour la première fois une offre de stage de pré-rentrée.",
    target: "Le stage s'adresse aux étudiants de terminale qui vont rentrer en classe préparatoire et qui souhaitent arriver avec des bases solides et anticiper les notions essentielles en mathématiques. Ce stage est accessible aux étudiants se destinant aux mathématiques appliquées qu'approfondies.",
    price: '890€',
    duration: '28 heures',
    location: 'Distanciel',
    dates: 'Du 18 au 31 août',
    features: [
      '2 semaines intensives en distanciel',
      '2 heures de cours de mathématiques par jour',
      'Travail personnel accompagné',
      'Accès aux replays de toutes les séances',
      'Documents récapitulatifs de séances',
      'Exercices supplémentaires pour maths approfondies',
    ],
    benefits: [
      'Gagner du temps à la rentrée et arriver serein en mathématiques',
      'Être au niveau sur la rigueur et rédaction',
      'Comprendre les attendus de précision des raisonnements en classe préparatoire',
      'Nos conseils méthodologiques pour progresser',
      'Profiter de cours dispensés par les professeurs de WeiD',
    ],
    calendlyUrl: 'https://calendly.com/simon-chaussende/rdv',
  },
  {
    id: 'maths-appliquees-2a',
    title: 'Stage Maths Appliquées 2ème année',
    subtitle: 'Pré-rentrée en mathématiques appliquées',
    description: "Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, WeiD a rassemblé les professeurs les plus expérimentés pour un stage de pré-rentrée en mathématiques appliquées.",
    target: "Le stage s'adresse aux étudiants de classe préparatoire (option mathématiques appliquées) qui passent en deuxième année et qui souhaitent arriver avec des bases solides et anticiper les notions essentielles du programme de deuxième année.",
    price: '650€',
    duration: '15 heures',
    location: '73 rue de Vaugirard, 75006 Paris',
    dates: 'Du 18 au 22 août',
    features: [
      '5 jours intensifs en présentiel',
      '3 heures de cours de mathématiques par jour',
      'Travail personnel accompagné',
      'Effectifs limités',
    ],
    benefits: [
      'Gagner du temps à la rentrée et arriver serein en mathématiques',
      'Être au niveau sur la rigueur et rédaction',
      'Anticiper les attendus de précision des raisonnements pour le concours',
      'Nos conseils méthodologiques pour progresser',
      'Profiter de cours dispensés par les professeurs de WeiD',
    ],
    professor: {
      name: 'Jacques Mallet',
      bio: "Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, Jacques Malet fut aussi concepteur de sujets, correcteur et interrogateur pour HEC de 2010 à 2020, fonction qu'il assume à l'université Claude Bernard de Lyon I dans le cadre du concours d'entrée dans les écoles d'actuariat et de statistique (BECEAS). Il est par ailleurs diplômé de l'ISUP et possède un PhD en statistiques de Rutgers University, New Jersey.",
    },
    calendlyUrl: 'https://calendly.com/vivien-blervacque-weid/30min',
  },
  {
    id: 'weid-ascension',
    title: 'WeiD Ascension',
    subtitle: "L'accompagnement en maths qui fait la différence",
    description: "Après avoir propulsé sa classe préparatoire ECG parmi les meilleures de France dès sa première année, WeiD va plus loin. Depuis 2022, nous rassemblons les meilleurs professeurs pour faire réussir chaque étudiant. Un programme hebdomadaire en mathématiques, en petits groupes, sur place ou à distance, renforcé par des sessions ciblées dans les autres matières.",
    target: "Cet accompagnement complète votre formation principale et s'adresse aux étudiants de deuxième année et khûbes qui visent l'excellence et veulent intégrer l'École de leurs rêves.",
    price: 'Sur demande',
    duration: '22 semaines',
    location: 'Présentiel ou distanciel',
    dates: "Année scolaire complète",
    features: [
      '2h par semaine en présence ou à distance',
      '+30 annales corrigées (HEC, ESSEC, EM Lyon, EDHEC...)',
      'Un concours blanc corrigé par nos professeurs',
      'Sessions pour exceller dans les matières littéraires',
      'Accompagnement méthodologique tout au long de l\'année',
      'Coaching individuel aux moments clés',
      'Accès aux replays et fiches récapitulatives',
    ],
    benefits: [
      'Maîtriser les fondamentaux en mathématiques',
      'Identifier et réussir les exercices qui font la différence aux concours',
      'Bénéficier de la méthode WeiD Prépa qui a déjà prouvé son efficacité',
      'Adopter un état d\'esprit conquérant',
    ],
    calendlyUrl: 'https://calendly.com/simon-chaussende/rdv',
  },
  {
    id: 'suivi-annuel',
    title: 'Suivi Annuel',
    subtitle: 'Accompagnement personnalisé vers la prépa',
    description: "Un programme d'accompagnement sur mesure pour les élèves souhaitant intégrer une classe préparatoire. Un suivi régulier et personnalisé pour préparer votre réussite dès le lycée.",
    target: "Ce programme s'adresse aux lycéens en Première et Terminale souhaitant se préparer à l'exigence de la classe préparatoire et maximiser leurs chances de réussite.",
    price: 'À définir',
    duration: 'Année scolaire',
    location: 'À définir',
    dates: "À définir",
    features: [
      'Suivi personnalisé régulier',
      'Préparation aux méthodes de travail de prépa',
      'Renforcement en mathématiques',
      'Conseils d\'orientation personnalisés',
    ],
    benefits: [
      'Arriver préparé dès le premier jour de prépa',
      'Acquérir les bonnes méthodes de travail',
      'Renforcer vos bases en mathématiques',
      'Bénéficier d\'un accompagnement personnalisé',
    ],
  },
  {
    id: 'summer-camp',
    title: 'Summer Camp Maths & Sport',
    subtitle: 'Renforcez vos maths avant la prépa sans sacrifier vos vacances',
    description: "Un stage intensif pour les élèves de Terminale qui souhaitent renforcer leur niveau en mathématiques avant l'entrée en classe préparatoire dans un cadre sportif et un esprit d'équipe",
    target: "Ce programme s'adresse aux futurs préparationnaires souhaitant combiner préparation académique intensive et activités sportives pour arriver en forme physique et mentale à la rentrée.",
    price: '',
    pricingTiers: [
      { label: 'Tarif étudiant WeiD', price: '1 390€' },
      { label: 'Tarif étudiant externe', price: '1 590€' },
    ],
    duration: '',
    location: 'Blois',
    dates: "Du 22 au 29 août 2026",
    features: [
      'Cours de mathématiques intensifs le matin',
      'Activités sportives l\'après-midi',
      'Hébergement sur place',
      'Encadrement par des professeurs WeiD',
    ],
    benefits: [
      'Renforcer vos bases en mathématiques',
      'Améliorer votre condition physique',
      'Développer un esprit d\'équipe',
      'Profiter d\'un cadre stimulant',
    ],
  },
];

export const getStageById = (id: string): Stage | undefined => {
  return stages.find(stage => stage.id === id);
};
