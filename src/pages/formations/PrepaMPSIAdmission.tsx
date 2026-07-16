import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { Button } from '@/components/ui/button';
import { FileText, Users, Calculator, MessageSquare, CheckCircle, ArrowRight, Calendar, BookOpen, Euro, ShieldCheck, Clock, GraduationCap, Building, UserCheck, FileCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CandidatureGratuiteBanner } from '@/components/admission/CandidatureGratuiteBanner';
import { InfoBannerCompact } from '@/components/admission/InfoBannerCompact';

const justificationsCoût = [
  {
    icon: Users,
    title: 'Effectifs réduits',
    description: 'Des effectifs de classe volontairement réduits pour privilégier l\'efficacité pédagogique et l\'implication personnelle, non le chiffre d\'affaires et la rentabilité.',
  },
  {
    icon: UserCheck,
    title: 'Rémunération des professeurs',
    description: 'La rémunération des professeurs et non une administration pléthorique (à ce jour constituée de 4 personnes seulement).',
  },
  {
    icon: FileCheck,
    title: 'Correction des copies',
    description: 'Un taux de rémunération élevé des copies, garantissant des corrections de qualité et des retours détaillés.',
  },
  {
    icon: Building,
    title: 'Campus autonome',
    description: 'Un campus tout à fait autonome, sécurisé, doté d\'un grand espace de travail, accessible 24/24h et 7/7j.',
  },
];
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

const etapes = [
  {
    numero: 1,
    icon: FileText,
    title: 'Constitution du dossier',
    description: 'Envoyez votre dossier complet pour examen par notre équipe pédagogique.',
    details: ['5 derniers bulletins scolaires (Terminale + Première pour une entrée en 1ʳᵉ année, bulletins de prépa pour une entrée en 2ᵉ année / khûbe)', '2 copies de contrôle (maths + physique)', 'Lettre de motivation', 'CV (facultatif)'],
  },
  {
    numero: 2,
    icon: Users,
    title: 'Analyse du dossier',
    description: 'Notre équipe examine votre dossier et évalue votre profil académique.',
    details: ['Évaluation des résultats scolaires', 'Analyse de la progression', 'Appréciation des commentaires'],
  },
  {
    numero: 3,
    icon: Calculator,
    title: 'Test de mathématiques',
    description: 'Un test de 1h30 pour évaluer vos compétences et votre potentiel.',
    details: ['Durée : 1h30', 'Programme de Terminale spé maths', 'Exercices variés', 'Pas de piège, juste des maths'],
  },
  {
    numero: 4,
    icon: MessageSquare,
    title: 'Entretien de motivation',
    description: 'Un échange de 45min à 1h pour mieux vous connaître et vous présenter WeiD.',
    details: ['Présentation de votre parcours', 'Vos motivations pour la prépa', 'Vos objectifs et ambitions', 'Questions libres'],
  },
  {
    numero: 5,
    icon: CheckCircle,
    title: 'Décision d\'admission',
    description: 'Vous recevez notre décision sous quelques jours après l\'entretien.',
    details: ['Réponse rapide', 'Accompagnement pour les démarches', 'Informations sur les bourses'],
  },
];

const lecturesRecommandees = [
  { title: 'Mathématiques', books: ['Méthodes et exercices de mathématiques (Monier)', 'Précis de mathématiques (Deschamps)'] },
  { title: 'Physique', books: ['Physique tout-en-un MPSI (Dunod)', 'H-Prépa Physique'] },
  { title: 'Culture générale', books: ['Les 100 mots de la philosophie', 'Lire la presse pour préparer les concours'] },
];

const PrepaMPSIAdmission = () => {
  useDocumentHead({
    title: "Admission en prépa scientifique (hors Parcoursup) | WeiD Education",
    description: "Rejoignez la prépa scientifique WeiD (MPSI/PCSI) à Paris 16e : admission hors Parcoursup, processus en 5 étapes, transparent et bienveillant. Candidature gratuite et directe.",
    canonicalUrl: "https://weid.education/formations/prepa-scientifique/admission",
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <PageHero
        title="Rejoindre WeiD Prépa Scientifique"
        subtitle="Admission"
        description="Découvrez notre processus d'admission transparent et bienveillant. Nous recherchons des étudiants motivés et ambitieux, quel que soit leur niveau de départ."
        images={[weidStudentsGroup]}
        badge="HORS PARCOURSUP"
        primaryAction={{ label: "Candidater maintenant", href: "/candidature?program=prepa-mpsi" }}
        secondaryAction={{ label: "Nous contacter", href: "/contact" }}
        breadcrumb={{ label: "Prépa Scientifique", href: "/formations/prepa-mpsi" }}
      />

      <InfoBannerCompact
        icon={ShieldCheck}
        title="Admission hors Parcoursup"
        description="Candidatez directement sur notre site, sans passer par Parcoursup. Plus de flexibilité, moins de stress."
      />

      <CandidatureGratuiteBanner variant="compact" />

      {/* Les étapes */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Processus</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Les <span className="text-primary">5 étapes</span> de l'admission
            </h2>
            <p className="text-foreground/70">
              Un processus simple et transparent pour vous permettre de rejoindre WeiD dans les meilleures conditions.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-6">
            {etapes.map((etape, index) => (
              <motion.div
                key={etape.numero}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
                    {etape.numero}
                  </div>
                  {index < etapes.length - 1 && (
                    <div className="w-0.5 h-16 bg-primary/20 mx-auto mt-2" />
                  )}
                </div>
                <div className="flex-1 glass-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <etape.icon className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-foreground">{etape.title}</h3>
                  </div>
                  <p className="text-foreground/70 mb-4">{etape.description}</p>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {etape.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-foreground/60">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Profils recherchés */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Qui peut candidater ?</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Profils <span className="text-primary">recherchés</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              {
                icon: GraduationCap,
                title: 'Élèves de Terminale',
                desc: 'Avec la spécialité Mathématiques (et idéalement Physique-Chimie ou NSI).',
                required: true,
              },
              {
                icon: Users,
                title: 'Étudiants en réorientation',
                desc: 'Après une première année dans une autre filière, vous pouvez intégrer la MPSI.',
                required: false,
              },
              {
                icon: Calendar,
                title: 'Option mathématiques expertes',
                desc: 'Recommandée mais pas obligatoire. Nous évaluons le potentiel, pas seulement les options.',
                required: false,
              },
              {
                icon: BookOpen,
                title: 'Curiosité intellectuelle',
                desc: 'Passion pour les sciences, envie d\'apprendre et de se dépasser.',
                required: true,
              },
            ].map((profil, index) => (
              <motion.div
                key={profil.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-border"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <profil.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-serif font-bold text-section-light-fg">{profil.title}</h3>
                      {profil.required && (
                        <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">Essentiel</span>
                      )}
                    </div>
                    <p className="text-section-light-muted text-sm">{profil.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Se préparer */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Préparation</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Se préparer à la <span className="text-primary">prépa</span>
            </h2>
            <p className="text-foreground/70">
              Quelques lectures et exercices pour arriver serein en septembre.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {lecturesRecommandees.map((section, index) => (
              <motion.div
                key={section.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-lg font-serif font-bold text-foreground mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  {section.title}
                </h3>
                <ul className="space-y-2">
                  {section.books.map((book, i) => (
                    <li key={i} className="text-sm text-foreground/70">• {book}</li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Investissement</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-8">
              Tarifs <span className="text-primary">2025-2026</span>
            </h2>
            
            <div className="bg-white rounded-3xl p-8 md:p-12 border border-border">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Euro className="w-8 h-8 text-primary" />
                <span className="text-5xl md:text-6xl font-serif font-bold text-primary">15 750</span>
                <span className="text-2xl text-section-light-muted">€/an</span>
              </div>
              <p className="text-section-light-muted mb-8">
                Frais de scolarité annuels (hors hébergement et restauration)
              </p>
              
              <div className="bg-primary/5 rounded-2xl p-6 mb-8 text-left">
                <h4 className="font-semibold text-section-light-fg mb-3 flex items-center gap-2">
                  <Euro className="w-5 h-5 text-primary" />
                  Système de bourses WeiD
                </h4>
                <p className="text-section-light-muted text-sm mb-4">
                  WeiD propose un système de bourses <strong className="text-section-light-fg">plus large que les critères CROUS</strong>. 
                  Nous étudions chaque situation individuellement pour que le coût ne soit jamais un obstacle.
                </p>
                <ul className="space-y-2">
                  {['Bourses sur critères sociaux élargis', 'Possibilité de paiement échelonné', 'Étude personnalisée de chaque dossier'].map((item, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-section-light-muted">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/candidature?program=prepa-mpsi">
                    Candidater maintenant
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                  <Link to="/portes-ouvertes">Journée Portes Ouvertes</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Justification du coût */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre engagement</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Le coût d'une prépa privée <span className="text-primary">se justifie</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {justificationsCoût.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-border"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-section-light-fg mb-2">{item.title}</h3>
                    <p className="text-section-light-muted text-sm">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Actions rapides */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Calendar, title: 'Prendre RDV', desc: 'Un entretien individuel pour répondre à vos questions', href: '/contact', cta: 'Prendre RDV' },
              { icon: Clock, title: 'Assister à un cours', desc: 'Venez vivre une journée de prépa chez WeiD', href: '/assister-cours?program=prepa-mpsi', cta: 'S\'inscrire' },
              { icon: FileText, title: 'Télécharger la brochure', desc: 'Toutes les informations en un document PDF', href: '/brochure?program=prepa-mpsi', cta: 'Télécharger' },
            ].map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <action.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-serif font-bold text-foreground mb-2">{action.title}</h3>
                <p className="text-foreground/60 text-sm mb-4">{action.desc}</p>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground w-full" asChild>
                  <Link to={action.href}>{action.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSIAdmission;
