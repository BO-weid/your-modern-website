import { motion } from 'framer-motion';
import { Shield, Database, Lock, Eye, UserCheck, Mail } from 'lucide-react';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const PolitiqueConfidentialite = () => {
  useDocumentHead({
    title: 'Politique de confidentialité | WeiD Education',
    description: 'Comment WeiD Education collecte, utilise et protège vos données personnelles, conformément au RGPD. Vos droits et nos engagements en matière de confidentialité.',
    canonicalUrl: 'https://weid.education/politique-confidentialite',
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
              <Shield className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Politique de confidentialité
            </h1>
            <p className="text-lg text-foreground/70">
              Protection de vos données personnelles
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto space-y-12">
            {/* Introduction */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="prose prose-lg text-foreground/80">
                <p>
                  WeiD Education s'engage à protéger la vie privée des utilisateurs de son site internet. Cette politique de confidentialité décrit la manière dont nous collectons, utilisons et protégeons vos données personnelles, conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés.
                </p>
              </div>
            </motion.div>

            {/* Responsable du traitement */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <UserCheck className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Responsable du traitement</h2>
              </div>
              <div className="bg-card border border-border rounded-xl p-6">
                <p className="text-foreground/80">
                  Le responsable du traitement des données personnelles est <strong>WEID SAS (WeiD Education), établissement d'enseignement supérieur privé</strong>, 67 avenue Raymond Poincaré, 75116 Paris.
                </p>
              </div>
            </motion.div>

            {/* Données collectées */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Données collectées</h2>
              </div>
              <div className="prose prose-lg text-foreground/80">
                <p>Nous collectons les données suivantes :</p>
                <ul>
                  <li><strong>Données d'identification</strong> : nom, prénom, adresse email, numéro de téléphone</li>
                  <li><strong>Données relatives à la scolarité</strong> : établissement d'origine, classe, spécialités</li>
                  <li><strong>Données de navigation</strong> : adresse IP, cookies, pages visitées</li>
                  <li><strong>Données de candidature</strong> : CV, lettre de motivation, bulletins scolaires</li>
                </ul>
              </div>
            </motion.div>

            {/* Finalités */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Eye className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Finalités du traitement</h2>
              </div>
              <div className="prose prose-lg text-foreground/80">
                <p>Vos données sont utilisées pour :</p>
                <ul>
                  <li>Répondre à vos demandes d'information</li>
                  <li>Traiter les candidatures aux formations</li>
                  <li>Envoyer des communications relatives à nos formations</li>
                  <li>Améliorer notre site et nos services</li>
                  <li>Établir des statistiques de fréquentation</li>
                </ul>
              </div>
            </motion.div>

            {/* Base légale */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Base légale</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>Le traitement de vos données repose sur :</p>
                <ul>
                  <li><strong>Votre consentement</strong> pour l'envoi de communications commerciales</li>
                  <li><strong>L'exécution d'un contrat</strong> ou de mesures précontractuelles pour le traitement des candidatures</li>
                  <li><strong>Notre intérêt légitime</strong> pour l'amélioration de nos services</li>
                </ul>
              </div>
            </motion.div>

            {/* Durée de conservation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Durée de conservation</h2>
              <div className="bg-card border border-border rounded-xl p-6 space-y-3">
                <p className="text-foreground/80">
                  <strong>Données de prospects</strong> : 3 ans à compter du dernier contact
                </p>
                <p className="text-foreground/80">
                  <strong>Données de candidature</strong> : 2 ans après la fin du processus de candidature
                </p>
                <p className="text-foreground/80">
                  <strong>Données d'étudiants</strong> : durée de la scolarité + 10 ans pour archivage
                </p>
              </div>
            </motion.div>

            {/* Sécurité */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Lock className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Sécurité des données</h2>
              </div>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données contre tout accès non autorisé, toute modification, divulgation ou destruction.
                </p>
                <p>
                  Nos systèmes utilisent des protocoles de chiffrement SSL/TLS et nos serveurs sont hébergés dans des centres de données sécurisés au sein de l'Union Européenne.
                </p>
              </div>
            </motion.div>

            {/* Droits */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Vos droits</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>Conformément au RGPD, vous disposez des droits suivants :</p>
                <ul>
                  <li><strong>Droit d'accès</strong> : obtenir une copie de vos données</li>
                  <li><strong>Droit de rectification</strong> : corriger vos données inexactes</li>
                  <li><strong>Droit à l'effacement</strong> : demander la suppression de vos données</li>
                  <li><strong>Droit à la limitation</strong> : limiter le traitement de vos données</li>
                  <li><strong>Droit à la portabilité</strong> : recevoir vos données dans un format structuré</li>
                  <li><strong>Droit d'opposition</strong> : vous opposer au traitement de vos données</li>
                </ul>
              </div>
            </motion.div>

            {/* Contact */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.8 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <Mail className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Nous contacter</h2>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                <p className="text-foreground/80 mb-4">
                  Pour exercer vos droits ou pour toute question concernant le traitement de vos données, vous pouvez nous contacter :
                </p>
                <p className="text-foreground/80">
                  <strong>Email</strong> : dpo@weid.education
                </p>
                <p className="text-foreground/80">
                  <strong>Courrier</strong> : WeiD Education - Protection des données, 67 avenue Raymond Poincaré, 75116 Paris
                </p>
                <p className="text-foreground/70 mt-4 text-sm">
                  Vous pouvez également introduire une réclamation auprès de la CNIL (www.cnil.fr).
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PolitiqueConfidentialite;
