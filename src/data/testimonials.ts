// Fichier de données des témoignages
// Pour ajouter un témoignage, ajoutez un objet dans le tableau correspondant

import benjaminMephonPhoto from '@/assets/testimonial-benjamin-mephon.png';
import adrienHajeriPhoto from '@/assets/testimonial-adrien-hajeri.png';
import jeanneFévrierPhoto from '@/assets/testimonial-jeanne-fevrier.png';
import christopheStenerPhoto from '@/assets/testimonial-christophe-stener.png';
import sophieAurantPhoto from '@/assets/testimonial-sophie-aurant.png';
import christopheSimondPhoto from '@/assets/testimonial-christophe-simond.png';
import thierryLouzierPhoto from '@/assets/testimonial-thierry-louzier.png';
import samanthaCabarrusPhoto from '@/assets/testimonial-samantha-cabarrus.png';
import jaimeCarneiroPhoto from '@/assets/testimonial-jaime-carneiro.png';
import lazareHochetRaabPhoto from '@/assets/testimonial-lazare-hochet-raab.png';
import romanBlanchardPhoto from '@/assets/testimonial-roman-blanchard.png';

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string; // ex: "ESSEC 2024", "Parent", etc.
  school?: string; // école intégrée si applicable
  photoUrl?: string; // URL de la photo (à remplir quand disponible)
  category: 'student' | 'parent';
  featured?: boolean; // pour mettre en avant sur la page d'accueil
  year?: string;
}

export const testimonials: Testimonial[] = [
  // ========== TÉMOIGNAGES ÉTUDIANTS ==========
  {
    id: "benjamin-mephon",
    quote: "WeiD c'est : un super enseignement grâce à d'excellents professeurs, un effectif réduit qui permet aux élèves de mieux apprendre et comprendre. C'est une super prépa et je suis content d'avoir été élève à Weid. Les petits effectifs, les locaux ouverts 24/24h et l'engagement des professeurs envers leurs élèves ont été les éléments les plus marquants de ma scolarité là-bas.",
    author: "Benjamin Mephon",
    role: "Maths Appli / HGG",
    school: "ESSEC 2024",
    photoUrl: benjaminMephonPhoto,
    category: "student",
    featured: true,
    year: "2024"
  },
  {
    id: "adrien-hajeri",
    quote: "Je retiens de mon passage à WeiD l'excellente ambiance au sein des classes ainsi que l'attention particulière que l'équipe éducative porte envers les étudiants. En effet, j'ai apprécié le soutien permanent de cette équipe et le fait que ses membres soient toujours à l'écoute des élèves. J'ajoute que le cadre de travail est optimal pour des préparationnaires (bureaux ouverts 7J/7, 24h/24) et que j'ai beaucoup profité des méthodes et enseignements des professeurs.",
    author: "Adrien Hajeri",
    role: "Étudiant Maths Appro / ESH",
    school: "HEC 2024",
    photoUrl: adrienHajeriPhoto,
    category: "student",
    featured: true,
    year: "2024"
  },
  {
    id: "jeanne-fevrier",
    quote: "Aucun regret, j'étais ravie d'être là cette année et si c'était à refaire je recommencerais. WeiD m'a permis d'intégrer l'Essec. Chez WeiD, j'ai beaucoup apprécié les effectifs réduits dans les classes, l'ambiance de très saine compétition et tournée vers l'entraide ainsi que le dévouement des professeurs. Le système des majeures m'a aidé tout au long de l'année, à structurer notamment mes entretiens de personnalité.",
    author: "Jeanne Février",
    role: "Maths Appli / ESH",
    school: "ESSEC 2024",
    photoUrl: jeanneFévrierPhoto,
    category: "student",
    featured: true,
    year: "2024"
  },
  {
    id: "jaime-carneiro",
    quote: "J'ai choisi WeiD pour faire mon année de cube et très franchement je pense que c'est la meilleure décision que j'ai pu faire de ma vie. J'appréhendais la prépa privée car j'avais eu plusieurs mauvais retours sur comment les professeurs étaient parfois froids et non impliqués, sur comment les étudiants avaient l'impression de se sentir comme des clients plutôt que des élèves... Mais WeiD m'a prouvé tout le contraire, une ambiance bienveillante, presque familiale qui place le bien-être et l'épanouissement académique de l'élève devant les statistiques de prépa. Personne n'est mis à l'écart et nous fonctionnons comme une grande famille. J'en tire une expérience formidable, des professeurs qui m'ont enseigné, des amitiés que je me suis fait, et je ne peux dire qu'un grand bravo à l'équipe de WeiD et leur philosophie. On ne nous apprend pas qu'à être des bons élèves, mais aussi des bonnes personnes.",
    author: "Jaime Carneiro",
    role: "Maths Appli / HGG",
    school: "ESSEC 2025",
    photoUrl: jaimeCarneiroPhoto,
    category: "student",
    featured: true,
    year: "2025"
  },
  {
    id: "lazare-hochet-raab",
    quote: "Ma dernière année de prépa a été absolument géniale. J'ai rarement senti autant de cohésion, d'esprit d'équipe et de bien-être avec des camarades et professeurs. Sur le plan académique, j'ai véritablement fait l'expérience d'une prise de niveau impressionnante dans toutes les matières.",
    author: "Lazare Hochet-Raab",
    role: "Maths Appli / HGG",
    school: "ESSEC 2025",
    photoUrl: lazareHochetRaabPhoto,
    category: "student",
    featured: true,
    year: "2025"
  },
  {
    id: "roman-blanchard",
    quote: "WeiD a changé beaucoup de choses dans mon parcours dans le monde de la prépa. Au-delà des originalités proposées (majeures, exposés, cours de Python avec un vrai professionnel), la prépa se démarque par sa rigueur et sa bienveillance sincère. Un grand merci à tous les professeurs et l'équipe pédagogique pour cette superbe année qui a tout changé dans ma conception de la classe préparatoire.",
    author: "Román Blanchard",
    role: "Maths Appli / HGG",
    school: "EDHEC 2025",
    photoUrl: romanBlanchardPhoto,
    category: "student",
    featured: true,
    year: "2025"
  },

  // ========== TÉMOIGNAGES PARENTS ==========
  {
    id: "christophe-stener",
    quote: "Sans anticiper sur les résultats de mon fils aux épreuves des concours, je tiens à vous remercier pour l'excellence de l'enseignement dispensé par WeiD. Au-delà de la très grande compétence des enseignants que j'ai pu apprécier en lisant les corrigés, leur disponibilité et leur intérêt manifeste pour leurs élèves, dont m'a témoigné Hadrien, augurent, j'en suis convaincu, du succès de votre sympathique école comme l'une des meilleures Prépas de France.",
    author: "Christophe Stener",
    role: "Père de Hadrien",
    school: "ESCP 2023",
    photoUrl: christopheStenerPhoto,
    category: "parent",
    featured: true,
    year: "2023"
  },
  {
    id: "sophie-aurant",
    quote: "WeiD offre une approche pédagogique qui allie enseignement d'excellence et suivi personnalisé. Des conférences, des sorties culturelles, des Master Class thématiques permettent de cultiver la curiosité et d'appréhender différents environnements. Accéder à la connaissance demande un effort continu et des passages rudes à traverser. Ces années sont fondatrices dans un cursus. L'équipe WeiD fait un travail remarquable tant par son engagement que par sa disponibilité. L'enthousiasme et l'entraide sont également des valeurs clés de cette Prépa.",
    author: "Sophie Aurant",
    role: "Mère de Alexandre",
    school: "ESCP 2024",
    photoUrl: sophieAurantPhoto,
    category: "parent",
    featured: true,
    year: "2024"
  },
  {
    id: "thierry-louzier",
    quote: "Je me félicite chaque jour d'avoir mis mes deux enfants chez WeiD. Etant en mesure de comparer avec d'autres prépas HEC, il ressort que WeiD est une véritable prépa d'excellence, très sensiblement supérieure à d'autres prépas pourtant également très réputées. Tout d'abord, la direction a porté un soin particulier dans le choix des professeurs : ils sont sans conteste d'un très haut niveau, non seulement en maîtrise des matières enseignées, mais aussi en termes de pédagogie en lien direct avec l'objectif d'une prépa. Enfin, les élèves sont sélectionnés en cohérence avec les objectifs ambitieux de cette prépa : ils sont tous clairement très motivés, engagés et de niveaux suffisamment homogènes pour tirer l'ensemble de la classe vers le haut. Un grand merci à WeiD.",
    author: "Thierry Louzier",
    role: "Parent de deux enfants",
    school: "",
    photoUrl: thierryLouzierPhoto,
    category: "parent",
    featured: false,
    year: "2024"
  },
  {
    id: "samantha-cabarrus",
    quote: "Mon fils Valentin a intégré la prépa ECG WEID en 2022 afin de préparer les concours des grandes écoles de commerce, nous en sommes ravis. En effet, nous avons rencontré une équipe pédagogique à l'écoute et stimulante qui mène avec bienveillance ses élèves vers l'excellence. Une prépa à taille humaine soucieuse du bien-être de ses élèves et désireuse de les accompagner jusqu'au bout, à la réussite.",
    author: "Samantha Cabarrus",
    role: "Mère de Valentin",
    school: "",
    photoUrl: samanthaCabarrusPhoto,
    category: "parent",
    featured: false,
    year: "2022"
  },
  {
    id: "christophe-simond",
    quote: "J'avoue avoir été sceptique lorsque ma fille Romane m'a annoncé vouloir « cuber » dans cette toute nouvelle institution. La différence ici ? Une bienveillance des professeurs, avec des encouragements, des conseils, évitant le rabaissement systématique souvent pratiqué dans d'autres établissements. Une présence permanente de l'encadrement avec une réelle écoute des étudiants et une prise en compte de leurs remarques. Chez WeiD, le professeur est un pédagogue, mais aussi un conseiller, un sage au service de ses élèves pour les faire parvenir à un niveau d'excellence et d'épanouissement dans et par le travail. WeiD démontre que pousser à l'excellence et au dépassement de soi tout en étant humain et bienveillant est possible.",
    author: "Christophe Simond",
    role: "Père de Romane",
    school: "ESSEC 2024",
    photoUrl: christopheSimondPhoto,
    category: "parent",
    featured: true,
    year: "2024"
  }
];

// Fonctions utilitaires
export const getStudentTestimonials = () => testimonials.filter(t => t.category === 'student');
export const getParentTestimonials = () => testimonials.filter(t => t.category === 'parent');
export const getFeaturedTestimonials = () => testimonials.filter(t => t.featured);
export const getTestimonialsByYear = (year: string) => testimonials.filter(t => t.year === year);
