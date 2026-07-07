
/*
  Formulaire « Recevoir la brochure » d'Ascension.
  À l'envoi : (1) on enregistre le lead dans le CRM WeiD via la fonction
  `send-brochure` (voir src/lib/brochure.ts) — CRM confirmé fonctionnel (8/6).
  L'appel reste en BEST EFFORT : un éventuel échec (ex. coupure réseau) ne doit
  pas priver le visiteur de sa brochure. (2) On lui propose aussitôt le PDF
  transitoire en téléchargement direct depuis notre site (BROCHURE_PDF) : il est
  servi par Ascension, pas par l'email du CRM, donc toujours disponible.
  Champs volontairement courts (moins de friction = plus de conversions) :
  prénom, nom, email, téléphone, et le profil Carré / Cube — la segmentation
  qui structure tout le parcours Ascension, donc précieuse côté CRM.
  Aucune librairie : useState + fetch.
*/

import { useState } from "react";
import { requestBrochure, type Profil } from "@/lib/ascension/brochure";
import { trackAscensionLead } from "@/lib/ascension/tracking";

// PDF brochure transitoire servi statiquement (public/apercu/…).
const BROCHURE_PDF = "/ascension/apercu/brochure-ascension.pdf";

type Status = "idle" | "loading" | "success" | "error";

const EMPTY = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  profil: "" as Profil,
  message: "",
};

const inputCls =
  "mt-1 w-full rounded-lg border border-navy/15 bg-white px-4 py-2.5 text-navy outline-none transition-colors focus:border-orange";

const profils: { value: Exclude<Profil, "">; label: string; hint: string }[] = [
  { value: "carre", label: "Je suis carré", hint: "Première tentative" },
  { value: "cube", label: "Je suis khûbe", hint: "Je retente le concours" },
];

export function BrochureForm() {
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.email || !form.phone || !form.profil) {
      setError("Merci de renseigner prénom, nom, email, téléphone et votre profil.");
      setStatus("error");
      return;
    }
    if (!consent) {
      setError("Merci d'accepter de recevoir le programme par email.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      await requestBrochure({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        profil: form.profil,
        comments: form.message,
      });
    } catch (err) {
      // BEST EFFORT : le PDF est servi par notre site, donc un échec CRM
      // (ex. coupure réseau) ne doit pas bloquer le visiteur. On journalise
      // — en cas d'échec, ce lead-là ne serait pas enregistré, mais le
      // visiteur garde sa brochure.
      console.error("[brochure] CRM (best effort) :", err);
    }
    // Conversion Meta : le formulaire est complété, quel que soit le sort de
    // l'appel CRM (même logique best effort que ci-dessus).
    trackAscensionLead("brochure");
    setStatus("success");
  }

  if (status === "success") {
    return (
      <div className="mt-6 rounded-2xl border border-orange/20 bg-white/70 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange/10 text-2xl text-orange-deep">
          &#10003;
        </div>
        <h3 className="mt-4 text-xl">Votre programme est prêt</h3>
        <p className="mt-2 text-sm leading-relaxed text-navy/70">
          Téléchargez-le ci-dessous.
        </p>
        <a
          href={BROCHURE_PDF}
          download
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
        >
          Télécharger le programme (PDF)
        </a>
        <div className="mt-6 rounded-xl border border-orange/25 bg-orange/[0.06] p-4 text-left">
          <p className="text-base font-semibold text-navy">
            Envoyez votre plan par mail
          </p>
          <p className="mt-1 text-sm leading-relaxed text-navy/75">
            Vous allez recevoir un email de notre équipe. Répondez-y en joignant
            votre{" "}
            <strong className="font-semibold text-navy">
              plan de travail d&apos;une semaine
            </strong>{" "}
            — nous vous dirons, concrètement, ce que nous améliorerions.
          </p>
        </div>
        <p className="mt-4">
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY);
              setConsent(false);
              setStatus("idle");
            }}
            className="text-sm font-semibold text-orange-deep underline underline-offset-4 hover:text-orange"
          >
            Faire une autre demande
          </button>
        </p>
      </div>
    );
  }

  const disabled = status === "loading";

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium">
            Prénom
          </label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            value={form.firstName}
            onChange={update("firstName")}
            className={inputCls}
            placeholder="Votre prénom"
          />
        </div>
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium">
            Nom
          </label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            value={form.lastName}
            onChange={update("lastName")}
            className={inputCls}
            placeholder="Votre nom"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            className={inputCls}
            placeholder="vous@exemple.com"
          />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium">
            Téléphone
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={update("phone")}
            className={inputCls}
            placeholder="06 12 34 56 78"
          />
        </div>
      </div>

      <div>
        <span className="block text-sm font-medium">Vous êtes</span>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {profils.map((p) => {
            const active = form.profil === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setForm((f) => ({ ...f, profil: p.value }))}
                aria-pressed={active}
                className={`rounded-lg border px-4 py-3 text-left transition-colors ${
                  active
                    ? "border-orange bg-orange/[0.06]"
                    : "border-navy/15 bg-white hover:border-orange/40"
                }`}
              >
                <span className="block text-sm font-semibold text-navy">{p.label}</span>
                <span className="block text-xs text-navy/55">{p.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium">
          Votre message <span className="text-navy/45">(facultatif)</span>
        </label>
        <textarea
          id="message"
          rows={3}
          value={form.message}
          onChange={update("message")}
          className={inputCls}
          placeholder="Une question, une précision sur votre situation…"
        />
      </div>

      <label className="flex items-start gap-3 text-xs leading-relaxed text-navy/65">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 flex-none accent-orange"
        />
        <span>
          J&apos;accepte que WeiD utilise ces informations pour m&apos;envoyer le
          programme et me recontacter au sujet d&apos;Ascension. Désinscription
          possible à tout moment. Vos données sont traitées conformément à notre{" "}
          <a
            href="/politique-de-confidentialite"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-orange-deep underline underline-offset-2 hover:text-orange"
          >
            politique de confidentialité
          </a>
          .
        </span>
      </label>

      {status === "error" && error && (
        <p className="text-sm text-orange-deep" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={disabled}
        className="w-full rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {disabled ? "Envoi en cours…" : "Recevoir le programme"}
      </button>
    </form>
  );
}
