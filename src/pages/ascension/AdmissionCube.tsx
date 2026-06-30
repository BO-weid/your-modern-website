import { Section, SectionHeading, CTAButton, Card, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : JE SUIS KHÛBE (/admission/je-suis-cube)
  Cible : l'étudiant qui retente le concours (cube / khûbe) pour viser plus haut.

  ÉLÉMENTS DE LANGAGE (page « khûbe » du site WeiD + Notion « Parcours
  étudiant » [27]) :
    - « La khûbe : une opportunité, pas un échec » → transformer une déception
      en TREMPLIN, atteindre des écoles « initialement hors de portée ».
    - « Ne pas refaire la même année » → diagnostic des copies de concours,
      plan personnalisé qui cible directement les lacunes de l'an passé.
    - Différenciation cube [27 §4] : parcours commun, mais l'ENTRÉE diffère —
      le cube cible d'emblée les lacunes identifiées au concours.
    - Le mental : « l'émulation, jamais l'humiliation ».
  ⚠️ PÉRIMÈTRE = LES ÉCRITS [27 §5] → NE PAS promettre de prépa aux oraux.

  Rituel premium central = « L'Atelier du plan » en direct (ESH + HGG, tous les
  15 jours). Correction individuelle = extra à la demande. Possibilité de
  rejoindre en cours d'année (MÊME offre / MÊME prix, périmètre ajusté au temps
  restant — PAS une promo). Pas de prix sur cet onglet ; tout renvoie à
  /nous-rencontrer. Titres SANS point final.
  ====================================================================
*/
export default function JeSuisCube() {
  return (
    <>
      {/* ---------- HERO (photo concours + dégradé navy) ----------
          Image ajoutée (demande Bénédicte) : des khûbes au travail — la
          détermination de la seconde tentative. Même traitement que le hero
          « carré » (photo + dégradés navy) pour rester cohérent entre les
          deux sous-pages d'admission. */}
      <section className="relative flex min-h-[58vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/meme-concours.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_30%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-navy/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/85 via-navy/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.65)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Je suis khûbe
            </p>
            <h1 className="text-4xl leading-tight md:text-5xl">
              La seconde fois sera <Highlight tone="navy">la bonne</Highlight>
            </h1>
            <p className="mt-6 text-lg text-cream/85">
              L&apos;année de khûbe est une formidable opportunité de viser des
              écoles initialement{" "}
              <Highlight tone="navy">hors de portée</Highlight>.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- UNE OPPORTUNITÉ, PAS UN ÉCHEC (cream) — image + texte ----------
          Reprise de l'angle fort de la page « khûbe » WeiD : la déception
          devient un tremplin. Image « esprit WeiD » (séminaire en extérieur),
          la même que sous « Carré ou khûbe » sur l'accueil (demande Bénédicte). */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Khûber, c'est viser plus haut"
              title={
                <>
                  Une opportunité, <Highlight>pas un échec</Highlight>
                </>
              }
              subtitle={
                <>
                  Une déception au concours n&apos;est pas un point final :
                  c&apos;est un tremplin. Avec une année de plus et la bonne
                  méthode, des écoles que vous pensiez{" "}
                  <Highlight>hors de portée</Highlight> redeviennent
                  accessibles.
                </>
              }
            />
            <p className="mt-5 max-w-xl text-base leading-relaxed text-navy/70">
              L&apos;enjeu n&apos;est pas de refaire la même année — c&apos;est
              de la refaire <Highlight>autrement</Highlight>. Nous repartons de vos copies de concours pour corriger les lacunes méthodologiques et mettre en place un programme entièrement personnalisé.
            </p>
          </div>
          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-navy/10">
              <img
                src="/ascension/brand/pourquoi-outdoor.jpg"
                alt="Encadrants WeiD accompagnant des étudiants lors d'un séminaire en extérieur"
                className="aspect-[4/3] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/10 to-transparent"
              />
              <p className="absolute bottom-5 left-5 right-5 text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- CE QUI CHANGE LA DONNE (navy) — 3 cartes ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Ce qui change la donne"
          title="Une année de plus n'est pas une année en double"
          subtitle="Refaire la même chose donnerait le même résultat. Il faut travailler autrement, en privilégiant ce qui rapporte des places."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card title="Reprendre ce que vous devez, approfondir ce que vous pouvez">
            Nous analysons vos copies et vos notes du concours pour cibler vos faiblesses et faire de vos points forts des armes acérées en vue des épreuves. Toute votre préparation est tournée vers l'efficacité
          </Card>
          <Card title="Répéter, répéter, répéter">
            La progression vient de la répétition : les étudiants en khûbe chez WeiD prennent en moyenne près de <Highlight tone="navy">sept points en maths</Highlight> et <Highlight tone="navy">plus de trois points en ESH et HGG</Highlight> entre les deux concours, grâce à des travaux dirigés que nous reproduisons pour vous dans Ascension
          </Card>
          <Card title="Rester déterminé">
            La classe de khûbe est une épreuve de constance. Point d&apos;étape mensuel,
            accompagnement individuel et plan de travail personnalisé : nous faisons en sorte que vous donniez le meilleur jusqu'au jour J
          </Card>
        </div>
      </Section>

      {/* ---------- REJOINDRE EN COURS D'ANNÉE (cream) ---------- */}
      <Section tone="cream">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Vous nous rejoignez plus tard ?
          </p>
          <h2 className="text-3xl leading-tight text-navy md:text-4xl">
            Un parcours ajusté à votre niveau
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-navy/70">
            Certains khûbent sur les mathématiques, d'autres à cause de l'HGG ou de l'ESH. Vous n'avez besoin que d'une partie de notre accompagnement ? Discutons-en.
          </p>
        </div>
      </Section>

      {/* ---------- CTA (navy-deep) ---------- */}
      <Section tone="navy-deep">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            La suite
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            On construit votre{" "}
            <Highlight tone="navy">plan de rebond</Highlight> ensemble
          </h2>
          <p className="mt-4 text-lg text-cream/70">
            Quarante-cinq minutes pour partir de votre concours passé et
            viser l&apos;école que vous voulez vraiment.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Nous rencontrer
            </CTAButton>
            <CTAButton href="/temoignages" variant="ghost">
              Lire les témoignages
            </CTAButton>
          </div>
        </div>
      </Section>
    </>
  );
}
