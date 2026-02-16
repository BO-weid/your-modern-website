

## Plan : Intégration CRM publicitaire, statistiques de campagne et page de conversion Meta

### 1. Catégorie "Publicité" dans le CRM

Actuellement, les leads issus des landing pages sont enregistrés avec `interaction_type: "brochure"` et `form_source: "landing_page_<slug>"`. On va exploiter le champ `form_source` pour identifier les leads publicitaires.

**Modifications :**

- **`src/pages/admin/AdminCRM.tsx`** : Ajouter un onglet/tab "Publicité" dans le CRM qui filtre les interactions dont le `form_source` commence par `landing_page_`. Cet onglet affichera les leads regroupés par campagne (slug de landing page) avec les infos UTM.

- **`src/pages/admin/AdminBrochures.tsx`** : Ajouter un filtre par source (site web / publicité) pour que les leads landing page apparaissent aussi dans la section Brochures avec un badge "Publicité".

- **`src/components/admin/AdminLayout.tsx`** : Ajouter une entrée "Publicité" dans le menu latéral pointant vers `/admin/publicite`.

### 2. Statistiques de campagne par landing page

Créer une vue dédiée accessible depuis la page admin des landing pages. Un bouton "Voir les stats" sur chaque ligne ouvrira une page/modale de statistiques.

**Nouvelle page : `src/pages/admin/AdminLandingPageStats.tsx`**

Cette page affichera pour une landing page donnée :
- **Visites** : Nombre de page views (via `analytics_events` filtrées sur `page_path = /lp/<slug>`)
- **Conversions** : Nombre d'interactions `brochure` avec `form_source = landing_page_<slug>`
- **Taux de conversion** : Conversions / Visites
- **Répartition UTM** : Tableau des sources, mediums, campagnes
- **Timeline** : Graphique d'évolution dans le temps (recharts)
- **Liste des leads** : Tableau des contacts générés

**Modifications :**

- **`src/pages/admin/AdminLandingPages.tsx`** : Ajouter un bouton "Stats" (icone BarChart) sur chaque ligne du tableau, qui navigue vers `/admin/landing-pages/<id>/stats`.
- **`src/App.tsx`** : Ajouter la route `/admin/landing-pages/:id/stats`.
- **Tracking des visites** : Ajouter un `analytics_event` de type `page_view` dans `LandingPage.tsx` pour enregistrer chaque visite.

### 3. Page de confirmation / conversion Meta

Après la soumission du formulaire sur une landing page, rediriger l'utilisateur vers une page de confirmation dédiée `/lp/<slug>/merci` qui :
- Affiche un message de confirmation personnalisé
- Déclenche l'événement de conversion Meta Pixel (`Lead` ou `CompleteRegistration`)
- Déclenche l'événement Google Ads si configuré
- Propose le lien de téléchargement de la brochure

**Nouveaux fichiers :**

- **`src/pages/LandingPageThankYou.tsx`** : Page de confirmation qui charge les infos de la landing page depuis la BDD, injecte le pixel Meta et déclenche les événements de conversion.

**Modifications :**

- **`src/App.tsx`** : Ajouter la route `/lp/:slug/merci`.
- **`src/components/landing/LandingBrochureForm.tsx`** : Après soumission réussie, rediriger vers `/lp/<slug>/merci` au lieu d'afficher le message de succès inline. Les événements de conversion seront déclenchés sur la page de remerciement.

---

### Détails techniques

#### Fichiers créés :
1. `src/pages/admin/AdminLandingPageStats.tsx` -- Vue statistiques dédiée par campagne
2. `src/pages/LandingPageThankYou.tsx` -- Page de conversion Meta

#### Fichiers modifiés :
1. `src/App.tsx` -- 2 nouvelles routes
2. `src/pages/admin/AdminLandingPages.tsx` -- Bouton stats sur chaque ligne
3. `src/pages/admin/AdminCRM.tsx` -- Onglet "Publicité"
4. `src/pages/admin/AdminBrochures.tsx` -- Filtre source pub
5. `src/components/admin/AdminLayout.tsx` -- Entrée menu "Publicité"
6. `src/components/landing/LandingBrochureForm.tsx` -- Redirection vers page merci
7. `src/pages/LandingPage.tsx` -- Tracking page_view dans analytics_events

#### Tracking des visites (analytics_events) :
```text
INSERT analytics_events:
  event_type = 'page_view'
  page_path = '/lp/prepa-scientifique'
  metadata = { slug, utm_source, utm_medium, utm_campaign }
```

#### Page de confirmation `/lp/:slug/merci` :
```text
1. Charge landing_page par slug
2. Injecte Meta Pixel (meme code que LandingPixelTracker)
3. Declenche fbq('track', 'Lead') au chargement
4. Declenche gtag('event', 'conversion', ...) au chargement
5. Affiche message + lien brochure
```

#### Statistiques de campagne :
```text
Visites   = COUNT(analytics_events WHERE page_path = '/lp/<slug>')
Leads     = COUNT(interactions WHERE form_source = 'landing_page_<slug>')
Taux conv = Leads / Visites * 100
```

