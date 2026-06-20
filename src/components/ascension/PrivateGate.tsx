import { useState, type FormEvent, type ReactNode } from "react";
import { Logo } from "@/components/ascension/Logo";

/*
  LANCEMENT PRIVÉ — porte d'entrée du site Ascension (version Lovable / Vite).

  L'ancien site Next.js protégeait l'accès côté SERVEUR (`src/proxy.ts`,
  authentification HTTP « Basic »). Sur un hébergement Lovable, le site est une
  application statique servie au navigateur : il n'y a pas de serveur pour
  exiger un mot de passe AVANT d'envoyer la page. La protection se fait donc
  côté navigateur : tant que le bon mot de passe n'est pas saisi, on n'affiche
  que cet écran ; le reste du site n'est pas monté.

  ⚠️ Honnêteté technique : c'est un filtre de CONFIDENTIALITÉ (décourager les
  curieux pendant la phase privée), pas un coffre-fort. Le code de la page est
  téléchargeable, donc un visiteur très motivé pourrait contourner la porte. La
  vraie protection « anti-référencement » est le `noindex, nofollow` dans
  index.html : Google ne listera pas le site. Pour un secret fort, il faudrait
  une protection côté serveur (option payante Lovable, ou rester sur Vercel).

  ───────────────────────────────────────────────────────────────────────────
  POUR OUVRIR LE SITE AU PUBLIC (plus tard) : retirer <PrivateGate> dans
  src/App.tsx (et le `noindex` dans index.html). Rien d'autre n'en dépend.
  ───────────────────────────────────────────────────────────────────────────

  Mot de passe : « Ascension2026 » par défaut, surchargeable au déploiement via
  la variable d'environnement Vite VITE_GATE_PASSWORD (sans toucher au code).
*/

const PASSWORD = import.meta.env.VITE_GATE_PASSWORD ?? "Ascension2026";
const STORAGE_KEY = "asc-access";

export function PrivateGate({ children }: { children: ReactNode }) {
  // État initial calculé tout de suite (pas d'useEffect) → aucun « flash » de
  // l'écran de mot de passe quand l'accès est déjà accordé.
  // En développement local (`npm run dev`), la porte est désactivée, comme
  // l'ancien proxy l'était sous `next dev`.
  const [authorized, setAuthorized] = useState<boolean>(
    () => import.meta.env.DEV || sessionStorage.getItem(STORAGE_KEY) === "ok",
  );
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  if (authorized) return <>{children}</>;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value === PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, "ok");
      setAuthorized(true);
    } else {
      setError(true);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-cream">
      <div className="w-full max-w-sm text-center">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <h1 className="mt-8 font-display text-2xl text-cream">Accès privé</h1>
        <p className="mt-2 text-sm text-cream/70">
          Ce site est en accès restreint pendant sa phase de lancement. Entrez
          le mot de passe qui vous a été communiqué.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <input
            type="password"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(false);
            }}
            autoFocus
            aria-label="Mot de passe"
            placeholder="Mot de passe"
            className="w-full rounded-lg border border-cream/20 bg-navy-deep px-4 py-3 text-center text-cream placeholder:text-cream/40 outline-none focus:border-orange-light"
          />
          {error && (
            <p className="text-sm text-orange-light">
              Mot de passe incorrect. Réessayez.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-lg bg-orange px-4 py-3 font-medium text-navy transition-colors hover:bg-orange-light"
          >
            Entrer
          </button>
        </form>
      </div>
    </div>
  );
}
