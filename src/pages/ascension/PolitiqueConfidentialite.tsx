import { usePageTitle } from "@/lib/ascension/usePageTitle";
import { Section, SectionHeading } from "@/components/ascension/ui";


/*
  PAGE LÉGALE : Politique de confidentialité (/politique-de-confidentialite)
  Reprise de la politique du site WeiD principal (même société), adaptée à ce
  que collecte RÉELLEMENT la vitrine Ascension : le formulaire « brochure »
  (prénom, nom, email, téléphone, profil carré/cube, message). Les leads
  partent dans le CRM WeiD. À valider par Bénédicte (durées, e-mail DPO,
  mention des sous-traitants).
*/

const intro =
  "WeiD Education s'engage à protéger la vie privée des utilisateurs de son site. Cette politique décrit comment nous collectons, utilisons et protégeons vos données personnelles, conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés.";

const collectees = [
  "Données d'identification : prénom, nom, adresse email, numéro de téléphone.",
  "Profil indiqué : carré (première tentative) ou khûbe (vous retentez le concours).",
  "Le message éventuel que vous nous adressez via le formulaire.",
  "Données de navigation : adresse IP, cookies, pages visitées.",
];

const finalites = [
  "Répondre à vos demandes et vous envoyer le programme.",
  "Vous recontacter au sujet de WeiD Ascension.",
  "Vous adresser, avec votre consentement, des informations sur nos formations.",
  "Améliorer notre site et établir des statistiques de fréquentation.",
];

const baseLegale = [
  "Votre consentement, pour l'envoi du programme et des communications.",
  "L'exécution de mesures précontractuelles prises à votre demande.",
  "Notre intérêt légitime, pour l'amélioration de nos services.",
];

const securite = [
  "Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, modification, divulgation ou destruction. Les échanges avec le site sont chiffrés (SSL/TLS).",
  "Vos données peuvent être traitées par nos prestataires techniques (hébergement du site, outil de gestion de la relation client), avec lesquels la protection de vos données est encadrée contractuellement.",
];

const droits = [
  "Droit d'accès : obtenir une copie de vos données.",
  "Droit de rectification : corriger vos données inexactes.",
  "Droit à l'effacement : demander la suppression de vos données.",
  "Droit à la limitation du traitement de vos données.",
  "Droit à la portabilité : recevoir vos données dans un format structuré.",
  "Droit d'opposition au traitement de vos données.",
];

const contact = [
  "Email : dpo@weid.education",
  "Courrier : WeiD Education — Protection des données, 67 avenue Raymond Poincaré, 75116 Paris",
];

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 space-y-3 text-base leading-relaxed text-navy/75">
      {items.map((t) => (
        <li key={t} className="flex gap-3">
          <span aria-hidden="true" className="text-orange-deep">
            —
          </span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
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

export default function PolitiqueConfidentialite() {
  usePageTitle("Politique de confidentialité — WeiD Ascension, prépa privée en ligne");
  return (
    <>
      <Section tone="navy">
        <SectionHeading
          eyebrow="Vos données"
          title="Politique de confidentialité"
          subtitle="La protection de vos données personnelles, expliquée simplement."
        />
      </Section>

      <Section tone="cream">
        <div className="mx-auto max-w-3xl space-y-14">
          <Prose paragraphs={[intro]} />

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Responsable du traitement
            </h2>
            <Prose
              paragraphs={[
                "Le responsable du traitement de vos données personnelles est WeiD Education SAS, 67 avenue Raymond Poincaré, 75116 Paris.",
              ]}
            />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Données collectées</h2>
            <Bullets items={collectees} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Finalités du traitement
            </h2>
            <Bullets items={finalites} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Base légale</h2>
            <Bullets items={baseLegale} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Durée de conservation
            </h2>
            <Prose
              paragraphs={[
                "Les données des prospects sont conservées 3 ans à compter du dernier contact, puis supprimées ou anonymisées.",
              ]}
            />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Sécurité des données</h2>
            <Prose paragraphs={securite} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Vos droits</h2>
            <Bullets items={droits} />
          </div>

          <div>
            <h2 className="text-2xl leading-tight md:text-3xl">Nous contacter</h2>
            <div className="mt-4 space-y-2 rounded-2xl border border-orange/20 bg-orange/[0.04] p-6 text-base leading-relaxed text-navy/80">
              <p>
                Pour exercer vos droits ou pour toute question relative au
                traitement de vos données :
              </p>
              {contact.map((c) => (
                <p key={c}>{c}</p>
              ))}
              <p className="pt-2 text-sm text-navy/60">
                Vous pouvez également introduire une réclamation auprès de la CNIL
                (cnil.fr).
              </p>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
