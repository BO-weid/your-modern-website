import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import {
  MapPin,
  Train,
  Clock,
  Shield,
  BookOpen,
  Building2,
  Users,
  Home,
  ChefHat,
  Truck,
  Leaf,
  Music,
  Coffee,
  ArrowRight,
  GraduationCap,
  TreePine,
  Utensils,
  Snowflake,
} from "lucide-react";

// Campus & student photos
import campusAuSoir from "@/assets/campus-au-soir.jpg";
import campusExteriorSunset from "@/assets/campus-exterior-sunset.jpg";
import etudiantesTravailBinome from "@/assets/etudiantes-travail-binome.jpg";
import campusWorking1 from "@/assets/campus-working-1.jpg";
import campusStudyRoom from "@/assets/campus-study-room.jpg";
import campusMainHall from "@/assets/campus-main-hall.jpg";
import campusConcert from "@/assets/campus-concert.jpg";
import seLogerVisuel from "@/assets/about-students-joy.jpg";

// Gallery photos
import agoraPianoVide from "@/assets/gallery/agora-piano-vide.jpg";
import conferenceAgora from "@/assets/gallery/conference-agora.jpg";
import concertPaulPiano from "@/assets/gallery/concert-paul-piano.jpg";
import etudiantsOrangeScene from "@/assets/gallery/etudiants-orange-scene.jpg";
import etudiantsSki from "@/assets/gallery/etudiants-ski.jpg";
import etudiantsGroupeJambville from "@/assets/gallery/etudiants-groupe-jambville.jpg";
import etudiantsTerrasseJeux from "@/assets/gallery/etudiants-terrasse-jeux.jpg";
import inaugurationRubanCoupe from "@/assets/gallery/inauguration-ruban-coupe.jpg";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

const Campus = () => {
  useDocumentHead({
    title: 'Notre campus à Paris 16e — WeiD Education',
    description: "Découvrez le campus WeiD à Paris 16e : salles de travail, Agora, cour intérieure et espaces de vie. Un cadre d'excellence et de bienveillance, idéalement desservi.",
    canonicalUrl: 'https://weid.education/campus',
  });

  // Section "Espaces de travail" — atouts du lieu, fondus en un seul récit
  const workspaceFeatures = [
    { icon: Clock, title: "Ouvert 24h/24, 7j/7", text: "Week-ends et jours fériés inclus : chacun travaille à son rythme, tôt le matin comme tard le soir." },
    { icon: Shield, title: "Entrée sécurisée par badge", text: "Un accès personnel et contrôlé, pour que chacun se sente en sécurité à toute heure." },
    { icon: Snowflake, title: "Espaces climatisés", text: "Un confort constant, été comme hiver, pour rester concentré même quand Paris surchauffe." },
    { icon: BookOpen, title: "Bibliothèque & ressources", text: "Des ouvrages et ressources à portée de main, sur place, sans perdre de temps." },
    { icon: Building2, title: "Salles d'étude au calme", text: "Des espaces équipés et silencieux, propices au travail en profondeur." },
    { icon: TreePine, title: "Espace extérieur privatif", text: "Une respiration entre deux sessions, à l'abri de l'agitation parisienne." },
  ];

  // Section "Bien manger" — la cantine digitale Appetit
  const appetitFeatures = [
    { icon: ChefHat, text: "Des repas variés validés par un chef étoilé, une cuisine maison savoureuse et équilibrée." },
    { icon: Utensils, text: "Des recettes maison marquées par l'identité culinaire de nos chefs, dès 7,90 €." },
    { icon: Truck, text: "Des livraisons 100 % électriques, assurées par des livreurs salariés." },
    { icon: Leaf, text: "Des emballages éco-responsables, parce que bien manger n'exclut pas de bien faire." },
  ];

  // Section "Se loger" — teasers vers la page Hébergement détaillée
  const housingOptions = [
    { icon: Building2, title: "Partenaire Youfirst", text: "Des résidences étudiantes à prix réduit, plusieurs situées tout près du campus, dans le quartier du Trocadéro." },
    { icon: Users, title: "Foyers étudiants", text: "Des foyers partenaires à deux pas, avec des places réservées à nos étudiantes et étudiants." },
    { icon: Home, title: "Réseau de propriétaires", text: "Des studios et appartements proches, à prix préférentiel, via des propriétaires de confiance." },
  ];

  // Section "Vie culturelle & temps forts" — mosaïque éditoriale légendée
  const cultureMoments = [
    { src: etudiantsOrangeScene, caption: "Les étudiants sur scène" },
    { src: etudiantsSki, caption: "Séjour à la montagne" },
    { src: concertPaulPiano, caption: "Concert au piano dans l'Agora", span: "lg:col-span-2" },
    { src: inaugurationRubanCoupe, caption: "Inauguration du campus", span: "lg:col-span-2" },
    { src: etudiantsGroupeJambville, caption: "Week-end de cohésion" },
    { src: etudiantsTerrasseJeux, caption: "Pause jeux sur la terrasse" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* 1. Hero ---------------------------------------------------------- */}
      <section className="relative min-h-[82vh] flex items-center justify-center overflow-hidden pt-20 bg-background">
        <div className="absolute inset-0">
          <img src={campusAuSoir} alt="Le campus WeiD au crépuscule" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background" />

        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-sm uppercase tracking-[0.25em] text-primary font-semibold mb-5"
          >
            Au cœur du 16ᵉ arrondissement de Paris
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Le Campus <span className="text-primary">WeiD</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="text-lg md:text-xl text-foreground/85 max-w-2xl mx-auto leading-relaxed"
          >
            Un lieu de vie pensé pour qu'on y arrive tôt, qu'on y travaille tard,
            qu'on y mange bien, et qu'on s'y sente chez soi.
          </motion.p>
        </div>
      </section>

      {/* 2. Le parti pris ------------------------------------------------- */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeUp}>
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4">
                Notre parti pris
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6 leading-tight">
                Bien plus qu'une salle de classe : un vrai lieu de vie
              </h2>
              <div className="space-y-4 text-section-light-muted leading-relaxed">
                <p>
                  Nous n'avons volontairement pas d'internat. À la place, nous avons fait le pari d'un campus
                  <strong className="text-section-light-fg"> ouvert en permanence</strong>, où l'on peut passer la journée
                  entière : travailler au calme, se restaurer sur place, souffler entre deux sessions, et retrouver
                  les autres.
                </p>
                <p>
                  Tout est pensé pour lever les obstacles du quotidien parisien (se loger, se nourrir, se concentrer)
                  afin que chaque étudiant puisse se consacrer pleinement à sa réussite, sans rien sacrifier à son équilibre.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-8">
                {[
                  { value: "24h/24", label: "Accès libre" },
                  { value: "7j/7", label: "Toute la semaine" },
                  { value: "3 min", label: "Du Trocadéro" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-2xl p-5 text-center shadow-sm border border-black/5">
                    <div className="text-2xl md:text-3xl font-serif font-bold text-primary lining-nums tabular-nums">
                      {stat.value}
                    </div>
                    <div className="text-xs text-section-light-muted mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-card aspect-[4/3]"
            >
              <img src={etudiantesTravailBinome} alt="Deux étudiantes travaillant ensemble sur le campus" className="w-full h-full object-cover" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Au cœur du 16e (localisation) -------------------------------- */}
      <section className="bg-background">
        {/* Bandeau plein cadre */}
        <div className="relative h-[40vh] md:h-[52vh] overflow-hidden">
          <img src={campusExteriorSunset} alt="Façade du campus WeiD au coucher du soleil" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 container mx-auto px-6 pb-10">
            <motion.h2 {...fadeUp} className="text-3xl md:text-5xl font-serif font-bold text-foreground">
              Un campus au cœur de <span className="text-primary">Paris</span>
            </motion.h2>
          </div>
        </div>

        <div className="py-20 container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div {...fadeUp}>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Le campus WeiD est idéalement situé au{" "}
                <strong className="text-foreground">67, avenue Raymond Poincaré</strong>, dans le 16ᵉ arrondissement,
                à quelques minutes du Trocadéro. Un cadre rare qui allie sérénité et stimulation : on y travaille
                au calme, dans l'un des plus beaux quartiers de la capitale, parfaitement desservi.
              </p>

              <div className="glass-card rounded-2xl p-6 mb-6">
                <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Train className="w-5 h-5 text-primary" />
                  Accès en transports
                </h4>
                <ul className="space-y-2 text-muted-foreground text-sm">
                  <li>• <strong className="text-foreground">Métro 2</strong> — Victor Hugo (3 min à pied)</li>
                  <li>• <strong className="text-foreground">Métro 6</strong> — Trocadéro (6 min à pied)</li>
                  <li>• <strong className="text-foreground">Métro 9</strong> — Rue de la Pompe (8 min à pied)</li>
                  <li>• <strong className="text-foreground">RER A / Métro 1</strong> — Charles de Gaulle Étoile (11 min)</li>
                  <li>• <strong className="text-foreground">RER C</strong> — Avenue Foch (12 min à pied)</li>
                  <li>• <strong className="text-foreground">Bus</strong> 22, 30, 32, 63, 82</li>
                </ul>
              </div>

              <div className="flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-2xl p-5">
                <MapPin className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">WeiD Education</strong><br />
                  67, avenue Raymond Poincaré — 75116 Paris
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-[360px] rounded-2xl overflow-hidden shadow-2xl"
            >
              <iframe
                title="Carte du campus WeiD"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.4731!2d2.2856!3d48.8695!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66f9a8c9f0001%3A0x0!2s67%20Avenue%20Raymond%20Poincar%C3%A9%2C%2075116%20Paris!5e0!3m2!1sfr!2sfr!4v1640000000000!5m2!1sfr!2sfr"
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Espaces de travail ------------------------------------------- */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-14">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1 grid grid-cols-2 gap-4"
            >
              <div className="rounded-3xl overflow-hidden shadow-card aspect-[3/4] col-span-1">
                <img src={campusWorking1} alt="Étudiants au travail sur le campus" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col gap-4">
                <div className="rounded-3xl overflow-hidden shadow-card aspect-square">
                  <img src={campusStudyRoom} alt="Salle d'étude" className="w-full h-full object-cover" />
                </div>
                <div className="rounded-3xl overflow-hidden shadow-card aspect-square">
                  <img src={campusMainHall} alt="Grande salle sous verrière" className="w-full h-full object-cover" />
                </div>
              </div>
            </motion.div>

            <motion.div {...fadeUp} className="order-1 lg:order-2">
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4">
                Des espaces pour travailler
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6 leading-tight">
                Pensés pour la concentration, accessibles à toute heure
              </h2>
              <p className="text-section-light-muted leading-relaxed">
                Salles d'étude au calme et climatisées, postes de travail individualisés, bibliothèque, espace extérieur :
                chaque recoin du campus est conçu pour aider nos étudiants à entrer dans le travail, et à y rester.
                Et comme le campus est ouvert 24h/24, chacun compose son rythme : certains arrivent dès l'aube,
                d'autres révisent tard le soir.
              </p>
            </motion.div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {workspaceFeatures.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl p-6 border border-black/5 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-section-light-fg mb-2">{f.title}</h3>
                <p className="text-sm text-section-light-muted leading-relaxed">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. L'Agora ------------------------------------------------------- */}
      <section className="py-20 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="max-w-3xl mb-12">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Music className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Le cœur battant du campus</p>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6 leading-tight">
              L'Agora, un lieu qui se réinvente toute la journée
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              C'est le point de ralliement du campus. Le matin, on s'y retrouve pour travailler ; le midi, elle se transforme
              en <strong className="text-foreground">cantine conviviale</strong>. Et, ponctuellement, le week-end ou lors
              d'événements dédiés, elle accueille <strong className="text-foreground">concerts et conférences</strong>.
              Car WeiD reste avant tout une prépa : ces temps forts viennent nourrir le travail, jamais le remplacer.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Nos conférences s'inscrivent dans le cadre de nos <strong className="text-foreground">majeures</strong>. Nous y
              recevons des intervenants de premier plan, de <strong className="text-foreground">Mistral AI</strong> à{" "}
              <strong className="text-foreground">Rothschild&nbsp;&amp;&nbsp;Co</strong>, venus présenter leur métier :
              de quoi nourrir les entretiens de personnalité et, surtout, mieux comprendre les enjeux du monde de demain.
              Une dimension à part entière de notre formation.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-3 mt-6">
              <Link
                to="/formations/prepa-ecg/majeures"
                className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
              >
                Découvrir nos majeures
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/actualites"
                className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
              >
                Voir nos actualités
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-4 auto-rows-[260px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden group lg:col-span-2 lg:row-span-2"
            >
              <img src={agoraPianoVide} alt="L'Agora et son piano" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-6 text-foreground font-medium">L'Agora et son piano</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="relative rounded-2xl overflow-hidden group"
            >
              <img src={conferenceAgora} alt="Conférence dans l'Agora" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-6 text-foreground font-medium">Conférences de nos majeures</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative rounded-2xl overflow-hidden group"
            >
              <img src={campusConcert} alt="Concert sur le campus" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-6 text-foreground font-medium">Concerts & moments musicaux</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Bien manger (Appetit) ---------------------------------------- */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeUp}>
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4">Bien manger sur le campus</p>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-6 leading-tight">
                Une cantine digitale, et tout pour déjeuner sur place
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-6">
                Bien se nourrir change tout : le moral, l'énergie, la mémorisation. Avec notre partenaire{" "}
                <strong className="text-section-light-fg">Appetit</strong>, nos étudiants accèdent à une cantine digitale
                à tarifs très préférentiels. Sur place, un <strong className="text-section-light-fg">espace cafétéria</strong>{" "}
                permet de réchauffer et de partager ses repas, et le midi,{" "}
                <strong className="text-section-light-fg">l'Agora se transforme en cantine conviviale</strong>.
              </p>

              <div className="space-y-3">
                {appetitFeatures.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4 bg-white rounded-2xl p-4 border border-black/5 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-sm text-section-light-muted leading-relaxed self-center">{item.text}</p>
                  </motion.div>
                ))}
              </div>

              <Link
                to="/hebergement-restauration"
                className="inline-flex items-center gap-2 mt-7 text-primary font-semibold hover:gap-3 transition-all"
              >
                Tout savoir sur la restauration
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-card aspect-[4/5]"
            >
              <img src={etudiantsTerrasseJeux} alt="Étudiants partageant un moment convivial sur la terrasse" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <Coffee className="w-7 h-7 text-white mb-2" />
                <p className="text-white font-medium">Pauses, repas et moments partagés font partie de la journée.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Se loger ------------------------------------------------------ */}
      <section className="py-20 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative rounded-3xl overflow-hidden shadow-card aspect-[4/3]"
            >
              <img src={seLogerVisuel} alt="La communauté étudiante WeiD, comme à la maison" className="w-full h-full object-cover" />
            </motion.div>

            <motion.div {...fadeUp}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Home className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">Se loger à deux pas</p>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6 leading-tight">
                Trouver un logement, on s'en occupe avec vous
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Sans internat, nous savons qu'un logement abordable à Paris peut être un frein pour les étudiants
                non-parisiens. Nous accompagnons donc chaque famille, avec plusieurs solutions à proximité immédiate du campus.
                <strong className="text-foreground"> Une liste de tous les logements accessibles est fournie dès l'inscription.</strong>
              </p>
              <Link
                to="/hebergement-restauration"
                className="inline-flex items-center gap-2 text-primary font-semibold hover:gap-3 transition-all"
              >
                Voir toutes les solutions de logement
                <ArrowRight className="w-4 h-4" />
              </Link>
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
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <opt.icon className="w-6 h-6 text-primary" />
                  <h3 className="font-semibold text-foreground">{opt.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{opt.text}</p>
              </motion.div>
            ))}
          </div>

          {/* Pull-quote Aissatou */}
          <motion.blockquote
            {...fadeUp}
            className="glass-card rounded-2xl p-7 border-l-4 border-primary max-w-3xl"
          >
            <p className="text-foreground/90 italic leading-relaxed mb-3">
              « Depuis que je suis au foyer, tout a changé : deux salles d'études, une salle de sport, des fêtes,
              un grand jardin… Les filles sont adorables et je me suis fait de vraies amies. Honnêtement, j'y vis
              une très belle expérience. »
            </p>
            <footer className="flex items-center gap-2 text-sm">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span className="text-foreground font-medium">Aissatou</span>
              <span className="text-muted-foreground">— étudiante à WeiD</span>
            </footer>
          </motion.blockquote>
        </div>
      </section>

      {/* 8. Vie culturelle & temps forts --------------------------------- */}
      <section className="py-20 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4">La vie sur le campus</p>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-5 leading-tight">
              Une prépa exigeante, une vie étudiante bien vivante
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Concerts, conférences, ouverture culturelle le week-end, séjours et soirées : l'année est rythmée de temps
              forts qui soudent les promotions. Parce qu'on travaille mieux quand on s'épanouit aussi en dehors des cours.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[200px] md:auto-rows-[230px]">
            {cultureMoments.map((moment, i) => (
              <motion.div
                key={moment.caption}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`relative rounded-2xl overflow-hidden group ${moment.span ?? ""}`}
              >
                <img
                  src={moment.src}
                  alt={moment.caption}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <p className="absolute bottom-4 left-5 right-4 text-white font-medium text-sm md:text-base">
                  {moment.caption}
                </p>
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

export default Campus;
