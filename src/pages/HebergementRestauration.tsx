import { motion } from 'framer-motion';
import { Home, Utensils, Dumbbell, Building2, Leaf, Truck, ChefHat, MapPin, Clock, Users, Calendar, Activity, Heart, Coffee, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { CTASection } from '@/components/CTASection';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import accueilHebergement from '@/assets/accueil-hebergement.jpg';
import etudiantsEnsemble from '@/assets/weid-students-group.jpg';
import etudiantsConvivialite from '@/assets/gallery/etudiants-terrasse-jeux.jpg';
import campusRunning from '@/assets/campus-running.jpg';
import campusFootMixte1 from '@/assets/campus-foot-mixte-1.png';
import campusFootMixte2 from '@/assets/campus-foot-mixte-2.png';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
};

const HebergementRestauration = () => {
  useDocumentHead({
    title: 'Hébergement & restauration — WeiD Education',
    description: "Logement étudiant près du campus WeiD (Paris 16e) et restauration : résidences partenaires, foyers, réseau de propriétaires et cantine digitale. Tout pour bien vivre sa prépa.",
    canonicalUrl: 'https://weid.education/hebergement-restauration',
  });

  const housingOptions = [
    {
      icon: Building2,
      title: 'Partenaire Youfirst',
      text: "Youfirst, bailleur d'un patrimoine de résidences étudiantes, propose des réductions à nos étudiants. Plusieurs résidences sont situées tout près du campus, dans le quartier du Trocadéro.",
    },
    {
      icon: Users,
      title: 'Foyers étudiants',
      text: 'Des foyers étudiants à deux pas de nos locaux, avec lesquels nous avons noué des partenariats pour que des places soient réservées à nos étudiantes et étudiants.',
    },
    {
      icon: Home,
      title: 'Réseau de propriétaires',
      text: "Un réseau de propriétaires de confiance proposant des studios et appartements proches du campus, à prix préférentiel. Nous mettons en relation les étudiants qui le souhaitent.",
    },
  ];

  const appetitFeatures = [
    { icon: ChefHat, text: 'Des repas variés validés par un chef étoilé, une cuisine maison savoureuse et équilibrée.' },
    { icon: Clock, text: "Des recettes maison marquées par l'identité culinaire de nos chefs, dès 7,90 €." },
    { icon: Truck, text: 'Des livraisons 100 % électriques, assurées par des livreurs salariés.' },
    { icon: Leaf, text: "Des emballages éco-responsables, parce que bien manger n'exclut pas de bien faire." },
  ];

  const sportActivities = [
    { icon: Activity, label: 'Renforcement musculaire', description: 'Gainage et musculation' },
    { icon: Heart, label: 'Pilates', description: 'Souplesse et bien-être' },
    { icon: Dumbbell, label: 'Course à pied', description: 'Cardio et endurance' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageHero
        title="Hébergement et Restauration"
        subtitle="Se loger, bien manger, garder la forme, et se consacrer pleinement à sa réussite"
        images={[accueilHebergement]}
        centered
      />

      {/* ===== Logement — fond clair ===== */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-14">
            <motion.div {...fadeUp}>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Home className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Se loger à Paris</p>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6 leading-tight">
                Trouver un logement, on s'en occupe avec vous
              </h2>
              <div className="space-y-4 text-section-light-muted leading-relaxed">
                <p>
                  Le projet WeiD s'est construit avec l'ambition d'être{' '}
                  <strong className="text-section-light-fg">bien plus qu'une prépa</strong> qui dispense de bons cours.
                </p>
                <p>
                  Comme nous n'avons pas d'internat, nous savons qu'un logement abordable à Paris peut être un frein pour
                  les étudiants non-parisiens. Nous accompagnons donc chaque famille, avec plusieurs solutions concrètes
                  à proximité immédiate du campus.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-card aspect-[4/3]"
            >
              <img src={etudiantsEnsemble} alt="Étudiants WeiD réunis sur le campus" className="w-full h-full object-cover" />
            </motion.div>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {housingOptions.map((opt, i) => (
              <motion.div
                key={opt.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <opt.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-section-light-fg">{opt.title}</h3>
                </div>
                <p className="text-sm text-section-light-muted leading-relaxed">{opt.text}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            {...fadeUp}
            className="flex items-start gap-4 bg-primary/5 border border-primary/20 rounded-2xl p-6 mb-12"
          >
            <MapPin className="w-7 h-7 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-section-light-fg">
              <strong>Une liste de tous les logements accessibles</strong> aux étudiants de WeiD est fournie dès l'inscription.
            </p>
          </motion.div>

          {/* Témoignage Aissatou */}
          <motion.div {...fadeUp} className="max-w-4xl">
            <div className="flex items-center gap-3 mb-5">
              <span className="text-sm font-semibold text-primary uppercase tracking-[0.15em]">Témoignage étudiant</span>
              <div className="flex-1 h-px bg-primary/20" />
            </div>

            <div className="bg-white rounded-3xl p-8 border-l-4 border-primary shadow-card relative overflow-hidden">
              <span className="absolute top-3 right-8 text-8xl text-primary/10 font-serif leading-none select-none">"</span>
              <div className="flex flex-col md:flex-row gap-6 relative z-10">
                <div className="flex-shrink-0 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center border-2 border-primary/30">
                    <Users className="w-8 h-8 text-primary/60" />
                  </div>
                  <div className="mt-3 text-center">
                    <p className="font-semibold text-section-light-fg">Aissatou</p>
                    <p className="text-xs text-section-light-muted">Étudiante à WeiD</p>
                  </div>
                </div>

                <div className="flex-1 space-y-3 text-section-light-muted leading-relaxed">
                  <p>
                    Je recommande à 100 % le foyer dans lequel je vis aujourd'hui. Ayant vécu pendant 18 ans à plus de
                    4 000 km de Paris, je ne pensais vraiment pas pouvoir me sentir « chez moi » en France. Avant, c'était
                    métro – prépa – chambre de bonne, et j'étais souvent seule et je déprimais.
                  </p>
                  <p>
                    Depuis que je suis au foyer, tout a changé : deux salles d'études, une salle de sport, des fêtes, des
                    salles TV, un grand jardin, un Secret Santa… Les filles sont adorables, on s'entend super bien, et je me
                    suis fait de vraies amies.
                  </p>
                  <p>
                    Il y a même des propositions de mentorat : ma meilleure copine du foyer, en master 2 à HEC, est devenue
                    mon mentor. Grâce à elle, je me projette mieux dans l'avenir.
                  </p>
                  <p className="font-medium text-section-light-fg">Honnêtement, j'y vis une très belle expérience.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== Restauration — fond sombre ===== */}
      <section className="py-20 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1 relative rounded-3xl overflow-hidden shadow-card aspect-[4/3]"
            >
              <img src={etudiantsConvivialite} alt="Étudiants partageant un repas sur le campus" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </motion.div>

            <motion.div {...fadeUp} className="order-1 lg:order-2">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Utensils className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Bien manger</p>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6 leading-tight">
                Une cantine digitale, et tout pour déjeuner sur place
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Bien se nourrir, c'est tout sauf un détail : le moral, l'énergie, la mémorisation en dépendent, et c'est
                souvent ce que les préparationnaires négligent en premier. Chez WeiD, on s'en occupe.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Nos étudiants accèdent, à tarifs très préférentiels, à une cantine digitale signée{' '}
                <strong className="text-foreground">Appetit</strong>, et à tout ce qu'il faut pour déjeuner sereinement
                sur place.
              </p>
            </motion.div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {appetitFeatures.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>

          {/* Sur place */}
          <div className="grid md:grid-cols-2 gap-5 mb-8">
            <motion.div {...fadeUp} className="flex items-start gap-4 glass-card rounded-2xl p-6">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Coffee className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Un espace cafétéria</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Sur place, chacun peut réchauffer et partager ses repas, dans un espace pensé pour faire une vraie pause.
                </p>
              </div>
            </motion.div>
            <motion.div {...fadeUp} className="flex items-start gap-4 glass-card rounded-2xl p-6">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Utensils className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">L'Agora-cantine, le midi</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  À l'heure du déjeuner, l'Agora se transforme en cantine conviviale où l'on se retrouve tous ensemble.
                </p>
              </div>
            </motion.div>
          </div>

          <Link
            to="/partenaires"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
          >
            En savoir plus sur notre partenaire restauration
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ===== Sport — fond clair ===== */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="max-w-3xl mb-12">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Dumbbell className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Garder la forme</p>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6 leading-tight">
              Un esprit sain dans un corps sain
            </h2>
            <div className="space-y-4 text-section-light-muted leading-relaxed">
              <p>
                L'année est ponctuée de DST, de concours blancs, de khôlles… mais aussi de{' '}
                <strong className="text-section-light-fg">moments sportifs réguliers</strong> : en début d'année, après
                certains concours blancs, et pendant le « mois de révisions » où l'on a tous besoin de se défouler pour
                mieux travailler.
              </p>
              <p>
                Ce sont de vrais moments de partage entre étudiants, mais aussi avec les professeurs et la direction :
                l'occasion de se retrouver dans un autre cadre que la salle de classe. Et ça fait beaucoup de bien à tout
                le monde.
              </p>
            </div>
          </motion.div>

          <motion.div
            {...fadeUp}
            className="bg-white rounded-3xl p-8 border border-black/5 shadow-card mb-10"
          >
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-primary" />
              <h3 className="text-xl font-semibold text-section-light-fg">Sport tous les jeudis</h3>
            </div>
            <p className="text-section-light-muted mb-6">
              Des créneaux sont réservés au sport <strong className="text-section-light-fg">chaque jeudi</strong>, dans le
              cadre de la vie de la prépa, avec le choix entre plusieurs activités :
            </p>
            <div className="grid sm:grid-cols-3 gap-4">
              {sportActivities.map((activity, i) => (
                <motion.div
                  key={activity.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="bg-section-light-bg rounded-2xl p-5 text-center"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <activity.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h4 className="font-semibold text-section-light-fg mb-1">{activity.label}</h4>
                  <p className="text-section-light-muted text-sm">{activity.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              { src: campusRunning, alt: 'Étudiants en course à pied' },
              { src: campusFootMixte1, alt: 'Football mixte entre étudiants' },
              { src: campusFootMixte2, alt: 'Étudiante jouant au football' },
            ].map((image, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="relative overflow-hidden rounded-2xl aspect-[4/3] group shadow-card"
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default HebergementRestauration;
