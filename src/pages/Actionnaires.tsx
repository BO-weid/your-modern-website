import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

// Import available photos
import davidCollePhoto from '@/assets/david-colle-new.png';
import simonChaussendePhoto from '@/assets/simon-chaussende.png';

// Import shareholder photos
import pierreHenriChappazPhoto from '@/assets/shareholders/pierre-henri-chappaz.jpeg';
import charlesBeigbederPhoto from '@/assets/shareholders/charles-beigbeder.jpg';
import severineSchrameckPhoto from '@/assets/shareholders/severine-schrameck.jpg';
import olivierHuyghuesDespointes from '@/assets/shareholders/olivier-huyghues-despointes.jpg';
import yeramKimPhoto from '@/assets/shareholders/yeram-kim.jpg';
import emmanuelAttiasPhoto from '@/assets/shareholders/emmanuel-attias.jpg';
import etienneMallengierPhoto from '@/assets/shareholders/etienne-mallengier.jpg';
import pierreLouisDargenlieuPhoto from '@/assets/shareholders/pierre-louis-dargenlieu.jpg';
import emmanuelPicardPhoto from '@/assets/shareholders/emmanuel-picard.jpg';
import danielSaadounPhoto from '@/assets/shareholders/daniel-saadoun.jpeg';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  photo?: string;
}

const direction: TeamMember[] = [
  {
    name: "David Colle",
    role: "Co-fondateur & Président",
    bio: "David Colle enseigne l'économie en classes préparatoires HEC depuis une vingtaine d'années. Diplômé de l'université Paris Dauphine, il s'est spécialisé en Théorie monétaire et financière, en Histoire et épistémologie de la pensée économique. Il est chargé de cours en classe préparatoire INSP (ENA) à l'Université de Paris II-Assas et est intervenu en tant que conférencier dans de nombreuses institutions (EDF, Bouygues, Festival de géopolitique...). Il a conseillé à titre privé un ancien ministre de l'industrie, des PME et du commerce extérieur. Grand collectionneur de musique classique, il a pratiqué le piano et est spécialiste de l'histoire de l'interprétation.",
    photo: davidCollePhoto
  },
  {
    name: "Simon Chaussende",
    role: "Co-fondateur",
    bio: "Simon intègre HEC Paris en 2019 après deux ans de classe préparatoire où il a rencontré David Colle, son professeur d'économie. Il a été Président du Bureau des Élèves d'HEC Paris et s'est passionné pour les sujets d'enseignement et d'éducation supérieure. Avant de se lancer dans WeiD, il est passé par la banque d'affaires (M&A) et le Venture Capital. Il effectue un double diplôme HEC-Polytechnique dans le cadre de la majeure \"PIC\". Passionné de voile et instructeur, il a pratiqué à haut niveau la planche à voile.",
    photo: simonChaussendePhoto
  }
];

const shareholders: TeamMember[] = [
  {
    name: "Pierre-Henri Chappaz",
    role: "Associé Gérant, Rothschild & Co",
    bio: "Diplômé de l'ESSEC (programme « Grande Ecole ») en 2003, avec une double spécialisation en finance et en droit, Pierre-Henri a plus de 20 ans d'expérience en banque d'investissement. Il a conseillé des transactions totalisant plus de 100 milliards de dollars. Il est gérant de la commandite Rothschild & Cie depuis janvier 2013 et a été nommé Managing Director au sein des activités « Global Financing Advisory » du groupe Rothschild en 2014.",
    photo: pierreHenriChappazPhoto
  },
  {
    name: "Charles Beigbeder",
    role: "Serial Entrepreneur",
    bio: "Après des études au lycée Louis-le-Grand à Paris, il intègre l'École centrale Paris en 1985. Il commence sa carrière chez Matra Marconi Space, avant de rejoindre le monde de la finance. En 1997, il fonde Selftrade, un site de courtage en ligne. En 2002, il lance l'opérateur d'électricité Poweo. En 2007, il crée Audacia et AgroGeneration.",
    photo: charlesBeigbederPhoto
  },
  {
    name: "François Wat",
    role: "Associé-gérant, Rothschild Paris",
    bio: "Co-Head of Global Equity Advisory chez Rothschild Paris depuis 2008. Il a été Managing Director chez Deutsche Bank, responsable des marchés de capitaux pour l'Asie Pacifique, basé à Hong-Kong. Il a une maîtrise de droit des affaires et fiscalité de l'Université de Paris et est diplômé de l'Institut d'études politiques de Paris."
  },
  {
    name: "David Chataigner",
    role: "CFO, GDG Investissements",
    bio: "Diplômé de l'ESSEC, licencié de Droit et membre de la RICS, fort de près de 12 années d'expérience dans le domaine de la finance immobilière. Il a commencé sa carrière chez DTZ/Cushman & Wakefield avant de rejoindre EY dans le département Corporate Finance où il est devenu Senior Manager."
  },
  {
    name: "Emmanuel Picard",
    role: "Associé, EY",
    bio: "Expert-comptable diplômé et commissaire aux comptes, Emmanuel s'est spécialisé depuis une vingtaine d'années dans le conseil aux transactions. Il est responsable du Middle Market pour EY TAS et anime une équipe de 50 collaborateurs dédiée à ce marché en France.",
    photo: emmanuelPicardPhoto
  },
  {
    name: "Séverine Schrameck",
    role: "Avocate d'affaires, Cleary Gottlieb",
    bio: "Lauréate du French American Foundation Young Leaders 2022 Class, diplômée d'HEC, de l'Université de Paris I - Panthéon-Sorbonne et de Sciences Po Paris. Spécialiste de droit européen et français de la concurrence, qu'elle enseigne à HEC.",
    photo: severineSchrameckPhoto
  },
  {
    name: "Yeram Kim",
    role: "Avocate, White & Case LLP",
    bio: "Avocate spécialisée en droit des affaires, elle accompagne ses clients sur leurs projets d'acquisition, de cession, de fusion et de mise en place de partenariats stratégiques. Après des études au Lycée Henri IV, elle a réalisé son cursus de droit à Panthéon-Assas et a effectué un échange à la Seoul National University.",
    photo: yeramKimPhoto
  },
  {
    name: "Olivier Huyghues Despointes",
    role: "Avocat d'affaires, Darrois Villey Maillot Brochier",
    bio: "Après plusieurs années chez De Pardieu Brocas Maffei puis Linklaters à Paris et Londres, il conseille les clients du cabinet dans des opérations de fusions et acquisitions, d'offres publiques et de capital-investissement. Diplômé de l'ESSEC, d'une Maîtrise de droit et d'un DJCE.",
    photo: olivierHuyghuesDespointes
  },
  {
    name: "Pierre-Louis d'Argenlieu",
    role: "Fondateur, PurpleShares",
    bio: "Diplômé de l'ESCP, il a d'abord travaillé pour KPMG en tant que consultant en gestion avant de rejoindre Cambon Partners, contribuant à la réalisation de 20 opérations de fusion et acquisition en 5 ans. Il a ensuite lancé Alex Legal, une entreprise de technologie SaaS.",
    photo: pierreLouisDargenlieuPhoto
  },
  {
    name: "Etienne Mallengier",
    role: "Conseiller, iVESTA Family Office",
    bio: "Ancien élève de HEC Paris / CEMS (Université de St-Gall), diplômes complémentaires en économie (Paris-Dauphine) et en droit des affaires (Paris 1). Expérience en gestion de fortune (Credit Suisse), private equity (Bpifrance) et conseil stratégique.",
    photo: etienneMallengierPhoto
  },
  {
    name: "Emmanuel Attias",
    role: "Gestionnaire d'actifs, Gecina",
    bio: "Diplômé d'HEC Paris, expérience d'enseignant en économie depuis 2013. Spécialisé dans la finance immobilière, il a occupé différents postes chez Goldman Sachs, EY et Klépierre avant de rejoindre Gecina.",
    photo: emmanuelAttiasPhoto
  },
  {
    name: "Angel San Juan",
    role: "Architecte, Valode & Pistre",
    bio: "De nationalité espagnole, il a étudié aux universités CEU San Pablo et Politecnica de Madrid. Il a travaillé sur des projets de très grande envergure à Paris comme l'Arche de la Défense et l'Hôtel de la Poste."
  },
  {
    name: "François Ratte",
    role: "Rédacteur, Assemblée nationale",
    bio: "Normalien, agrégé d'Histoire, ancien élève du lycée Louis-le-Grand, François Ratte est rédacteur des comptes rendus à l'Assemblée nationale."
  },
  {
    name: "Daniel Saadoun",
    role: "Professeur de philosophie - Chaire Supérieure",
    bio: "Agrégé de philosophie, il a enseigné en classe préparatoire au Lycée Saint Louis à Paris de 1995 à 2018. Correcteur de l'épreuve de culture générale du Concours d'entrée à l'ENA de 2000 à 2007, membre du jury HEC - ESCP de 1985 à 2021.",
    photo: danielSaadounPhoto
  },
  {
    name: "Blaise Bachofen",
    role: "Maître de conférences, Cergy Paris-Université",
    bio: "Normalien, agrégé et docteur en philosophie, il a enseigné la culture générale et la philosophie en classes préparatoires à Ipesup-Prepasup. Spécialiste du XVIIIème siècle et de Rousseau, auteur d'une thèse publiée chez Payot."
  },
  {
    name: "Jacques Malet",
    role: "Professeur de mathématiques - Chaire Supérieure",
    bio: "Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, concepteur de sujets et correcteur pour HEC de 2010 à 2020. Diplômé de l'ISUP et PhD en statistiques de Rutgers University."
  },
  {
    name: "Bénédicte Ourbak",
    role: "Professeure d'Histoire-Géographie-Géopolitique",
    bio: "Agrégée d'histoire (12ème au concours 2024), diplômée d'HEC Paris et de Paris II Panthéon Assas. Elle a majoré le concours d'entrée à HEC au Lycée Saint Louis et est en charge du cours d'HGG en classe préparatoire."
  },
  {
    name: "Juliette de Dieuleveult",
    role: "Enseignante, Institut Catholique de Paris",
    bio: "Normalienne (Ulm), agrégée de lettres modernes, elle a été plume en cabinets ministériels avant de rejoindre L'Oréal. Docteur en théologie et en études latines, elle enseigne la philosophie et la théologie au Collège des Bernardins."
  },
  {
    name: "Paul Prunet",
    role: "Private Equity & Finance",
    bio: "Diplômé de l'ESCP (promotion 2019) après une classe préparatoire, Paul Prunet a débuté sa carrière en private equity, notamment chez Trispan à New York. Il travaille aujourd'hui dans la finance et reste très attaché à la méthode de la classe préparatoire française."
  }
];

const PhotoPlaceholder = () => (
  <div className="w-full h-full bg-muted flex items-center justify-center">
    <User className="w-16 h-16 text-muted-foreground/40" />
  </div>
);

const TeamCard = ({ member, index }: { member: TeamMember; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.05 }}
    viewport={{ once: true }}
    className="group"
  >
    <div className="aspect-square overflow-hidden rounded-lg mb-4 bg-muted">
      {member.photo ? (
        <img
          src={member.photo}
          alt={member.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <PhotoPlaceholder />
      )}
    </div>
    <h3 className="font-display text-lg font-semibold text-foreground mb-1">
      {member.name}
    </h3>
    <p className="text-sm text-primary font-medium mb-3">{member.role}</p>
    <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
  </motion.div>
);

const Actionnaires = () => {
  useEffect(() => {
    document.title = "Actionnaires | WeiD Education";
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Notre Équipe
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              WeiD réunit des professionnels d'exception, animés par une vision commune : 
              offrir aux étudiants les meilleures chances de réussite grâce à une pédagogie 
              d'excellence et un accompagnement personnalisé.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Direction Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Direction
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Les co-fondateurs de WeiD, unis par leur passion pour l'enseignement et l'excellence académique.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            {direction.map((member, index) => (
              <TeamCard key={member.name} member={member} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Shareholders Section */}
      <section className="py-16 bg-secondary/20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Actionnaires
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Des investisseurs et experts de premier plan qui croient en notre mission éducative.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {shareholders.map((member, index) => (
              <TeamCard key={member.name} member={member} index={index} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Actionnaires;
