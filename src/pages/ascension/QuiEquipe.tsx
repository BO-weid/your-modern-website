import { Link } from "react-router-dom";
import { Section, SectionHeading, CTAButton } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : L'ÉQUIPE PÉDAGOGIQUE (/qui-sommes-nous/equipe-pedagogique)

  PARTI PRIS (juin 2026, décisions Bénédicte) :
   - On met en avant les VISAGES qui portent Ascension, en DEUX lectures :
       · « En direct avec vous » : les PROFESSEURS du distanciel régulier —
         Bénédicte Ourbak (HGG), Jean-Baptiste Chaniot (ESH), Ambroise
         Soubrier (Maths).
       · « Le suivi & les fondateurs » : qui PILOTE le parcours — Bénédicte
         Ourbak (responsable du programme : suivi + plan de travail),
         Simon Chaussende (co-fondateur WeiD, suit CHAQUE étudiant + soutien
         moral toute l'année), David Colle (co-fondateur WeiD, contenus éco &
         socio), Charlotte Audiard (responsable de l'anglais).
   - Bénédicte apparaît dans les DEUX catégories (prof ET accompagnatrice) :
     c'est elle qui construit le plan de travail ; Simon suit la promotion et
     veille au moral ; Charlotte pilote tout l'anglais (demande Bénédicte).
   - Profs « en direct » = JBC, BO, Ambroise ; Charlotte (anglais) figure
     désormais dans l'orchestration du parcours.
   - Les SÉMINAIRES intensifs (présentiel) restent GÉNÉRIQUES (pas de nom
     tant que non figé).
   - « Toute l'équipe WeiD » : on n'EMBARQUE PLUS le site WeiD en iframe
     (cross-origin non recadrable, fragile — cf. QuiHistoireWeiD). On rend
     une CARTE-LIEN dans NOTRE coque (aperçu + fausse barre de navigateur)
     qui ouvre weid.education/.../professeurs dans un nouvel onglet.
   - CTA → « L'accompagnement Ascension » (/notre-offre/accompagnement).

  ⛔ À CONFIRMER avant publication (crédentials — groupe C, voir Notion [02]) :
    - Ambroise Soubrier : NE PAS écrire « agrégé ». ESCP + Cogitamus à valider.
    - Jean-Baptiste Chaniot : « major HEC 2018 », « doctorant au CREST sous
      le prix Nobel Philippe Aghion ». Moyenne khûbe WeiD 13,5 en 2026 =
      chiffre fourni par Bénédicte, à valider.
    - Bénédicte : major de sa prépa (Saint-Louis), 14ᵉ à HEC, 12ᵉ à l'agrégation,
      manuel aux PUF (paraît en 2026). Moyenne khûbes > 13 en 2026 = chiffre
      fourni par Bénédicte, à valider. (NE PAS écrire « majoré HEC ».)
  ====================================================================
*/

type Membre = {
  photo: string;
  name: string;
  role: string;
  bio: string;
};

// Les professeurs qui assurent les cours en direct, semaine après semaine.
const PROFESSEURS: Membre[] = [
  {
    photo: "/ascension/brand/equipe/benedicte-ourbak.jpg",
    name: "Bénédicte Ourbak",
    role: "Géopolitique (HGG) · Responsable du programme",
    bio: "Diplômée d’HEC Paris (14ᵉ au concours) et agrégée d’histoire (reçue 12ᵉ), ancienne avocate. Major de sa classe préparatoire au lycée Saint-Louis, elle est aujourd’hui professeure en classe préparatoire — ses khûbes y ont obtenu, en 2026, une moyenne supérieure à 13 au concours. Son manuel de dissertation paraît cette année aux PUF. Elle assure en direct le cours d’HGG d’Ascension, en carré comme en khûbe.",
  },
  {
    photo: "/ascension/brand/equipe/jean-baptiste-chaniot.jpg",
    name: "Jean-Baptiste Chaniot",
    role: "Économie (ESH)",
    bio: "Major du concours d’entrée à HEC Paris en 2018, doctorant en économie au CREST sous la direction du prix Nobel Philippe Aghion. Il assure en direct le cours d’ESH, en carré comme en khûbe : en 2026, sa classe de khûbes WeiD a décroché 13,5 de moyenne au concours. Sa pédagogie est tournée vers l’efficacité : expliciter les concepts les plus complexes pour les rendre simples à mobiliser le jour de l’épreuve.",
  },
  {
    photo: "/ascension/brand/equipe/ambroise-soubrier.jpg",
    name: "Ambroise Soubrier",
    role: "Mathématiques",
    bio: "Diplômé de l’ESCP, il enseigne en classe préparatoire et intervient comme khôlleur de mathématiques chez WeiD. Il signe la chaîne Cogitamus — des ressources de référence en maths ECG suivies par des milliers d’étudiants — et met cette pédagogie, moderne et limpide, au service des cours en direct d’Ascension.",
  },
];

// La culture générale et la philosophie : le thème de l'année en vidéo, avec
// Timothée Gautier et Antoine Desjonquères (leur plateforme Paideia).
const CG_PROFS: Membre[] = [
  {
    photo: "/ascension/brand/equipe/timothee-gautier.png",
    name: "Timothée Gautier",
    role: "Culture générale & philosophie",
    bio: "Agrégé, professeur en classe préparatoire à Franklin. Avec Antoine Desjonquères, il a fondé Paideia, où ils traitent en profondeur le thème de l’année de culture générale et de philosophie — en vidéo et en méthode. C’est ce programme, éprouvé par nombre d’étudiants intégrés au Top 3, que suivent les étudiants d’Ascension.",
  },
  {
    photo: "/ascension/brand/equipe/antoine-desjonqueres.png",
    name: "Antoine Desjonquères",
    role: "Culture générale & philosophie",
    bio: "Agrégé, professeur en classe préparatoire au lycée Stanislas. Aux côtés de Timothée Gautier, il conçoit sur Paideia le décryptage du thème de l’année — cours en vidéo, notions clés et méthode de dissertation — que les étudiants d’Ascension travaillent tout au long de l’année.",
  },
];

// Qui pilote le parcours : le suivi (Bénédicte, Simon en complément) et les
// fondateurs de WeiD qui signent les contenus.
const ORCHESTRATION: Membre[] = [
  {
    photo: "/ascension/brand/equipe/benedicte-ourbak.jpg",
    name: "Bénédicte Ourbak",
    role: "Responsable du programme · Suivi & plan de travail",
    bio: "C’est elle qui construit, avec chaque étudiant, le plan de travail et le suivi de l’année : le point mensuel en tête-à-tête, les objectifs, le moral. Forte de son propre parcours de concours — HEC, agrégation, barreau — elle sait exactement où porter l’effort, et co-pilote l’accompagnement avec Simon Chaussende.",
  },
  {
    photo: "/ascension/brand/equipe/simon-chaussende.jpg",
    name: "Simon Chaussende",
    role: "Co-fondateur de WeiD · Le suivi de chaque étudiant",
    bio: "Co-fondateur de WeiD, double diplômé d’HEC Paris et de l’École polytechnique, ancien président du Bureau des élèves d’HEC. Il suit personnellement chaque étudiant tout au long de l’année : c’est lui qui veille au moral, désamorce les coups de doute et réajuste l’organisation quand l’année se tend. Réussir un concours, c’est aussi tenir la distance — et c’est le rôle qu’il tient, du premier jour au dernier.",
  },
  {
    photo: "/ascension/brand/equipe/david-colle.jpg",
    name: "David Colle",
    role: "Co-fondateur de WeiD · Économie & sociologie",
    bio: "Professeur d’ESH, ancien d’Ipesup et auteur d’ouvrages de référence en économie et sociologie (PUF). Il a formé des générations d’étudiants aux concours des grandes écoles et signe une grande partie des contenus d’économie et de sociologie que vous retrouvez sur la plateforme.",
  },
  {
    photo: "/ascension/brand/equipe/charlotte-audiard.jpg",
    name: "Charlotte Audiard",
    role: "Responsable de l’anglais",
    bio: "Normalienne et agrégée d’anglais, elle enseigne en classe préparatoire au lycée Stanislas — en ECG comme en khâgne — et siège dans des jurys de concours des grandes écoles. C’est elle qui conçoit et pilote tout l’anglais d’Ascension, du Daily English aux entraînements : la langue, le raisonnement en anglais et les références culturelles que les épreuves attendent.",
  },
];

function CarteMembre({ m }: { m: Membre }) {
  return (
    <article className="flex gap-5 rounded-2xl border border-navy/10 bg-white/50 p-6">
      <img
        src={m.photo}
        alt={m.name}
        loading="lazy"
        className="h-20 w-20 flex-none rounded-full object-cover object-top ring-1 ring-navy/10"
      />
      <div className="min-w-0">
        <h3 className="text-xl leading-tight">{m.name}</h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-orange-deep">
          {m.role}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-navy/80">{m.bio}</p>
      </div>
    </article>
  );
}

const WEID_PROFS_URL =
  "https://weid.education/formations/prepa-ecg/professeurs";

export default function EquipePedagogique() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="L'équipe pédagogique"
          title="Vos interlocuteurs, à visage découvert"
          subtitle="Ascension est porté par une poignée de professeurs de la prépa WeiD — agrégés, docteurs, diplômés des grandes écoles — qui écrivent les contenus, donnent les cours en direct et suivent chaque étudiant. Derrière eux, c'est tout le corps professoral de WeiD."
        />
      </Section>

      {/* ---------- LES VISAGES D'ASCENSION ---------- */}
      <Section tone="cream">
        {/* Groupe A : les professeurs en direct */}
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
          En direct avec vous
        </p>
        <h2 className="mt-2 text-2xl leading-tight md:text-3xl">
          Les professeurs qui vous suivent chaque semaine
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {PROFESSEURS.map((m) => (
            <CarteMembre key={m.name} m={m} />
          ))}
        </div>

        {/* Groupe A bis : la culture générale & la philosophie, en vidéo */}
        <p className="mt-16 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
          Le thème de l&apos;année, en vidéo
        </p>
        <h2 className="mt-2 text-2xl leading-tight md:text-3xl">
          La culture générale et la philosophie
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-navy/70">
          Le thème de l&apos;année est traité en profondeur par Timothée Gautier
          et Antoine Desjonquères, sur leur plateforme Paideia — en vidéo et en
          méthode, tout au long de l&apos;année.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {CG_PROFS.map((m) => (
            <CarteMembre key={m.name} m={m} />
          ))}
        </div>

        {/* Groupe B : le suivi & les fondateurs */}
        <p className="mt-16 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
          Le suivi &amp; les fondateurs
        </p>
        <h2 className="mt-2 text-2xl leading-tight md:text-3xl">
          Ceux qui orchestrent votre parcours
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-navy/70">
          Le plan de travail, c&apos;est Bénédicte Ourbak qui le construit avec
          chaque étudiant&nbsp;; Simon Chaussende suit la promotion et veille au
          moral toute l&apos;année. David Colle signe les contenus
          d&apos;économie et de sociologie, Charlotte Audiard tout l&apos;anglais.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {ORCHESTRATION.map((m) => (
            <CarteMembre key={m.name} m={m} />
          ))}
        </div>
      </Section>

      {/* ---------- LES SÉMINAIRES (générique, pas de nom) ---------- */}
      <Section tone="navy">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            Les séminaires intensifs
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            Deux fois par an, on quitte l'écran
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-cream/75">
            En présentiel, dans nos locaux, des professeurs de l'équipe
            pédagogique WeiD animent des séminaires intensifs : on traite les
            sujets les plus probables, on travaille les méthodes qui font la
            différence le jour J, et la promotion se retrouve en chair et en os.
            Les temps forts qui ressoudent une préparation en ligne.
          </p>
          <Link
            to="/notre-offre/accompagnement"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Voir comment ils s'inscrivent dans l'année &rarr;
          </Link>
        </div>
      </Section>

      {/* ---------- TOUTE L'ÉQUIPE WEID (carte-lien dans NOTRE coque) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Adossé à la prépa WeiD"
          title="Derrière Ascension, toute une équipe"
          subtitle="Les contenus, les corrigés et les cours d'Ascension sont signés par le corps professoral de la prépa WeiD. Découvrez-le en entier sur le site de la prépa."
        />

        {/* Carte entièrement cliquable → ouvre la vraie page WeiD (nouvel onglet).
            Même idiome que /temoignages et /qui-sommes-nous/histoire-weid :
            aperçu (photo de l'équipe + fausse barre de navigateur) + bouton. */}
        <a
          href={WEID_PROFS_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Voir toute l'équipe pédagogique de WeiD sur weid.education (nouvel onglet)"
          className="group mt-8 grid overflow-hidden rounded-3xl border border-navy/10 bg-white/50 shadow-xl ring-1 ring-navy/5 transition-all duration-300 hover:-translate-y-1 hover:border-orange/50 hover:shadow-2xl md:grid-cols-2"
        >
          {/* Aperçu : photo de l'équipe + fausse barre de navigateur */}
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[20rem]">
            <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-navy-deep/85 px-4 py-2.5 backdrop-blur">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/15" />
              </span>
              <span className="truncate rounded-md bg-cream/10 px-2.5 py-1 text-xs text-cream/70">
                weid.education/formations/prepa-ecg/professeurs
              </span>
            </div>
            <img
              src="/ascension/brand/histoire-weid.jpg"
              alt="Le corps professoral de la prépa WeiD réuni"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-navy-deep/20 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                WeiD
              </p>
              <p className="mt-2 font-display text-2xl leading-tight text-cream md:text-3xl">
                Nos professeurs
              </p>
            </div>
          </div>

          {/* Texte + bouton */}
          <div className="flex flex-col justify-center p-8 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
              Sur le site de la prépa
            </p>
            <h3 className="mt-3 text-2xl leading-tight text-navy md:text-3xl">
              Agrégés, docteurs, diplômés des grandes écoles
            </h3>
            <p className="mt-4 text-base leading-relaxed text-navy/70">
              C&apos;est tout le corps professoral de WeiD qui se tient derrière
              Ascension. Vous le retrouvez en entier, à visage découvert, sur le
              site de la prépa.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors group-hover:bg-orange-light">
              Voir toute l&apos;équipe sur weid.education
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              >
                &#8599;
              </span>
            </span>
          </div>
        </a>

        {/* ---------- CTA → L'accompagnement Ascension ---------- */}
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <CTAButton href="/notre-offre/accompagnement" variant="primary">
            Découvrir l'accompagnement Ascension
          </CTAButton>
          <Link
            to="/temoignages"
            className="text-sm font-semibold text-orange-deep underline-offset-4 hover:underline"
          >
            Lire les témoignages &rarr;
          </Link>
        </div>
      </Section>
    </>
  );
}
