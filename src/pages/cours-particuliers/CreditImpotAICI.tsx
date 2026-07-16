import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle2, XCircle, BadgeEuro, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SAP_INFO, PRICING } from "@/data/sapInfo";
import { useDocumentHead } from '@/hooks/useDocumentHead';

const NAVY = "#1a2744";
const ORANGE = "#c87533";
const BEIGE = "#f8f6f1";

const eligibles = [
  "Domicile situé en France",
  "Cours dispensés au domicile du bénéficiaire",
  "WeiD Mentorat seul déclarant SAP du contrat",
  "Vous ne percevez pas l'APA ni la PCH pour cette prestation",
];

const nonEligibles = [
  "Cours dispensés en visioconférence",
  "Cours collectifs hors du domicile",
  "Cours dispensés dans nos locaux",
  "Bénéficiaires de l'APA ou de la PCH pour cette prestation",
];

const faq = [
  {
    q: "Qu'est-ce que l'avance immédiate de crédit d'impôt (AICI) ?",
    a: "C'est un dispositif URSSAF qui déduit en temps réel les 50 % de crédit d'impôt sur votre prélèvement mensuel. Vous ne payez que la moitié du coût brut, dès le premier mois.",
  },
  {
    q: "Dois-je faire une démarche fiscale particulière ?",
    a: "Non. Une fois l'AICI activée, l'URSSAF transmet automatiquement les montants déclarés à l'administration fiscale. Vous retrouvez les sommes pré-remplies sur votre déclaration de revenus.",
  },
  {
    q: "Quel est le plafond annuel de crédit d'impôt ?",
    a: `Le plafond de dépenses ouvrant droit au crédit d'impôt est de ${PRICING.plafondAnnuelBase} € par an, majoré de ${PRICING.plafondMajorationParEnfant} € par enfant à charge, dans la limite de ${PRICING.plafondAnnuelMax} €. Le crédit d'impôt maximal est donc de 7 500 € par an.`,
  },
  {
    q: "Et si je n'ai pas d'impôt à payer ?",
    a: "Le crédit d'impôt vous est versé même si vous n'êtes pas imposable : il s'agit d'un crédit, et non d'une réduction d'impôt.",
  },
  {
    q: "Puis-je cumuler avec d'autres aides ?",
    a: "Le crédit d'impôt SAP n'est pas cumulable avec l'APA ou la PCH pour les mêmes heures de prestation. Pour le reste, il s'applique normalement.",
  },
];

export default function CreditImpotAICI() {
  useDocumentHead({
    title: 'Crédit d\'impôt immédiat sur les cours particuliers | WeiD Cours Particuliers',
    description: 'L\'avance immédiate de crédit d\'impôt (AICI) via l\'URSSAF réduit de 50 % le prix de vos cours particuliers à domicile, dès le premier euro. Fonctionnement, éligibilité et plafonds.',
    canonicalUrl: 'https://weid.education/cours-particuliers/credit-impot',
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* HERO */}
      <section
        className="relative pt-32 pb-20 text-white"
        style={{ backgroundColor: NAVY }}
      >
        <div className="container mx-auto px-6 max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ backgroundColor: `${ORANGE}1a`, color: ORANGE }}
            >
              <BadgeEuro className="w-4 h-4" />
              Article 199 sexdecies du CGI
            </span>
            <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight mb-6">
              Crédit d'impôt immédiat :{" "}
              <span style={{ color: ORANGE }}>comment ça marche ?</span>
            </h1>
            <p className="text-lg text-white/80 max-w-3xl leading-relaxed">
              L'avance immédiate de crédit d'impôt (AICI), opérée par l'URSSAF,
              transforme un avantage fiscal différé en réduction de prix
              instantanée sur vos cours particuliers à domicile.
            </p>
          </motion.div>
        </div>
      </section>

      {/* AVANT / APRÈS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Avant / Après l'AICI
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl p-8 bg-gray-100">
              <p className="text-xs uppercase font-semibold text-gray-500 mb-4">
                Sans avance immédiate
              </p>
              <ul className="space-y-3">
                {[
                  "Paiement intégral du tarif brut",
                  "Déclaration aux impôts en mai N+1",
                  "Remboursement en deux temps (acompte + solde)",
                  "Avance de trésorerie de 12 à 18 mois",
                ].map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <XCircle className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
            <div
              className="rounded-2xl p-8 text-white"
              style={{ backgroundColor: ORANGE }}
            >
              <p className="text-xs uppercase font-semibold text-white/80 mb-4">
                Avec l'AICI
              </p>
              <ul className="space-y-3">
                {[
                  "Vous ne payez que 50 % du tarif brut",
                  "Aucune démarche fiscale supplémentaire",
                  "Crédit d'impôt déduit en temps réel",
                  "Trésorerie préservée dès le premier mois",
                ].map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* EXEMPLE */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-10 rounded-2xl p-8 text-white text-center"
            style={{ backgroundColor: NAVY }}
          >
            <p className="text-xs uppercase font-semibold text-white/70 mb-3">
              Exemple chiffré
            </p>
            <p className="font-serif text-2xl md:text-3xl font-bold leading-relaxed">
              2 h / semaine à 80 € ={" "}
              <span style={{ color: ORANGE }}>640 € brut</span> / mois
              <br />
              soit <span style={{ color: ORANGE }}>320 € net</span> après crédit
              d'impôt
            </p>
          </motion.div>
        </div>
      </section>

      {/* ÉLIGIBILITÉ */}
      <section className="py-20" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Conditions d'éligibilité
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-7 border-l-4 border-emerald-500">
              <h3 className="font-serif text-lg font-bold text-emerald-700 mb-4">
                Vous êtes éligible si…
              </h3>
              <ul className="space-y-3">
                {eligibles.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-7 border-l-4 border-red-500">
              <h3 className="font-serif text-lg font-bold text-red-700 mb-4">
                Vous n'êtes pas éligible si…
              </h3>
              <ul className="space-y-3">
                {nonEligibles.map((it) => (
                  <li key={it} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PLAFONDS */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Plafonds annuels
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { label: "Plafond de base", value: `${PRICING.plafondAnnuelBase} €` },
              {
                label: "Majoration par enfant",
                value: `+${PRICING.plafondMajorationParEnfant} €`,
              },
              { label: "Plafond maximal", value: `${PRICING.plafondAnnuelMax} €` },
              { label: "Crédit d'impôt max", value: "7 500 € / an" },
            ].map((p) => (
              <div
                key={p.label}
                className="rounded-2xl p-6 text-center"
                style={{ backgroundColor: BEIGE }}
              >
                <p
                  className="font-serif text-3xl font-bold mb-2"
                  style={{ color: ORANGE }}
                >
                  {p.value}
                </p>
                <p className="text-xs text-gray-600 uppercase tracking-wider">
                  {p.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-3xl">
          <div className="text-center mb-10">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Questions fréquentes
            </h2>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {faq.map((item, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="bg-white rounded-xl border-none px-5"
              >
                <AccordionTrigger className="text-left font-semibold hover:no-underline" style={{ color: NAVY }}>
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-gray-700 leading-relaxed">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* MENTIONS LÉGALES */}
      <section className="py-12 bg-white border-t border-gray-200">
        <div className="container mx-auto px-6 max-w-4xl text-center text-xs text-gray-600 leading-relaxed">
          Information à caractère général issue de l'article 199 sexdecies du
          Code général des impôts. Les conditions d'éligibilité, montants et
          plafonds peuvent évoluer. Service porté par {SAP_INFO.raisonSociale}{" "}
          ({SAP_INFO.formeJuridique}), déclaré {SAP_INFO.declarationNumber}{" "}
          auprès de la {SAP_INFO.ddets}.
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 text-white" style={{ backgroundColor: NAVY }}>
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6">
            Prêt à activer votre crédit d'impôt immédiat ?
          </h2>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/cours-particuliers/demande-de-devis">
              <Button size="lg" className="text-white" style={{ backgroundColor: ORANGE }}>
                Demander un devis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/cours-particuliers">
              <Button size="lg" variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white">
                Retour à la présentation
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
