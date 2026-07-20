import { motion } from 'framer-motion';
import { Scale, Building2, Mail, Globe, Phone } from 'lucide-react';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const MentionsLegales = () => {
  useDocumentHead({
    title: 'Mentions légales | WeiD Education',
    description: 'Informations légales du site weid.education : éditeur WeiD Education SAS, directeur de publication, hébergement et propriété intellectuelle.',
    canonicalUrl: 'https://weid.education/mentions-legales',
    noindex: true,
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Scale className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Mentions légales
            </h1>
            <p className="text-lg text-foreground/70">
              Informations légales relatives au site weid.education
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto space-y-12">
            {/* Éditeur */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Building2 className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Éditeur du site</h2>
              </div>
              <div className="bg-card border border-border rounded-xl p-6 space-y-3">
                <p className="text-foreground/80">
                  <strong>WEID SAS (nom commercial : WeiD Education)</strong>
                </p>
                <p className="text-foreground/70">
                  Établissement d'enseignement supérieur privé
                </p>
                <p className="text-foreground/70">
                  Société par Actions Simplifiée (SAS)
                </p>
                <p className="text-foreground/70">
                  Date de création : 8 juin 2022
                </p>
                <p className="text-foreground/70">
                  SIREN : 914 277 355
                </p>
                <p className="text-foreground/70">
                  SIRET : 914 277 355 00048
                </p>
                <p className="text-foreground/70">
                  RCS Paris B 914 277 355
                </p>
                <p className="text-foreground/70">
                  N° TVA intracommunautaire : FR34 914 277 355
                </p>
                <p className="text-foreground/70">
                  Code NAF : 8542Z – Enseignement supérieur
                </p>
                <p className="text-foreground/70">
                  Numéro UAI : 0756414P
                </p>
                <div className="pt-4 border-t border-border space-y-2">
                  <p className="text-foreground/70 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" />
                    contact@weid.one
                  </p>
                  <p className="text-foreground/70 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" />
                    +33 (0) 7 56 84 67 57
                  </p>
                  <p className="text-foreground/70 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-primary" />
                    67, avenue Raymond Poincaré, 75116 Paris
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Directeur de publication */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Directeur de la publication</h2>
              <div className="bg-card border border-border rounded-xl p-6">
                <p className="text-foreground/80">
                  <strong>David Colle</strong>, Président de WeiD Education
                </p>
              </div>
            </motion.div>

            {/* Hébergeur */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Hébergement</h2>
              <div className="bg-card border border-border rounded-xl p-6 space-y-2">
                <p className="text-foreground/80">
                  <strong>Lovable Labs Incorporated</strong>
                </p>
                <p className="text-foreground/70">
                  Représentant en Europe : Lovable Labs AB, Regeringsgatan 25, 111 53 Stockholm, Suède
                </p>
                <p className="text-foreground/70">
                  Site web : lovable.dev
                </p>
              </div>
            </motion.div>

            {/* Propriété intellectuelle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Propriété intellectuelle</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  L'ensemble des contenus présents sur le site weid.education (textes, images, vidéos, logos, graphismes, etc.) sont protégés par les dispositions du Code de la Propriété Intellectuelle.
                </p>
                <p>
                  Toute reproduction, représentation, modification, publication, adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable de WeiD Education.
                </p>
                <p>
                  Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il contient sera considérée comme constitutive d'une contrefaçon et poursuivie conformément aux dispositions des articles L.335-2 et suivants du Code de Propriété Intellectuelle.
                </p>
              </div>
            </motion.div>

            {/* Limitation de responsabilité */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Limitation de responsabilité</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  WeiD Education s'efforce d'assurer au mieux de ses possibilités l'exactitude et la mise à jour des informations diffusées sur ce site, dont elle se réserve le droit de corriger, à tout moment et sans préavis, le contenu.
                </p>
                <p>
                  Toutefois, WeiD Education ne peut garantir l'exactitude, la précision ou l'exhaustivité des informations mises à disposition sur ce site.
                </p>
                <p>
                  En conséquence, WeiD Education décline toute responsabilité pour toute imprécision, inexactitude ou omission portant sur des informations disponibles sur ce site.
                </p>
              </div>
            </motion.div>

            {/* Droit applicable */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Droit applicable</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  Le présent site et les présentes mentions légales sont soumis au droit français. En cas de litige, et après échec de toute tentative de recherche d'une solution amiable, les tribunaux français seront seuls compétents pour connaître de ce litige.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MentionsLegales;
