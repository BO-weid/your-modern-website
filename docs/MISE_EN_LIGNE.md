# Guide de mise en ligne - WeiD Education

## ✅ Éléments déjà configurés

- [x] Bandeau de consentement cookies RGPD
- [x] Pages légales (Mentions légales, Politique de confidentialité, Cookies)
- [x] Sitemap.xml (48 URLs)
- [x] Robots.txt
- [x] Meta tags SEO dans index.html
- [x] Canonical URL
- [x] Open Graph tags
- [x] Favicon

---

## 🔴 Actions requises avant mise en ligne

### 1. Compléter les mentions légales

Ouvrir `/mentions-legales` et remplacer les `[À COMPLÉTER]` par :
- Capital social
- Numéro RCS Paris
- N° TVA intracommunautaire
- Numéro SIRET
- Numéro de téléphone

### 2. Configurer Google Analytics 4

1. Créer une propriété GA4 : https://analytics.google.com/
2. Récupérer l'ID de mesure (format: G-XXXXXXXXXX)
3. Dans Lovable, ajouter la variable d'environnement :
   ```
   VITE_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
   ```

### 3. Configurer Meta Pixel (Facebook)

1. Créer un pixel : https://business.facebook.com/events_manager
2. Récupérer l'ID du pixel (format: 123456789012345)
3. Dans Lovable, ajouter la variable d'environnement :
   ```
   VITE_META_PIXEL_ID=123456789012345
   ```

### 4. Créer l'image Open Graph

Créer une image `og-image.jpg` de **1200x630 pixels** et la placer dans `/public/`

L'image doit représenter la marque WeiD et sera utilisée lors des partages sur les réseaux sociaux.

---

## 📦 Sauvegarde WordPress

Avant de basculer le DNS :

1. **Exporter la base de données**
   - Via phpMyAdmin : Exporter → Format SQL
   - Ou via plugin (UpdraftPlus, All-in-One WP Migration)

2. **Télécharger les fichiers**
   - Tout le dossier `/wp-content/`
   - Le fichier `wp-config.php`
   - Le fichier `.htaccess`

3. **Option : Garder WordPress accessible**
   - Migrer vers un sous-domaine : `archive.weid.education`
   - Ajouter une protection par mot de passe

---

## 🌐 Configuration du domaine

### Dans Lovable

1. Aller dans **Settings → Custom Domains**
2. Ajouter `weid.education`
3. Copier les enregistrements DNS fournis

### Chez votre registrar

Ajouter les enregistrements DNS fournis par Lovable (généralement un CNAME ou A record).

**Propagation DNS** : Peut prendre 24-48h

---

## 🔍 Post-lancement

### Google Search Console

1. Ajouter la propriété : https://search.google.com/search-console
2. Vérifier la propriété (via DNS ou fichier HTML)
3. Soumettre le sitemap : `https://weid.education/sitemap.xml`

### Redirections 301

Si des URLs ont changé entre WordPress et le nouveau site, configurer des redirections pour éviter les erreurs 404.

### Tests finaux

- [ ] Test sur mobile (iPhone, Android)
- [ ] Test sur différents navigateurs (Chrome, Safari, Firefox, Edge)
- [ ] Google PageSpeed Insights : https://pagespeed.web.dev/
- [ ] Test des formulaires (contact, candidature, JPO, brochure)

---

## 📊 Suivi des conversions

Une fois GA4 et Meta Pixel configurés, vous pourrez :

- Suivre les pages vues
- Mesurer les conversions (formulaires soumis)
- Créer des audiences pour le remarketing
- Analyser le parcours utilisateur

---

## 📞 Support

Pour toute question technique : contact@lovable.dev
