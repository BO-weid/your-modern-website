import { Section, SectionHeading } from "@/components/ascension/ui";
import { BrochureForm } from "@/components/ascension/BrochureForm";

/*
  ====================================================================
  PAGE : NOUS RENCONTRER (/nous-rencontrer)
  Page de conversion. Deux portes d'entrée côte à côte :
   1. RDV via LEMCAL (compte benedicteourbak-weid).
   2. BROCHURE : le formulaire <BrochureForm/> enregistre le lead dans le CRM
      WeiD (confirmé fonctionnel le 8/6, en best effort) PUIS sert le PDF
      transitoire en téléchargement direct depuis notre site
      (public/apercu/brochure-ascension.pdf) — le téléchargement local garantit
      notre PDF Ascension et reste un filet de sécurité si le CRM échoue.
   - Contact société : contact@weid.one · +33 7 56 84 67 57 ·
     67 avenue Raymond Poincaré, 75116 Paris.
   - AUCUN paiement ici.
   ⚠️ BOOKING_URL : lemcal interdit l'embarquement en iframe (sa CSP
      frame-ancestors n'autorise QUE son propre écosystème) → on N'EMBARQUE PAS
      l'agenda, on ouvre lemcal dans un nouvel onglet via un bouton. Le créneau
      « Entretien WeiD Ascension » dure 45 min — le même entretien que celui
      décrit sur la page Accompagnement → la promesse « 45 minutes » reste
      correcte. ⚠️ Vérifier que le créneau lemcal est bien réglé sur 45 min.
      Si la valeur était vide, l'email de contact prend le relais.
  ====================================================================
*/
const BOOKING_URL = "https://app.lemcal.com/@benedicteourbak-weid/entretien-weid-ascen";

export default function NousRencontrer() {
  return (
    <>
      <Section tone="navy">
        <SectionHeading
          eyebrow="Nous rencontrer"
          title="Parlons de votre objectif d'école"
          subtitle="Quarante-cinq minutes pour partir de votre niveau, viser une école et voir si Ascension est fait pour vous"
        />
      </Section>

      {/* RDV lemcal + formulaire brochure */}
      <Section tone="cream">
        <div className="grid gap-12 md:grid-cols-2">
          {/* Colonne 1 : prise de RDV (lemcal, ouvert dans un nouvel onglet) */}
          <div>
            <h2 className="text-2xl">Réserver un échange</h2>
            <p className="mt-3 text-navy/70">
              Quarante-cinq minutes avec un professeur de prépa, comme le
              point individuel que vivent nos élèves chaque mois. On part de
              votre objectif d&apos;école et de votre niveau, on regarde les
              points à gagner matière par matière, et on vous dit franchement
              si Ascension peut vous y mener
            </p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-navy/10 bg-white shadow-sm">
              <div className="bg-navy px-7 py-8 text-cream">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
                  Un échange, sans engagement
                </p>
                <p className="mt-3 font-display text-2xl leading-tight">
                  Quarante-cinq minutes avec un professeur de prépa
                </p>
              </div>
              <div className="px-7 py-7">
                <ul className="space-y-3 text-sm text-navy/75">
                  {[
                    "On part de votre objectif d'école et de votre niveau actuel",
                    "On regarde, matière par matière, les points à aller chercher",
                    "On vous dit franchement si Ascension peut vous y mener",
                    "Vous repartez avec un premier regard sur votre stratégie de concours",
                  ].map((t) => (
                    <li key={t} className="flex gap-3">
                      <span aria-hidden="true" className="mt-0.5 text-orange-deep">
                        ✓
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
                {BOOKING_URL ? (
                  <a
                    href={BOOKING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-orange px-7 py-3.5 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
                  >
                    Choisir un créneau
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                ) : (
                  <p className="mt-7 text-sm text-navy/55">
                    Écrivez-nous à{" "}
                    <a
                      href="mailto:contact@weid.one"
                      className="font-semibold text-orange-deep underline underline-offset-4"
                    >
                      contact@weid.one
                    </a>{" "}
                    et nous fixons un créneau ensemble.
                  </p>
                )}
                <p className="mt-4 text-center text-xs text-navy/50">
                  Une question avant de réserver ?{" "}
                  <a
                    href="mailto:contact@weid.one"
                    className="font-semibold text-orange-deep underline underline-offset-4"
                  >
                    contact@weid.one
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Colonne 2 : formulaire brochure (capte le lead + télécharge le PDF) */}
          <div>
            <h2 className="text-2xl">Faites auditer votre plan de travail</h2>
            <p className="mt-3 text-navy/70">
              Recevez le programme d&apos;Ascension, puis envoyez-nous votre plan de travail : nous vous dirons, concrètement, quoi améliorer.
            </p>
            <BrochureForm />
          </div>
        </div>
      </Section>

      {/* Coordonnées */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Nous écrire"
          title="Une question ?"
          subtitle=""
        />
        <div className="mt-8 grid gap-8 sm:grid-cols-3 text-sm text-cream/75">
          <div>
            <p className="font-semibold text-cream">Email</p>
            <a href="mailto:contact@weid.one" className="hover:text-cream">
              contact@weid.one
            </a>
          </div>
          <div>
            <p className="font-semibold text-cream">Téléphone</p>
            <a href="tel:+33756846757" className="hover:text-cream">
              +33 7 56 84 67 57
            </a>
          </div>
          <div>
            <p className="font-semibold text-cream">Adresse</p>
            <p>67 avenue Raymond Poincaré, 75116 Paris</p>
          </div>
        </div>
      </Section>
    </>
  );
}
