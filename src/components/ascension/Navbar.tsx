import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { Logo } from "@/components/ascension/Logo";

// REFONTE « Notre offre » : 3 onglets, chacun à sous-pages (PAGE D'APERÇU /
// hub + MENU DÉROULANT, consigne Bénédicte). Retour accueil = clic logo. Les
// 2 CTA permanents ("Nous rencontrer" crème + "Espace éducatif" bordeaux)
// vivent ici, partout.
//   1) « Qu'est-ce qu'Ascension ? » (ex « Qui sommes-nous ») = histoire,
//      équipe, et désormais les témoignages (l'onglet Témoignages disparaît).
//   2) « Notre offre » (nouveau, remplace « Le programme ») = accompagnement,
//      matières, résultats.
//   3) « Admission ».
type NavItem = {
  href: string;
  label: string;
  children?: { href: string; label: string }[];
};

const NAV: NavItem[] = [
  {
    href: "/qui-sommes-nous",
    label: "Qu'est-ce qu'Ascension ?",
    children: [
      { href: "/qui-sommes-nous/vision-pedagogique", label: "Notre vision pédagogique" },
      { href: "/qui-sommes-nous/equipe-pedagogique", label: "L'équipe pédagogique" },
      { href: "/qui-sommes-nous/partenariats", label: "Partenariats" },
    ],
  },
  {
    href: "/notre-offre",
    label: "Notre offre",
    children: [
      { href: "/notre-offre/accompagnement", label: "L'accompagnement Ascension" },
      { href: "/notre-offre/matieres", label: "Les matières" },
      { href: "/notre-offre/resultats", label: "Les résultats" },
    ],
  },
  {
    href: "/admission",
    label: "Admission",
    children: [
      { href: "/admission/je-suis-carre", label: "Je suis carré" },
      { href: "/admission/je-suis-cube", label: "Je suis khûbe" },
      { href: "/admission/processus-admission", label: "Comment nous rejoindre" },
    ],
  },
];

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="h-2.5 w-2.5 transition-transform duration-200 group-hover:rotate-180"
      fill="none"
    >
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const pathname = useLocation().pathname;
  const [open, setOpen] = useState(false);

  // Un onglet est "actif" si on est sur son hub OU sur l'une de ses sous-pages.
  const isParentActive = (item: NavItem) =>
    pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-cream/10 bg-navy/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3"
          onClick={() => setOpen(false)}
        >
          <Logo variant="onDark" size="md" />
        </Link>

        {/* Liens desktop (avec menus déroulants) + 2 CTA permanents */}
        <div className="hidden items-center gap-5 lg:flex">
          {NAV.map((item) => {
            const active = isParentActive(item);
            return (
              <div key={item.href} className="group relative">
                <Link
                  to={item.href}
                  className={`flex items-center gap-1.5 text-sm transition-colors hover:text-cream ${
                    active ? "text-cream" : "text-cream/70"
                  }`}
                >
                  {item.label}
                  {item.children && <Chevron />}
                </Link>

                {/* Menu déroulant : pt-3 = pont invisible pour ne pas se fermer
                    en glissant le curseur du libellé vers le panneau. */}
                {item.children && (
                  <div className="pointer-events-none absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                    <div className="min-w-[15rem] rounded-xl border border-cream/10 bg-navy-deep p-2 shadow-2xl ring-1 ring-black/20">
                      {item.children.map((child) => {
                        const childActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            to={child.href}
                            className={`block whitespace-nowrap rounded-lg px-4 py-2.5 text-sm transition-colors ${
                              childActive
                                ? "bg-cream/10 text-cream"
                                : "text-cream/70 hover:bg-cream/5 hover:text-cream"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <Link
            to="/nous-rencontrer"
            className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-cream-dark"
          >
            Nous rencontrer
          </Link>
          <Link
            to="/connexion"
            className="inline-flex items-center gap-1.5 rounded-full bg-bordeaux px-4 py-2 text-sm font-semibold text-cream transition-colors hover:bg-bordeaux-light"
          >
            Espace éducatif
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          aria-label="Ouvrir le menu"
          aria-expanded={open}
          className="lg:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="block h-0.5 w-6 bg-cream" />
          <span className="mt-1.5 block h-0.5 w-6 bg-cream" />
          <span className="mt-1.5 block h-0.5 w-6 bg-cream" />
        </button>
      </nav>

      {/* Menu mobile déroulant : chaque onglet + ses sous-pages en retrait */}
      {open && (
        <div className="border-t border-cream/10 lg:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1 px-6 py-4">
            {NAV.map((item) => (
              <div key={item.href} className="py-1">
                <Link
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-2 text-sm font-semibold ${
                    isParentActive(item) ? "bg-cream/10 text-cream" : "text-cream"
                  }`}
                >
                  {item.label}
                </Link>
                {item.children && (
                  <div className="mt-1 flex flex-col gap-0.5 border-l border-cream/10 pl-3">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        to={child.href}
                        onClick={() => setOpen(false)}
                        className={`rounded-lg px-3 py-2 text-sm ${
                          pathname === child.href
                            ? "bg-cream/10 text-cream"
                            : "text-cream/70"
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link
              to="/nous-rencontrer"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-full bg-cream px-5 py-2 text-center text-sm font-semibold text-navy"
            >
              Nous rencontrer
            </Link>
            <Link
              to="/connexion"
              onClick={() => setOpen(false)}
              className="rounded-full bg-bordeaux px-5 py-2 text-center text-sm font-semibold text-cream"
            >
              Accéder à l&apos;espace éducatif →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
