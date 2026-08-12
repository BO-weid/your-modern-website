import { useEffect } from "react";
import { useStageBySlug, useStageProfessors } from "@/hooks/useStages";
import { trackViewContent } from "@/hooks/useMetaPixel";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { STAGE_SEO } from "@/data/stagesSeo";
import { StageCheckoutButton } from "@/components/StageCheckoutButton";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Euro,
  GraduationCap,
  Trophy,
  Star,
  Quote,
  CheckCircle,
  BookOpen,
  Target,
  ArrowRight,
  TrendingUp,
  Brain,
  Repeat,
  Zap,
} from "lucide-react";

const StageMathsApp2A = () => {
  const { data: dbStage } = useStageBySlug("maths-appliquees-2a");
  const { data: professors } = useStageProfessors(dbStage?.id || "");

  useEffect(() => {
    trackViewContent("Stage Maths Appliquées 2A", "maths-appliquees-2a");
  }, []);

  useDocumentHead(STAGE_SEO['maths-appliquees-2a']);

  const scrollToInscription = () => {
    document
      .getElementById("inscription")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const professor = professors?.[0];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-[85vh] flex flex-col justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a2744] via-[#1a2744]/95 to-[#2d4a6e]/90" />
        <div className="absolute top-20 left-0 right-0 z-10">
          <div className="bg-[#c87533] text-white text-center py-2 px-4 text-sm font-semibold">
            Places limitées — Effectif réduit pour un suivi personnalisé
          </div>
        </div>
        <div className="relative z-10 container mx-auto px-4 pt-32 pb-20 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/30 rounded-full px-4 py-2 text-sm font-medium mb-8">
            <Star className="w-4 h-4 text-[#c87533] fill-[#c87533]" />
            9e meilleure prépa de France · Major Prépa 2025
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight max-w-4xl mx-auto">
            Entrez en deuxième année
            <br />
            <span className="text-[#c87533]">
              avec un temps d'avance en maths
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-white/85 mb-10 max-w-3xl mx-auto leading-relaxed">
            15 heures de maths appliquées intensives pour consolider la première
            année et anticiper les bases de la deuxième année. Avec un
            professeur de la prépa WeiD.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              📅 25–29 août 2026
            </span>
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              🕐 14h–17h chaque jour
            </span>
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              📍 Paris 16e — Présentiel
            </span>
          </div>
          {dbStage ? (
            <StageCheckoutButton
              stage={dbStage}
              variant="default"
              label="Réserver ma place — 650 €"
            />
          ) : (
            <button
              onClick={scrollToInscription}
              className="bg-[#c87533] hover:bg-[#b06828] text-white font-bold text-lg px-10 py-4 rounded-full transition-colors shadow-xl"
            >
              Réserver ma place — 650 €
            </button>
          )}
        </div>
      </section>

      {/* RÉASSURANCE */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              {
                icon: <Calendar className="w-6 h-6" />,
                text: "25–29 août 2026",
              },
              {
                icon: <Clock className="w-6 h-6" />,
                text: "15h de cours — 14h à 17h",
              },
              {
                icon: <MapPin className="w-6 h-6" />,
                text: "Paris 16e — Présentiel",
              },
              {
                icon: <Users className="w-6 h-6" />,
                text: "Effectif réduit",
              },
              { icon: <Euro className="w-6 h-6" />, text: "650 € · −15 % étudiants WeiD" },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="text-[#c87533]">{item.icon}</div>
                <span className="text-sm font-medium text-gray-700">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POURQUOI CE STAGE */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
              L'objectif : arriver en carré prêt à performer
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              La deuxième année est décisive. Ce stage vous permet de combler
              vos lacunes et d'anticiper le programme pour aborder l'année du
              concours avec sérénité.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                icon: <Repeat className="w-8 h-8" />,
                title: "Revoir la 1ère année",
                desc: "Consolidez les chapitres clés de première année : algèbre linéaire, analyse, probabilités. Comblez les lacunes avant qu'elles ne deviennent bloquantes.",
                color: "bg-blue-50",
                iconColor: "text-blue-600",
              },
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Anticiper la 2ème année",
                desc: "Prenez de l'avance sur les notions fondamentales du programme de carré. Arrivez à la rentrée avec les bases déjà acquises.",
                color: "bg-amber-50",
                iconColor: "text-[#c87533]",
              },
              {
                icon: <Target className="w-8 h-8" />,
                title: "Viser le concours",
                desc: "Travaillez avec la rigueur attendue aux concours. Chaque exercice vous rapproche des standards HEC, ESSEC, EM Lyon.",
                color: "bg-green-50",
                iconColor: "text-green-600",
              },
            ].map((item, i) => (
              <div
                key={i}
                className={`${item.color} rounded-2xl p-8 text-center`}
              >
                <div
                  className={`${item.iconColor} inline-flex items-center justify-center w-16 h-16 rounded-xl bg-white shadow-sm mb-5`}
                >
                  {item.icon}
                </div>
                <h3 className="text-xl font-bold text-[#1a2744] mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANNING VISUEL */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
              Le planning de la semaine
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              5 après-midis intensives, du mardi au samedi, pour 15 heures de
              mathématiques appliquées.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {[
                { day: "Mardi", date: "25 août", session: 1 },
                { day: "Mercredi", date: "26 août", session: 2 },
                { day: "Jeudi", date: "27 août", session: 3 },
                { day: "Vendredi", date: "28 août", session: 4 },
                { day: "Samedi", date: "29 août", session: 5 },
              ].map((item, i) => (
                <div
                  key={i}
                  className="bg-[#1a2744] rounded-2xl p-5 text-white text-center relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 bg-[#c87533]/20 rounded-full -translate-y-6 translate-x-6" />
                  <div className="relative">
                    <div className="text-xs font-bold text-[#c87533] uppercase tracking-widest mb-1">
                      Séance {item.session}
                    </div>
                    <div className="text-lg font-bold mb-1">{item.day}</div>
                    <div className="text-white/60 text-sm mb-3">
                      {item.date}
                    </div>
                    <div className="bg-white/10 rounded-lg py-2 px-3">
                      <div className="text-[#c87533] font-bold text-lg">
                        14h — 17h
                      </div>
                      <div className="text-white/70 text-xs mt-1">
                        3h de maths
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#c87533]" />
                <span>
                  <strong className="text-[#1a2744]">15 heures</strong> de cours
                  au total
                </span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#c87533]" />
                <span>
                  <strong className="text-[#1a2744]">1 professeur</strong> de
                  classe préparatoire WeiD
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#c87533]" />
                <span>
                  <strong className="text-[#1a2744]">Effectif réduit</strong>{" "}
                  pour un suivi individualisé
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMME DÉTAILLÉ */}
      <section className="py-20 bg-[#1a2744]">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Ce que vous allez travailler
          </h2>
          <p className="text-white/70 text-center mb-14 text-lg max-w-2xl mx-auto">
            Un programme conçu pour couvrir l'essentiel : la reprise de la
            première année et les bases de la deuxième année.
          </p>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Bloc 1 : Reprise 1ère année */}
            <div className="bg-white/10 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#c87533]/20 rounded-xl flex items-center justify-center">
                  <Repeat className="w-6 h-6 text-[#c87533]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Reprise de la 1ère année
                  </h3>
                  <span className="text-white/50 text-sm">
                    Consolider les fondamentaux
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  "Algèbre linéaire : espaces vectoriels, applications linéaires",
                  "Analyse : suites, séries, intégrales",
                  "Probabilités : lois discrètes et continues",
                  "Méthodes de rédaction et rigueur du concours",
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-white/85"
                  >
                    <CheckCircle className="w-4 h-4 text-[#c87533] flex-shrink-0 mt-1" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bloc 2 : Anticipation 2ème année */}
            <div className="bg-white/10 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#c87533]/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-[#c87533]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Anticipation de la 2ème année
                  </h3>
                  <span className="text-white/50 text-sm">
                    Prendre de l'avance
                  </span>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  "Introduction aux thèmes majeurs du programme de carré",
                  "Approfondissement des notions d'algèbre et d'analyse",
                  "Méthodologie de résolution des sujets de concours",
                  "Exercices type concours pour se mettre en condition",
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-white/85"
                  >
                    <CheckCircle className="w-4 h-4 text-[#c87533] flex-shrink-0 mt-1" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROFESSEUR */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
              Votre professeur
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Un enseignant qui connaît parfaitement le programme : il le
              dispense chaque jour chez WeiD.
            </p>
          </div>
          <div className="max-w-2xl mx-auto bg-white rounded-2xl p-8 shadow-md">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="w-24 h-24 rounded-full bg-[#1a2744]/10 flex items-center justify-center flex-shrink-0">
                {professor?.photo_url ? (
                  <img
                    src={professor.photo_url}
                    alt={professor.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <BookOpen className="w-12 h-12 text-[#1a2744]" />
                )}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#1a2744] mb-1">
                  {professor?.name || "Renaud Farkoa"}
                </h3>
                <div className="text-[#c87533] font-medium text-sm mb-3">
                  Professeur de mathématiques appliquées — WeiD Prépa
                </div>
                <p className="text-gray-600 leading-relaxed">
                  {professor?.bio ||
                    "Professeur de mathématiques appliquées en première année de classe préparatoire ECG chez WeiD. Renaud Farkoa enseigne les mathématiques avec rigueur et pédagogie, et connaît parfaitement les attendus du programme de première et deuxième année."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RÉSULTATS WeiD */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
            La méthode WeiD a fait ses preuves
          </h2>
          <p className="text-gray-600 mb-14 text-lg max-w-2xl mx-auto">
            Ce stage est encadré par un professeur de la prépa WeiD, classée 9e
            de France par Major Prépa.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto mb-8">
            {[
              { stat: "35%", label: "intégrés au top 3 BCE" },
              { stat: "65%", label: "intégrés au top 5 BCE" },
              { stat: "95%", label: "intégrés au top 8 BCE" },
              { stat: "#1", label: "progression Bac → Concours" },
            ].map((item, i) => (
              <div key={i}>
                <div className="text-5xl font-bold text-[#c87533] mb-2">
                  {item.stat}
                </div>
                <div className="text-gray-600 text-sm">{item.label}</div>
              </div>
            ))}
          </div>
          <p className="text-gray-400 text-xs">
            Résultats BCE · Moyenne sur 3 ans · Source : Major Prépa / SIGEM
          </p>
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] text-center mb-14">
            Ce que disent les étudiants WeiD
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                quote:
                  "Ma dernière année de prépa a été absolument géniale. J'ai rarement senti autant de cohésion, d'esprit d'équipe et de bien-être. Sur le plan académique, j'ai fait l'expérience d'une prise de niveau impressionnante dans toutes les matières.",
                name: "Lazare Hochet-Raab",
                school: "ESSEC",
                role: "Étudiant",
              },
              {
                quote:
                  "Mon plus grand progrès cette année fut en maths. Les cours rendent les mathématiques accessibles à tous et m'ont permis de prendre confiance face aux sujets de concours.",
                name: "Jaime Carneiro",
                school: "ESSEC",
                role: "Étudiant",
              },
              {
                quote:
                  "WeiD propose un accompagnement d'excellence. La qualité des professeurs, alliée à un esprit collectif et compétitif au sens noble du terme, sont LES clés de succès. WeiD est tout simplement une pépite !",
                name: "Natacha Hochet-Raab",
                school: "Mère de Lazare",
                role: "Parent",
              },
            ].map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-7">
                <Quote className="w-8 h-8 text-[#c87533] mb-4 opacity-50" />
                <p className="text-gray-700 italic mb-6 leading-relaxed">
                  "{t.quote}"
                </p>
                <div>
                  <div className="font-bold text-[#1a2744]">{t.name}</div>
                  <div className="text-sm text-gray-500">
                    {t.role} · {t.school}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TARIF + INSCRIPTION */}
      <section id="inscription" className="py-20 bg-[#1a2744]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Réservez votre place
          </h2>
          <p className="text-white/70 mb-12 text-lg max-w-xl mx-auto">
            Ouvert à tous, quel que soit votre établissement d'origine.
            Effectif limité pour garantir un suivi personnalisé.
          </p>
          <div className="max-w-md mx-auto bg-white rounded-2xl p-10 text-left mb-10">
            <div className="text-center mb-8">
              <div className="text-5xl font-bold text-[#1a2744] mb-2">
                650 €
              </div>
              <div className="text-gray-500">Tarif externe, par personne</div>
              <div className="mt-4 inline-flex items-center gap-2 bg-[#c87533]/10 rounded-full px-5 py-2">
                <span className="text-sm font-semibold text-[#c87533]">
                  Étudiants WeiD : 552,50 € (−15 %)
                </span>
              </div>
            </div>
            <div className="space-y-3 mb-8">
              {[
                "15 heures de cours de mathématiques",
                "5 après-midis intensives (14h–17h)",
                "Professeur de classe préparatoire WeiD",
                "Effectif réduit pour un suivi personnalisé",
                "Support de cours et exercices inclus",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-[#c87533] flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700 text-sm">{item}</span>
                </div>
              ))}
            </div>
            <div className="text-center">
              {dbStage ? (
                <StageCheckoutButton
                  stage={dbStage}
                  variant="default"
                  label="S'inscrire"
                />
              ) : (
                <button className="bg-[#c87533] hover:bg-[#b06828] text-white font-bold text-lg px-10 py-4 rounded-full transition-colors w-full">
                  S'inscrire
                </button>
              )}
            </div>
          </div>
          <p className="text-white/50 text-sm">
            💳 Paiement sécurisé par carte bancaire via Stripe
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] text-center mb-14">
            Questions fréquentes
          </h2>
          <Accordion type="single" collapsible className="space-y-3">
            {[
              {
                q: "À qui s'adresse ce stage ?",
                a: "Ce stage s'adresse aux étudiants de classe préparatoire ECG en mathématiques appliquées qui passent en deuxième année. Que vous soyez étudiant chez WeiD ou dans une autre prépa, vous êtes le bienvenu.",
              },
              {
                q: "Quel est le niveau requis ?",
                a: "Avoir suivi une première année de classe préparatoire ECG (option maths appliquées). Le stage reprend les fondamentaux de première année et introduit les bases de deuxième année — il est adapté à tous les niveaux de la promotion.",
              },
              {
                q: "Qui est le professeur ?",
                a: "Renaud Farkoa, professeur de mathématiques appliquées en première année chez WeiD Prépa. Il connaît parfaitement les programmes de première et deuxième année et les attendus des concours.",
              },
              {
                q: "Où se déroule le stage ?",
                a: "Au 67 avenue Raymond Poincaré, 75016 Paris. Les cours ont lieu en présentiel, en effectif réduit.",
              },
              {
                q: "Quels sont les horaires ?",
                a: "Les cours ont lieu chaque après-midi de 14h à 17h, du mardi 25 au samedi 29 août 2026. Cela représente 15 heures de cours au total.",
              },
              {
                q: "Y a-t-il un tarif préférentiel pour les étudiants WeiD ?",
                a: "Oui. Les étudiants inscrits à une prépa WeiD sur l'année 2026-2027 bénéficient d'une remise de 15 %, soit 552,50 € au lieu de 650 €. Il suffit de sélectionner le tarif « Étudiant WeiD » au moment de l'inscription.",
              },
              {
                q: "Comment se passe le paiement ?",
                a: "Le paiement (650 €, ou 552,50 € au tarif préférentiel étudiants WeiD) se fait en une seule fois par carte bancaire lors de l'inscription, via un paiement sécurisé Stripe.",
              },
              {
                q: "Quelle est la politique d'annulation ?",
                a: "Pour toute question relative aux annulations ou remboursements, contactez-nous à contact@weid.one.",
              },
            ].map((item, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-white rounded-xl border-0 shadow-sm px-6"
              >
                <AccordionTrigger className="text-[#1a2744] font-semibold text-left hover:no-underline py-5">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 pb-5">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-16 bg-[#c87533]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            Une question avant de vous inscrire ?
          </h2>
          <p className="text-white/85 mb-8 text-lg">
            Notre équipe répond sous 24h.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="mailto:contact@weid.one"
              className="bg-white text-[#c87533] font-bold px-8 py-3 rounded-full hover:bg-gray-100 transition-colors"
            >
              Nous contacter
            </a>
            <a
              href="https://calendly.com/vivien-blervacque-weid/30min"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1a2744] text-white font-bold px-8 py-3 rounded-full hover:bg-[#0d1829] transition-colors"
            >
              Prendre un RDV en visio
            </a>
          </div>
        </div>
      </section>

      <Footer />

      {/* STICKY BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#1a2744] text-white shadow-[0_-4px_20px_rgba(0,0,0,0.15)] border-t border-white/10">
        <div className="container mx-auto px-3 py-3 flex items-center justify-between">
          <div className="hidden sm:flex items-center gap-3 flex-1 min-w-0">
            <GraduationCap className="w-5 h-5 text-[#c87533] flex-shrink-0" />
            <span className="text-sm font-medium truncate">
              Stage Maths Appliquées 2A — 25-29 août — 650 €
            </span>
          </div>
          <div className="flex gap-2 flex-1 sm:flex-initial justify-center sm:justify-end">
            {dbStage ? (
              <StageCheckoutButton
                stage={dbStage}
                variant="default"
                label="Réserver ma place"
              />
            ) : (
              <button
                onClick={scrollToInscription}
                className="inline-flex items-center justify-center gap-1.5 bg-[#c87533] hover:bg-[#b06828] text-white text-sm font-bold px-6 py-2.5 rounded-full transition-colors whitespace-nowrap"
              >
                Réserver ma place
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="h-16 sm:h-14" aria-hidden="true" />
    </div>
  );
};

export default StageMathsApp2A;
