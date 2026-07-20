import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Linkedin } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import JPOBanner from '@/components/JPOBanner';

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
import francoisWatPhoto from '@/assets/shareholders/francois-wat.png';
import davidChataignerPhoto from '@/assets/shareholders/david-chataigner.png';
import angelSanJuanPhoto from '@/assets/shareholders/angel-san-juan.png';
import francoisRattePhoto from '@/assets/shareholders/francois-ratte.png';
import blaiseBachofenPhoto from '@/assets/shareholders/blaise-bachofen.png';
import benedicteOurbakPhoto from '@/assets/shareholders/benedicte-ourbak.png';
import julietteDeDieuleveultPhoto from '@/assets/shareholders/juliette-de-dieuleveult.png';
import emmanuelPoidevinPhoto from '@/assets/shareholders/emmanuel-poidevin.png';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  photo?: string;
  linkedin?: string;
}

const direction: TeamMember[] = [
  {
    name: "David Colle",
    role: "Co-fondateur & Président",
    bio: "David Colle enseigne l'économie en classes préparatoires HEC depuis une vingtaine d'années. Diplômé de l'université Paris Dauphine, il s'est spécialisé en Théorie monétaire et financière, en Histoire et épistémologie de la pensée économique. Il est chargé de cours en classe préparatoire INSP (ENA) à l'Université de Paris II-Assas et est intervenu en tant que conférencier dans de nombreuses institutions (EDF, Bouygues, Festival de géopolitique...). Il a conseillé à titre privé un ancien ministre de l'industrie, des PME et du commerce extérieur. Grand collectionneur de musique classique, il a pratiqué le piano et est spécialiste de l'histoire de l'interprétation.",
    photo: davidCollePhoto,
    linkedin: "https://www.linkedin.com/in/david-colle-41784057/"
  },
  {
    name: "Simon Chaussende",
    role: "Co-fondateur",
    bio: "Simon intègre HEC Paris en 2019 après deux ans de classe préparatoire où il a rencontré David Colle, son professeur d'économie. Il a été Président du Bureau des Élèves d'HEC Paris et s'est passionné pour les sujets d'enseignement et d'éducation supérieure. Avant de se lancer dans WeiD, il est passé par la banque d'affaires (M&A) et le Venture Capital. Il effectue un double diplôme HEC-Polytechnique dans le cadre de la majeure \"PIC\". Passionné de voile et instructeur, il a pratiqué à haut niveau la planche à voile.",
    photo: simonChaussendePhoto,
    linkedin: "https://www.linkedin.com/in/simon-chaussende/"
  }
];

const shareholders: TeamMember[] = [
  {
    name: "Emmanuel Poidevin",
    role: "Fondateur, e-Attestations.com",
    bio: "Créateur et chef d'entreprise, Emmanuel Poidevin est devenu, en 2023, mécène de la Fondation de l'Université Paris-Saclay. Il soutient la chaire World Education Heritage, le programme d'éducation des jeunes au patrimoine mondial, porté par l'UNESCO. C'est en 2008 qu'il fonde e-Attestations.com, une PME installée à Massy qui édite des logiciels de gouvernance, de gestion des risques et d'évaluation continue de la conformité des tiers. Il a été également, entre 2012 et 2017, expert auprès de la commission européenne sur les marchés publics électroniques.",
    photo: emmanuelPoidevinPhoto
  },
  {
    name: "Pierre-Henri Chappaz",
    role: "Associé Gérant, Rothschild & Co",
    bio: "Pierre-Henri Chappaz est Associé Gérant de Rothschild & Co à Paris et responsable des activités de banque d'investissement Tech de la firme pour l'Europe. Il a plus de 20 ans d'expérience en banque d'investissement, conseillant des transactions totalisant plus de 100 milliards de dollars. Diplômé de l'ESSEC en 2003, avec une double spécialisation en finance et en droit, il a enseigné à l'ESSEC entre 2003 et 2004. Il est gérant de la commandite Rothschild & Cie depuis janvier 2013 et Managing Director au sein des activités « Global Financing Advisory » depuis 2014.",
    photo: pierreHenriChappazPhoto
  },
  {
    name: "Charles Beigbeder",
    role: "Serial Entrepreneur",
    bio: "Après des études au lycée Montaigne puis au lycée Louis-le-Grand, Charles Beigbeder intègre l'École centrale Paris en 1985. Il commence sa carrière chez Matra Marconi Space, avant de rejoindre la finance chez Paribas, Crédit Suisse First Boston et MC-BBL Securities. En 1997, il fonde Selftrade, site de courtage en ligne. En 2002, il lance l'opérateur d'électricité Poweo. En 2007, il crée Audacia et AgroGeneration.",
    photo: charlesBeigbederPhoto
  },
  {
    name: "François Wat",
    role: "Associé-gérant, Rothschild Paris",
    bio: "Associé-gérant et Co-Head of Global Equity Advisory chez Rothschild Paris depuis 2008. Il a été Managing Director chez Deutsche Bank, responsable des marchés de capitaux (Equity Capital Market) pour l'Asie Pacifique, basé à Hong-Kong. Il a également été Managing Director chez S.G. Warburg Securities et directeur à la banque Lazard & Cie à Paris. Diplômé d'une maîtrise de droit des affaires et fiscalité de l'Université de Paris et de l'Institut d'études politiques de Paris.",
    photo: francoisWatPhoto
  },
  {
    name: "David Chataigner",
    role: "CFO, GDG Investissements",
    bio: "Diplômé de l'ESSEC, licencié de Droit et membre de la RICS, fort de près de 12 années d'expérience dans le domaine de la finance immobilière, David Chataigner occupe le poste de Chief Financial Officer au sein de GDG Investissements. Il a commencé sa carrière chez DTZ/Cushman & Wakefield avant de rejoindre EY en 2016 dans le département Corporate Finance, où il est devenu Senior Manager. Il est également passionné de photographie et de voile légère.",
    photo: davidChataignerPhoto
  },
  {
    name: "Emmanuel Picard",
    role: "Associé, EY",
    bio: "Emmanuel Picard est associé chez EY. Après une école de commerce, il a débuté dans l'audit financier et le commissariat aux comptes. Spécialisé depuis vingt ans dans le conseil aux transactions, il réalise chaque année une quarantaine de missions de due diligence pour des clients Corporate ou Private Equity. Il est responsable du Middle Market pour EY TAS et anime une équipe de 50 collaborateurs. Expert-comptable diplômé et commissaire aux comptes.",
    photo: emmanuelPicardPhoto
  },
  {
    name: "Séverine Schrameck",
    role: "Avocate d'affaires, Cleary Gottlieb",
    bio: "Séverine Schrameck est avocate d'affaires au sein du cabinet Cleary Gottlieb et lauréate du French American Foundation Young Leaders 2022 Class. Diplômée d'HEC, de l'Université de Paris I - Panthéon-Sorbonne et de Sciences Po Paris, elle est spécialiste de droit européen et français de la concurrence, qu'elle enseigne à HEC. Elle s'occupe du contrôle des concentrations, des enquêtes sur les cartels, des abus de position dominante et des aides d'État.",
    photo: severineSchrameckPhoto
  },
  {
    name: "Yeram Kim",
    role: "Avocate, White & Case LLP",
    bio: "Yeram Kim est avocate spécialisée en droit des affaires au sein de l'équipe Corporate/M&A de White & Case LLP. Elle accompagne ses clients sur leurs projets d'acquisition, de cession, de fusion et de partenariats stratégiques. Elle conseille également des startups dans leur structuration juridique et leurs levées de fonds. Après des études au Lycée Henri IV, elle a réalisé son cursus de droit à Panthéon-Assas (Master 2 Droit des Affaires 2015) et effectué un échange à la Seoul National University.",
    photo: yeramKimPhoto
  },
  {
    name: "Olivier Huyghues Despointes",
    role: "Avocat d'affaires, Darrois Villey Maillot Brochier",
    bio: "Olivier est avocat d'affaires au sein du cabinet Darrois Villey Maillot Brochier après plusieurs années chez De Pardieu Brocas Maffei puis Linklaters à Paris et Londres. Il conseille les clients dans des opérations de fusions et acquisitions, d'offres publiques, de capital-investissement et de gouvernance. Il a développé une grande expérience dans la restructuration des groupes. Diplômé de l'ESSEC, d'une Maîtrise de droit à Cergy-Pontoise et d'un DJCE à Montpellier.",
    photo: olivierHuyghuesDespointes
  },
  {
    name: "Pierre-Louis d'Argenlieu",
    role: "Fondateur, PurpleShares",
    bio: "Pierre-Louis est le fondateur de PurpleShares, structure d'investissement dans des petites et moyennes entreprises. Diplômé de l'ESCP, il a d'abord travaillé pour KPMG en tant que consultant en gestion avant de rejoindre Cambon Partners, contribuant à la réalisation de 20 opérations de fusion et acquisition en 5 ans. Il a ensuite lancé Alex Legal, une entreprise de technologie SaaS.",
    photo: pierreLouisDargenlieuPhoto
  },
  {
    name: "Etienne Mallengier",
    role: "Conseiller, iVESTA Family Office",
    bio: "Etienne Mallengier a construit sa carrière en conseillant des personnes et familles très fortunées. Ancien élève de HEC Paris / CEMS (Université de St-Gall), avec des diplômes complémentaires en économie (Paris-Dauphine) et en droit des affaires (Paris 1). Expérience en gestion de fortune (Credit Suisse), private equity (Bpifrance Mid & Large Cap Team), conseil stratégique (cabinet du Dr Jacques Attali) et FinTech. Il travaille dorénavant comme conseiller au sein d'iVESTA.",
    photo: etienneMallengierPhoto
  },
  {
    name: "Emmanuel Attias",
    role: "Gestionnaire d'actifs, Gecina",
    bio: "Emmanuel Attias est diplômé d'HEC Paris et a une expérience d'enseignant en économie pour les lycéens et étudiants en prépa depuis 2013. Spécialisé dans la finance immobilière, il a occupé différents postes chez Goldman Sachs, EY et Klépierre. Il travaille actuellement chez Gecina, foncière de premier plan en France, comme gestionnaire d'actifs.",
    photo: emmanuelAttiasPhoto
  },
  {
    name: "Angel San Juan",
    role: "Architecte, Valode & Pistre",
    bio: "Angel San Juan est architecte au sein du prestigieux cabinet Valode & Pistre à Paris. De nationalité espagnole, il a étudié au sein des universités CEU San Pablo et Politecnica de Madrid. Il a eu l'opportunité de travailler sur des projets de très grande envergure à Paris (Arche de la Défense, Hôtel de la Poste, etc.).",
    photo: angelSanJuanPhoto
  },
  {
    name: "François Ratte",
    role: "Rédacteur, Assemblée nationale",
    bio: "Normalien, agrégé d'Histoire, ancien élève du lycée Louis-le-Grand, François Ratte est rédacteur des comptes rendus à l'Assemblée nationale.",
    photo: francoisRattePhoto
  },
  {
    name: "Daniel Saadoun",
    role: "Professeur de philosophie - Chaire Supérieure",
    bio: "Agrégé de philosophie, Daniel Saadoun a enseigné en classe préparatoire au Lycée Saint Louis à Paris de 1995 à 2018. Correcteur de l'épreuve de culture générale du Concours d'entrée à l'ENA de 2000 à 2007, membre du jury HEC - ESCP de 1985 à 2021. Maître de conférences à Sciences Po Paris, il fut Président de jury de Grand Oral de 1993 à 2002. Co-auteur de L'Amitié, La Paix (Hachette) et Le Mal (Dunod).",
    photo: danielSaadounPhoto
  },
  {
    name: "Blaise Bachofen",
    role: "Maître de conférences, Cergy Paris-Université",
    bio: "Normalien, agrégé et docteur en philosophie, Blaise Bachofen a enseigné la culture générale et la philosophie jusqu'en 2022 en classes préparatoires à Ipesup-Prepasup. Il est maître de conférences à Cergy Paris-Université et à l'IEP de Saint Germain-en-Laye. Spécialiste du XVIIIème siècle et de Rousseau, il a consacré sa thèse (publiée chez Payot) et une édition commentée du Discours sur l'inégalité (Garnier Flammarion) à ce philosophe.",
    photo: blaiseBachofenPhoto
  },
  {
    name: "Jacques Malet",
    role: "Professeur de mathématiques - Chaire Supérieure",
    bio: "Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, Jacques Malet fut concepteur de sujets, correcteur et interrogateur pour HEC de 2010 à 2020, fonction qu'il assume à l'université Claude Bernard de Lyon I pour le concours BECEAS. Diplômé de l'ISUP et PhD en statistiques de Rutgers University, New Jersey."
  },
  {
    name: "Bénédicte Ourbak",
    role: "Professeure d'Histoire-Géographie-Géopolitique",
    bio: "Agrégée d'histoire (12ème au concours 2024), Bénédicte Ourbak est également diplômée d'HEC Paris, de Paris II Panthéon Assas et titulaire du CAPA. Elle a majoré le concours d'entrée à HEC au Lycée Saint Louis. Khôlleuse en Géopolitique dès son intégration, elle est en charge du cours d'HGG en seconde année de classe préparatoire et au sein du programme Talents.",
    photo: benedicteOurbakPhoto
  },
  {
    name: "Juliette de Dieuleveult",
    role: "Enseignante, Institut Catholique de Paris",
    bio: "Normalienne (Ulm), agrégée de lettres modernes, Juliette de Dieuleveult a été plume en cabinets ministériels avant de rejoindre L'Oréal comme responsable marketing puis ressources humaines. Docteur en théologie et en études latines, elle enseigne dorénavant la philosophie et la théologie à l'Institut Catholique de Paris et au Collège des Bernardins. Ses recherches portent sur la patristique, en particulier sur l'œuvre de saint Augustin.",
    photo: julietteDeDieuleveultPhoto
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
    <div className="flex items-center gap-2 mb-1">
      <h3 className="font-display text-lg font-semibold text-foreground">
        {member.name}
      </h3>
      {member.linkedin && (
        <a 
          href={member.linkedin} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-muted-foreground hover:text-primary transition-colors"
          aria-label={`LinkedIn de ${member.name}`}
        >
          <Linkedin className="w-4 h-4" />
        </a>
      )}
    </div>
    <p className="text-sm text-primary font-medium mb-3">{member.role}</p>
    <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
  </motion.div>
);

const Actionnaires = () => {
  useEffect(() => {
    document.title = "Actionnaires | WeiD Education, prépa privée";
  }, []);

  return (
    <>
      <JPOBanner />
      <Navbar />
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
              Les actionnaires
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
      <Footer />
    </>
  );
};

export default Actionnaires;
