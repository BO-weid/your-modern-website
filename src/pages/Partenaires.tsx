import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { Handshake, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDocumentHead } from "@/hooks/useDocumentHead";

// Import partner logos
import logoZeneduc from "@/assets/partners/logo-zeneduc.png";
import logoPuf from "@/assets/partners/logo-puf.webp";
import logoYoufirst from "@/assets/partners/logo-youfirst.jpg";
import logoArticle1 from "@/assets/partners/logo-article1.png";
import logoAvekapeti from "@/assets/partners/logo-avekapeti.png";
import logoPourleco from "@/assets/partners/logo-pourleco.png";
import logoForbes from "@/assets/partners/logo-forbes.png";
import logoTonavenir from "@/assets/partners/logo-tonavenir.png";
import logoFigaroEtudiant from "@/assets/partners/logo-figaro-etudiant.png";
import logoAzimut from "@/assets/partners/logo-azimut.png";
import logoBernardins from "@/assets/partners/logo-bernardins.png";
import logoPianissimes from "@/assets/partners/logo-pianissimes.png";
import logoSorbonne from "@/assets/partners/logo-sorbonne.png";
import logoEliteAthletes from "@/assets/partners/logo-elite-athletes.png";
import logoHecParisColor from "@/assets/partners/logo-hec-paris-color.png";

// Background images
import campusWorking1 from "@/assets/campus-working-1.jpg";
import partenariatsHero from "@/assets/partenariats-hero.jpg";

interface Partner {
  name: string;
  description: string;
  logo?: string;
  website: string;
}

const partners: Partner[] = [
  {
    name: "Université Paris 1 Panthéon-Sorbonne",
    description: "En partenariat avec l'Université Paris 1 Panthéon-Sorbonne, nous participons à un cycle annuel de conférences de philosophie, offrant à nos étudiants un accès privilégié à la réflexion.",
    logo: logoSorbonne,
    website: "https://www.sorbonne-universite.fr/"
  },
  {
    name: "Collège des Bernardins",
    description: "En partenariat avec le Collège des Bernardins, nous organisons des cycles de conférences en géopolitique et en économie tout au long de l'année, accessibles à nos étudiants.",
    logo: logoBernardins,
    website: "https://www.collegedesbernardins.fr/"
  },
  {
    name: "Les Pianissimes",
    description: "Association qui organise des concerts et festivals pour mettre en lumière de jeunes artistes. Dans le cadre de WeiD School Talents, nous collaborons pour valoriser nos pianistes.",
    logo: logoPianissimes,
    website: "https://www.pianissimes.org/"
  },
  {
    name: "Elite Athletes",
    description: "Ce partenariat ouvre concrètement aux étudiants de WeiD School Talents un accès privilégié aux universités américaines par Elite Athletes, grâce à un dispositif structuré et lisible. Cela se traduit notamment par un parcours spécifique qui sera proposé sur la dernière année du cursus Bachelor afin de préparer les étudiants qui le souhaitent aux standards académiques pour intégrer une université américaine en Master.",
    logo: logoEliteAthletes,
    website: "https://www.eliteathletes.fr/"
  },
  {
    name: "HEC Paris",
    description: "Ce partenariat est un partenariat de mentorat entre les étudiants de HEC Paris et les étudiants de WeiD School Talents, dans le cadre de la promotion de la diversité des parcours en grande école.",
    logo: logoHecParisColor,
    website: "https://www.hec.edu/fr"
  },
  {
    name: "PUF",
    description: "Premier éditeur français en sciences humaines et sociales, les Presses universitaires de France (Puf) diffusent depuis près de 100 ans les travaux d'universitaires et de chercheurs pour contribuer à l'intelligence du monde et à la réflexion.",
    logo: logoPuf,
    website: "https://humensis.com/puf/"
  },
  {
    name: "Youfirst Campus",
    description: "YouFirst Campus, anciennement Campuséa, vous accompagne dans la réussite de vos études et met à votre disposition des résidences étudiantes situées au cœur des grandes villes et à proximité des écoles.",
    logo: logoYoufirst,
    website: "https://campus.youfirst.co/fr"
  },
  {
    name: "Article 1",
    description: "Article 1 est une association française engagée pour l'égalité des chances et le soutien des élèves issus de milieux populaires.",
    logo: logoArticle1,
    website: "https://article-1.eu/"
  },
  {
    name: "Avekapeti",
    description: "Des repas équilibrés faits maison pour une nourriture saine et variée pour nos étudiants.",
    logo: logoAvekapeti,
    website: "https://www.avekapeti.com/"
  },
  {
    name: "Pour l'Eco",
    description: "Pour L'Eco est un magazine économique qui décrypte l'actualité du monde économique. Nos étudiants participent à la rédaction de certains articles depuis 2022.",
    logo: logoPourleco,
    website: "https://www.pourleco.com/"
  },
  {
    name: "Forbes",
    description: "Forbes est un magazine économique américain fondé en 1917 par Bertie Charles Forbes.",
    logo: logoForbes,
    website: "https://www.forbes.com/"
  },
  {
    name: "Tonavenir",
    description: "Tonavenir est un réseau de Conseillers d'orientation fondé en 2009. Partenaire de STUDYRAMA, il accompagne les jeunes de 14 à 25 ans.",
    logo: logoTonavenir,
    website: "https://www.tonavenir.net/"
  },
  {
    name: "Le Figaro Étudiant",
    description: "Le Figaro Étudiant est un média du groupe Figaro qui a pour objectif d'informer les parents et d'aider les collégiens, lycéens et étudiants à prendre des décisions éclairées concernant leur parcours scolaire.",
    logo: logoFigaroEtudiant,
    website: "https://etudiant.lefigaro.fr/"
  },
  {
    name: "AZIMUT",
    description: "AZIMUT informe et conseille les parents qui souhaitent accompagner leurs enfants dans leurs projets d'orientation.",
    logo: logoAzimut,
    website: "https://azimut-orientation.com/"
  },
  {
    name: "Zeneduc",
    description: "Des méthodes uniques pour développer vos compétences et gagner en confiance en vous. Parce qu'un apprentissage réussi passe par une meilleure connaissance de soi, Zeneduc réinvente la formation.",
    logo: logoZeneduc,
    website: "https://www.zeneduc.com/"
  }
];

const Partenaires = () => {
  useDocumentHead({
    title: 'Nos partenaires — WeiD Education',
    description: "Les partenaires de WeiD Education : Université Paris 1 Panthéon-Sorbonne, PUF, Forbes, Article 1 et bien d'autres, au service de la réussite et de l'ouverture de nos étudiants.",
    canonicalUrl: 'https://weid.education/partenaires',
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section - Navy Blue */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden pt-20 bg-background">
        <div className="absolute inset-0">
          <img src={partenariatsHero} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/40 to-background" />
        </div>
        
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="section-subheading"
          >
            Partenariats
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mt-4 mb-6"
          >
            Au service de la <span className="text-gradient">connaissance</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Un réseau de partenaires de confiance pour accompagner nos étudiants dans leur réussite
          </motion.p>
        </div>
      </section>

      {/* Partners Grid - Beige with background photo */}
      <section className="py-20 bg-section-light-bg relative overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0">
          <img 
            src={partenariatsHero} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              Découvrez nos <span className="text-primary">partenaires</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {partners.map((partner, index) => (
              <motion.div
                key={partner.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group bg-white rounded-2xl p-6 border border-gray-200 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                {/* Logo */}
                <div className="h-24 flex items-center justify-center mb-6 rounded-xl p-4">
                  {partner.logo ? (
                    <img 
                      src={partner.logo} 
                      alt={`Logo ${partner.name}`}
                      className="max-h-16 max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-gray-800">{partner.name}</span>
                  )}
                </div>

                {/* Content */}
                <h3 className="text-xl font-serif font-bold text-gray-900 mb-3">
                  {partner.name}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed mb-4">
                  {partner.description}
                </p>

                {/* Link */}
                <Button 
                  variant="lightFilled" 
                  size="sm" 
                  className="rounded-full w-full"
                  asChild
                >
                  <a href={partner.website} target="_blank" rel="noopener noreferrer">
                    Aller sur le site
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Partnership - Navy Blue with background photo */}
      <section className="py-20 bg-background relative overflow-hidden">
        {/* Background photo */}
        <div className="absolute inset-0">
          <img 
            src={campusWorking1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-primary/10 to-gold/10 rounded-3xl p-8 md:p-12 text-center border border-primary/20 max-w-4xl mx-auto"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Handshake className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-4">
              Devenir partenaire de WeiD
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              Vous êtes une école, une entreprise ou une institution et souhaitez rejoindre notre réseau de partenaires ? Contactez-nous pour explorer les possibilités de collaboration.
            </p>
            <Button className="rounded-full" asChild>
              <a href="/contact">
                <Handshake className="w-5 h-5 mr-2" />
                Nous contacter
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default Partenaires;
