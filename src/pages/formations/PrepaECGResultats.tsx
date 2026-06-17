import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { RankingTable } from '@/components/RankingTable';
import { ValueAddedRankingTable } from '@/components/ValueAddedRankingTable';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { StudentResultCard } from '@/components/StudentResultCard';
import { useAllResults } from '@/hooks/useStudentResults';
import { Trophy, ArrowRight, TrendingUp, Award, Users, Target, Star, CheckCircle, GraduationCap, Loader2, Sparkles, UserCheck, BarChart3, Eye, BookOpen, AlertTriangle, Heart, ShieldCheck, Scale, UserPlus, FileText, Newspaper, Download, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/concours-blanc-weid.jpg';
import figaroClassement from '@/assets/figaro-classement-ecg-2025.png.asset.json';
import RankingsDownloadDialog from '@/components/RankingsDownloadDialog';
import { AdmissibilityResults2026 } from '@/components/AdmissibilityResults2026';
import { khubeProgressions as khubeProgressionsAll } from '@/data/khubeStats';
import { orderByName, RESULTATS_ORDER } from '@/lib/studentOrder';


const highlights = [
  { value: '35%', label: 'intégrés au Top 3' },
  { value: '65%', label: 'intégrés au Top 5' },
  { value: '95%', label: 'intégrés au Top 8' },
  { value: '100%', label: 'transparents sur nos résultats' },
];

// Progressions khûbe secondaires (hors maths, affichées sous le chiffre phare) — source : khubeStats.ts
const khubeProgressions = khubeProgressionsAll.filter((p) => !p.key.startsWith('maths'));

// Concours blancs sur les deux années (4 + 3)
const concoursBlancs = [
  { year: '1re année', items: ['Fin août', 'Décembre', 'Mars', 'Juin'] },
  { year: '2e année', items: ['Fin août', 'Décembre', 'Mars'] },
];

const PrepaECGResultats = () => {
  const { data: allResults, isLoading } = useAllResults();
  const orderedResults = orderByName(allResults ?? [], RESULTATS_ORDER);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <PageHero
        images={[heroImage]}
        imagePositions={['center 65%']}
        breadcrumb={{ label: 'Retour à WeiD Prépa ECG', href: '/formations/prepa-ecg' }}
        subheading="WEID"
        title="Nos"
        titleHighlight="résultats"
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* 1. Admissibilité 2026 — actualité forte */}
      <AdmissibilityResults2026 />

      {/* 2. Réussir en deux ans, sans cuber */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">L'efficacité de nos carrés</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Réussir <span className="text-gradient">en deux ans</span>, sans cuber
            </h2>
            <p className="text-section-light-muted text-base md:text-lg leading-relaxed">
              Nos meilleurs résultats ne viennent pas d'un recrutement d'élite, mais d'un accompagnement
              de proximité&nbsp;: des <strong className="text-section-light-fg">classes de 28 étudiants maximum</strong>,
              une première année jamais sacrifiée, et un entraînement intensif tout au long du cursus.
            </p>
          </motion.div>

          {/* Chiffre fort : progression réelle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-12"
          >
            <div className="relative overflow-hidden rounded-3xl bg-navy-deep border border-primary/30 p-8 md:p-10 text-center">
              <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8">
                <span className="text-6xl md:text-8xl font-display font-extrabold tracking-tight leading-none text-primary tabular-nums">
                  71%
                </span>
                <p className="text-white text-lg md:text-xl leading-snug max-w-md md:text-left">
                  de nos <strong className="text-primary">admissibles 2026 en parisienne</strong> n'avaient
                  pas obtenu la mention <strong className="text-white">Très Bien</strong> au baccalauréat.
                </p>
              </div>
              <p className="mt-6 text-white/60 text-sm">
                Nous ne recrutons pas des classements&nbsp;: nous faisons progresser.
              </p>
            </div>
          </motion.div>

          {/* Trois piliers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            {[
              { icon: Users, value: '28', label: 'étudiants maximum par classe' },
              { icon: Trophy, value: '7', label: 'concours blancs sur les deux années' },
              { icon: BookOpen, value: '28', label: 'semaines de cours en première année' },
            ].map((pillar, index) => (
              <motion.div
                key={pillar.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-white border border-border text-center"
              >
                <pillar.icon className="w-7 h-7 text-primary mx-auto mb-3" />
                <div className="text-4xl md:text-5xl font-display font-extrabold text-primary tabular-nums leading-none mb-2">
                  {pillar.value}
                </div>
                <p className="text-sm text-section-light-muted leading-snug">{pillar.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Frise des concours blancs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <h3 className="text-center text-lg md:text-xl font-serif font-bold text-section-light-fg mb-8 flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Deux années rythmées par les concours blancs
            </h3>

            <div className="flex flex-col md:flex-row gap-6 md:gap-4">
              {concoursBlancs.map((block) => (
                <div key={block.year} className="flex-1">
                  <p className="text-center text-sm font-semibold text-primary uppercase tracking-wider mb-4">
                    {block.year}
                  </p>
                  <div className="relative flex justify-between items-start">
                    {/* ligne */}
                    <div className="absolute top-2 left-0 right-0 h-0.5 bg-primary/25" />
                    {block.items.map((item) => (
                      <div key={item} className="relative z-10 flex flex-col items-center flex-1">
                        <span className="w-4 h-4 rounded-full bg-primary border-2 border-section-light-bg shadow" />
                        <span className="mt-3 text-xs md:text-sm text-section-light-fg text-center leading-tight">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-center text-xs text-section-light-muted mt-8">
              Soit <strong className="text-section-light-fg">4 concours blancs en première année</strong> et
              {' '}<strong className="text-section-light-fg">3 en deuxième année</strong>, plus DST hebdomadaires
              et en moyenne plus de deux khôlles par semaine et par étudiant sur les deux ans.
            </p>
          </motion.div>
        </div>
      </section>

      {/* 3. Reconnaissance extérieure — SIGEM, Major Prépa, Le Figaro */}
      <section className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-4xl mx-auto mb-12"
          >
            <span className="section-subheading">Reconnaissance extérieure</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              WeiD dans le <span className="text-gradient">Top 10</span> des meilleures prépas ECG de France
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
              Des classements indépendants, repris par Le Figaro Étudiant et Major-Prépa.
            </p>
          </motion.div>

          {/* Trois classements côte à côte : SIGEM · Le Figaro · Major-Prépa */}
          <div className="grid lg:grid-cols-3 gap-8 max-w-7xl mx-auto items-start">
            {/* Classement officiel SIGEM */}
            <div>
              <h3 className="text-xl font-serif font-bold text-foreground mb-2 text-center">
                Classement officiel <span className="text-primary">SIGEM 2023-2024</span>
              </h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Top 20 des prépas ECG selon le score SIGEM
              </p>
              <RankingTable compact showTitle={false} />
              <div className="mt-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Star className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">
                    WeiD : <span className="text-primary">9ème</span> (+6 places)
                  </span>
                </div>
              </div>
            </div>

            {/* Le Figaro Étudiant — au centre */}
            <div>
              <h3 className="text-xl font-serif font-bold text-foreground mb-2 text-center">
                Classement <span className="text-primary">Le Figaro Étudiant</span> (Top 10)
              </h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Top 10 des prépas ECG 2025 — voie générale.
              </p>
              <figure className="rounded-2xl overflow-hidden shadow-xl ring-1 ring-border">
                <img
                  src={figaroClassement.url}
                  alt="Classement Le Figaro Étudiant — Top 10 des meilleures classes préparatoires ECG 2025 : WeiD classée 10ème"
                  className="w-full h-auto block"
                  loading="lazy"
                />
              </figure>
              <div className="mt-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
                  <Newspaper className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">
                    WeiD : <span className="text-primary">10ème</span> de France
                  </span>
                </div>
              </div>
            </div>

            {/* Classement Major Prépa */}
            <div>
              <h3 className="text-xl font-serif font-bold text-foreground mb-2 text-center">
                Classement <span className="text-primary">Major-Prépa</span> (progression)
              </h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                Top 12 des prépas ECG selon la valeur ajoutée 2025. La note mesure la progression entre le niveau des étudiants à l'entrée (RMI) et leurs résultats aux concours (RMF).
              </p>
              <ValueAddedRankingTable compact showTitle={false} />
              <div className="mt-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/10 border border-gold/20">
                  <Sparkles className="w-4 h-4 text-gold" />
                  <span className="text-sm font-semibold text-foreground">
                    WeiD : <span className="text-primary">1ère</span> pour la progression
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Légende Major Prépa */}
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-muted-foreground text-sm leading-relaxed text-center max-w-3xl mx-auto mt-8"
          >
            Selon le{' '}
            <a
              href="https://major-prepa.com/classement/classement-2025-progression-bac-concours-prepas-ecg/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              classement Major-Prépa 2025
            </a>
            , le <strong>RMI</strong> correspond au niveau des étudiants à la sortie du lycée,
            le <strong>RMF</strong> traduit les performances aux concours.
          </motion.p>

          {/* Téléchargement des classements — bien visible, sous les 3 classements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 flex justify-center"
          >
            <RankingsDownloadDialog
              trigger={
                <Button size="lg" className="rounded-full px-8 shadow-lg shadow-primary/25">
                  <Download className="w-5 h-5 mr-2" />
                  Télécharger les classements en PDF
                </Button>
              }
            />
          </motion.div>
        </div>
      </section>

      {/* 4. Chiffres clés sur 3 ans (sans pictogrammes) */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          {/* Badge "Moyenne sur 3 ans" — au-dessus des chiffres */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 flex justify-center"
          >
            <div className="group inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary/15 to-gold/15 border-2 border-primary/30 shadow-lg hover:shadow-xl hover:border-primary/50 hover:scale-105 transition-all duration-300 cursor-default">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 group-hover:scale-110 transition-all duration-300">
                <Target className="w-5 h-5 text-primary group-hover:rotate-12 transition-transform duration-300" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold text-primary">Moyenne d'intégration sur 3 ans</p>
                <p className="text-sm text-section-light-muted">
                  Résultats au concours BCE selon le classement SIGEM, documentés par Le Figaro Étudiant et Major-Prépa
                </p>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {highlights.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div
                  className="text-6xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight leading-none text-primary mb-3 tabular-nums"
                  style={{ textShadow: '0 1px 2px hsl(var(--primary) / 0.18)' }}
                >
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm md:text-base">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. La force des mathématiques */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Un atout clé</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              La force des <span className="text-gradient">mathématiques</span>
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
              C'est souvent en maths que se joue un concours. C'est aussi là que WeiD fait la différence.
            </p>
          </motion.div>

          {/* Appro — l'épreuve où les maths comptent le plus (hyper mise en valeur) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-5"
          >
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-navy-deep to-navy-deep border-2 border-primary/45 p-8 md:p-12 text-center shadow-2xl shadow-primary/15">
              <p className="text-primary/90 text-xs md:text-sm font-semibold uppercase tracking-[0.18em] mb-4">
                Maths approfondies · épreuve parisienne (ESSEC/HEC)
              </p>
              <div className="text-6xl md:text-7xl lg:text-8xl font-display font-extrabold text-primary leading-none mb-5 tabular-nums">
                16,3<span className="text-2xl md:text-3xl text-primary/80 align-top">/20</span>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-4 py-1.5 text-sm font-semibold text-primary">
                <TrendingUp className="w-4 h-4" />
                +5,7 pts au-dessus de la moyenne nationale · 2026
              </span>
              <p className="mt-5 text-white/60 text-sm max-w-md mx-auto">
                L'épreuve où les voies approfondies jouent leur plus gros coefficient est notre point fort historique.
              </p>
            </div>
          </motion.div>

          {/* 50% de notes ≥ 18/20 — mis en valeur */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-5"
          >
            <div className="rounded-2xl bg-navy-deep border border-border px-6 py-6 text-center">
              <p className="text-2xl md:text-3xl font-serif font-bold text-primary leading-tight">
                50% de notes supérieures à 18/20
              </p>
              <p className="mt-2 text-white/70 text-sm md:text-base max-w-md mx-auto">
                en maths approfondies, à l'épreuve parisienne (ESSEC/HEC) · 2026
              </p>
            </div>
          </motion.div>

          {/* Moyenne des khûbes — sur 3 ans */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-5"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 rounded-2xl bg-navy-deep border border-border px-6 py-5 text-center">
              <span className="text-4xl md:text-5xl font-serif font-bold text-primary leading-none">
                16,27<span className="text-xl md:text-2xl text-primary/80">/20</span>
              </span>
              <p className="text-white/70 text-sm md:text-base sm:text-left max-w-sm">
                de moyenne des khûbes en maths approfondies, sur 3 promotions
              </p>
            </div>
          </motion.div>

          {/* Toutes voies confondues — en bas */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 rounded-2xl bg-navy-deep border border-border px-6 py-5 text-center">
              <span className="text-4xl md:text-5xl font-serif font-bold text-primary leading-none">
                14,2<span className="text-xl md:text-2xl text-primary/80">/20</span>
              </span>
              <p className="text-white/70 text-sm md:text-base sm:text-left max-w-sm">
                toutes voies confondues (maths approfondies <span className="text-white/90">+</span> appliquées), même épreuve, 2026
              </p>
            </div>
          </motion.div>

          {/* Lien vers les stages de maths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Button variant="outline" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/stages">
                Découvrir nos stages de maths
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 6. La khûbe — progressions harmonisées */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">La progression de nos khûbes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              La khûbe, quand on la <span className="text-gradient">choisit</span>
            </h2>
            <p className="text-section-light-muted text-base md:text-lg leading-relaxed">
              Pour ceux qui veulent viser plus haut, une troisième année n'est pas un rattrapage&nbsp;:
              c'est une opportunité.
            </p>
          </motion.div>

          {/* Chiffre phare maths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mb-10"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white border-2 border-primary/30 p-8 text-center">
                <div className="text-6xl md:text-7xl font-display font-extrabold text-primary tabular-nums leading-none mb-3">
                  +7
                </div>
                <p className="text-section-light-fg font-semibold mb-1">points en maths approfondies</p>
                <p className="text-sm text-section-light-muted">épreuve parisienne (ESSEC/HEC) · khûbes 2025-26</p>
              </div>
              <div className="rounded-3xl bg-white border border-border p-8 text-center">
                <div className="text-6xl md:text-7xl font-display font-extrabold text-primary tabular-nums leading-none mb-3">
                  +6
                </div>
                <p className="text-section-light-fg font-semibold mb-1">points en maths appliquées</p>
                <p className="text-sm text-section-light-muted">épreuve parisienne · khûbes 2025-26</p>
              </div>
            </div>
          </motion.div>

          {/* Progressions secondaires */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {khubeProgressions.map((prog, index) => (
              <motion.div
                key={prog.key}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-5 rounded-2xl bg-white border border-border text-center"
              >
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1">
                  {prog.value}
                </div>
                <div className="text-xs text-section-light-muted leading-snug">{prog.label}</div>
                <div className="text-[0.65rem] text-section-light-muted/70 mt-1">{prog.period}</div>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-xs text-section-light-muted max-w-2xl mx-auto mt-8">
            Progression = écart de note entre la 2<sup>e</sup> année et la khûbe, à l'épreuve ESSEC/HEC.
            En mathématiques&nbsp;: +6,7 pts en moyenne sur trois promotions (2024-2026).
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Button size="lg" className="rounded-full shadow-lg shadow-primary/20" asChild>
              <Link to="/formations/prepa-ecg/khube">
                Découvrir la classe de khûbe
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 7. Réussites individuelles */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats individuels</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Quelques <span className="text-gradient">réussites individuelles</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Bravo à tous nos étudiants qui ont réussi avec brio leurs concours, et qui ont permis à WeiD
              de devenir l'une des meilleures prépas ECG.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {orderedResults.map((student, index) => (
                <StudentResultCard
                  key={student.id}
                  student={student}
                  index={index}
                  variant={student.student_type}
                />
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature">
                Je candidate
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 8. Nos engagements / transparence */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">WeiD</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              Nos <span className="text-gradient">engagements</span>
            </h2>
            <p className="text-section-light-fg text-lg leading-relaxed">
              Pour certains, la prépa est « un business de classement ».<br />
              Pour nous, c'est de l'éducation. Et qui dit éducation dit responsabilité vis-à-vis des étudiants et leurs familles.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: UserCheck,
                title: "Nous ne recrutons pas des statistiques",
                description: null,
                bullets: [
                  "Nous ne recrutons pas uniquement les meilleurs pour nous targuer ensuite de taux d'intégration exceptionnels. Nous recrutons des personnalités avec lesquelles nous avons envie de travailler.",
                  "Nous ne transigeons pas sur notre première année pour céder aux sirènes des fast education et low cost. Il s'agit d'une vraie première année de 28 semaines de cours, avec en moyenne plus de deux khôlles hebdomadaires pour chaque étudiant, des DST chaque semaine et 4 concours blancs."
                ]
              },
              {
                icon: BarChart3,
                title: "Nous ne faussons pas les statistiques",
                description: null,
                bullets: [
                  "Nous sommes la seule prépa privée hors-contrat à n'avoir jamais eu et qui n'aura jamais de sous-marques pour brouiller les résultats statistiques.",
                  "Nous n'empêchons pas aux moins forts de passer le concours ni ne les contraignons à s'inscrire en candidats libres pour augmenter nos résultats.",
                  "Nous refusons cette nouvelle pratique du privé hors contrat consistant à contraindre les moins bons 2ème année à renoncer au concours en milieu d'année avant l'inscription SIGEM."
                ]
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-8 rounded-2xl bg-white border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg mb-4">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-section-light-muted leading-relaxed">
                    {item.description}
                  </p>
                )}
                {item.bullets && (
                  <ul className="space-y-3 text-section-light-muted">
                    {item.bullets.map((bullet, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span className="leading-relaxed">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            ))}
          </div>

          {/* La Charte */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 max-w-5xl mx-auto"
          >
            <div className="p-8 rounded-2xl bg-white border border-border">
              <h3 className="text-xl font-serif font-bold text-section-light-fg mb-4">
                La charte
              </h3>
              <p className="text-section-light-muted leading-relaxed">
                Le média Major Prépa a mis en place une charte « de bonne conduite » pour les prépas privées hors contrat. Elle prône une plus grande transparence des résultats et prévoit notamment de ne pas contraindre à faire redoubler une première année à plus de 10% des effectifs. Sur les six existantes, deux prépas privées hors-contrat seulement ont accepté de la signer… <strong className="text-section-light-fg">et nous sommes seuls à l'avoir respectée.</strong>
              </p>
            </div>
          </motion.div>

          {/* La presse */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 max-w-5xl mx-auto"
          >
            <div className="p-8 rounded-2xl bg-white border border-border">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Newspaper className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">La presse « spécialisée » et le « business des classements »</h3>
              </div>
              <p className="text-section-light-muted leading-relaxed mb-6">
                De l'aveu même des journalistes essayant de croiser les données du Ministère, de la BCE et de Sigem, <strong className="text-section-light-fg">leur exploitation est complexe concernant le privé hors-contrat</strong>. Il nous apparaît par ailleurs que <strong className="text-section-light-fg">la méthodologie propre à chaque journal opaque</strong> : un pourcentage est un pourcentage et ne devrait pas varier d'un journal à l'autre.
              </p>
              <p className="text-section-light-muted leading-relaxed">
                Informés par de nombreux acteurs depuis de nombreuses années des pratiques et du manque de transparence de nombreux acteurs du privé hors-contrat – ce qui est d'ailleurs une des raisons de la création de WeiD –, les journaux ne semblent pas vouloir faire preuve d'une grande volonté à approfondir le travail d'information : <strong className="text-section-light-fg">« Nous ne sommes pas un média d'investigation »</strong> entendons-nous répéter. Encarts publicitaires, publi-reportages ou encore et surtout d'onéreux stands sur les salons y seraient-ils pour quelque chose ?
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 9. Le détail, année par année (replié par défaut) */}
      <section className="py-16 md:py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="par-annee" className="border-none">
                <AccordionTrigger className="rounded-2xl bg-card border-2 border-primary/30 px-6 py-5 hover:no-underline hover:border-primary/60 hover:bg-primary/5 transition-colors">
                  <span className="flex items-center gap-3 text-left">
                    <Eye className="w-5 h-5 text-primary flex-shrink-0" />
                    <span>
                      <span className="block text-lg font-serif font-bold text-foreground">
                        Le détail, année par année (2022 → 2026)
                      </span>
                      <span className="block text-sm text-primary font-semibold mt-1">
                        Cliquez pour dérouler nos résultats promotion par promotion.
                      </span>
                    </span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pt-6">
                  <div className="flex flex-col gap-4">
                    {[
                      {
                        year: '2022-23',
                        label: 'Une année de lancement',
                        highlight: 'un recrutement en juillet',
                        stats: [
                          { value: '31%', label: 'au top 3' },
                          { value: '69%', label: 'au top 5' },
                          { value: '100%', label: 'au top 8' },
                        ],
                      },
                      {
                        year: '2023-24',
                        label: 'Un bon cru',
                        highlight: 'objectif atteint pour notre deuxième année',
                        stats: [
                          { value: '50%', label: 'au top 3' },
                          { value: '70%', label: 'au top 5' },
                          { value: '95%', label: 'au top 8' },
                        ],
                      },
                    ].map((item) => (
                      <div
                        key={item.year}
                        className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300"
                      >
                        <div className="flex-shrink-0">
                          <span className="text-2xl md:text-3xl font-serif font-bold text-primary">{item.year}</span>
                        </div>
                        <div className="flex-1">
                          <span className="text-lg font-semibold text-foreground">{item.label}</span>
                          {item.highlight && (
                            <span className="text-muted-foreground"> : {item.highlight}</span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-4 md:gap-6">
                          {item.stats.map((stat) => (
                            <div key={stat.label} className="text-center">
                              <span className="text-xl md:text-2xl font-bold text-primary">{stat.value}</span>
                              <span className="text-sm text-muted-foreground ml-1">{stat.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* 2024-25 : Ce que les statistiques ne disent pas */}
                    <div className="rounded-2xl bg-card border border-border overflow-hidden">
                      <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 p-6 border-b border-border/50">
                        <div className="flex-shrink-0">
                          <span className="text-2xl md:text-3xl font-serif font-bold text-primary">2024-25</span>
                        </div>
                        <div className="flex-1">
                          <span className="text-lg font-semibold text-foreground">Une année de transition *</span>
                        </div>
                      </div>

                      <div className="p-8">
                        <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                          <p className="text-foreground leading-relaxed">
                            Cette année, sur 39 étudiants qui ont passé le concours, <strong className="text-primary">21%</strong> ont intégré le top 3 (HEC, ESSEC, ESCP), <strong className="text-primary">51%</strong> le top 5 et <strong className="text-primary">87%</strong> le top 8. À la différence de l'année précédente, parmi ceux qui pouvaient être pressentis pour un top 3, 4 d'entre eux ont malheureusement échoué au pied du podium.
                          </p>
                        </div>

                        <h3 className="text-xl font-serif font-bold text-foreground mb-6 flex items-center gap-2">
                          <span className="text-primary">*</span> Ce que les statistiques ne disent pas
                        </h3>

                        <div className="space-y-4 text-muted-foreground leading-relaxed">
                          <p>Nos effectifs étant limités, les cas particuliers ont eu leur importance au concours 2025 :</p>
                          <ul className="list-disc list-inside ml-4 space-y-2">
                            <li>Un admis à l'ESCP a finalement choisi l'ENS et est donc sorti de nos classements ECG</li>
                            <li>Deux étudiants ont refusé une école du Top 5 pour retenter le Top 3</li>
                            <li>L'effectif avait doublé en 2<sup>e</sup>/3<sup>e</sup> années, incluant 13 bizuths provenant d'autres classes préparatoires désireux de nous rejoindre, dont la majorité affectés par un programme de première année très incomplètement traité et des difficultés notables en mathématiques</li>
                            <li>Nous avons eu le courage de renvoyer de la classe préparatoire un étudiant pris en situation de triche à un concours blanc et en avons informé SIGEM comme la presse. Cela n'a pas été pris en considération et son échec au concours pèse sur nos statistiques. Nous n'y céderons pas. <strong className="text-primary">Tricheurs, allez voir ailleurs !</strong></li>
                            <li>Nous avions admis en deuxième année de classe préparatoire deux étudiants au profil psychologique particulièrement fragile qui ont, malgré nos et leurs efforts, renoncé au concours (l'une longtemps avant les écrits, l'autre ne s'est pas présentée aux oraux). Elles sont, statistiquement, des « échecs » mais ne le sont pas pour nous, ni pour leurs parents : leur expérience en classe préparatoire sera irremplaçable et fondatrice</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* 2025-26 */}
                    <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300">
                      <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8">
                        <div className="flex-shrink-0">
                          <span className="text-2xl md:text-3xl font-serif font-bold text-primary">2025-26</span>
                        </div>
                        <div className="flex-1">
                          <span className="text-lg font-semibold text-foreground">Des changements majeurs</span>

                          <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
                            <p>
                              Pour la première fois, <strong className="text-foreground">près de 50% de ceux qui vont passer le concours ont été formés intégralement chez WeiD.</strong>
                            </p>
                            <p>Le recrutement a été resserré.</p>

                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-6">
                              <div>
                                <p className="font-semibold text-foreground mb-1">De nouveaux visages dans l'équipe pédagogique de deuxième année :</p>
                                <ul className="list-disc list-inside space-y-0.5 ml-2 text-sm">
                                  <li>Jean-Baptiste Chaniot en ESH</li>
                                  <li>Timothée Gautier et Antoine Desjonquères en Lettres et Philosophie</li>
                                  <li>Bénédicte Ourbak pour les TD d'HGG avant son grand retour</li>
                                  <li>Aurore Boni en Philosophie</li>
                                </ul>
                              </div>
                              <Link
                                to="/formations/prepa-ecg/equipe-pedagogique"
                                className="self-start md:flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
                              >
                                Découvrir l'équipe
                                <ArrowRight className="h-4 w-4" />
                              </Link>
                            </div>

                            <p>
                              <strong className="text-foreground">Tutorats méthodologiques</strong> renforcés par Simon Chaussende (X-HEC) et François Libert (X-HEC)
                            </p>

                            <div className="mt-4 pt-4 border-t border-border/50">
                              <p className="flex items-start gap-2 mb-3">
                                <Target className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                                <strong className="text-primary text-base">Nos résultats d'admissibilité</strong>
                              </p>
                              <ul className="list-disc list-inside space-y-1.5 ml-2 text-sm">
                                <li><strong className="text-foreground">54&nbsp;%</strong> des carrés formés deux ans à WeiD admissibles au <strong>TOP&nbsp;3</strong></li>
                                <li><strong className="text-foreground">64&nbsp;%</strong> des étudiants de la promotion admissibles au <strong>TOP&nbsp;5</strong></li>
                                <li><strong className="text-foreground">41&nbsp;%</strong> des étudiants de la promotion admissibles au <strong>TOP&nbsp;3</strong></li>
                                <li><strong className="text-foreground">16&nbsp;%</strong> d'admissibles à <strong>HEC</strong></li>
                                <li><strong className="text-foreground">100&nbsp;%</strong> des préparationnaires déclarés au concours</li>
                              </ul>
                              <p className="mt-3 text-sm italic text-muted-foreground">
                                Il reste évidemment à transformer ces admissibilités en admissions définitives, à l'issue des oraux.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* 10. Au-delà des statistiques */}
      <section className="py-20 md:py-28 bg-navy-deep text-white">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading text-primary">WeiD</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
              Au-delà des <span className="text-primary">statistiques</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="p-8 md:p-10 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/30 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Nos valeurs avant tout</h3>
              </div>
              <p className="text-white/90 leading-relaxed mb-6">
                <strong className="text-primary">Tant pis pour les statistiques.</strong> WeiD ne transigera pas sur ses valeurs et restera fidèle à sa charte éthique.
              </p>
              <p className="text-white/90 leading-relaxed mb-6">
                Elle explique sans doute qu'<strong className="text-primary">aucun étudiant n'a volontairement choisi de quitter WeiD</strong> malgré un résultat en-dessous de ses attentes au concours.
              </p>
              <div className="p-6 rounded-xl bg-white/10 border border-white/20 mt-6">
                <p className="text-xl font-serif italic text-white text-center">
                  « Le bouche-à-oreille : la publicité la moins chère pour nous, la meilleure et la moins biaisée des sources d'informations pour vous. »
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaECGResultats;
