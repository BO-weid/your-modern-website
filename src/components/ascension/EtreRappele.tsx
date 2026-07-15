
/*
  « Être rappelé » — page « Comment nous rejoindre ».
  Carte-pont (entre « se rencontrer en visio » et « construire votre parcours »)
  qui ouvre une fenêtre de demande de rappel. À l'envoi, le lead est enregistré
  dans le CRM WeiD via requestCallback (voir src/lib/brochure.ts).

  Différence avec la brochure : ici il n'y a PAS de PDF de repli. Si l'appel CRM
  échoue, on n'avale pas l'erreur — on affiche un message + un lien direct vers
  la prise de rendez-vous (/nous-rencontrer) pour ne pas perdre le contact.

  Aucune librairie : useState + dialog maison (fermeture Escape + clic backdrop,
  verrou du scroll). Champs courts pour limiter la friction.
*/

import { useEffect, useState } from "react";
import { requestCallback, type Profil } from "@/lib/ascension/brochure";
import { trackAscensionLead } from "@/lib/ascension/tracking";

type Status = "idle" | "loading" | "success" | "error";

const EMPTY = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  profil: "" as Profil,
  preferredTime: "",
};

const inputCls =
  "mt-1 w-full rounded-lg border border-navy/15 bg-white px-4 py-2.5 text-navy outline-none transition-colors focus:border-orange";

const profils: { value: Exclude<Profil, "">; label: string }[] = [
  { value: "carre", label: "Carré" },
  { value: "cube", label: "Khûbe" },
];

export function EtreRappele() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // Fermeture à la touche Échap + verrou du scroll de la page quand la fenêtre
  // est ouverte.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close() {
    setOpen(false);
    // Réinitialise après un court délai (le temps de la transition de fermeture)
    setTimeout(() => {
      setForm(EMPTY);
      setConsent(false);
      setStatus("idle");
      setError("");
    }, 200);
  }

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.firstName || !form.lastName || !form.phone) {
      setError("Merci d'indiquer au minimum votre prénom, votre nom et votre téléphone.");
      setStatus("error");
      return;
    }
    if (!form.email) {
      setError("Merci d'indiquer un email pour que nous puissions vous recontacter.");
      setStatus("error");
      return;
    }
    if (!consent) {
      setError("Merci d'accepter d'être recontacté au sujet d'Ascension.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      await requestCallback({
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        email: form.email,
        profil: form.profil,
        preferredTime: form.preferredTime,
      });
      // Conversion Meta : demande de rappel aboutie.
      trackAscensionLead("rappel");
      setStatus("success");
    } catch {
      setError(
        "L'envoi n'a pas abouti. Réessayez dans un instant, ou prenez directement rendez-vous.",
      );
      setStatus("error");
    }
  }

  const disabled = status === "loading";

  return (
    <>
      {/* Carte-pont : alternative à la visio, entre les deux temps */}
      <div className="rounded-2xl border border-dashed border-orange/35 bg-orange/[0.05] p-6 text-center">
        <p className="text-sm font-semibold text-navy">
          Vous préférez qu&apos;on vous appelle ?
        </p>
        <p className="mt-1 text-xs leading-relaxed text-navy/60">
          Laissez-nous votre numéro, on vous rappelle pour en parler de vive
          voix.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
          </svg>
          Être rappelé
        </button>
      </div>

      {/* Fenêtre de demande de rappel */}
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-navy-deep/70 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rappel-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div className="relative my-auto w-full max-w-md rounded-2xl bg-cream p-6 text-navy shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-navy/50 transition-colors hover:bg-navy/5 hover:text-navy"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>

            {status === "success" ? (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange/10 text-2xl text-orange">
                  &#10003;
                </div>
                <h3 id="rappel-title" className="mt-4 font-display text-xl">
                  On vous rappelle très vite
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/70">
                  Merci ! Un membre de l&apos;équipe vous appelle au{" "}
                  <span className="font-semibold text-navy">{form.phone}</span>.
                  Vous recevez aussi notre programme par email.
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="mt-6 inline-flex items-center justify-center rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-deep">
                  Être rappelé
                </p>
                <h3 id="rappel-title" className="mt-1 font-display text-2xl">
                  Laissez-nous votre numéro
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-navy/65">
                  On vous rappelle pour faire connaissance et répondre à vos
                  questions. Sans engagement.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="r-firstName" className="block text-sm font-medium">
                        Prénom
                      </label>
                      <input
                        id="r-firstName"
                        type="text"
                        autoComplete="given-name"
                        value={form.firstName}
                        onChange={update("firstName")}
                        className={inputCls}
                        placeholder="Votre prénom"
                      />
                    </div>
                    <div>
                      <label htmlFor="r-lastName" className="block text-sm font-medium">
                        Nom
                      </label>
                      <input
                        id="r-lastName"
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
                      <label htmlFor="r-phone" className="block text-sm font-medium">
                        Téléphone
                      </label>
                      <input
                        id="r-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={update("phone")}
                        className={inputCls}
                        placeholder="06 12 34 56 78"
                      />
                    </div>
                    <div>
                      <label htmlFor="r-email" className="block text-sm font-medium">
                        Email
                      </label>
                      <input
                        id="r-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={update("email")}
                        className={inputCls}
                        placeholder="vous@exemple.com"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-sm font-medium">
                      Vous êtes <span className="text-navy/45">(facultatif)</span>
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-3">
                      {profils.map((p) => {
                        const active = form.profil === p.value;
                        return (
                          <button
                            key={p.value}
                            type="button"
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                profil: active ? "" : p.value,
                              }))
                            }
                            aria-pressed={active}
                            className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${
                              active
                                ? "border-orange bg-orange/[0.06] text-navy"
                                : "border-navy/15 bg-white text-navy/80 hover:border-orange/40"
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="r-time" className="block text-sm font-medium">
                      Quand vous appeler ?{" "}
                      <span className="text-navy/45">(facultatif)</span>
                    </label>
                    <input
                      id="r-time"
                      type="text"
                      value={form.preferredTime}
                      onChange={update("preferredTime")}
                      className={inputCls}
                      placeholder="Ex. en semaine après 18h"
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
                      J&apos;accepte que WeiD utilise ces informations pour me
                      recontacter au sujet d&apos;Ascension. Vos données sont
                      traitées conformément à notre{" "}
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
                      {error}{" "}
                      <a
                        href="/nous-rencontrer"
                        className="font-semibold underline underline-offset-2"
                      >
                        Prendre rendez-vous
                      </a>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={disabled}
                    className="w-full rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {disabled ? "Envoi en cours…" : "Je veux être rappelé"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
