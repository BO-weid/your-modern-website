import { usePageTitle } from "@/lib/ascension/usePageTitle";
import { Section, CTAButton } from "@/components/ascension/ui";

/*
  ====================================================================
  PAGE : ESPACE ÉDUCATIF / CONNEXION (/connexion)
  Cible de la CTA "Accéder à l'espace éducatif" (bandeau du haut).
  RÈGLES (mémoire) :
   - La plateforme est à ACCÈS RESTREINT : compte créé MANUELLEMENT après
     inscription (pas de paiement ni d'inscription en self-service ici).
   - Deux chemins : (1) l'élève inscrit SE CONNECTE ; (2) le prospect est
     orienté vers la prise de RDV / la brochure (= "s'inscrire" côté tunnel).
   - Le vrai formulaire de connexion sera branché avec la plateforme
     (Supabase Auth) — ici c'est un PLACEHOLDER non fonctionnel.
  ====================================================================
*/

export default function Connexion() {
  usePageTitle("Espace éducatif — WeiD Ascension, prépa privée en ligne");
  return (
    <Section tone="navy">
      <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-2">
        {/* ---- Chemin 1 : élève déjà inscrit → se connecter ---- */}
        <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            J&apos;ai déjà mes accès
          </p>
          {/* TITRE = valeur perçue */}
          <h1 className="mt-3 text-2xl md:text-3xl">Votre espace éducatif</h1>
          {/* SOUS-TITRE = factuel */}
          <p className="mt-3 text-sm text-cream/70">
            Vos cours, flashcards, vidéos et dépôt de copies
            au même endroit
          </p>

          {/* Formulaire PLACEHOLDER — sera branché à la plateforme (Supabase Auth) */}
          <form className="mt-6 space-y-3" aria-label="Connexion (à venir)">
            <input
              type="email"
              placeholder="Adresse e-mail"
              disabled
              className="w-full rounded-lg border border-cream/15 bg-navy-deep px-4 py-2.5 text-sm text-cream placeholder:text-cream/40"
            />
            <input
              type="password"
              placeholder="Mot de passe"
              disabled
              className="w-full rounded-lg border border-cream/15 bg-navy-deep px-4 py-2.5 text-sm text-cream placeholder:text-cream/40"
            />
            <button
              type="button"
              disabled
              className="w-full cursor-not-allowed rounded-full bg-orange/60 px-5 py-2.5 text-sm font-semibold text-cream/80"
            >
              Se connecter
            </button>
          </form>
          <p className="mt-3 text-xs text-cream/40">
            {/* Rappel : la connexion s'activera à l'ouverture de la plateforme. */}
            Connexion disponible à l&apos;ouverture de la plateforme.
          </p>
        </div>

        {/* ---- Chemin 2 : prospect → rejoindre Ascension ---- */}
        <div className="rounded-2xl border border-cream/15 bg-navy-deep p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            Je découvre Ascension
          </p>
          {/* TITRE = valeur perçue */}
          <h2 className="mt-3 text-2xl md:text-3xl">Rejoindre Ascension</h2>
          {/* SOUS-TITRE = factuel : l'accès se fait après un échange + inscription */}
          <p className="mt-3 text-sm text-cream/70">
            S'aligner sur les objectifs : les accès à la plateforme sont ouverts après un échange avec le responsable d'Ascension et la validation de
            l&apos;inscription
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Nous rencontrer
            </CTAButton>
            <CTAButton href="/admission/processus-admission" variant="ghost">
              Comment s&apos;inscrire
            </CTAButton>
          </div>
        </div>
      </div>
    </Section>
  );
}
