import { Link } from "react-router-dom";
import { Logo } from "@/components/ascension/Logo";

// REFONTE « Notre offre » : footer aligné sur la nav à 3 onglets
// + « Nous rencontrer ». Les anciennes URLs restent redirigées (308).
const NAV = [
  { href: "/qui-sommes-nous", label: "Qu'est-ce qu'Ascension ?" },
  { href: "/notre-offre", label: "Notre offre" },
  { href: "/admission", label: "Admission" },
  { href: "/nous-rencontrer", label: "Nous rencontrer" },
];

export function Footer() {
  return (
    <footer className="border-t border-cream/10 bg-navy-deep text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo variant="onDark" size="sm" />
          {/* Baseline = positionnement en 1 phrase, anti « offre qui tourne toute
              seule » : vrais profs WeiD + accompagnement humain. */}
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
            Prépa complémentaire en ligne pour la deuxième année ECG. Une formation
            du groupe WeiD.
          </p>
          <p className="mt-4 text-xs text-cream/40">
            {/* Rappel : Ascension est édité par la société WeiD (facturation Stripe). */}
            WeiD Education, établissement d'enseignement supérieur privé : une éducation académiquement ambitieuse, humainement respectueuse, socialement responsable.
          </p>
        </div>

        <div>
          <h4 className="font-display text-base">Navigation</h4>
          <ul className="mt-4 space-y-2 text-sm text-cream/70">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link to={item.href} className="hover:text-cream">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-display text-base">Contact</h4>
          <ul className="mt-4 space-y-2 text-sm text-cream/70">
            <li>
              <a href="mailto:contact@weid.one" className="hover:text-cream">
                contact@weid.one
              </a>
            </li>
            <li>
              <a href="tel:+33756846757" className="hover:text-cream">
                +33 7 56 84 67 57
              </a>
            </li>
            <li>67 avenue Raymond Poincaré, 75116 Paris</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-6 py-6 text-xs text-cream/50">
          <span>© {new Date().getFullYear()} WeiD Ascension — WEID SAS, établissement d'enseignement supérieur privé.</span>
          <Link
            to="/mentions-legales"
            className="underline-offset-4 hover:text-cream hover:underline"
          >
            Mentions légales
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            to="/politique-de-confidentialite"
            className="underline-offset-4 hover:text-cream hover:underline"
          >
            Politique de confidentialité
          </Link>
        </div>
      </div>
    </footer>
  );
}
