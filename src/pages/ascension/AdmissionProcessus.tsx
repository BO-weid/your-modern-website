import { Section, SectionHeading, CTAButton, Card } from "@/components/ascension/ui";
import { EtreRappele } from "@/components/ascension/EtreRappele";

/*
  ====================================================================
  SOUS-PAGE : COMMENT NOUS REJOINDRE (/admission/processus-admission)
  Décision Bénédicte (V1 — 08/06) : il n'y a PAS de processus lourd.
   - Pas de tunnel en plusieurs étapes, PAS de prix affiché à ce stade.
   - Le message : « le programme vous intéresse ? Réservez quarante-cinq
     minutes pour en parler. » → tout renvoie à /nous-rencontrer.
   - AUCUN paiement en ligne ; le tarif se donne lors de l'échange (1-1).
   - PAS d'effectif limité → NE JAMAIS dire « places limitées ».
   - Calendrier (pré-inscription / 3 juillet) : on RESTE VAGUE (pas de date).
   - Titres SANS point final (le « ? » est gardé).
  NB : l'URL reste /admission/processus-admission (redirections + menu déjà
  branchés dessus) ; seul le contenu et le libellé de menu changent.
  ====================================================================
*/
export default function CommentNousRejoindre() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Nous rejoindre"
          title="Prêt à atteindre les sommets ? Rejoignez-nous"
          subtitle="Prenez rendez-vous pour vérifier ensemble qu'Ascension correspond à vos ambitions"
        />
      </Section>

      {/* ---------- COMMENT ÇA SE PASSE (léger : 2 temps) ----------
          Image ajoutée (demande Bénédicte) : le pilier « les connaissances en
          dissertation » (professeur & élève) — colle au « vrai échange » qui
          ouvre tout. À gauche l'image, à droite les 2 temps empilés. */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Comment ça se passe"
          title="Un échange, puis un parcours sur mesure"
          subtitle="Le recrutement des étudiants à WeiD a toujours été personnalisé. A Ascension aussi, nous voulons vous rencontrer avant de travailler ensemble"
        />
        <div className="mt-10 grid items-center gap-12 lg:grid-cols-2">
          {/* Image — pilier « les connaissances en dissertation » */}
          <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-navy/10">
            <img
              src="/ascension/brand/pilier-connaissance.jpg"
              alt="Un professeur WeiD échangeant avec une étudiante"
              className="aspect-[4/3] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/5 to-transparent"
            />
            <p className="absolute bottom-5 left-5 right-5 text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
              Tout commence par une vraie conversation
            </p>
          </div>

          {/* Les 2 temps, empilés — avec, AU MILIEU, le pont « Être rappelé »
              (entre la visio et la construction du parcours, cf. demande
              Bénédicte). Le bouton ouvre une fenêtre qui enregistre le lead
              dans le CRM WeiD (voir EtreRappele.tsx + requestCallback). */}
          <div className="space-y-6">
            {/* Temps 1 */}
            <div className="flex gap-5 rounded-2xl border border-navy/10 bg-white/50 p-7">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-orange font-display text-lg text-navy">
                1
              </span>
              <div>
                <h3 className="font-display text-xl text-navy">
                  Se rencontrer en visioconférence
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/70">
                  Vous nous laissez vos coordonnées et nous vous rappelons. Un
                  échange pour comprendre votre situation, vos objectifs
                  d&apos;école, et vérifier que le programme est fait pour vous.
                </p>
              </div>
            </div>

            {/* Pont : être rappelé */}
            <EtreRappele />

            {/* Temps 2 */}
            <div className="flex gap-5 rounded-2xl border border-navy/10 bg-white/50 p-7">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-orange font-display text-lg text-navy">
                2
              </span>
              <div>
                <h3 className="font-display text-xl text-navy">
                  Construire votre parcours
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/70">
                  Si c&apos;est le bon choix, nous organisons ensemble votre
                  inscription, puis vous recevez votre plan de travail à
                  l&apos;ouverture de la plateforme sécurisée.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- FAQ (sans prix) + CTA ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Questions fréquentes"
          title="Ce que nous demandent étudiants et parents"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Card title="Comment se passe l'inscription ?">
            Après notre échange, nous vous envoyons un lien Stripe de règlement, puis vos accès à la plateforme sécurisée.
          </Card>
          <Card title="Jusqu'à quand puis-je m'inscrire ?">
            Les cours se déroulant en ligne à l'exception des séminaires intensifs, il n'y a pas de nombre de places
            limité. Plus vous nous rejoignez tôt, plus vous profitez de
            l&apos;accompagnement sur la durée.
          </Card>
          <Card title="Est-ce adapté à mon niveau ?">
            C&apos;est précisément ce que nous regardons ensemble lors du premier
            échange. Le plan de travail est ensuite personnalisé à partir de vos
            points forts et de vos points faibles.
          </Card>
          <Card title="Faut-il être déjà en prépa ?">
            Ascension est conçu comme un complément pour les étudiants
            d&apos;ECG en deuxième année. Nous échangeons avec chacun pour nous
            assurer que le dispositif soit adapté à la situation de l'étudiant.
          </Card>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <CTAButton href="/nous-rencontrer" variant="primary">
            Nous rencontrer
          </CTAButton>
          <CTAButton href="/temoignages" variant="ghost">
            Lire les témoignages
          </CTAButton>
        </div>
      </Section>
    </>
  );
}
