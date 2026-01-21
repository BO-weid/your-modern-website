import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { RankingTable } from '@/components/RankingTable';
import { ValueAddedRankingTable } from '@/components/ValueAddedRankingTable';
import { Button } from '@/components/ui/button';
import { StudentResultCard } from '@/components/StudentResultCard';
import { useAllResults } from '@/hooks/useStudentResults';
import { Trophy, ArrowRight, TrendingUp, Award, Users, Target, Star, CheckCircle, GraduationCap, Loader2, Sparkles, UserCheck, BarChart3, Eye, BookOpen, AlertTriangle, Heart, ShieldCheck, Scale, UserPlus, FileText, Newspaper } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage from '@/assets/concours-blanc-weid.jpg';

const highlights = [
  { icon: Trophy, value: '35%', label: 'intégrés au Top 3' },
  { icon: TrendingUp, value: '65%', label: 'intégrés au Top 5' },
  { icon: Award, value: '95%', label: 'intégrés au Top 8' },
  { icon: Users, value: '100%', label: 'transparents sur nos résultats' },
];

const globalProgressions = [
  { label: 'Culture Générale', value: '+3,9' },
  { label: 'LV1', value: '+5,5' },
  { label: 'Maths HEC', value: '+4,8' },
  { label: 'ESH', value: '+4' },
];

const PrepaECGResultats = () => {
  const { data: allResults, isLoading } = useAllResults();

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
        subtitle="WeiD Prépa : nos étudiants ne sont pas des statistiques"
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Highlights Stats */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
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
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
          
          {/* Badge "Moyenne sur 3 ans" plus visible */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-10 flex justify-center"
          >
            <div className="group inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary/15 to-gold/15 border-2 border-primary/30 shadow-lg hover:shadow-xl hover:border-primary/50 hover:scale-105 transition-all duration-300 cursor-default">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 group-hover:scale-110 transition-all duration-300">
                <Target className="w-5 h-5 text-primary group-hover:rotate-12 transition-transform duration-300" />
              </div>
              <div className="text-left">
                <p className="text-lg font-bold text-primary">
                  Moyenne sur 3 ans
                </p>
                <p className="text-sm text-section-light-muted">
                  Résultats au concours BCE selon le classement SIGEM
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Engagement Section - Notre différence */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">WeiD</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Nos <span className="text-gradient">engagements</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: UserCheck,
                title: "Nous ne recrutons pas des statistiques",
                description: "Nous ne recrutons pas uniquement les meilleurs pour nous targuer ensuite de taux d'intégration exceptionnels. Nous recrutons des personnalités avec lesquelles nous avons envie de travailler."
              },
              {
                icon: BarChart3,
                title: "Nous ne trafiquons pas les statistiques",
                description: "Nous sommes la seule prépa privée hors-contrat à n'avoir jamais eu et qui n'aura jamais de sous-marques pour brouiller les résultats statistiques. Nous n'empêchons pas aux moins forts de passer le concours ni ne les contraignons à s'inscrire en candidats libres pour augmenter nos résultats."
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-8 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white mb-4">
                  {item.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* La Charte Banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-12 max-w-5xl mx-auto"
          >
            <div className="p-8 rounded-2xl bg-card border border-border">
              <h3 className="text-xl font-serif font-bold text-white mb-4">
                La charte
              </h3>
              <p className="text-white/80 leading-relaxed">
                Le média Major Prépa a mis en place une charte « de bonne conduite » pour les prépas privées hors contrat. Elle prône une plus grande transparence des résultats et prévoit notamment de ne pas contraindre à faire redoubler une première année à plus de 10% des effectifs. Sur les six existantes, deux prépas privées hors-contrat seulement ont accepté de la signer… <strong className="text-white">et nous sommes seuls à l'avoir respectée.</strong>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Résultats par année */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="flex flex-col gap-4 max-w-5xl mx-auto">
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
            ].map((item, index) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex-shrink-0">
                  <span className="text-2xl md:text-3xl font-serif font-bold text-primary">{item.year}</span>
                </div>
                <div className="flex-1">
                  <span className="text-lg font-semibold text-foreground">
                    {item.label}
                  </span>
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
              </motion.div>
            ))}

            {/* 2024-25 : Ce que les statistiques ne disent pas - Bloc fusionné */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl bg-card border border-border overflow-hidden"
            >
              {/* En-tête style bandeau année */}
              <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8 p-6 border-b border-border/50">
                <div className="flex-shrink-0">
                  <span className="text-2xl md:text-3xl font-serif font-bold text-primary">2024-25</span>
                </div>
                <div className="flex-1">
                  <span className="text-lg font-semibold text-foreground">Une année de transition *</span>
                </div>
              </div>

              {/* Contenu détaillé */}
              <div className="p-8">
                <h3 className="text-xl font-serif font-bold text-white mb-6 flex items-center gap-2">
                  <span className="text-primary">*</span> Ce que les statistiques ne disent pas
                </h3>

                {/* Résumé intégrant les statistiques */}
                <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-white leading-relaxed">
                    Cette année, <strong className="text-primary">21%</strong> de nos étudiants ont intégré le top 3 (HEC, ESSEC, ESCP), <strong className="text-primary">51%</strong> le top 5 et <strong className="text-primary">87%</strong> une Parisienne ou assimilée.
                  </p>
                </div>
                
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Nos effectifs étant limités, les cas particuliers ont eu leur importance au concours 2025.
                  </p>
                  <p>
                    L'effectif avait doublé en 2<sup>e</sup>/3<sup>e</sup> années, incluant 13 bizuths provenant d'autres classes préparatoires désireux de nous rejoindre, dont la majorité affectés par un programme de première année très incomplètement traité et des difficultés notables en mathématiques.
                  </p>
                  <p>
                    À la différence de l'année précédente, parmi ceux qui pouvaient être pressentis pour un top 3, 4 d'entre eux ont malheureusement échoué au pied du podium.
                  </p>
                </div>

                {/* Bandeau Tricheurs */}
                <div className="mt-8 p-6 rounded-xl bg-primary/5 border border-primary/20">
                  <h4 className="text-lg font-serif font-bold mb-4">
                    <span className="text-primary">Tricheurs, allez voir ailleurs</span> <span className="text-white">!</span>
                  </h4>
                  <p className="text-white/80 leading-relaxed">
                    Nous avons eu le courage de renvoyer de la classe préparatoire un étudiant pris en situation de triche à un concours blanc et en avons informé SIGEM comme la presse. Cela n'a pas été pris en considération et son échec au concours pèse sur nos statistiques. Formidable incitation à ne rien dévoiler des pratiques croissantes dans le supérieur en général. <strong className="text-white">Nous n'y céderons pas.</strong>
                  </p>
                </div>

                {/* Note sur les profils fragiles */}
                <div className="mt-6 p-6 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/80 leading-relaxed">
                    Nous avions admis en deuxième année de classe préparatoire deux étudiants au profil psychologique particulièrement fragile qui ont, malgré nos et leurs efforts, renoncé au concours (l'une longtemps avant les écrits, l'autre ne s'est pas présentée aux oraux). Elles sont, statistiquement, des « échecs » mais ne le sont pas pour nous, ni pour leurs parents : leur expérience en classe préparatoire sera irremplaçable et fondatrice.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bandeau 2025-2026 */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-4 max-w-5xl mx-auto"
          >
            <div className="p-6 rounded-2xl bg-card border border-border hover:border-primary/30 transition-all duration-300">
              <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8">
                <div className="flex-shrink-0">
                  <span className="text-2xl md:text-3xl font-serif font-bold text-primary">2025-26</span>
                </div>
                <div className="flex-1">
                  <span className="text-lg font-semibold text-foreground">
                    Des changements majeurs
                  </span>
                  
                  <div className="mt-4 space-y-3 text-muted-foreground leading-relaxed">
                    <p>
                      Pour la première fois, <strong className="text-foreground">près de 50% de ceux qui vont passer le concours ont été formés intégralement chez WeiD.</strong>
                    </p>
                    
                    <p>
                      Le recrutement a été resserré.
                    </p>
                    
                    <div className="flex items-center justify-between gap-6">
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
                        className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
                      >
                        Découvrir l'équipe
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                    
                    <p>
                      <strong className="text-foreground">Tutorats méthodologiques</strong> renforcés par Simon Chaussende (X-HEC) et François Libert (X-HEC)
                    </p>

                    <p className="mt-4 pt-4 border-t border-border/50 flex items-start gap-2">
                      <Target className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <strong className="text-primary">L'objectif pour cette année est très clairement de revenir au résultat de la promotion 2023-2024, avec 50% d'intégration au top 3.</strong>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Classement officiel */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Classement officiel</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              WeiD parmi les <span className="text-gradient">meilleures prépas</span> de France
            </h2>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <RankingTable />
          </div>

          {/* Badge highlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary/20 to-gold/20 border border-primary/30">
              <Star className="w-6 h-6 text-primary" />
              <span className="text-lg font-semibold text-foreground">
                WeiD Prépa : <span className="text-primary">9ème</span> au classement SIGEM 2025 (+6 places)
              </span>
              <Star className="w-6 h-6 text-primary" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Classement Valeur Ajoutée */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Classement Major-Prépa 2025</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              WeiD, <span className="text-gradient">1ère prépa de France</span> pour la progression
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Selon le{' '}
              <a 
                href="https://major-prepa.com/classement/classement-2025-progression-bac-concours-prepas-ecg/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                classement Major-Prépa 2025
              </a>
              , média de référence des classes préparatoires, le <strong className="text-section-light-fg">Rang Moyen Initial (RMI)</strong> correspond au niveau des étudiants à la sortie du lycée, 
              et le <strong className="text-section-light-fg">Rang Moyen Final (RMF)</strong> traduit les performances aux concours de ces mêmes 
              étudiants deux ans plus tard. Le <strong className="text-section-light-fg">bonus/malus boursiers (B/M boursiers)</strong> valorise 
              les établissements où l'ouverture sociale est plus importante que la moyenne nationale.
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <ValueAddedRankingTable showTitle={false} />
          </div>

          {/* Badge highlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-gold/20 to-primary/20 border border-gold/30">
              <Sparkles className="w-6 h-6 text-gold" />
              <span className="text-lg font-semibold text-section-light-fg">
                WeiD Prépa : <span className="text-primary">1ère</span> au classement valeur ajoutée 2025
              </span>
              <Sparkles className="w-6 h-6 text-gold" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mathématiques Approfondies Results */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Admissibilité 2024</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Épreuve de <span className="text-gradient">mathématiques approfondies</span>
            </h2>
          </motion.div>

          {/* Main Score - Hero style */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-8 md:p-12">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
              <div className="relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                  className="text-7xl md:text-9xl font-serif font-bold text-primary drop-shadow-lg"
                >
                  18,35<span className="text-3xl md:text-5xl">/20</span>
                </motion.span>
                <div className="text-center md:text-left">
                  <p className="text-2xl md:text-3xl font-semibold text-primary mb-1">de moyenne générale</p>
                  <p className="text-foreground/60 text-lg">toutes écoles confondues</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Breakdown Stats - Cards style */}
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { value: "18,3", label: "moyenne des étudiants", sublabel: "en 2e année", delay: 0.1 },
              { value: "19", label: "moyenne des étudiants", sublabel: "à l'épreuve d'HEC", delay: 0.2 },
              { value: "18,5", label: "moyenne des étudiants", sublabel: "de cube", delay: 0.3 },
            ].map((stat, index) => (
              <motion.div
                key={stat.sublabel}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: stat.delay }}
                className="group"
              >
                <div className="relative p-8 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 text-center hover-lift">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative text-5xl md:text-6xl font-serif font-bold text-primary block mb-4">
                    {stat.value}<span className="text-2xl md:text-3xl">/20</span>
                  </span>
                  <p className="relative text-foreground/70 text-sm">
                    {stat.label}<br />
                    <span className="font-semibold text-foreground">{stat.sublabel}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Progressions for Khûbe students */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Khûbe (3ème année)</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Progressions <span className="text-gradient">moyennes</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {globalProgressions.map((prog, index) => (
                <motion.div
                  key={prog.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-white border border-border text-center hover:shadow-lg transition-shadow"
                >
                  <div className="text-3xl md:text-4xl font-serif font-bold text-primary">
                    {prog.value}
                  </div>
                  <div className="text-2xl md:text-3xl font-serif font-bold text-primary mb-3">
                    points
                  </div>
                  <div className="text-sm text-section-light-muted">{prog.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quelques résultats individuels */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats individuels</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Quelques <span className="text-gradient">résultats individuels</span>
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
              {allResults?.map((student, index) => (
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


      {/* Recrutement et résultats - Transparence */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Transparence</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Recrutement, résultats et <span className="text-gradient">presse</span>
            </h2>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-8">
            {/* Le recrutement */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-8 rounded-2xl bg-white border border-border"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <UserPlus className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">Le recrutement</h3>
              </div>
              <p className="text-section-light-muted leading-relaxed mb-6">
                WeiD donne leur chance à des profils qui semblent mériter d'être <strong className="text-section-light-fg">réellement accompagnés et challengés</strong>, beaucoup de classes préparatoires ne faisant ni l'un ni l'autre et laissant à l'abandon – et s'arrangeant pour faire disparaître de leurs statistiques – les plus faibles.
              </p>
              <p className="text-section-light-muted leading-relaxed mb-4">
                Cependant, le recrutement pour 2025-26 a été <strong className="text-primary">« resserré »</strong> par rapport à l'année précédente :
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <span className="text-section-light-muted">En ne se fondant que sur le niveau des dossiers académiques du secondaire, <strong className="text-section-light-fg">le niveau moyen du recrutement en première année s'est élevé</strong> par rapport à l'an dernier.</span>
                </li>
                <li className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <span className="text-section-light-muted">Pour constituer notre deuxième année, nous dépendions jusqu'ici beaucoup d'un recrutement disparate en termes de classes préparatoires (plus d'une dizaine de provenances différentes). Pour la première fois en cette rentrée, <strong className="text-section-light-fg">nos classes de deuxième année sont composées à 50% environ d'étudiants qui ont fait leur première année chez nous</strong>.</span>
                </li>
              </ul>
            </motion.div>

            {/* Les résultats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-8 rounded-2xl bg-white border border-border"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">Les résultats</h3>
              </div>
              <p className="text-section-light-muted leading-relaxed mb-4">
                L'an dernier, les résultats sur le top 3 n'ont pas été à la hauteur de l'année précédente pour plusieurs raisons :
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-section-light-muted">L'effectif avait <strong className="text-section-light-fg">doublé en 2e/3e années</strong>, incluant plusieurs étudiants dont les profils pouvaient être dits « à risque », notamment en mathématiques où il est plus difficile de rattraper du retard.</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-section-light-muted">Malgré leurs et nos efforts, <strong className="text-section-light-fg">4 étudiants ont malheureusement échoué au pied du top 3</strong> alors qu'ils pouvaient y prétendre, soit 11% de nos préparationnaires.</span>
                </li>
              </ul>
            </motion.div>

            {/* La presse et le business des classements */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="p-8 rounded-2xl bg-white border border-border"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Newspaper className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg">La presse « spécialisée » et le « business des classements »</h3>
              </div>
              <p className="text-section-light-muted leading-relaxed mb-6">
                De l'aveu même des journalistes essayant de croiser les données du Ministère, de la BCE et de Sigem, <strong className="text-section-light-fg">leur exploitation est complexe et la méthodologie propre à chaque journal opaque</strong>.
              </p>
              <p className="text-section-light-muted leading-relaxed mb-6">
                Informés par de nombreux acteurs depuis de nombreuses années des pratiques et du manque de transparence de nombreux acteurs – ce qui est d'ailleurs une des raisons de la création de WeiD –, les journaux ne semblent pas vouloir faire preuve d'une grande volonté à approfondir le travail d'information : <em className="text-section-light-fg">« Nous ne sommes pas un média d'investigation »</em> entendons-nous répéter.
              </p>
              <div className="p-6 rounded-xl bg-section-light-bg border border-border">
                <p className="text-section-light-fg leading-relaxed italic">
                  Et pour cause : <strong className="text-primary">« le business des classements »</strong> peut-il être transparent dès lors qu'il est possible d'acheter encarts publicitaires, publi-reportages ou encore et surtout des stands très onéreux dans les salons ?
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Au-delà des statistiques - Section éthique */}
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

          {/* Statistiques globales */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="p-8 md:p-10 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <p className="text-xl md:text-2xl leading-relaxed text-white/90">
                WeiD en prépa ECG c'est, en trois ans d'existence, <strong className="text-primary">35% de nos étudiants au Top 3</strong>, <strong className="text-primary">65% au Top 5</strong>, <strong className="text-primary">95% au Top 8</strong> avec des effectifs ayant été multipliés par 5,4.
              </p>
              <p className="mt-6 text-2xl md:text-3xl font-serif font-bold text-primary text-center">
                Mais nos étudiants ne sont pas des statistiques.
              </p>
            </div>
          </motion.div>

          {/* Notre position éthique */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Scale className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Notre position</h3>
              </div>
              <p className="text-white/80 leading-relaxed mb-6">
                Pour beaucoup, la prépa est « un business de classement ».
              </p>
              <p className="text-white/90 leading-relaxed mb-6">
                Pour nous, c'est de <strong className="text-primary">l'éducation</strong>. Et qui dit éducation dit <strong className="text-primary">responsabilité</strong> vis-à-vis des familles et des étudiants. Cela signifie :
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <span className="text-white/80">Qu'aucun préparationnaire n'est caché dans des « sous-marques » dont les effectifs sont opaques</span>
                </li>
                <li className="flex items-start gap-4">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <span className="text-white/80">Que nous refusons cette nouvelle pratique du privé hors contrat consistant à contraindre les moins bons 2ème année à renoncer au concours en milieu d'année avant l'inscription SIGEM</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Ce que ne disent pas les statistiques */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="p-8 rounded-2xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Ce que ne disent pas les statistiques</h3>
              </div>
              <p className="text-white/80 leading-relaxed mb-6">
                39 étudiants ont passé le concours en 2025. Les statistiques des journaux « d'information » ne révèlent pas :
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-white/80">Qu'un admis à l'ESCP a finalement choisi l'ENS et est donc sorti de nos classements ECG</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-white/80">Que deux étudiants ont refusé une école du Top 5 pour retenter le Top 3</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-white/80">Qu'une étudiante n'a pu passer le concours pour raisons médicales</span>
                </li>
                <li className="flex items-start gap-4">
                  <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                  <span className="text-white/80">Que nous avons choisi d'exclure de la prépa un étudiant inscrit ayant pourtant majoré le concours blanc d'hiver, confondu pour avoir triché à une épreuve de mathématiques</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Conclusion éthique */}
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
