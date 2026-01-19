import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/PageHero";
import { SEOHead, schoolTalentsSEO, schoolTalentsStructuredData } from "@/components/SEOHead";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors } from "@/hooks/useProfessors";
import { Skeleton } from "@/components/ui/skeleton";
import { JPOBanner } from "@/components/JPOBanner";
import { SchoolTalentsSubNav } from "@/components/FormationSubNav";

// Imports statiques pour les photos des professeurs
import audeGoeminnePhoto from "@/assets/professors/aude-goeminne.png";
import timotheeCardonPhoto from "@/assets/professors/timothee-cardon.png";
import ambroiseSoubrierPhoto from "@/assets/professors/ambroise-soubrier.png";
import pierreAdrienBabeauPhoto from "@/assets/professors/pierre-adrien-babeau.png";
import charlesHenriSentisPhoto from "@/assets/professors/charles-henri-sentis.png";
import pierreLouisGourdouxPhoto from "@/assets/professors/pierre-louis-gourdoux.png";
import taniaSanchezPhoto from "@/assets/professors/tania-sanchez.png";
import charlotteAudiardPhoto from "@/assets/professors/charlotte-audiard.png";
import francoisFillettePhoto from "@/assets/professors/francois-fillette.png";
import davidCollePhoto from "@/assets/david-colle-new.png";
import simonChaussendePhoto from "@/assets/simon-chaussende.png";
import francoisLibertPhoto from "@/assets/francois-libert.png";
import heroImage1 from "@/assets/talents-action/equipe-louvre-visite.jpg";
import heroImage2 from "@/assets/talents-action/equipe-francois-cours.jpg";
import heroImage3 from "@/assets/talents-action/equipe-hec-entree.jpg";

// Mapping slug -> photo importée
const professorPhotos: Record<string, string> = {
  'aude-goeminne': audeGoeminnePhoto,
  'timothee-cardon': timotheeCardonPhoto,
  'ambroise-soubrier': ambroiseSoubrierPhoto,
  'pierre-adrien-babeau': pierreAdrienBabeauPhoto,
  'charles-henri-sentis': charlesHenriSentisPhoto,
  'pierre-louis-gourdoux': pierreLouisGourdouxPhoto,
  'tania-sanchez': taniaSanchezPhoto,
  'charlotte-audiard': charlotteAudiardPhoto,
  'francois-fillette': francoisFillettePhoto,
  'david-colle-talents': davidCollePhoto,
};

const team = [
  {
    name: "Simon Chaussende",
    title: "Co-fondateur & Directeur",
    bio: "Diplômé HEC-Polytechnique, ancien Président du BDE d'HEC Paris. Passé par la banque d'affaires et le Venture Capital avant de cofonder WeiD.",
    image: simonChaussendePhoto,
  },
  {
    name: "David Colle",
    title: "Co-fondateur & Directeur pédagogique",
    bio: "Professeur d'économie en classes préparatoires HEC depuis 20 ans. Spécialiste en théorie monétaire et histoire de la pensée économique.",
    image: davidCollePhoto,
  },
  {
    name: "François Libert",
    title: "Directeur des Talents Sportifs",
    bio: "Expert du sport de haut niveau, il accompagne les athlètes dans leur double projet sport-études.",
    image: francoisLibertPhoto,
  },
];

const SchoolTalentsProfesseurs = () => {
  const { data: professors, isLoading } = useProfessors('school-talents');

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        {...schoolTalentsSEO.equipe}
        canonical="https://weid.education/formations/weid-school-talents/equipe"
        structuredData={schoolTalentsStructuredData}
      />
      <Navbar />
      <JPOBanner />
      <SchoolTalentsSubNav />
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        imagePositions={['center', 'left 30%', 'center']}
        breadcrumb={{ label: 'WeiD School Talents', href: '/formations/weid-school-talents' }}
        title="L'équipe pédagogique"
        subtitle="Une équipe pluridisciplinaire au service des talents d'exception."
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Direction - Section beige */}
      <section className="py-20 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">L'équipe fondatrice</h2>
            <p className="text-section-light-muted text-lg">Les fondateurs et directeurs de WeiD Talents</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl overflow-hidden border border-border/20 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="aspect-square bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center overflow-hidden">
                  {member.image ? (
                    <img 
                      src={member.image} 
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <span className="text-6xl font-serif font-bold text-primary/50">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-section-light-fg mb-1">{member.name}</h3>
                  <p className="text-sm text-primary mb-3">{member.title}</p>
                  <p className="text-sm text-section-light-muted">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Professeurs - Section bleu marine */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Nos professeurs</h2>
            <p className="text-muted-foreground text-lg">Des intervenants d'excellence pour chaque discipline</p>
          </motion.div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="bg-card rounded-2xl overflow-hidden border border-border/50">
                  <Skeleton className="aspect-square" />
                  <div className="p-6 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {professors?.map((professor, index) => (
                <motion.div
                  key={professor.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                >
                  <div className="aspect-square bg-gradient-to-b from-gray-50 to-gray-100 flex items-end justify-center overflow-hidden">
                    {professorPhotos[professor.slug] ? (
                      <img 
                        src={professorPhotos[professor.slug]} 
                        alt={professor.name}
                        className="w-full h-full object-contain object-bottom group-hover:scale-105 transition-transform duration-500"
                        style={{ filter: 'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.2))' }}
                      />
                    ) : (
                      <span className="text-5xl font-serif font-bold text-primary/50">
                        {professor.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-1">{professor.name}</h3>
                    <p className="text-sm text-primary font-medium mb-3">{professor.subject}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{professor.bio}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Vidéo témoignage étudiant */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Témoignage</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Dans la peau d'un <span className="text-gradient">étudiant WeiD</span>
            </h2>
            <p className="text-muted-foreground">
              Découvrez le quotidien de Martin Cornu, athlète de l'équipe de France de canoë-kayak.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
              <iframe
                src="https://www.youtube.com/embed/jzIECV8nmlE?start=46"
                title="Dans la peau de Martin Cornu - Étudiant WeiD Talents"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Partenaires - Section beige */}
      <section className="py-20 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6">
                Un écosystème unique
              </h2>
              <p className="text-section-light-muted text-lg mb-8">
                WeiD Talents bénéficie de partenariats privilégiés avec les plus grandes institutions : 
                <strong className="text-section-light-fg"> HEC Paris</strong>, 
                <strong className="text-section-light-fg"> l'INSEP</strong>, et de nombreuses entreprises partenaires 
                qui interviennent directement auprès de nos étudiants.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                {["HEC Paris", "INSEP", "Grandes Entreprises", "Fédérations"].map((partner) => (
                  <span 
                    key={partner}
                    className="px-6 py-3 bg-white rounded-xl border border-border/20 text-section-light-fg font-medium shadow-sm"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA - Section bleu marine */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Rejoignez WeiD Talents
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Développez votre talent tout en construisant votre avenir professionnel.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link to="/candidature">
                  Candidater maintenant
                </Link>
              </Button>
              <Button variant="outline" size="xl" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/formations/school-talents">
                  Découvrir la formation
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SchoolTalentsProfesseurs;
