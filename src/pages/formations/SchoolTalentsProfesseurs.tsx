import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SEOHead, schoolTalentsSEO, schoolTalentsStructuredData } from "@/components/SEOHead";
import { TalentsProfessorsSection } from "@/components/TalentsProfessorsSection";
import { JPOBanner } from "@/components/JPOBanner";
import { SchoolTalentsSubNav } from "@/components/FormationSubNav";
import { SchoolTalentsCTA } from "@/components/SchoolTalentsCTA";

import heroImage1 from "@/assets/talents-action/equipe-louvre-visite.jpg";
import heroImage2 from "@/assets/talents-action/equipe-francois-cours.jpg";
import heroImage3 from "@/assets/talents-action/equipe-hec-entree.jpg";

const SchoolTalentsProfesseurs = () => {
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

      {/* Section équipe - Même structure que la page Présentation */}
      <section className="py-20 bg-section-light-bg">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre équipe</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Notre équipe <span className="text-primary">pédagogique</span>
            </h2>
          </motion.div>
          
          <TalentsProfessorsSection linkTo="/formations/weid-school-talents" />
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

      {/* CTA Recrutement professeurs */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto"
          >
            <p className="text-muted-foreground mb-4">Vous êtes professeur et souhaitez rejoindre l'aventure WeiD ?</p>
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/recrutement">
                Candidater pour rejoindre l'équipe
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <SchoolTalentsCTA />
      <Footer />
    </div>
  );
};

export default SchoolTalentsProfesseurs;
