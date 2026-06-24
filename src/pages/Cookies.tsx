import { motion } from 'framer-motion';
import { Cookie, Settings, BarChart3, Target, Info } from 'lucide-react';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const Cookies = () => {
  useDocumentHead({
    title: 'Politique de cookies | WeiD Education',
    description: 'Découvrez comment WeiD Education utilise les cookies sur son site : cookies essentiels, de mesure d\'audience et de ciblage, et comment gérer vos préférences.',
    canonicalUrl: 'https://weid.education/cookies',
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
              <Cookie className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Politique de cookies
            </h1>
            <p className="text-lg text-foreground/70">
              Comment nous utilisons les cookies sur notre site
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
              <div className="flex items-center gap-3 mb-4">
                <Info className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-serif font-bold text-foreground">Qu'est-ce qu'un cookie ?</h2>
              </div>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  Un cookie est un petit fichier texte déposé sur votre terminal (ordinateur, tablette, smartphone) lors de la visite d'un site web. Il permet au site de mémoriser des informations sur votre visite, comme votre langue préférée et d'autres paramètres, facilitant ainsi votre prochaine visite.
                </p>
              </div>
            </motion.div>

            {/* Types de cookies */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Types de cookies utilisés</h2>
              
              <div className="space-y-4">
                {/* Cookies essentiels */}
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Settings className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Cookies essentiels</h3>
                      <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded">Obligatoires</span>
                    </div>
                  </div>
                  <p className="text-foreground/70 text-sm">
                    Ces cookies sont nécessaires au fonctionnement du site. Ils vous permettent d'utiliser les principales fonctionnalités du site (par exemple, l'accès à votre compte). Sans ces cookies, vous ne pourriez pas utiliser le site normalement.
                  </p>
                  <div className="mt-4 bg-secondary/50 rounded-lg p-3">
                    <p className="text-foreground/60 text-xs">
                      <strong>Exemples :</strong> cookies de session, cookies d'authentification, cookies de préférences de langue
                    </p>
                  </div>
                </div>

                {/* Cookies analytiques */}
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Cookies analytiques</h3>
                      <span className="text-xs text-foreground/50 bg-secondary px-2 py-0.5 rounded">Optionnels</span>
                    </div>
                  </div>
                  <p className="text-foreground/70 text-sm">
                    Ces cookies nous permettent de mesurer l'audience de notre site, de comprendre comment les visiteurs l'utilisent et d'améliorer son fonctionnement. Ils nous aident à identifier les pages les plus populaires et à analyser le parcours des visiteurs.
                  </p>
                  <div className="mt-4 bg-secondary/50 rounded-lg p-3">
                    <p className="text-foreground/60 text-xs">
                      <strong>Exemples :</strong> Google Analytics, statistiques de pages vues
                    </p>
                  </div>
                </div>

                {/* Cookies marketing */}
                <div className="bg-card border border-border rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Target className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">Cookies marketing</h3>
                      <span className="text-xs text-foreground/50 bg-secondary px-2 py-0.5 rounded">Optionnels</span>
                    </div>
                  </div>
                  <p className="text-foreground/70 text-sm">
                    Ces cookies sont utilisés pour suivre les visiteurs sur les sites web. Leur objectif est d'afficher des publicités pertinentes et engageantes pour l'utilisateur et donc plus intéressantes pour les éditeurs et les annonceurs tiers.
                  </p>
                  <div className="mt-4 bg-secondary/50 rounded-lg p-3">
                    <p className="text-foreground/60 text-xs">
                      <strong>Exemples :</strong> Facebook Pixel, Google Ads, LinkedIn Insight
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Gestion des cookies */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Gestion de vos préférences</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  Vous pouvez à tout moment modifier vos préférences en matière de cookies. Plusieurs options s'offrent à vous :
                </p>
              </div>
              <div className="mt-6 space-y-4">
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="font-semibold text-foreground mb-2">Via votre navigateur</h3>
                  <p className="text-foreground/70 text-sm">
                    La plupart des navigateurs vous permettent de gérer les cookies. Vous pouvez configurer votre navigateur pour refuser les cookies ou pour vous alerter lorsqu'un cookie est envoyé.
                  </p>
                </div>
                <div className="bg-card border border-border rounded-xl p-5">
                  <h3 className="font-semibold text-foreground mb-2">Liens utiles pour gérer les cookies</h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Google Chrome
                      </a>
                    </li>
                    <li>
                      <a href="https://support.mozilla.org/fr/kb/cookies-informations-sites-enregistrent" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Mozilla Firefox
                      </a>
                    </li>
                    <li>
                      <a href="https://support.apple.com/fr-fr/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Safari
                      </a>
                    </li>
                    <li>
                      <a href="https://support.microsoft.com/fr-fr/microsoft-edge/supprimer-les-cookies-dans-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Microsoft Edge
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>

            {/* Durée de conservation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Durée de conservation</h2>
              <div className="bg-card border border-border rounded-xl p-6">
                <p className="text-foreground/80">
                  Les cookies ont une durée de vie maximale de <strong>13 mois</strong> conformément aux recommandations de la CNIL. Au-delà de cette période, votre consentement sera à nouveau sollicité.
                </p>
              </div>
            </motion.div>

            {/* Mise à jour */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Mise à jour de cette politique</h2>
              <div className="prose prose-lg text-foreground/80">
                <p>
                  Cette politique de cookies peut être mise à jour périodiquement. Nous vous invitons à la consulter régulièrement. La date de dernière mise à jour est indiquée ci-dessous.
                </p>
                <p className="text-foreground/60 text-sm">
                  Dernière mise à jour : Janvier 2026
                </p>
              </div>
            </motion.div>

            {/* Contact */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                <h2 className="text-xl font-serif font-bold text-foreground mb-3">Des questions ?</h2>
                <p className="text-foreground/80">
                  Pour toute question concernant notre utilisation des cookies, vous pouvez nous contacter à l'adresse : <a href="mailto:contact@weid.one" className="text-primary hover:underline">contact@weid.one</a>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Cookies;
