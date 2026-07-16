import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SAP_INFO } from "@/data/sapInfo";
import { useDocumentHead } from '@/hooks/useDocumentHead';

const NAVY = "#1a2744";

export default function CGVCoursParticuliers() {
  useDocumentHead({
    title: 'CGV — Cours particuliers | WeiD Education',
    description: 'Conditions Générales de Vente des prestations de cours particuliers à domicile de WeiD Education : modalités, tarifs, crédit d\'impôt, résiliation et droit applicable.',
    canonicalUrl: 'https://weid.education/cgv-cours-particuliers',
    noindex: true,
  });

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <section className="pt-32 pb-16">
        <div className="container mx-auto px-6 max-w-3xl">
          <header className="mb-10 border-b border-gray-200 pb-6">
            <p className="text-xs uppercase tracking-wider font-semibold text-gray-500 mb-2">
              Conditions Générales de Vente
            </p>
            <h1
              className="font-serif text-3xl md:text-4xl font-bold"
              style={{ color: NAVY }}
            >
              CGV — Cours particuliers
            </h1>
            <p className="text-sm text-gray-500 mt-3">
              Dernière mise à jour : {new Date().toLocaleDateString("fr-FR", { year: "numeric", month: "long" })}
            </p>
          </header>

          <article className="prose prose-sm max-w-none prose-headings:font-serif prose-headings:text-[#1a2744] prose-strong:text-[#1a2744]">
            <h2>1. Préambule</h2>
            <p>
              Les présentes Conditions Générales de Vente (ci-après « CGV »)
              régissent l'ensemble des prestations de cours particuliers à
              domicile proposées par <strong>{SAP_INFO.raisonSociale}</strong>,{" "}
              {SAP_INFO.formeJuridique}, immatriculée sous le SIRET{" "}
              {SAP_INFO.siret}, dont le siège social est situé{" "}
              {SAP_INFO.adresse}, {SAP_INFO.codePostal} {SAP_INFO.ville}.
              {SAP_INFO.raisonSociale} est déclarée comme organisme de services
              à la personne sous le numéro <strong>{SAP_INFO.declarationNumber}</strong>{" "}
              auprès de la {SAP_INFO.ddets}.
            </p>

            <h2>2. Objet</h2>
            <p>
              Les présentes CGV ont pour objet de définir les conditions dans
              lesquelles {SAP_INFO.raisonSociale} intervient en{" "}
              <strong>mode mandataire</strong> pour le compte du Client. Dans
              ce cadre, le Client est juridiquement l'employeur du
              professeur intervenant ; {SAP_INFO.raisonSociale} agit comme
              mandataire pour identifier l'intervenant, formaliser le contrat
              de travail et assurer la gestion administrative et sociale.
            </p>

            <h2>3. Prestations</h2>
            <p>
              {SAP_INFO.raisonSociale} fournit les prestations suivantes :
            </p>
            <ul>
              <li>Identification et présentation d'un professeur correspondant aux besoins exprimés ;</li>
              <li>Établissement d'un devis personnalisé et d'un contrat de mandat ;</li>
              <li>
                Rédaction du contrat de travail en mode CESU+ entre le Client et
                le professeur ;
              </li>
              <li>Édition mensuelle des bulletins de paie ;</li>
              <li>
                Déclaration des heures travaillées et du salaire auprès de
                l'URSSAF via l'API Tierce Déclaration CESU.
              </li>
            </ul>
            <p>
              Les cours dispensés au domicile du bénéficiaire ouvrent droit au
              crédit d'impôt prévu par l'article 199 sexdecies du Code général
              des impôts.
            </p>

            <h2>4. Formation du contrat</h2>
            <p>
              Le contrat est formé à la signature conjointe par le Client du
              devis, du contrat de mandat et du contrat de travail. La signature
              vaut acceptation pleine et entière des présentes CGV.
            </p>

            <h2>5. Prix</h2>
            <p>
              Les sommes facturées au Client comprennent :
            </p>
            <ul>
              <li>
                La <strong>rémunération du professeur</strong> (salaire brut
                + cotisations sociales employeur), calculée en fonction du
                niveau d'intervenant et du nombre d'heures effectuées ;
              </li>
              <li>
                Les <strong>honoraires de mandat</strong> de{" "}
                {SAP_INFO.raisonSociale}, couvrant la gestion administrative et
                sociale.
              </li>
            </ul>
            <p>
              Le détail des montants est précisé dans le devis remis avant
              signature.
            </p>

            <h2>6. Avance immédiate de crédit d'impôt (AICI)</h2>
            <p>
              Le Client peut bénéficier de l'avance immédiate de crédit
              d'impôt opérée par l'URSSAF, qui déduit en temps réel 50 % des
              sommes éligibles. L'activation de l'AICI nécessite l'adhésion
              du Client au service via la plateforme URSSAF.
            </p>

            <h2>7. Paiement</h2>
            <p>
              Le paiement s'effectue mensuellement à terme échu, par
              prélèvement automatique opéré par l'URSSAF (en cas d'activation
              de l'AICI) ou par {SAP_INFO.raisonSociale} sur la base des heures
              effectivement réalisées et déclarées.
            </p>

            <h2>8. Droit de rétractation</h2>
            <p>
              Conformément à l'article L.221-18 du Code de la consommation, le
              Client dispose d'un <strong>délai de 14 jours</strong> à compter
              de la signature du contrat pour exercer son droit de
              rétractation, sans avoir à motiver sa décision. La rétractation
              s'effectue par tout moyen écrit (courrier, email).
            </p>

            <h2>9. Durée et résiliation</h2>
            <p>
              Le contrat est conclu pour une durée indéterminée. Le Client,
              en sa qualité d'employeur, peut mettre fin au contrat de
              travail dans les conditions prévues par la convention
              collective nationale des salariés du particulier employeur. Le
              contrat de mandat avec {SAP_INFO.raisonSociale} peut être
              résilié à tout moment par chacune des parties, moyennant un
              préavis raisonnable.
            </p>

            <h2>10. Obligations des parties</h2>
            <p>
              Le Client s'engage à fournir un environnement de travail
              conforme à la réglementation, à régler ponctuellement les
              sommes dues et à respecter les obligations liées à sa qualité
              d'employeur. {SAP_INFO.raisonSociale} s'engage à exécuter sa
              mission de mandataire avec diligence, et à veiller à la qualité
              de l'intervenant proposé.
            </p>

            <h2>11. Responsabilité</h2>
            <p>
              En mode mandataire, le Client est juridiquement l'employeur du
              professeur. La responsabilité de {SAP_INFO.raisonSociale} est
              limitée à la bonne exécution de son mandat de gestion. Les
              prestations pédagogiques relèvent de la responsabilité directe
              du professeur, salarié du Client.
            </p>

            <h2>12. Données personnelles (RGPD)</h2>
            <p>
              Les données collectées dans le cadre des présentes sont
              traitées par {SAP_INFO.raisonSociale} en qualité de responsable
              de traitement, conformément au Règlement (UE) 2016/679.
              Le Client dispose d'un droit d'accès, de rectification,
              d'effacement, de limitation et d'opposition, qu'il peut exercer
              à l'adresse <a href={`mailto:${SAP_INFO.email}`}>{SAP_INFO.email}</a>.
            </p>

            <h2>13. Médiation de la consommation</h2>
            <p>
              Conformément aux articles L.611-1 et suivants du Code de la
              consommation, le Client peut, en cas de litige non résolu à
              l'amiable, recourir gratuitement au service de médiation de la
              consommation dont relève {SAP_INFO.raisonSociale}. Les
              coordonnées du médiateur sont communiquées au Client sur simple
              demande à <a href={`mailto:${SAP_INFO.email}`}>{SAP_INFO.email}</a>.
            </p>
          </article>
        </div>
      </section>
      <Footer />
    </div>
  );
}
