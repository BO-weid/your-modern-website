import { useState } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProfessorTestimonialsSection } from "@/components/ProfessorTestimonialsSection";
import { ProfessorModal } from "@/components/ProfessorModal";
import { GraduationCap, BookOpen, Globe, Calculator, Languages, Trophy, MessageSquareQuote } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors } from "@/hooks/useProfessors";
import davidColle from "@/assets/david-colle.png";

const colleges = [
  {
    name: "Mathématiques",
    icon: Calculator,
    color: "primary",
    professors: [
      {
        name: "Jacques Malet",
        title: "Professeur de Mathématiques",
        bio: "Agrégé de mathématiques, professeur de chaire supérieure au lycée Saint Louis de 2001 à 2014, Jacques Malet fut aussi concepteur de sujets, correcteur et interrogateur pour HEC de 2010 à 2020, fonction qu'il assume à l'université Claude Bernard de Lyon I dans le cadre du concours d'entrée dans les écoles d'actuariat et de statistique (BECEAS). Il est par ailleurs diplômé de l'ISUP et possède un PhD en statistiques de Rutgers University, New Jersey.",
      },
      {
        name: "Alban Moreau",
        title: "Professeur de Mathématiques",
        bio: "Après une math spé MP*, Alban Moreau est diplômé du magistère de mathématiques de l'ENS Ulm ainsi que d'un DEA de mathématiques pures de l'université d'Orsay. Il poursuit ses études de topologie algébrique et géométrie algébrique dans les universités de Paris 7, Nagoya et Munich (LMU) et a été reçu à l'agrégation externe de mathématiques. Il a enseigné à Ipesup en classe préparatoire HEC jusqu'en 2020 avant de rejoindre Intégrale et WeiD où il enseigne en première année.",
      },
      {
        name: "Philippe Gallic",
        title: "Professeur de Mathématiques",
        bio: "Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d'abord en filière HEC puis en filière scientifique, en classe de mathématiques supérieures puis en mathématiques spéciales. Il a passé plus d'une vingtaine d'années au lycée Henri IV, a participé a de nombreux concours d'écoles d'ingénieurs, de recrutement de professeurs et a pendant une dizaine d'années, au tournant des années 2000, joué un rôle très actif au concours HEC. Il continue à garder le contact avec d'une part, les étudiants en effectuant des interrogations orales en MPSI et MP* dans les lycées du quartier latin, et, d'autre part, avec les lycéens, en participant au concours Tescia.",
      },
    ]
  },
  {
    name: "Lettres et Philosophie",
    icon: BookOpen,
    color: "accent",
    professors: [
      {
        name: "Daniel Saadoun",
        title: "Professeur de Philosophie - Chaire Supérieure",
        bio: "Agrégé de philosophie, Professeur de philosophie et de culture générale - Chaire Supérieure, Daniel Saadoun a enseigné en classe préparatoire au Lycée Saint Louis à Paris de 1995 à 2018. Il a été correcteur de l'épreuve de culture générale du Concours d'entrée à l'ENA de 2000 à 2007, membre du jury de concours d'entrée aux écoles de commerce HEC School of Management – ESCP Business School 1985 à 2021. Maître de conférences à Sciences Po Paris en philosophie publique, en sciences politiques, en humanités, il fut Président de jury de Grand Oral de 1993 à 2002. Il est co-auteur de L'Amitié, de La Paix chez Hachette Livre Université, ainsi que du Mal chez DUNOD.",
      },
      {
        name: "Blaise Bachofen",
        title: "Professeur de Philosophie",
        bio: "Normalien, agrégé et docteur en philosophie, Blaise Bachofen a enseigné la culture générale et la philosophie jusqu'en 2022 en classes préparatoires à Ipesup-Prepasup. Il est maitre de conférences à Cergy Paris-Université et à l'IEP de Saint Germain-en-Laye. Spécialiste du XVIIIème siècle, il l'est plus encore de Rousseau auquel il a consacré sa thèse, publiée chez Payot, et une édition commentée du Discours sur l'inégalité chez Garnier Flammarion.",
      },
      {
        name: "Juliette de Dieuleveult",
        title: "Professeure de Lettres et Philosophie",
        bio: "Normalienne (Ulm), agrégée de lettres modernes, Juliette de Dieuleveult a été plume en cabinets ministériels avant de rejoindre L'Oréal comme responsable marketing puis ressources humaines. Docteur en théologie et en études latines, elle enseigne dorénavant la philosophie et la théologie à l'Institut Catholique de Paris et au Collège des Bernardins. Ses recherches portent sur la patristique, en particulier sur l'œuvre de saint Augustin.",
      },
    ]
  },
  {
    name: "Économie, Sociologie, Histoire",
    icon: GraduationCap,
    color: "primary",
    professors: [
      {
        name: "David Colle",
        title: "Fondateur & Professeur d'ESH",
        bio: "Co-fondateur de WeiD, il a formé des générations d'étudiants aux concours des Grandes Écoles. Auteur de nombreux ouvrages de référence en économie et sociologie.",
        image: davidColle,
      },
    ]
  },
  {
    name: "Géopolitique",
    icon: Globe,
    color: "accent",
    professors: [
      {
        name: "François Ratte",
        title: "Professeur de Géopolitique",
        bio: "Normalien, agrégé d'Histoire, ancien élève du lycée Louis-le-Grand, François Ratte est rédacteur des comptes rendus à l'Assemblée nationale.",
      },
      {
        name: "Bénédicte Ourbak",
        title: "Professeure de Géopolitique",
        bio: "Agrégée d'histoire (reçue 12ème au concours d'entrée en 2024), Bénédicte Ourbak est également diplômée d'HEC Paris, de l'Université Paris II Panthéon Assas et titulaire du CAPA. Dès son intégration en Grande École, elle s'est vu proposer d'être khôlleuse en Géopolitique au Lycée Saint Louis où elle avait effectué – et majoré le concours d'entrée à HEC – sa classe préparatoire. Elle est en charge du cours d'HGG en seconde année de la classe préparatoire ainsi qu'au sein du programme Talents.",
      },
    ]
  },
  {
    name: "Langues",
    icon: Languages,
    color: "primary",
    professors: [
      {
        name: "Charlotte Audiard",
        title: "Professeure d'Anglais",
        bio: "Charlotte Audiard est normalienne, agrégée d'anglais et titulaire d'un DEA en littérature anglaise et arts du spectacle. Elle enseigne en classes préparatoires dans un grand lycée parisien, est membre de jurys de concours (écoles de commerce et d'ingénieurs) et régulièrement sollicitée pour des traductions. Elle est également musicienne, passionnée de cinéma et de pédagogie, outils qu'elle met au service de son enseignement dans une approche de coaching personnalisé.",
      },
      {
        name: "Jean-François Cailleux",
        title: "Professeur d'Allemand",
        bio: "Jean-François est un ancien élève de l'Ecole Normale Supérieure de la rue d'Ulm, licencié d'anglais et agrégé de l'Université en allemand. Durant toute sa carrière, il a enseigné en classes préparatoires dans l'enseignement public aussi bien que privé. Jusqu'à son départ à la retraite de l'Education Nationale en 2017, il a été Professeur de Chaire Supérieure et enseigné la littérature allemande dans les classes d'hypokhagne et khâgne du Lycée Fénelon à Paris. Parallèlement, il a travaillé à IPESUP de 1978 à 2021.",
      },
      {
        name: "Jaime Avila-Martínez",
        title: "Professeur d'Espagnol",
        bio: "Ancien élève de l'École normale supérieure de Lyon et professeur agrégé d'espagnol, Jaime Avila-Martínez a notamment enseigné à l'université de Paris I Panthéon-Sorbonne et Sciences-Po Paris. Il enseigne en classe préparatoire aux grandes écoles littéraire et commerciale au lycée Stanislas à Paris et à WeiD. Jaime participe à de nombreux jurys de concours (Agrégation externe d'espagnol, CAPES externe d'espagnol, Concours général des lycées). Il travaille en tandem avec Claudina Corel.",
      },
      {
        name: "Claudina Corel",
        title: "Professeure d'Espagnol",
        bio: "Agrégée d'espagnol, Claudina Corel a été jury aux concours du Capes et a participé au pilotage des nouveaux programmes LLCE. Elle a par ailleurs été formatrice à l'Agrégation interne à Paris IV Sorbonne et au collège Sévigné. Passionnée de cinéma, elle l'a enseigné dans le cadre des cours d'Arts Visuels et a animé un ciné-club au Studio des Ursulines pendant dix ans. Elle enseigne actuellement en CPGE à Sainte Croix à Neuilly et à WeiD et poursuit son travail de traductrice pour des revues de psychanalyse.",
      },
      {
        name: "Anne-Gaëlle Delhaye",
        title: "Professeure d'Italien",
        bio: "Agrégée d'italien, Anne-Gaëlle Delhaye enseigne depuis une vingtaine d'années, au lycée puis en classes préparatoires ECG ou dans le cadre de l'inter-scolarité pour des élèves d'Henri IV et de Louis le Grand. Elle est également directrice d'écoles bilingues, traductrice et auteur de Se préparer aux épreuves de traduction en italien (Ellipses, 2021).",
      },
      {
        name: "Kang Wang",
        title: "Professeure de Chinois",
        bio: "Enseignante de chinois en CPGE depuis 10 ans, elle intervient dans plusieurs classes préparatoires HEC à Paris. Ancienne professeure de chinois et de civilisation comparée à l'Université Paris-Sorbonne et dans des écoles de commerce, elle a également été conceptrice et membre de jury pour divers concours. Sa méthode pédagogique est à la fois rigoureuse et personnalisée, intégrant une riche dimension culturelle et civilisationnelle.",
      },
    ]
  },
];

const PrepaECGProfesseurs = () => {
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(null);
  const { data: dbProfessors } = useProfessors();

  // Function to find matching professor in DB by last name
  const findDbProfessor = (professorName: string) => {
    if (!dbProfessors) return null;
    const lastName = professorName.split(' ').pop()?.toLowerCase();
    return dbProfessors.find(p => 
      p.name.toLowerCase().includes(lastName || '') || 
      p.slug.toLowerCase().includes(lastName || '')
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <Link to="/formations/prepa-ecg" className="text-primary hover:underline">
              WeiD Prépa ECG
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Corps professoral</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Le corps professoral
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Découvrez les professeurs WeiD, issus des meilleures prépas et Grandes Écoles de France.
          </motion.p>
        </div>
      </section>

      {/* État d'esprit */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-8">Un état d'esprit</h2>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p>
                  <strong className="text-foreground">WeiD se structure, pédagogiquement, en collèges.</strong> Les professeurs de chaque discipline échangent, déterminent en équipe ce qui est le plus efficace pour leur discipline, ce qu'il est bon de conserver, ce qu'il est bon de faire évoluer.
                </p>
                
                <p>
                  Les professeurs, sélectionnés pour leur <strong className="text-foreground">savoir-faire</strong>, leur <strong className="text-foreground">implication</strong> auprès des étudiants et la <strong className="text-foreground">reconnaissance</strong> dont ils bénéficient auprès d'anciens intégrés, déterminent, conjointement avec David Colle, les orientations pédagogiques.
                </p>
                
                <div className="bg-background rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Les spécificités WeiD sont le fruit des échanges avec les professeurs</h3>
                  <ul className="space-y-4 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité en <strong className="text-foreground">mathématiques première année</strong> de bénéficier d'un enseignement unique maths appro et appli (12h possibles)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche novatrice du suivi personnalisé en <strong className="text-foreground">Anglais</strong> et en particulier de l'oral</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une flexibilité en <strong className="text-foreground">lettres et philosophie</strong> : 6, 7 ou 8 heures par semaine selon les thèmes abordés</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une nouvelle approche du cours <strong className="text-foreground">d'économie, sociologie, histoire</strong> en trois temps</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité de choisir une <strong className="text-foreground">Majeure</strong> (environnement, tech, droit, finance, luxe…)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Collèges */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Les Collèges</h2>
            <p className="text-muted-foreground text-lg">Des professeurs sélectionnés pour leur savoir-faire et leur implication</p>
          </motion.div>
          
          <div className="space-y-16">
            {colleges.map((college, collegeIndex) => (
              <motion.div
                key={college.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: collegeIndex * 0.1 }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className={`w-14 h-14 rounded-xl bg-${college.color}/10 flex items-center justify-center`}>
                    <college.icon className={`w-7 h-7 text-${college.color}`} />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">{college.name}</h3>
                </div>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {college.professors.map((professor, index) => {
                    const dbProf = findDbProfessor(professor.name);
                    return (
                      <motion.div
                        key={professor.name}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                      >
                        {professor.image ? (
                          <img 
                            src={professor.image} 
                            alt={professor.name}
                            className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                            <span className="text-2xl font-serif font-bold text-primary">
                              {professor.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        )}
                        <h4 className="text-lg font-semibold text-foreground mb-1">{professor.name}</h4>
                        <p className="text-sm text-primary mb-3">{professor.title}</p>
                        <p className="text-sm text-muted-foreground mb-4">{professor.bio}</p>
                        
                        {dbProf && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => setSelectedProfessorId(dbProf.id)}
                            className="w-full mt-2 gap-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/20"
                          >
                            <MessageSquareQuote className="w-4 h-4" />
                            Témoignages concernant ce professeur
                          </Button>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Langues rares */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-4">Langues rares également disponibles</h3>
            <p className="text-muted-foreground mb-6">
              Au-delà de l'espagnol, allemand et italien, nous proposons également des "langues rares" : 
              <strong className="text-foreground"> russe, chinois, hébreu, arabe, portugais</strong>.
            </p>
            <p className="text-sm text-muted-foreground">
              Pour toute information supplémentaire, contactez-nous via{" "}
              <a href="mailto:contact@weid.one" className="text-primary hover:underline">contact@weid.one</a>
            </p>
          </div>
        </div>
      </section>

      {/* Témoignages étudiants sur les professeurs */}
      <ProfessorTestimonialsSection 
        title="Ce que nos étudiants disent de nos professeurs"
        subtitle="Témoignages"
        featured={true}
      />

      {/* CTA */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Rejoignez l'excellence WeiD
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez de l'accompagnement des meilleurs professeurs pour atteindre vos objectifs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                  Candidater maintenant
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  <Trophy className="w-5 h-5 mr-2" />
                  Voir nos résultats
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <ProfessorModal
        professorId={selectedProfessorId}
        open={!!selectedProfessorId}
        onOpenChange={(open) => !open && setSelectedProfessorId(null)}
      />
      <Footer />
    </div>
  );
};

export default PrepaECGProfesseurs;
