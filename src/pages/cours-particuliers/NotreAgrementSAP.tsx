import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Phone, MapPin, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SAP_INFO } from "@/data/sapInfo";
import { useDocumentHead } from '@/hooks/useDocumentHead';

const NAVY = "#1a2744";
const ORANGE = "#c87533";
const BEIGE = "#f8f6f1";

const cadreLegal = [
  {
    titre: "Art. L.7232-1-1 du Code du travail",
    texte:
      "Régit la déclaration des organismes exerçant une activité de services à la personne. WeiD Mentorat est enregistrée auprès de la DDETS de Paris.",
  },
  {
    titre: "Art. 199 sexdecies du CGI",
    texte:
      "Ouvre droit à un crédit d'impôt égal à 50 % des sommes versées pour des prestations à domicile, dans la limite des plafonds annuels en vigueur.",
  },
  {
    titre: "Décret n° 2016-750 du 6 juin 2016",
    texte:
      "Fixe la liste des activités relevant du secteur des services à la personne, dont le soutien scolaire et les cours à domicile.",
  },
  {
    titre: "RGPD — Règlement (UE) 2016/679",
    texte:
      "Encadre la collecte et le traitement des données personnelles des familles, salariés et bénéficiaires des prestations.",
  },
];

export default function NotreAgrementSAP() {
  useDocumentHead({
    title: 'Notre agrément Service à la Personne (SAP) | WeiD Cours Particuliers',
    description: 'Justificatif officiel de notre déclaration Service à la Personne auprès des services de l\'État. Numéro de déclaration, cadre légal et droit au crédit d\'impôt de 50 %.',
    canonicalUrl: 'https://weid.education/cours-particuliers/notre-agrement-sap',
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* HERO */}
      <section className="relative pt-32 pb-16 text-white" style={{ backgroundColor: NAVY }}>
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <ShieldCheck className="w-12 h-12 mx-auto mb-6" style={{ color: ORANGE }} />
            <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4">
              Notre déclaration SAP
            </h1>
            <p className="text-white/80 max-w-2xl mx-auto">
              Justificatif officiel de notre enregistrement auprès des services
              de l'État pour l'activité de services à la personne.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CARTE PRINCIPALE */}
      <section className="py-16" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-3xl p-8 md:p-12 shadow-xl"
          >
            <p className="text-xs uppercase tracking-wider font-semibold text-gray-500 text-center mb-3">
              Numéro de déclaration
            </p>
            <p
              className="font-mono font-bold text-4xl md:text-5xl text-center mb-10"
              style={{ color: ORANGE }}
            >
              {SAP_INFO.declarationNumber}
            </p>

            <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
              <Field label="Raison sociale" value={SAP_INFO.raisonSociale} />
              <Field label="Forme juridique" value={SAP_INFO.formeJuridique} />
              <Field label="SIRET" value={SAP_INFO.siret} mono />
              <Field label="SIREN" value={SAP_INFO.siren} mono />
              <Field label="RCS" value={SAP_INFO.rcs} />
              <Field label="Code NAF" value={`${SAP_INFO.codeNaf} — ${SAP_INFO.codeNafLibelle}`} />
              <Field label="TVA intracommunautaire" value={SAP_INFO.tvaIntracom} mono />
              <Field label="Date d'immatriculation" value={SAP_INFO.dateImmatriculation} />
              <Field
                label="Adresse"
                value={`${SAP_INFO.adresse}, ${SAP_INFO.codePostal} ${SAP_INFO.ville}`}
                wide
              />
              <Field label="Autorité de déclaration" value={SAP_INFO.ddets} wide />
            </div>

            <div className="mt-10 pt-8 border-t border-gray-200">
              <p
                className="text-xs uppercase tracking-wider font-semibold mb-4"
                style={{ color: NAVY }}
              >
                Activités couvertes par la déclaration
              </p>
              <ul className="space-y-2">
                {SAP_INFO.activitesCouvertes.map((a) => (
                  <li key={a} className="flex items-center gap-3 text-sm text-gray-700">
                    <FileText className="w-4 h-4 flex-shrink-0" style={{ color: ORANGE }} />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CADRE LÉGAL */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-12">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Cadre légal
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {cadreLegal.map((c) => (
              <div
                key={c.titre}
                className="rounded-2xl p-6 border-l-4"
                style={{ backgroundColor: BEIGE, borderColor: ORANGE }}
              >
                <h3 className="font-serif font-bold mb-2" style={{ color: NAVY }}>
                  {c.titre}
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">{c.texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EXCLUSIVITÉ */}
      <section className="py-16">
        <div className="container mx-auto px-6 max-w-4xl">
          <div
            className="rounded-3xl p-8 md:p-10 text-white"
            style={{ backgroundColor: NAVY }}
          >
            <p
              className="text-xs uppercase tracking-wider font-semibold mb-3"
              style={{ color: ORANGE }}
            >
              Article L.7232-1-2 du Code du travail
            </p>
            <h3 className="font-serif text-2xl font-bold mb-4">
              Une entité dédiée à l'activité SAP
            </h3>
            <p className="text-white/85 leading-relaxed">
              L'agrément SAP impose une condition d'exclusivité d'activité.
              C'est pourquoi nos cours particuliers à domicile sont portés par{" "}
              <strong>{SAP_INFO.raisonSociale}</strong>, entité juridique
              distincte de WeiD Education. Cette séparation garantit la
              conformité du dispositif et la pleine éligibilité au crédit
              d'impôt pour nos clients.
            </p>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="py-16" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="text-center mb-10">
            <h2
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              Nous contacter
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            <ContactCard icon={Mail} label="Email" value={SAP_INFO.email} href={`mailto:${SAP_INFO.email}`} />
            <ContactCard icon={Phone} label="Téléphone" value={SAP_INFO.telephone} href={`tel:${SAP_INFO.telephone.replace(/\s/g, "")}`} />
            <ContactCard
              icon={MapPin}
              label="Adresse"
              value={`${SAP_INFO.adresse}, ${SAP_INFO.codePostal} ${SAP_INFO.ville}`}
            />
          </div>
          <p className="text-xs text-gray-600 text-center mt-8 leading-relaxed max-w-2xl mx-auto">
            Conformément à l'article L.612-1 du Code de la consommation, en cas
            de litige, le client peut recourir gratuitement au service de
            médiation de la consommation.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/cgv-cours-particuliers">
              <Button
                size="lg"
                className="text-white"
                style={{ backgroundColor: NAVY }}
              >
                Consulter les CGV
              </Button>
            </Link>
            <Link to="/mentions-legales">
              <Button size="lg" variant="outline">
                Mentions légales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Field({
  label,
  value,
  mono = false,
  wide = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs uppercase tracking-wider font-semibold text-gray-500 mb-1">
        {label}
      </p>
      <p className={`text-gray-900 ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

function ContactCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <div className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition h-full">
      <Icon className="w-6 h-6 mx-auto mb-3" style={{ color: ORANGE }} />
      <p className="text-xs uppercase tracking-wider font-semibold text-gray-500 mb-2">
        {label}
      </p>
      <p className="text-sm font-medium" style={{ color: NAVY }}>
        {value}
      </p>
    </div>
  );
  return href ? <a href={href}>{content}</a> : content;
}
