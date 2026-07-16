import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  GraduationCap,
  BadgeEuro,
  ShieldCheck,
  UserCheck,
  FileCheck2,
  Home,
  Minus,
  Plus,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Footer } from "@/components/Footer";
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateFAQSchema } from '@/lib/schemas';
import { Navbar } from "@/components/Navbar";
import {
  SAP_INFO,
  PRICING,
  PRICING_TIERS,
  type ProfessorTier,
} from "@/data/sapInfo";
import benedicteOurbak from "@/assets/professors/benedicte-ourbak.png";
import ambroiseSoubrier from "@/assets/professors/ambroise-soubrier.png";
import davidColle from "@/assets/david-colle.png";
import { useDocumentHead } from '@/hooks/useDocumentHead';

const NAVY = "#1a2744";
const ORANGE = "#c87533";
const BEIGE = "#f8f6f1";

const trustBullets = [
  "Crédit d'impôt appliqué dès le premier euro",
  "Mode mandataire 100 % déclaré (URSSAF / CESU+)",
  "Professeurs sélectionnés par l'équipe pédagogique WeiD",
];

const pillars = [
  {
    icon: GraduationCap,
    title: "Des professeurs de prépa, pas des étudiants lambda",
    text: "Quatre niveaux d'intervenants, du jeune diplômé d'une grande école au professeur hors classe correcteur de concours. Vous choisissez le bon profil pour le bon objectif.",
  },
  {
    icon: BadgeEuro,
    title: "–50 % immédiats sur votre facture",
    text: "Grâce à l'avance immédiate du crédit d'impôt (URSSAF / CESU+), vous ne payez que la moitié du tarif dès le premier cours. Plus rien à attendre en mai N+1.",
  },
  {
    icon: ShieldCheck,
    title: "Un cadre 100 % déclaré",
    text: `Service porté par WeiD Mentorat, organisme déclaré ${SAP_INFO.declarationNumber}. Contrat de mandat, contrat de travail CESU+, bulletins de paie : tout est conforme.`,
  },
];

const steps = [
  {
    icon: UserCheck,
    title: "Vous nous contactez",
    text: "Un échange court pour cerner le niveau, les objectifs et le rythme souhaité.",
  },
  {
    icon: FileCheck2,
    title: "Devis et contrats",
    text: "Nous vous adressons un devis, un contrat de mandat et un contrat de travail CESU+.",
  },
  {
    icon: BadgeEuro,
    title: "Activation AICI",
    text: "Activation de l'avance immédiate de crédit d'impôt auprès de l'URSSAF.",
  },
  {
    icon: Home,
    title: "Premier cours",
    text: "Le professeur intervient à votre domicile, au rythme défini ensemble.",
  },
];

const matieresLycee = [
  "Mathématiques",
  "Physique-Chimie",
  "SES",
  "HGGSP",
  "Philosophie",
  "Langues (LV1 / LV2)",
];

const matieresPrepa = [
  "Maths approfondies / appliquées (ECG)",
  "ESH / HGG",
  "Maths MPSI / MP / PCSI",
  "Physique-Chimie scientifiques",
  "Français-Philosophie",
  "LV1 / LV2",
];

const professeurs = [
  {
    nom: "Bénédicte Ourbak",
    initiales: "BO",
    photo: benedicteOurbak,
    matiere: "HGG · HGGMC",
    tier: PRICING_TIERS.professeur,
    bio: "Professeure en classe préparatoire ECG WeiD. Expertise reconnue en histoire, géographie et géopolitique du monde contemporain.",
  },
  {
    nom: "Ambroise Soubrier",
    initiales: "AS",
    photo: ambroiseSoubrier,
    matiere: "Mathématiques",
    tier: PRICING_TIERS.professeur,
    bio: "Professeur de mathématiques en classe préparatoire ECG WeiD. Approche exigeante et méthodique, alignée sur les attendus des concours.",
  },
  {
    nom: "David Cole",
    initiales: "DC",
    photo: davidColle,
    matiere: "Économie · ESH",
    tier: PRICING_TIERS.hors_classe,
    bio: "Professeur d'ESH en classe préparatoire ECG WeiD. Capacité à construire un raisonnement économique rigoureux, attendue aux oraux parisiens.",
  },
];

const faq = [
  {
    q: "Comment fonctionne le crédit d'impôt de 50 % ?",
    a: "L'article 199 sexdecies du CGI ouvre droit à un crédit d'impôt égal à 50 % des sommes versées pour un service à la personne réalisé à votre domicile. Avec l'avance immédiate (AICI), l'URSSAF déduit ces 50 % directement de votre prélèvement mensuel : vous ne payez que la moitié, sans attendre la déclaration de revenus.",
  },
  {
    q: "Les cours en visio sont-ils éligibles ?",
    a: "Non. Le crédit d'impôt SAP ne s'applique qu'aux prestations effectuées au domicile du bénéficiaire. Les cours à distance ou dans nos locaux peuvent exister, mais sans déduction fiscale.",
  },
  {
    q: "Qu'est-ce que le mode mandataire ?",
    a: "En mode mandataire, vous êtes juridiquement l'employeur du professeur. WeiD Mentorat agit comme mandataire : nous identifions le professeur, rédigeons le contrat de travail CESU+, gérons les bulletins de paie et la déclaration URSSAF via l'API Tierce Déclaration CESU. Ce cadre est celui qui ouvre droit à l'avance immédiate de crédit d'impôt.",
  },
  {
    q: "Quelle est la différence entre les 4 niveaux de professeurs ?",
    a: "Étudiant en grande école (80 €/h) : ancien préparationnaire en école d'ingénieur ou de commerce. Professeur (95 €/h) : enseignant expérimenté en lycée ou en prépa. Professeur engagé (115 €/h) : pleinement investi en prépa, colles et corrections aux concours. Professeur hors classe (130 €/h) : agrégé, docteur, correcteur historique des concours.",
  },
  {
    q: "Quelle zone géographique couvrez-vous ?",
    a: "Île-de-France principalement. Pour les communes les plus éloignées, nous étudions au cas par cas la disponibilité d'un professeur.",
  },
  {
    q: "Peut-on changer de professeur en cours d'année ?",
    a: "Oui. Si la dynamique pédagogique ne vous convient pas, nous identifions rapidement un autre intervenant et reprenons les cours sans interruption.",
  },
  {
    q: "Peut-on arrêter à tout moment ?",
    a: "Oui. Étant employeur dans le cadre du mandat, vous pouvez mettre fin à la collaboration en respectant le préavis prévu par la convention collective des salariés du particulier employeur.",
  },
];

export default function CoursParticuliersLanding() {
  const coursParticuliersFaqItems = useMemo(() => [
    {
      question: "Quels sont les avantages des cours particuliers WeiD Education \u00e0 Paris ?",
      answer: "Les cours particuliers WeiD Education \u00e0 Paris 16\u00e8me offrent un accompagnement 100% personnalis\u00e9 avec des enseignants qualifi\u00e9s. Chaque s\u00e9ance est adapt\u00e9e au profil de l'\u00e9l\u00e8ve, \u00e0 son rythme et \u00e0 ses objectifs (rattrapage, approfondissement, pr\u00e9paration aux examens). Le suivi est r\u00e9gulier et les parents sont inform\u00e9s de la progression."
    },
    {
      question: "Pour quels niveaux WeiD Education propose-t-elle des cours particuliers ?",
      answer: "WeiD Education propose des cours particuliers pour tous les niveaux : primaire (CM1-CM2), coll\u00e8ge (6\u00e8me \u00e0 3\u00e8me), lyc\u00e9e (Seconde \u00e0 Terminale) et classes pr\u00e9paratoires (ECG, MPSI). Toutes les mati\u00e8res sont couvertes : math\u00e9matiques, fran\u00e7ais, anglais, physique-chimie, SVT, SES, philosophie, etc."
    },
    {
      question: "Combien co\u00fbtent les cours particuliers chez WeiD Education ?",
      answer: "Les tarifs des cours particuliers WeiD Education varient selon le niveau de l'\u00e9l\u00e8ve et la mati\u00e8re. WeiD Education est \u00e9ligible au Cr\u00e9dit d'Imp\u00f4t de 50% au titre des Services \u00e0 la Personne (agr\u00e9ment SAP), ce qui r\u00e9duit significativement le co\u00fbt effectif. Contactez-nous pour un devis personnalis\u00e9."
    },
    {
      question: "Les cours particuliers WeiD sont-ils \u00e9ligibles au cr\u00e9dit d'imp\u00f4t ?",
      answer: "Oui, WeiD Education dispose de l'agr\u00e9ment Services \u00e0 la Personne (SAP). Les cours particuliers \u00e0 domicile sont \u00e9ligibles au cr\u00e9dit d'imp\u00f4t de 50%, accessible \u00e0 tous les foyers fiscaux. Cela signifie que la moiti\u00e9 du montant d\u00e9pens\u00e9 vous est rembours\u00e9e par l'\u00c9tat."
    },
    {
      question: "O\u00f9 se d\u00e9roulent les cours particuliers WeiD Education ?",
      answer: "Les cours particuliers WeiD Education peuvent se d\u00e9rouler \u00e0 domicile (Paris et r\u00e9gion parisienne) ou dans nos locaux situ\u00e9s dans le 16\u00e8me arrondissement de Paris. Des cours en ligne sont \u00e9galement disponibles pour plus de flexibilit\u00e9."
    },
    {
      question: "Comment choisir entre cours particuliers et le programme School Talents ?",
      answer: "Les cours particuliers sont id\u00e9aux pour un soutien cibl\u00e9 sur une mati\u00e8re ou une difficult\u00e9 pr\u00e9cise, avec une flexibilit\u00e9 totale sur les horaires. Le programme School Talents est un cursus complet en petits groupes (max 28 \u00e9l\u00e8ves) avec un emploi du temps structur\u00e9. Les deux approches sont compl\u00e9mentaires et peuvent \u00eatre combin\u00e9es."
    }
  ], []);
  const coursParticuliersFaqSchema = useMemo(() => generateFAQSchema(coursParticuliersFaqItems), [coursParticuliersFaqItems]);

  const [selectedTier, setSelectedTier] = useState<ProfessorTier>("professeur");
  const [hoursPerWeek, setHoursPerWeek] = useState(2);

  const tier = PRICING_TIERS[selectedTier];
  const monthlyBrut = hoursPerWeek * 4 * tier.hourlyRate;
  const monthlyNet = Math.round(monthlyBrut * (1 - PRICING.creditImpotRate));
  const economy = monthlyBrut - monthlyNet;
  const hourlyNet = Math.round(tier.hourlyRate * (1 - PRICING.creditImpotRate));

  const tierKeys = Object.keys(PRICING_TIERS) as ProfessorTier[];

  useDocumentHead({
    title: 'Cours particuliers à domicile à Paris | WeiD Cours Particuliers',
    description: 'Les professeurs de la prépa WeiD à votre domicile. Soutien scolaire et cours particuliers à Paris, du collège à la prépa. Crédit d\'impôt 50 % via notre agrément Service à la Personne.',
    canonicalUrl: 'https://weid.education/cours-particuliers',
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <SchemaJsonLd schema={coursParticuliersFaqSchema} />
      {/* HERO */}
      <section
        className="relative pt-32 pb-20 text-white overflow-hidden"
        style={{ backgroundColor: NAVY }}
      >
        <div className="container mx-auto px-6 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ backgroundColor: `${ORANGE}1a`, color: ORANGE }}
            >
              <BadgeEuro className="w-4 h-4" />
              Crédit d'impôt de 50 % appliqué immédiatement
            </span>

            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight mb-6">
              Les professeurs de la prépa WeiD,{" "}
              <span style={{ color: ORANGE }}>à votre domicile.</span>
            </h1>

            <p className="text-lg md:text-xl text-white/80 mb-8 max-w-3xl leading-relaxed">
              Quatre niveaux d'intervenants pour répondre à chaque besoin :
              étudiants en grande école, professeurs expérimentés, professeurs
              engagés en prépa, et professeurs hors classe — agrégés,
              docteurs, correcteurs de concours.
            </p>

            <div className="flex flex-wrap gap-4 mb-10">
              <a href="#simulateur">
                <Button
                  size="lg"
                  className="text-white"
                  style={{ backgroundColor: ORANGE }}
                >
                  Simuler mon prix net
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
              <Link to="/cours-particuliers/demande-de-devis">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white"
                >
                  Demander un devis
                </Button>
              </Link>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {trustBullets.map((b) => (
                <div key={b} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-5 h-5 mt-0.5 flex-shrink-0"
                    style={{ color: ORANGE }}
                  />
                  <span className="text-sm text-white/90">{b}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* PILIERS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-14">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Pourquoi WeiD ?
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Trois engagements concrets
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-2xl p-8"
                  style={{ backgroundColor: BEIGE }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                    style={{ backgroundColor: NAVY }}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3
                    className="font-serif text-xl font-bold mb-3"
                    style={{ color: NAVY }}
                  >
                    {p.title}
                  </h3>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {p.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SIMULATEUR */}
      <section id="simulateur" className="py-20" style={{ backgroundColor: NAVY }}>
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12 text-white">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Simulateur
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
              Calculez votre coût réel après crédit d'impôt
            </h2>
            <p className="text-white/70 max-w-2xl mx-auto">
              Choisissez un niveau de professeur et le nombre d'heures par
              semaine. Le tarif net est ce que vous paierez réellement.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 md:p-10 shadow-2xl"
          >
            {/* Tier selector */}
            <div className="mb-8">
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-4"
                style={{ color: NAVY }}
              >
                Niveau de professeur
              </p>
              <div className="grid md:grid-cols-4 gap-3">
                {tierKeys.map((key) => {
                  const t = PRICING_TIERS[key];
                  const active = selectedTier === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setSelectedTier(key)}
                      className="rounded-xl p-4 text-left transition-all border-2"
                      style={{
                        backgroundColor: active ? ORANGE : BEIGE,
                        borderColor: active ? ORANGE : "transparent",
                        color: active ? "white" : NAVY,
                      }}
                    >
                      <div className="font-semibold text-sm">{t.shortLabel}</div>
                      <div className="mt-1 flex items-baseline gap-1.5 flex-wrap">
                        <span
                          className="text-xs line-through"
                          style={{ color: active ? "rgba(255,255,255,0.6)" : "#9ca3af" }}
                        >
                          {t.hourlyRate} €
                        </span>
                        <span
                          className="text-sm font-bold"
                          style={{ color: active ? "white" : ORANGE }}
                        >
                          {Math.round(t.hourlyRate * (1 - PRICING.creditImpotRate))} €/h
                        </span>
                      </div>
                      <div
                        className="text-[10px] mt-0.5 uppercase tracking-wide"
                        style={{ color: active ? "rgba(255,255,255,0.7)" : "#6b7280" }}
                      >
                        net après crédit d'impôt
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500 mt-3 leading-relaxed">
                {tier.description}
              </p>
            </div>

            {/* Hours selector */}
            <div className="mb-8">
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-4"
                style={{ color: NAVY }}
              >
                Heures par semaine
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setHoursPerWeek((h) => Math.max(1, h - 1))}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white transition hover:opacity-90"
                  style={{ backgroundColor: NAVY }}
                  aria-label="Diminuer"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <div
                  className="flex-1 text-center font-serif text-4xl font-bold"
                  style={{ color: NAVY }}
                >
                  {hoursPerWeek}
                  <span className="text-base font-sans font-normal text-gray-500 ml-2">
                    h / semaine
                  </span>
                </div>
                <button
                  onClick={() => setHoursPerWeek((h) => Math.min(10, h + 1))}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white transition hover:opacity-90"
                  style={{ backgroundColor: NAVY }}
                  aria-label="Augmenter"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Results */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="rounded-2xl p-5" style={{ backgroundColor: BEIGE }}>
                <p className="text-xs uppercase font-semibold text-gray-500 mb-2">
                  Tarif horaire
                </p>
                <p className="text-sm text-gray-400 line-through">
                  {tier.hourlyRate} € brut
                </p>
                <p
                  className="font-serif text-3xl font-bold mt-1"
                  style={{ color: ORANGE }}
                >
                  {hourlyNet} €
                </p>
                <p className="text-xs text-gray-500 mt-1">net après crédit d'impôt</p>
              </div>
              <div className="rounded-2xl p-5" style={{ backgroundColor: BEIGE }}>
                <p className="text-xs uppercase font-semibold text-gray-500 mb-2">
                  Mensualité brute
                </p>
                <p
                  className="font-serif text-3xl font-bold mt-1"
                  style={{ color: NAVY }}
                >
                  {monthlyBrut} €
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  facturée par WeiD Mentorat
                </p>
              </div>
              <div
                className="rounded-2xl p-5 text-white"
                style={{ backgroundColor: NAVY }}
              >
                <p className="text-xs uppercase font-semibold text-white/70 mb-2">
                  Votre coût réel
                </p>
                <p
                  className="font-serif text-3xl font-bold mt-1"
                  style={{ color: ORANGE }}
                >
                  {monthlyNet} €
                </p>
                <p className="text-xs text-white/70 mt-1">
                  prélevé chaque mois (AICI)
                </p>
              </div>
            </div>

            <div className="rounded-xl px-5 py-3 text-center font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 mb-6">
              Vous économisez <strong>{economy} €</strong> par mois grâce au
              crédit d'impôt immédiat
            </div>

            <div className="flex flex-wrap gap-3 justify-center">
              <Link to="/cours-particuliers/demande-de-devis">
                <Button
                  size="lg"
                  className="text-white"
                  style={{ backgroundColor: ORANGE }}
                >
                  Obtenir un devis
                </Button>
              </Link>
              <Link to="/cours-particuliers/credit-impot">
                <Button
                  size="lg"
                  variant="outline"
                  style={{ borderColor: NAVY, color: NAVY, backgroundColor: "white" }}
                  className="hover:opacity-90"
                >
                  En savoir plus sur le crédit d'impôt
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-14">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Le parcours
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Comment ça marche
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="relative inline-flex items-center justify-center mb-5">
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: BEIGE }}
                    >
                      <Icon className="w-7 h-7" style={{ color: NAVY }} />
                    </div>
                    <div
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: ORANGE }}
                    >
                      {i + 1}
                    </div>
                  </div>
                  <h3
                    className="font-serif text-lg font-bold mb-2"
                    style={{ color: NAVY }}
                  >
                    {s.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {s.text}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MATIÈRES */}
      <section className="py-20" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Matières
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Du lycée à la prépa
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {[
              { titre: "Terminale · Lycée", items: matieresLycee },
              { titre: "Classes préparatoires", items: matieresPrepa },
            ].map((bloc) => (
              <div
                key={bloc.titre}
                className="bg-white rounded-2xl p-8 shadow-sm"
              >
                <h3
                  className="font-serif text-xl font-bold mb-5"
                  style={{ color: NAVY }}
                >
                  {bloc.titre}
                </h3>
                <ul className="space-y-2.5">
                  {bloc.items.map((m) => (
                    <li key={m} className="flex items-center gap-2.5 text-sm text-gray-700">
                      <CheckCircle2
                        className="w-4 h-4 flex-shrink-0"
                        style={{ color: ORANGE }}
                      />
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROFESSEURS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="text-center mb-14">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Notre équipe
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Quelques-uns de nos professeurs
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {professeurs.map((p, i) => (
              <motion.div
                key={p.nom}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl p-7"
                style={{ backgroundColor: BEIGE }}
              >
                <div
                  className="w-24 h-24 rounded-full overflow-hidden mb-5 border-4"
                  style={{ borderColor: ORANGE }}
                >
                  {p.photo ? (
                    <img
                      src={p.photo}
                      alt={p.nom}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-white font-serif text-2xl font-bold"
                      style={{ backgroundColor: NAVY }}
                    >
                      {p.initiales}
                    </div>
                  )}
                </div>
                <h3
                  className="font-serif text-xl font-bold mb-1"
                  style={{ color: NAVY }}
                >
                  {p.nom}
                </h3>
                <p
                  className="text-xs uppercase tracking-wider font-semibold mb-1"
                  style={{ color: ORANGE }}
                >
                  {p.matiere}
                </p>
                <p className="text-xs text-gray-500 mb-3">{p.tier.label}</p>
                <p className="text-sm text-gray-700 leading-relaxed">{p.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="text-center mb-12">
            <p
              className="text-sm font-semibold uppercase tracking-wider mb-3"
              style={{ color: ORANGE }}
            >
              Questions fréquentes
            </p>
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Tout ce que vous devez savoir
            </h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {faq.map((item, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-white rounded-xl border-none px-5"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline" style={{ color: NAVY }}>
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-700 leading-relaxed">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* MENTIONS SAP */}
      <section
        className="py-12 border-y"
        style={{ backgroundColor: `${NAVY}0d`, borderColor: `${NAVY}20` }}
      >
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <p className="text-sm text-gray-700 leading-relaxed mb-3">
            Service porté par <strong>{SAP_INFO.raisonSociale}</strong> (
            {SAP_INFO.formeJuridique}, SIRET {SAP_INFO.siret}), organisme SAP
            déclaré auprès de la {SAP_INFO.ddets} sous le numéro{" "}
            <strong>{SAP_INFO.declarationNumber}</strong>. Les prestations à
            domicile ouvrent droit au crédit d'impôt de 50 % (art. 199 sexdecies
            CGI).
          </p>
          <Link
            to="/cours-particuliers/notre-agrement-sap"
            className="text-sm font-semibold underline"
            style={{ color: ORANGE }}
          >
            Consulter notre déclaration SAP
          </Link>
        </div>
      </section>

      
      {/* FAQ Section - GSEO */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-serif font-bold text-center mb-8" style={{ color: '#1a1a2e' }}>
            Questions fr\u00e9quentes sur les cours particuliers
          </h2>
          <p className="text-center text-gray-600 mb-10">
            Retrouvez les r\u00e9ponses aux questions les plus pos\u00e9es par les parents sur nos cours particuliers \u00e0 Paris 16\u00e8me.
          </p>
          <Accordion type="single" collapsible className="space-y-3">
            {coursParticuliersFaqItems.map((item, index) => (
              <AccordionItem key={index} value={`faq-${index}`} className="border rounded-lg px-4 bg-white">
                <AccordionTrigger className="text-left font-medium hover:text-orange-600">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-20 text-white" style={{ backgroundColor: ORANGE }}>
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h2 className="font-serif text-3xl md:text-5xl font-bold mb-6">
            Parlons des besoins de votre enfant.
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            Décrivez-nous le profil de votre élève et identifions ensemble le
            bon professeur.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/cours-particuliers/demande-de-devis">
              <Button
                size="lg"
                className="bg-white hover:bg-white/90"
                style={{ color: NAVY }}
              >
                Demander un devis
              </Button>
            </Link>
            <a
              href="https://calendly.com/simon-chaussende/rdv"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                size="lg"
                variant="outline"
                className="bg-transparent border-white text-white hover:bg-white/10 hover:text-white"
              >
                Prendre un RDV en visio
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
