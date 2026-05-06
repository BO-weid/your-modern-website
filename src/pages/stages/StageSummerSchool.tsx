import { useEffect, useState } from "react";
import { trackViewContent, trackSchedule } from "@/hooks/useMetaPixel";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  SummerCampBrochureModal,
  type SummerCampFormula,
} from "@/components/SummerCampBrochureModal";
import {
  Calendar,
  MapPin,
  Home,
  Users,
  Shield,
  BedDouble,
  Utensils,
  GraduationCap,
  Trophy,
  Star,
  Quote,
  Download,
  FileText,
  Video,
} from "lucide-react";
import summerCampAventure from "@/assets/summer-camp-aventure.jpeg";
import summerCampTennis from "@/assets/summer-camp-tennis.jpeg";
import summerCampMaths from "@/assets/summer-camp-maths.png";

const StageSummerSchool = () => {
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [activeFormula, setActiveFormula] = useState<SummerCampFormula>("tennis");

  // ── Meta Pixel: ViewContent à l'arrivée sur la page ──────────────
  useEffect(() => {
    trackViewContent("Summer Camp Maths & Sport", "summer-camp");
  }, []);

  const openBrochure = (formula: SummerCampFormula) => {
    setActiveFormula(formula);
    setBrochureOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[#1a2744]/80" />
        <div className="absolute top-20 left-0 right-0 z-10">
          <div className="bg-[#c87533] text-white text-center py-2 px-4 text-sm font-semibold">
            Places limitées — Inscription avant le 30 mai 2026
          </div>
        </div>
        <div className="relative z-10 container mx-auto px-4 pt-32 pb-20 text-center text-white">
          <div className="inline-flex items-center gap-2 bg-white/15 border border-white/30 rounded-full px-4 py-2 text-sm font-medium mb-8">
            <Star className="w-4 h-4 text-[#c87533] fill-[#c87533]" />
            9e meilleure prépa de France · Major Prépa 2025
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight max-w-4xl mx-auto">
            Vous entrez en classe préparatoire ?<br />
            <span className="text-[#c87533]">Prenez une longueur d'avance dès cet été</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/85 mb-10 max-w-3xl mx-auto leading-relaxed">
            7 jours pour consolider ses mathématiques avec un prof de prépa, progresser dans son sport, et entrer en prépa avec
            un temps d'avance.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              📅 22–29 août à Blois
            </span>
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              🏠 Tout inclus : hébergement + repas
            </span>
            <span className="bg-white/20 border border-white/30 rounded-full px-5 py-2 text-sm font-medium">
              ✅ Ouvert à tous niveaux
            </span>
          </div>
          <a
            href="https://calendly.com/genevieve-mahe/summer-camp?month=2026-05"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackSchedule({ programName: 'Summer Camp Maths & Sport', landingPageSlug: 'summer-camp', buttonLabel: 'Hero — Prendre RDV équipe pédagogique' })}
            className="inline-flex items-center gap-2 bg-[#c87533] hover:bg-[#b06828] text-white font-bold text-lg px-10 py-4 rounded-full transition-colors shadow-xl"
          >
            <Video className="w-5 h-5" />
            Prendre un RDV avec l'équipe pédagogique
          </a>

          {/* Lien secondaire — téléchargement brochures */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
            <span className="text-white/70">Ou téléchargez le programme détaillé&nbsp;:</span>
            <div className="flex gap-2">
              <button
                onClick={() => openBrochure("tennis")}
                className="inline-flex items-center gap-1.5 text-white/95 hover:text-white underline underline-offset-4 decoration-[#c87533]/60 hover:decoration-[#c87533] font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Formule Tennis
              </button>
              <span className="text-white/40">·</span>
              <button
                onClick={() => openBrochure("aventure")}
                className="inline-flex items-center gap-1.5 text-white/95 hover:text-white underline underline-offset-4 decoration-[#c87533]/60 hover:decoration-[#c87533] font-medium transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Formule Aventure
              </button>
            </div>
          </div>

          {/* CTA Inscription */}
          <div className="mt-5 text-center">
            <a
              href="/formations/prepa-ecg/stages/summer-camp/inscription"
              className="inline-flex items-center gap-2 text-white font-semibold underline underline-offset-4 decoration-[#c87533] hover:decoration-2 transition-all"
            >
              → S'inscrire au Summer Camp
            </a>
          </div>
        </div>
      </section>

      {/* RÉASSURANCE */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
            {[
              { icon: <Calendar className="w-6 h-6" />, text: "22–29 août 2026" },
              { icon: <MapPin className="w-6 h-6" />, text: "Blois, Châteaux de la Loire" },
              { icon: <Home className="w-6 h-6" />, text: "Hébergement + repas inclus" },
              { icon: <Users className="w-6 h-6" />, text: "Terminale ECG / MPSI / PCSI" },
              { icon: <Shield className="w-6 h-6" />, text: "Places limitées" },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="text-[#c87533]">{item.icon}</div>
                <span className="text-sm font-medium text-gray-700">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1 — MATHÉMATIQUES (bannière verte) */}
      <section className="py-20 bg-[#FAF6EC]">
        <div className="container mx-auto px-4">
          <div className="rounded-3xl overflow-hidden shadow-xl bg-[#2D4A3E] grid md:grid-cols-2 max-w-6xl mx-auto">
            {/* Gauche — texte */}
            <div className="p-10 md:p-14 text-white flex flex-col">
              <span className="self-start inline-flex items-center text-[11px] font-medium uppercase tracking-[0.18em] text-white/80 border border-white/25 rounded-full px-4 py-1.5 mb-8">
                Le cœur du stage · Matin ou après-midi
              </span>
              <h2 style={{ fontFamily: "'Fraunces', serif" }} className="text-5xl md:text-6xl font-bold mb-8 leading-none">
                Mathématiques.
              </h2>
              <ul className="space-y-4 border-l-2 border-white/30 pl-5 mb-10">
                {[
                  <><strong>5 demi-journées</strong> de cours intensifs en petit comité.</>,
                  <>Avec un <strong>professeur de prépa</strong> et khôlleur WeiD.</>,
                  <>Maîtriser les <strong>acquis de Terminale</strong>.</>,
                  <>Anticiper les <strong>exigences de la prépa</strong>.</>,
                ].map((item, i) => (
                  <li key={i} className="text-white/90 text-[15px] leading-relaxed" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6 border-t border-white/15 flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-[#E08948] flex items-center justify-center text-white font-bold" style={{ fontFamily: "'Fraunces', serif" }}>
                  A
                </div>
                <div>
                  <div className="font-semibold text-white text-sm">Ambroise Soubrier</div>
                  <div className="text-white/65 text-xs">Professeur & khôlleur de mathématiques chez WeiD</div>
                </div>
              </div>
            </div>
            {/* Droite — photo + triangle */}
            <div className="relative min-h-[320px] md:min-h-full bg-[#1a3328] overflow-hidden">
              {/* TODO: Remplacer par la vraie photo de l'élève vu de dos devant le tableau */}
              <img
                src="/placeholder.svg"
                alt="Élève WeiD devant un tableau de mathématiques"
                className="absolute inset-0 w-full h-full object-cover"
              />
              {/* Triangle vert pointant vers la droite, mordant sur la photo */}
              <div
                className="absolute inset-y-0 left-0 w-1/3 bg-[#2D4A3E]"
                style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — TIMELINE JOURNÉE TYPE */}
      <section className="py-20 bg-[#FAF6EC]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E08948] mb-4">
            Une journée au Summer Camp
          </div>
          <h2 style={{ fontFamily: "'Fraunces', serif" }} className="text-4xl md:text-5xl font-bold text-[#0F1F3A] mb-4 leading-tight">
            Le meilleur des <em className="text-[#E08948] font-medium">deux mondes</em>.
          </h2>
          <p className="text-[#0F1F3A]/70 max-w-2xl mb-14 leading-relaxed">
            Chaque journée combine cours de mathématiques en petit comité, sport encadré et activités collectives — un rythme exigeant mais équilibré.
          </p>

          <div className="relative">
            <div className="hidden md:block absolute top-9 left-[10%] right-[10%] border-t-2 border-dashed border-[#0F1F3A]/25" aria-hidden="true" />
            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-4 relative">
              {[
                { time: '8h', title: 'Petit-déjeuner', desc: "À l'internat, au cœur de Blois", variant: 'white' },
                { time: '9h', title: 'Mathématiques', desc: 'Cours intensif avec un prof de prépa', variant: 'green' },
                { time: '12h', title: 'Déjeuner', desc: 'Repas équilibré, temps libre', variant: 'white' },
                { time: '14h', title: 'Sport / Aventure', desc: 'Tennis ou multi-activités', variant: 'orange' },
                { time: '19h', title: 'Soirée', desc: 'Dîner & moments collectifs', variant: 'white' },
              ].map((step, i) => {
                const circle =
                  step.variant === 'green'
                    ? 'bg-[#2D4A3E] text-white border-[#2D4A3E]'
                    : step.variant === 'orange'
                    ? 'bg-[#E08948] text-white border-[#E08948]'
                    : 'bg-white text-[#0F1F3A] border-[#0F1F3A]/20';
                return (
                  <div key={i} className="flex flex-col items-center text-center">
                    <div
                      className={`w-[72px] h-[72px] rounded-full border-2 flex items-center justify-center shadow-md ${circle}`}
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      <span className="text-xl font-semibold">{step.time}</span>
                    </div>
                    <div className="mt-5 font-semibold text-[#0F1F3A]" style={{ fontFamily: "'Fraunces', serif" }}>
                      {step.title}
                    </div>
                    <div className="text-xs text-[#0F1F3A]/60 mt-1.5 max-w-[180px] leading-relaxed">{step.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — FORMULES SPORTIVES */}
      <section className="py-20 bg-[#FAF6EC]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#E08948] mb-4">
            Deux formules, une exigence commune
          </div>
          <h2 style={{ fontFamily: "'Fraunces', serif" }} className="text-4xl md:text-5xl font-bold text-[#0F1F3A] mb-4 leading-tight">
            Choisis ta <em className="text-[#E08948] font-medium">voie sportive</em>.
          </h2>
          <p className="text-[#0F1F3A]/70 max-w-2xl mb-12 leading-relaxed">
            Mathématiques le matin ou l'après-midi — et l'autre demi-journée consacrée à ta passion sportive ou à l'aventure.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                key: 'tennis' as const,
                badge: 'Formule A',
                badgeCls: 'bg-[#E08948] text-white',
                title: 'Tennis',
                desc: "Mathématiques + 3h d'entraînement encadrées par Maxime Debacker, entraîneur diplômé d'État (4/6 à son meilleur classement).",
                bullets: ['5 demi-journées de cours intensifs', 'Avec un professeur de prépa WeiD', 'Tennis Club AAJ Blois', 'Hébergement & planning complet'],
                img: '/placeholder.svg',
              },
              {
                key: 'aventure' as const,
                badge: 'Formule B',
                badgeCls: 'bg-[#2D4A3E] text-white',
                title: 'Aventure',
                desc: 'Mathématiques + activités variées : accrobranche, karting, padel et découverte de la région des châteaux de la Loire.',
                bullets: ['5 demi-journées de cours intensifs', 'Activités multiples chaque jour', 'Sorties dans la région', 'Hébergement & planning complet'],
                img: '/placeholder.svg',
              },
            ].map((f) => (
              <div key={f.key} className="relative rounded-3xl overflow-hidden shadow-xl min-h-[520px] flex flex-col">
                {/* TODO: Remplacer par la vraie photo de la formule */}
                <img src={f.img} alt={f.title} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1F3A]/95 via-[#0F1F3A]/60 to-[#0F1F3A]/20" aria-hidden="true" />

                <div className="relative z-10 p-8 md:p-10 flex flex-col h-full text-white mt-auto">
                  <span className={`self-start inline-flex items-center text-[11px] font-bold uppercase tracking-[0.15em] rounded-full px-4 py-1.5 mb-6 ${f.badgeCls}`}>
                    {f.badge}
                  </span>
                  <h3 style={{ fontFamily: "'Fraunces', serif" }} className="text-4xl md:text-5xl italic font-medium mb-4">
                    {f.title}
                  </h3>
                  <p className="text-white/85 mb-6 leading-relaxed max-w-md">{f.desc}</p>
                  <ul className="space-y-2 mb-8">
                    {f.bullets.map((b, i) => (
                      <li key={i} className="flex items-start gap-3 text-white/90 text-sm">
                        <span className="text-[#E08948] mt-0.5">→</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => openBrochure(f.key)}
                    className="self-start inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 text-white font-medium text-sm px-6 py-3 rounded-full transition-colors"
                  >
                    Télécharger la brochure {f.title} <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOUT INCLUS */}
      <section className="py-20 bg-[#1a2744]">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-4">
            Un séjour clé en main, sans surprise
          </h2>
          <p className="text-white/70 text-center mb-14 text-lg">
            Tout est prévu. Vous n'avez qu'à préparer les valises.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-10">
            {[
              {
                icon: <BedDouble className="w-7 h-7" />,
                title: "Hébergement",
                desc: "Internat au cœur de Blois, en chambre partagée",
              },
              { icon: <Utensils className="w-7 h-7" />, title: "Repas", desc: "Pension complète sur toute la semaine" },
              {
                icon: <GraduationCap className="w-7 h-7" />,
                title: "Cours de maths",
                desc: "5 demi-journées avec un prof de prépa WeiD",
              },
              {
                icon: <Trophy className="w-7 h-7" />,
                title: "Sport encadré",
                desc: "Tennis ou multi-sports avec moniteur diplômé",
              },
              {
                icon: <MapPin className="w-7 h-7" />,
                title: "Activités culturelles",
                desc: "Découvertes dans la région des Châteaux de la Loire",
              },
              {
                icon: <Shield className="w-7 h-7" />,
                title: "Encadrement 7j/7",
                desc: "Équipe pédagogique et sportive présente en permanence",
              },
            ].map((item, i) => (
              <div key={i} className="bg-white/10 rounded-xl p-5 text-white">
                <div className="text-[#c87533] mb-3">{item.icon}</div>
                <h4 className="font-bold mb-1">{item.title}</h4>
                <p className="text-white/70 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-center text-white/50 text-sm">⚠️ Seul le transport jusqu'à Blois est à prévoir.</p>
        </div>
      </section>

      {/* RÉSULTATS */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
            La méthode WeiD, elle, a fait ses preuves
          </h2>
          <p className="text-gray-600 mb-14 text-lg max-w-2xl mx-auto">
            Le Summer Camp est encadré par les professeurs de la prépa WeiD, 9e de France selon Major Prépa.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto mb-8">
            {[
              { stat: "35%", label: "intégrés au top 3 BCE" },
              { stat: "65%", label: "intégrés au top 5 BCE" },
              { stat: "95%", label: "intégrés au top 8 BCE" },
              { stat: "#1", label: "progression Bac-Concours en France" },
            ].map((item, i) => (
              <div key={i}>
                <div className="text-5xl font-bold text-[#c87533] mb-2">{item.stat}</div>
                <div className="text-gray-600 text-sm">{item.label}</div>
              </div>
            ))}
          </div>
          <p className="text-gray-400 text-xs">
            Résultats BCE selon classement SIGEM · Moyenne sur 3 ans · Source : Major Prépa
          </p>
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] text-center mb-14">
            Ce que disent les étudiants et leurs parents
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
              <div key={i} className="bg-[#f5f0e8] rounded-2xl p-7">
                <Quote className="w-8 h-8 text-[#c87533] mb-4 opacity-50" />
                <p className="text-gray-700 italic mb-6 leading-relaxed">"{t.quote}"</p>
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

      {/* TÉLÉCHARGEMENT BROCHURES — Section dédiée */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-[#c87533]/10 text-[#c87533] rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest mb-4">
              <FileText className="w-3.5 h-3.5" />
              Brochures détaillées
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] mb-4">
              Téléchargez le programme complet
            </h2>
            <p className="text-gray-600 text-lg">
              Une brochure par formule. Choisissez celle qui correspond aux envies de votre enfant.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {/* Brochure Tennis */}
            <div className="group relative bg-gradient-to-br from-[#1a2744] to-[#2d4a6e] rounded-2xl p-8 text-white overflow-hidden hover:shadow-2xl transition-shadow">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
              <div className="relative">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#c87533] mb-2">
                      Formule A
                    </div>
                    <h3 className="text-2xl font-bold mb-1">Brochure Tennis</h3>
                    <p className="text-white/70 text-sm">PDF · 12 pages</p>
                  </div>
                  <div className="text-5xl">🎾</div>
                </div>
                <ul className="space-y-2 text-sm text-white/90 mb-7">
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Détail des entraînements à l'AAJ Blois Tennis Club
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Programme mathématiques jour par jour
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Hébergement, repas et planning complet
                  </li>
                </ul>
                <Button
                  onClick={() => openBrochure("tennis")}
                  className="w-full bg-[#c87533] hover:bg-[#b06828] text-white font-bold rounded-full"
                  size="lg"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger la brochure
                </Button>
              </div>
            </div>

            {/* Brochure Aventure */}
            <div className="group relative bg-gradient-to-br from-[#2d5a3d] to-[#1a3d2a] rounded-2xl p-8 text-white overflow-hidden hover:shadow-2xl transition-shadow">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-12 translate-x-12" />
              <div className="relative">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#c87533] mb-2">
                      Formule B
                    </div>
                    <h3 className="text-2xl font-bold mb-1">Brochure Aventure</h3>
                    <p className="text-white/70 text-sm">PDF · 12 pages</p>
                  </div>
                  <div className="text-5xl">🏕️</div>
                </div>
                <ul className="space-y-2 text-sm text-white/90 mb-7">
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Détail des activités : accrobranche, karting, padel
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Programme mathématiques jour par jour
                  </li>
                  <li className="flex gap-2">
                    <span className="text-[#c87533]">✓</span>
                    Sorties Châteaux de la Loire et planning complet
                  </li>
                </ul>
                <Button
                  onClick={() => openBrochure("aventure")}
                  className="w-full bg-[#c87533] hover:bg-[#b06828] text-white font-bold rounded-full"
                  size="lg"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger la brochure
                </Button>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            Envoi instantané par email · Sans engagement
          </p>
        </div>
      </section>

      {/* TARIFS */}
      <section id="inscription" className="py-20 bg-[#1a2744]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Réservez la place de votre enfant</h2>
          <div className="inline-block bg-[#c87533] text-white rounded-full px-6 py-2 text-sm font-semibold mb-12">
            Places limitées · Clôture des inscriptions le 30 mai 2026
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-10">
            <div className="bg-white rounded-2xl p-8 text-left">
              <div className="text-xs font-bold text-[#c87533] uppercase tracking-widest mb-2">Tarif préférentiel</div>
              <h3 className="text-xl font-bold text-[#1a2744] mb-1">Étudiant WeiD</h3>
              <div className="text-4xl font-bold text-[#1a2744] mb-2">1 390 €</div>
              <div className="text-sm text-gray-500 mb-4">Tout inclus sauf transport</div>
              <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
                Réservé aux élèves inscrits en prépa WeiD 2026-2027
              </div>
            </div>
            <div className="bg-white rounded-2xl p-8 text-left border-2 border-[#c87533]">
              <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Standard</div>
              <h3 className="text-xl font-bold text-[#1a2744] mb-1">Étudiant externe</h3>
              <div className="text-4xl font-bold text-[#1a2744] mb-2">1 590 €</div>
              <div className="text-sm text-gray-500 mb-4">Tout inclus sauf transport</div>
              <div className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
                Ouvert à tous les futurs préparationnaires
              </div>
            </div>
          </div>
          <p className="text-white/70 text-sm mb-8">
            💳 Paiement en 2 fois : 30% à l'inscription · 70% le 23 juillet 2026
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/formations/prepa-ecg/stages/summer-camp/inscription"
              className="inline-flex items-center justify-center gap-2 bg-[#c87533] hover:bg-[#b06828] text-white font-bold text-lg px-10 py-4 rounded-full transition-colors shadow-xl"
            >
              S'inscrire au Summer Camp
            </a>
            <a
              href="https://calendly.com/genevieve-mahe/summer-camp?month=2026-05"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSchedule({ programName: 'Summer Camp Maths & Sport', landingPageSlug: 'summer-camp', buttonLabel: 'Tarifs — Prendre RDV équipe pédagogique' })}
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-bold text-lg px-10 py-4 rounded-full transition-colors"
            >
              <Video className="w-5 h-5" />
              Prendre un RDV
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-[#f5f0e8]">
        <div className="container mx-auto px-4 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-[#1a2744] text-center mb-14">
            Vos questions, nos réponses
          </h2>
          <Accordion type="single" collapsible className="space-y-3">
            {[
              {
                q: "Quel niveau de mathématiques est requis ?",
                a: "Aucun niveau minimum requis. Le stage est conçu pour tous les élèves de Terminale. Les cours s'adaptent au groupe.",
              },
              {
                q: "Mon enfant n'a jamais joué au tennis — peut-il choisir la Formule Tennis ?",
                a: "Oui. Les séances sont encadrées par un moniteur diplômé de l'AAJ Blois Tennis Club et accueillent tous les niveaux, des débutants complets aux joueurs confirmés.",
              },
              {
                q: "Que comprend exactement le prix ?",
                a: "Hébergement en internat à Blois, tous les repas (pension complète), 5 demi-journées de cours de maths avec un professeur de prépa, les séances sportives ou activités, et les sorties culturelles. Seul le transport est à votre charge.",
              },
              {
                q: "Comment se déroule le paiement ?",
                a: "En une fois ou en 2 fois : 30% à l'inscription (acompte), puis 70% prélevé automatiquement le 23 juillet 2026 — un mois avant le stage.",
              },
              {
                q: "Quelle est la politique d'annulation ?",
                a: "L'acompte de 30% n'est pas remboursable en cas d'annulation. Pour toute question : contact@weid.one.",
              },
              {
                q: "À qui s'adresse ce stage ?",
                a: "Aux élèves de Terminale souhaitant intégrer une classe préparatoire (ECG, MPSI, PCSI) à la rentrée 2026. Futur étudiant WeiD ou dans une autre prépa — il est le bienvenu.",
              },
            ].map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`} className="bg-white rounded-xl border-0 shadow-sm px-6">
                <AccordionTrigger className="text-[#1a2744] font-semibold text-left hover:no-underline py-5">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 pb-5">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-16 bg-[#c87533]">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Une question avant de vous inscrire ?</h2>
          <p className="text-white/85 mb-8 text-lg">Notre équipe répond sous 24h.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="mailto:contact@weid.one"
              className="bg-white text-[#c87533] font-bold px-8 py-3 rounded-full hover:bg-gray-100 transition-colors"
            >
              Nous contacter
            </a>
            <a
              href="https://calendly.com/simon-chaussende/rdv"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSchedule({ programName: 'Summer Camp Maths & Sport', landingPageSlug: 'summer-camp', buttonLabel: 'CTA final — Prendre RDV visio' })}
              className="bg-[#1a2744] text-white font-bold px-8 py-3 rounded-full hover:bg-[#0d1829] transition-colors"
            >
              Prendre un RDV en visio
            </a>
          </div>
        </div>
      </section>

      <Footer />

      {/* STICKY BAR — Mobile + Desktop */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#1a2744] text-white shadow-[0_-4px_20px_rgba(0,0,0,0.15)] border-t border-white/10">
        <div className="container mx-auto px-3 py-3 flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-2 flex-1 min-w-0">
            <Download className="w-4 h-4 text-[#c87533] flex-shrink-0" />
            <span className="text-sm font-medium truncate">
              Téléchargez la brochure pour découvrir le programme complet
            </span>
          </div>
          <div className="flex gap-2 flex-1 sm:flex-initial">
            <button
              onClick={() => openBrochure("tennis")}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-[#c87533] hover:bg-[#b06828] text-white text-xs sm:text-sm font-bold px-3 sm:px-5 py-2.5 rounded-full transition-colors whitespace-nowrap"
            >
              🎾 <span className="hidden xs:inline">Brochure</span> Tennis
            </button>
            <button
              onClick={() => openBrochure("aventure")}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-white hover:bg-gray-100 text-[#1a2744] text-xs sm:text-sm font-bold px-3 sm:px-5 py-2.5 rounded-full transition-colors whitespace-nowrap"
            >
              🏕️ <span className="hidden xs:inline">Brochure</span> Aventure
            </button>
          </div>
        </div>
      </div>
      {/* Padding bottom pour ne pas masquer le footer derrière la sticky bar */}
      <div className="h-16 sm:h-14" aria-hidden="true" />

      {/* Modal lead-capture */}
      <SummerCampBrochureModal
        open={brochureOpen}
        onOpenChange={setBrochureOpen}
        formula={activeFormula}
      />
    </div>
  );
};

export default StageSummerSchool;
