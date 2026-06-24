import { motion } from 'framer-motion';
import { Home, Utensils, Dumbbell, Building2, Leaf, Truck, ChefHat, MapPin, Clock, Users, Calendar, Activity, Heart } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { CTASection } from '@/components/CTASection';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import accueilHebergement from '@/assets/accueil-hebergement.jpg';
import campusRunning from '@/assets/campus-running.jpg';
import campusFootMixte1 from '@/assets/campus-foot-mixte-1.png';
import campusFootMixte2 from '@/assets/campus-foot-mixte-2.png';

const HebergementRestauration = () => {
  useDocumentHead({
    title: 'Hébergement et restauration — WeiD Education',
    description: "Logement étudiant, restauration sur place et installations sportives : WeiD offre un cadre de vie complet à Paris pour permettre à chaque étudiant de se concentrer sur sa réussite.",
    canonicalUrl: 'https://weid.education/hebergement-restauration',
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageHero
        title="Hébergement et Restauration"
        subtitle="Challenger, Encadrer, Préparer"
        images={[accueilHebergement]}
        centered
      />

      {/* Section Logement */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Home className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                Se loger à Paris
              </h2>
            </div>

            <h3 className="text-xl font-semibold text-foreground mb-4">
              Un établissement qui va au-delà des cours
            </h3>

            <div className="prose prose-lg text-foreground/80 mb-8">
              <p>
                Le projet de WeiD s'est construit avec l'ambition d'être beaucoup plus qu'une simple classe préparatoire proposant des cours de qualité.
              </p>
              <p>
                Un des éléments sur lesquels nous pouvons accompagner les étudiants est la recherche de logement. En effet, n'ayant pas d'internat, nous sommes particulièrement conscients que trouver un logement abordable à Paris pour des étudiants non-parisiens peut potentiellement être un frein.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-card border border-border rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Building2 className="w-6 h-6 text-primary" />
                  <h4 className="font-semibold text-foreground">Partenaire Youfirst</h4>
                </div>
                <p className="text-foreground/70 text-sm">
                  <strong>Youfirst</strong>, bailleur d'un patrimoine de résidences pour étudiants, propose des réductions à nos étudiants. Plusieurs résidences sont situées à proximité de notre établissement dans le quartier du <strong>Trocadéro</strong>.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-card border border-border rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-6 h-6 text-primary" />
                  <h4 className="font-semibold text-foreground">Foyers étudiants</h4>
                </div>
                <p className="text-foreground/70 text-sm">
                  Des <strong>foyers étudiants</strong> à proximité de nos locaux avec lesquels nous avons convenu des partenariats afin que certaines places soient réservées à nos étudiants et étudiantes.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-card border border-border rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Home className="w-6 h-6 text-primary" />
                  <h4 className="font-semibold text-foreground">Mise en relation propriétaire</h4>
                </div>
                <p className="text-foreground/70 text-sm">
                  Nous disposons d'un réseau de <strong>propriétaires partenaires</strong> proposant des studios et appartements à proximité de l'établissement, accessibles à <strong>prix préférentiel</strong>. Nous mettons en contact les étudiants qui souhaitent prendre un logement avec ces propriétaires de confiance.
                </p>
              </motion.div>
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex items-center gap-4 mb-10">
              <MapPin className="w-8 h-8 text-primary flex-shrink-0" />
              <p className="text-foreground/80">
                <strong>Une liste avec tous les logements accessibles</strong> pour les étudiants de WeiD est fournie dès l'inscription.
              </p>
            </div>

            {/* Témoignage Aissatou */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-4"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm font-medium text-primary uppercase tracking-wider">Témoignage étudiant</span>
                <div className="flex-1 h-px bg-primary/20"></div>
              </div>
              
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl p-8 relative overflow-hidden">
                <div className="absolute top-4 right-6">
                  <span className="text-8xl text-primary/10 font-serif leading-none">"</span>
                </div>
                
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Photo placeholder - à remplacer par la vraie photo */}
                  <div className="flex-shrink-0 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/30">
                      <Users className="w-8 h-8 text-primary/50" />
                    </div>
                    <div className="mt-3 text-center">
                      <p className="font-semibold text-foreground">Aissatou</p>
                      <p className="text-xs text-muted-foreground">Étudiante à WeiD</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 space-y-3 text-foreground/80 relative z-10">
                    <p>
                      Je recommande à 100 % le foyer dans lequel je vis aujourd'hui. Ayant vécu pendant 18 ans, à plus de 4000 km de Paris, je ne pensais vraiment pas pouvoir me sentir « chez moi » en France. Avant, c'était métro – prépa – chambre de bonne, et j'étais souvent seule et je déprimais.
                    </p>
                    <p>
                      Depuis que je suis au foyer, tout a changé : on a 2 salles d'études, une salle de sport, des fêtes, des salles TV, un grand jardin, un Secret Santa… Je reçois même parfois un petit mot devant ma porte le matin. Les filles sont adorables, on s'entend super bien, et je me suis fait de vraies amies.
                    </p>
                    <p>
                      Il y a également des propositions de mentorat pour la vie professionnelle : ma meilleure copine du foyer, qui est en master 2 à HEC, est devenue mon mentor. Grâce à elle, je me projette mieux dans l'avenir.
                    </p>
                    <p className="font-medium text-foreground">
                      Honnêtement, j'y vis une très belle expérience.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section Restauration */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Utensils className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                Restauration
              </h2>
            </div>

            <blockquote className="text-xl italic text-foreground/70 border-l-4 border-primary pl-6 mb-8">
              "J'aime ce qui me nourrit, le boire, le manger, les livres"
              <footer className="text-sm text-foreground/50 mt-2 not-italic">— Étienne de la Boétie</footer>
            </blockquote>

            <div className="prose prose-lg text-foreground/80 mb-8">
              <p>
                <em>Bien</em> se nourrir est malheureusement quelque chose que les étudiants en classes préparatoires négligent parfois (en réalité, c'est malheureusement le cas de beaucoup d'étudiants en France, préparationnaires ou non).
              </p>
              <p>
                Sachant l'importance d'une bonne alimentation, pour se « sentir bien » physiquement et psychologiquement, pour faciliter le rythme de travail comme la mémorisation, nous nous impliquons également de ce point de vue avec nos préparationnaires.
              </p>
              <p>
                Les étudiants de WeiD ont donc accès, avec des tarifs très préférentiels, à une cantine digitale :
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              {[
                { icon: ChefHat, text: "Des repas variés validés par un chef étoilé, une explosion de saveurs à chaque bouchée" },
                { icon: Clock, text: "Des recettes maison, marquées par le savoir-faire et l'identité culinaire de nos chefs, dès 7,90€" },
                { icon: Truck, text: "Des livraisons 100% électriques et des livreurs salariés" },
                { icon: Leaf, text: "Des livraisons en emballages éco-responsables" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex items-start gap-4 bg-card border border-border rounded-xl p-4"
                >
                  <item.icon className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-foreground/80 text-sm">{item.text}</p>
                </motion.div>
              ))}
            </div>

            <p className="text-foreground/70 text-center">
              Pour en savoir plus : rendez-vous sur la <a href="/partenaires" className="text-primary hover:underline">page partenaires</a>.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Section Sport */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Dumbbell className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                Un esprit sain dans un corps sain
              </h2>
            </div>

            <div className="prose prose-lg text-foreground/80 mb-10">
              <p>
                L'année est ponctuée de DST, de concours blancs, de khôlles… mais également de <strong>moments sportifs réguliers</strong>.
              </p>
              <p>
                C'est notamment le cas au début de l'année, après certains concours blancs, mais également pendant le « mois de révision » précédant les concours qui est une période où les étudiants ont besoin de se défouler afin de bien travailler.
              </p>
              <p>
                Ces moments sont de vrais moments de partage entre les étudiants mais également avec les professeurs et la direction. Cela permet de se retrouver dans un autre cadre que celui de la salle de classe, ce qui fait souvent beaucoup de bien à tout le monde.
              </p>
            </div>

            {/* Sports Activities Highlight */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-8 mb-10"
            >
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-semibold text-foreground">Sport tous les jeudis</h3>
              </div>
              <p className="text-foreground/80 mb-6">
                Des créneaux sont réservés au sport <strong>chaque jeudi</strong> dans le cadre de la vie de la prépa, avec la possibilité de choisir parmi plusieurs activités :
              </p>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  { icon: Activity, label: 'Renforcement musculaire', description: 'Travail de gainage et musculation' },
                  { icon: Heart, label: 'Pilates', description: 'Souplesse et bien-être' },
                  { icon: Dumbbell, label: 'Course à pied', description: 'Cardio et endurance' },
                ].map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="bg-background/80 rounded-xl p-4 text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                      <activity.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground mb-1">{activity.label}</h4>
                    <p className="text-foreground/60 text-sm">{activity.description}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Photo Gallery */}
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { src: campusRunning, alt: 'Étudiants en course à pied' },
                { src: campusFootMixte1, alt: 'Football mixte entre étudiants' },
                { src: campusFootMixte2, alt: 'Étudiante jouant au football' },
              ].map((image, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="relative overflow-hidden rounded-xl aspect-[4/3] group"
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default HebergementRestauration;
