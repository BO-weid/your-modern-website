import { usePageTitle } from "@/lib/ascension/usePageTitle";
import { Section, SectionHeading } from "@/components/ascension/ui";


/*
  PAGE LÉGALE : Mentions légales (/mentions-legales)
  Contenu repris des mentions légales du site WeiD principal (même société,
  WeiD Education SAS). Deux différences à valider par Bénédicte :
    1. Directrice de la publication = Bénédicte Ourbak (chez WeiD = David Colle).
    2. Hébergement = Vercel (le site WeiD est sur Lovable).
  Texte stocké en const → apostrophes non échappées sans souci d'eslint.
*/

const editeur = [
  "WEID SAS (nom commercial : WeiD Education) — Société par Actions Simplifiée",
  "Établissement d'enseignement supérieur privé",
  "Date de création : 8 juin 2022",
  "SIREN : 914 277 355",
  "SIRET : 914 277 355 00048",
  "RCS Paris B 914 277 355",
  "N° TVA intracommunautaire : FR34 914 277 355",
  "Code NAF : 8542Z — Enseignement supérieur",
  "Numéro UAI : 0756414P",
];

const coordonnees = [
  "67 avenue Raymond Poincaré, 75116 Paris",
  "contact@weid.one",
  "+33 (0)7 56 84 67 57",
];

const hebergeur = [
  "Vercel Inc.",
  "440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis",
  "Site web : vercel.com",
];

const propriete = [
  "L'ensemble des contenus présents sur le site WeiD Ascension (textes, images, vidéos, logos, graphismes, etc.) sont protégés par les dispositions du Code de la Propriété Intellectuelle.",
  "Toute reproduction, représentation, modification, publication ou adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite sauf autorisation écrite préalable de WeiD Education.",
  "Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il contient sera considérée comme constitutive d'une contrefaçon et poursuivie conformément aux articles L.335-2 et suivants du Code de la Propriété Intellectuelle.",
];

const responsabilite = [
  "WeiD Education s'efforce d'assurer au mieux de ses possibilités l'exactitude et la mise à jour des informations diffusées sur ce site, dont elle se réserve le droit de corriger le contenu à tout moment et sans préavis.",
  "WeiD Education ne peut toutefois garantir l'exactitude, la précision ou l'exhaustivité des informations mises à disposition, et décline toute responsabilité pour toute imprécision, inexactitude ou omission.",
];

const droit = [
  "Le présent site et les présentes mentions légales sont soumis au droit français. En cas de litige, et après échec de toute tentative de résolution amiable, les tribunaux français seront seuls compétents.",
];

function InfoCard({ lines }: { lines: string[] }) {
  return (
    <div className="mt-4 space-y-2 rounded-2xl border border-navy/10 bg-white/50 p-6 text-sm leading-relaxed text-navy/80">
      {lines.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  );
}

function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="mt-4 space-y-4 text-base leading-relaxed text-navy/75">
      {paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

export default function MentionsLegales() {
  usePageTitle("Mentions légales — WeiD Ascension, prépa privée en ligne");
  return (
    <>
      <Section tone="navy">
        <SectionHeading
          eyebrow="Informations légales"
          title="Mentions légales"
          subtitle="Informations légales relatives au site WeiD Ascension, un programme édité par WeiD Education, établissement d'enseignement supérieur privé."
        />
      </Section>

      <Section tone="cream">
        <div className="mx-auto max-w-3xl space-y-14">
          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Éditeur du site</h2>
            <InfoCard lines={editeur} />
            <InfoCard lines={coordonnees} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Directrice de la publication
            </h2>
            <InfoCard
              lines={["Bénédicte Ourbak, responsable du programme WeiD Ascension."]}
            />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Hébergement</h2>
            <InfoCard lines={hebergeur} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Propriété intellectuelle
            </h2>
            <Prose paragraphs={propriete} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Limitation de responsabilité
            </h2>
            <Prose paragraphs={responsabilite} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Droit applicable</h2>
            <Prose paragraphs={droit} />
          </div>
        </div>
      </Section>
    </>
  );
}
