
import { useState } from "react";

/* ─────────────────────────────────────────────
   DailyEnglishPreview — v4 (juin 2026)
   Format timeline en 3 étapes — calqué sur l'épreuve ELVi.
   Ordre = ordre de l'épreuve :
   1. Compréhension / synthèse → REFORMULATION (synonymes + verbes)
   2. Essai → VOCABULAIRE thématique (utile en essai)
   3. Thème (FR→EN) → GRAMMAIRE
   La civilisation n'est plus un bloc quotidien : elle devient
   un « grand concept » une fois par semaine (le weekend).
   Features :
   - Bloc reformulation : boîte à verbes + exercices de reformulation/synonymes
   - Header + barre de progression STICKY
   - Numérotation thème (2/4)
   - Annotations manuscrites du prof (Caveat, légèrement de travers, sans label)
   ────────────────────────────────────────────── */

/* ── Données d'exemple (un vrai Daily English en semaine) ── */

const EXAMPLE = {
  day: 42,
  date: "12 novembre",
  weekTheme: "US Political Institutions",
  themeProgress: { current: 2, total: 4 },

  // ── Bloc 1 : Reformulation / Synonymes (sert la compréhension & la synthèse) ──
  reformulation: {
    intro:
      "En compréhension et en synthèse, la règle d'or : ne jamais recopier le texte. On reformule tout avec ses propres mots — c'est exactement ce que le jury récompense.",
    verbBank: [
      { base: "to say / to think", better: ["to argue", "to contend", "to maintain", "to assert"] },
      { base: "to show", better: ["to demonstrate", "to illustrate", "to highlight", "to underscore"] },
      { base: "to criticise", better: ["to condemn", "to denounce", "to decry"] },
    ],
    exercises: [
      {
        prompt:
          'Reformulez sans recopier : "The Supreme Court has a lot of power over American politics."',
        answer:
          "The Supreme Court wields considerable / far-reaching influence over American political life.",
        hint: "a lot of power → considerable / substantial / far-reaching influence · has → wields / exerts.",
      },
      {
        prompt:
          'Trouvez deux synonymes du verbe souligné, puis remplacez "unfair" : "Critics say that gerrymandering is unfair."',
        answer:
          "say → contend / argue / maintain · unfair → inequitable / undemocratic.",
        hint: '"Say" est trop plat à l\'écrit : préférez un verbe d\'opinion argumenté.',
      },
      {
        prompt:
          'Reformulez : "More and more states are passing strict voting laws."',
        answer:
          "A growing number of states are enacting / introducing stringent voting legislation.",
        hint: "more and more → a growing number of · passing → enacting / introducing · strict → stringent / tough.",
      },
    ],
    profTip:
      "Au concours, un correcteur repère le copier-coller en une seconde. Entraînez-vous à dire chaque idée de deux façons : c'est ça qui fait grimper la note en compréhension.",
  },

  // ── Bloc 2 : Word of the day (vocabulaire thématique, utile en essai) ──
  word: {
    term: "Gerrymandering",
    pronunciation: "/ˈdʒɛriˌmændərɪŋ/",
    definition:
      "The practice of drawing electoral district boundaries to favour one political party over another.",
    example:
      "Critics argue that gerrymandering undermines the principle of fair representation in American democracy.",
    synonyms: ["redistricting manipulation", "electoral boundary rigging"],
    falseFriend: {
      fr: "découpage électoral",
      note: '"Découpage" alone doesn\'t convey the unfair intent. "Gerrymandering" is always pejorative — "redistricting" is the neutral term.',
    },
    profTip:
      "Le mot vient de Elbridge Gerry, gouverneur du Massachusetts en 1812, qui avait redécoupé les circonscriptions en forme de salamandre. Gerry + salamander = gerrymandering. Anecdote parfaite pour un essai.",
  },

  // ── Bloc 3 : Grammar drill (sert le thème FR→EN) ──
  grammar: {
    rule: "Present perfect vs. Simple past",
    explanation:
      "Use the present perfect (have/has + past participle) for actions with a connection to the present. Use the simple past for completed actions at a definite time in the past. In complex sentences, both tenses can coexist — choose based on each clause's time reference.",
    profTip:
      "Attention au piège classique du concours : dans une même phrase, le repère temporel peut changer entre la principale et la subordonnée. Lisez la phrase EN ENTIER avant de conjuguer.",
    exercises: [
      {
        prompt:
          'Although the Supreme Court ______ (overturn) Roe v. Wade in 2022, the debate over reproductive rights ______ (rage) ever since.',
        answer: "overturned … has raged",
        hint: '"In 2022" = definite past → simple past. "Ever since" = link to the present → present perfect.',
      },
      {
        prompt:
          "Biden ______ (sign) the Inflation Reduction Act after Congress ______ (pass) it by a narrow margin in August 2022.",
        answer: "signed … had passed",
        hint: "Both are finished actions; Congress passed it BEFORE Biden signed it → past perfect + simple past.",
      },
      {
        prompt:
          "Since the Founding Fathers ______ (draft) the Constitution, the Supreme Court ______ (become) far more powerful than they ever ______ (intend).",
        answer: "drafted … has become … intended",
        hint: '"Drafted" = completed historical act → simple past. "Has become" = result still true today → present perfect. "Intended" = their intention at the time → simple past.',
      },
      {
        prompt:
          "Many states ______ (already / adopt) stricter voter ID laws, even though federal courts ______ (strike down) similar provisions in the past.",
        answer: "have already adopted … struck down / have struck down",
        hint: '"Already" signals present perfect. "In the past" can work with either tense — both are accepted here.',
      },
    ],
  },
};

/* ── Composants internes ── */

function Toggle({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-sm font-medium text-orange-light hover:text-orange transition-colors cursor-pointer"
      >
        <span
          className={`inline-block transition-transform ${open ? "rotate-90" : ""}`}
        >
          ▸
        </span>
        {label}
      </button>
      {open && (
        <div className="mt-2 ml-5 text-sm leading-relaxed text-cream/80">
          {children}
        </div>
      )}
    </div>
  );
}

function ProfTip({ children, rotate = "-1.2deg" }: { children: React.ReactNode; rotate?: string }) {
  return (
    <div
      className="relative mt-2 -mr-3 ml-2 md:-mr-6 md:ml-4"
      style={{ transform: `rotate(${rotate})` }}
    >
      <p className="text-lg md:text-xl leading-snug text-orange-light/80 font-[family-name:var(--font-caveat)]">
        ✎ {children}
      </p>
    </div>
  );
}

/* ── Composant principal ── */

export function DailyEnglishPreview() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const markDone = (step: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(step);
      return next;
    });
    if (step < 2) setCurrentStep(step + 1);
  };

  const streak = 14; // Exemple

  const steps = [
    { label: "Reformulation", icon: "🔁" },
    { label: "Vocabulary", icon: "📝" },
    { label: "Grammar", icon: "🔤" },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      {/* ── Header STICKY : titre + progression ── */}
      <div className="sticky top-0 z-30 bg-navy-deep/95 backdrop-blur-md pb-4 pt-2 -mx-2 px-2">
        {/* Titre + streak */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Daily English · Jour {EXAMPLE.day}
            </p>
            <h3 className="mt-1 text-xl md:text-2xl font-[family-name:var(--font-playfair)]">
              {EXAMPLE.weekTheme}{" "}
              <span className="text-sm font-sans font-normal text-cream/40">
                {EXAMPLE.themeProgress.current}/{EXAMPLE.themeProgress.total}
              </span>
            </h3>
          </div>
          <div className="text-right flex-none ml-4">
            <span className="text-2xl">🔥</span>
            <p className="text-xs font-bold text-cream/70">{streak} jours</p>
          </div>
        </div>

        {/* Barre de progression + labels des étapes */}
        <div className="mt-3 flex gap-1.5">
          {steps.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                if (completedSteps.has(i) || i === currentStep) {
                  // Scroll vers l'étape correspondante
                  document
                    .getElementById(`step-${i}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className={`flex-1 cursor-pointer transition-all ${
                completedSteps.has(i) || i === currentStep
                  ? ""
                  : "opacity-40 cursor-default"
              }`}
            >
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  completedSteps.has(i)
                    ? "bg-emerald-500"
                    : i === currentStep
                      ? "bg-orange"
                      : "bg-cream/15"
                }`}
              />
              <p
                className={`mt-1.5 text-[10px] font-semibold uppercase tracking-wider ${
                  completedSteps.has(i)
                    ? "text-emerald-400"
                    : i === currentStep
                      ? "text-cream/80"
                      : "text-cream/30"
                }`}
              >
                {completedSteps.has(i) ? "✓" : s.icon} {s.label}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* ── Contenu des étapes ── */}
      <div className="space-y-8 mt-6">
        {/* ── Étape 1 : Reformulation / Synonymes ── */}
        <div
          id="step-0"
          className={`scroll-mt-36 rounded-2xl border p-6 transition-all ${
            currentStep === 0
              ? "border-orange/40 bg-cream/[0.04]"
              : completedSteps.has(0)
                ? "border-emerald-500/30 bg-emerald-500/[0.03]"
                : "border-cream/10 bg-cream/[0.02] opacity-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-bold transition-colors ${
                completedSteps.has(0)
                  ? "bg-emerald-500/20 text-emerald-400"
                  : currentStep === 0
                    ? "bg-orange text-navy"
                    : "bg-cream/10 text-cream/40"
              }`}
            >
              {completedSteps.has(0) ? "✓" : "🔁"}
            </span>
            <div>
              <span
                className={`text-sm font-semibold uppercase tracking-wide ${
                  currentStep === 0
                    ? "text-cream"
                    : completedSteps.has(0)
                      ? "text-cream/70"
                      : "text-cream/40"
                }`}
              >
                Étape 1 · Reformulation
              </span>
              <span className="ml-2 text-[10px] uppercase tracking-wider text-cream/40">
                Compréhension &amp; synthèse
              </span>
            </div>
          </div>

          {(currentStep === 0 || completedSteps.has(0)) && (
            <div className="mt-5 space-y-5">
              {/* Intro */}
              <p className="text-sm leading-relaxed text-cream/75">
                {EXAMPLE.reformulation.intro}
              </p>

              {/* Boîte à verbes */}
              <div className="rounded-xl bg-cream/[0.06] px-5 py-4 space-y-3">
                <p className="text-sm font-bold text-orange-light">
                  Boîte à verbes — varier son expression
                </p>
                {EXAMPLE.reformulation.verbBank.map((row) => (
                  <div key={row.base} className="flex flex-wrap items-center gap-2">
                    <span className="text-sm italic text-cream/60">
                      {row.base} →
                    </span>
                    {row.better.map((b) => (
                      <span
                        key={b}
                        className="rounded-full bg-cream/10 px-3 py-1 text-xs font-medium text-cream/80"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                ))}
              </div>

              {/* Exercices de reformulation */}
              <div className="space-y-4">
                {EXAMPLE.reformulation.exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-cream/10 px-5 py-4"
                  >
                    <p className="text-sm text-cream/90 leading-relaxed">
                      {i + 1}. {ex.prompt}
                    </p>
                    <Toggle label="Voir une reformulation modèle">
                      <p>
                        <strong className="text-emerald-400">{ex.answer}</strong>
                      </p>
                      <p className="mt-1 text-cream/60 italic">{ex.hint}</p>
                    </Toggle>
                  </div>
                ))}
              </div>

              {/* Tip du prof */}
              <ProfTip rotate="-1.3deg">{EXAMPLE.reformulation.profTip}</ProfTip>

              {!completedSteps.has(0) && (
                <button
                  onClick={() => markDone(0)}
                  className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-navy hover:bg-orange-light transition-colors cursor-pointer"
                >
                  J&apos;ai terminé cette étape →
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Étape 2 : Word of the Day (vocabulaire essai) ── */}
        <div
          id="step-1"
          className={`scroll-mt-36 rounded-2xl border p-6 transition-all ${
            currentStep === 1
              ? "border-orange/40 bg-cream/[0.04]"
              : completedSteps.has(1)
                ? "border-emerald-500/30 bg-emerald-500/[0.03]"
                : "border-cream/10 bg-cream/[0.02] opacity-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-bold transition-colors ${
                completedSteps.has(1)
                  ? "bg-emerald-500/20 text-emerald-400"
                  : currentStep === 1
                    ? "bg-orange text-navy"
                    : "bg-cream/10 text-cream/40"
              }`}
            >
              {completedSteps.has(1) ? "✓" : "📝"}
            </span>
            <div>
              <span
                className={`text-sm font-semibold uppercase tracking-wide ${
                  currentStep === 1
                    ? "text-cream"
                    : completedSteps.has(1)
                      ? "text-cream/70"
                      : "text-cream/40"
                }`}
              >
                Étape 2 · Vocabulary
              </span>
              <span className="ml-2 text-[10px] uppercase tracking-wider text-cream/40">
                Pour l&apos;essai
              </span>
            </div>
          </div>

          {(currentStep === 1 || completedSteps.has(1)) && (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl bg-cream/[0.06] px-5 py-4">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <h4 className="text-xl font-bold font-[family-name:var(--font-playfair)]">
                    {EXAMPLE.word.term}
                  </h4>
                  <span className="text-sm text-cream/50">
                    {EXAMPLE.word.pronunciation}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-cream/80">
                  {EXAMPLE.word.definition}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-cream/60 italic">
                  &ldquo;{EXAMPLE.word.example}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {EXAMPLE.word.synonyms.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-cream/10 px-3 py-1 text-xs font-medium text-cream/80"
                  >
                    ≈ {s}
                  </span>
                ))}
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-400">
                  ⚠ Faux-ami
                </p>
                <p className="mt-2 text-sm text-cream/80">
                  🇫🇷 <em>{EXAMPLE.word.falseFriend.fr}</em>
                </p>
                <p className="mt-1 text-sm text-cream/60">
                  {EXAMPLE.word.falseFriend.note}
                </p>
              </div>

              {/* Tip du prof */}
              <ProfTip rotate="0.8deg">{EXAMPLE.word.profTip}</ProfTip>

              {!completedSteps.has(1) && (
                <button
                  onClick={() => markDone(1)}
                  className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-navy hover:bg-orange-light transition-colors cursor-pointer"
                >
                  J&apos;ai terminé cette étape →
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── Étape 3 : Grammar Drill (sert le thème) ── */}
        <div
          id="step-2"
          className={`scroll-mt-36 rounded-2xl border p-6 transition-all ${
            currentStep === 2
              ? "border-orange/40 bg-cream/[0.04]"
              : completedSteps.has(2)
                ? "border-emerald-500/30 bg-emerald-500/[0.03]"
                : "border-cream/10 bg-cream/[0.02] opacity-50"
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-base font-bold transition-colors ${
                completedSteps.has(2)
                  ? "bg-emerald-500/20 text-emerald-400"
                  : currentStep === 2
                    ? "bg-orange text-navy"
                    : "bg-cream/10 text-cream/40"
              }`}
            >
              {completedSteps.has(2) ? "✓" : "🔤"}
            </span>
            <div>
              <span
                className={`text-sm font-semibold uppercase tracking-wide ${
                  currentStep === 2
                    ? "text-cream"
                    : completedSteps.has(2)
                      ? "text-cream/70"
                      : "text-cream/40"
                }`}
              >
                Étape 3 · Grammar
              </span>
              <span className="ml-2 text-[10px] uppercase tracking-wider text-cream/40">
                Pour le thème
              </span>
            </div>
          </div>

          {(currentStep === 2 || completedSteps.has(2)) && (
            <div className="mt-5 space-y-5">
              {/* Règle */}
              <div className="rounded-xl bg-cream/[0.06] px-5 py-4">
                <p className="text-sm font-bold text-orange-light">
                  {EXAMPLE.grammar.rule}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-cream/75">
                  {EXAMPLE.grammar.explanation}
                </p>
              </div>

              {/* Exercices */}
              <div className="space-y-4">
                {EXAMPLE.grammar.exercises.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-cream/10 px-5 py-4"
                  >
                    <p className="text-sm text-cream/90 leading-relaxed">
                      {i + 1}. {ex.prompt}
                    </p>
                    <Toggle label="Voir la correction">
                      <p>
                        <strong className="text-emerald-400">{ex.answer}</strong>
                      </p>
                      <p className="mt-1 text-cream/60 italic">{ex.hint}</p>
                    </Toggle>
                  </div>
                ))}
              </div>

              {/* Tip du prof */}
              <ProfTip rotate="-0.9deg">{EXAMPLE.grammar.profTip}</ProfTip>

              {!completedSteps.has(2) && (
                <button
                  onClick={() => markDone(2)}
                  className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-navy hover:bg-orange-light transition-colors cursor-pointer"
                >
                  J&apos;ai terminé · Daily complet 🎉
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Message de completion ── */}
      {completedSteps.size === 3 && (
        <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-6 text-center">
          <p className="text-2xl">🎉</p>
          <p className="mt-2 text-lg font-bold font-[family-name:var(--font-playfair)]">
            Daily English terminé
          </p>
          <p className="mt-1 text-sm text-cream/70">
            🔥 {streak + 1} jours consécutifs · Rendez-vous demain
          </p>
        </div>
      )}
    </div>
  );
}
