

## Analytics avancees : tracking complet et tableau de bord enrichi

### Contexte actuel

Aujourd'hui, seuls deux types d'evenements sont enregistres dans la table `analytics_events` :
- Les pages 404 (696 evenements)
- Les vues de landing pages (18 evenements)

Il n'y a **aucun tracking general** des pages visitees par les utilisateurs du site public. Le tableau de bord Analytics affiche donc des donnees tres limitees.

### Ce qui va etre mis en place

#### A. Tracking automatique cote visiteur

Un composant global `AnalyticsTracker` sera ajoute dans `App.tsx`. Il enregistrera automatiquement, pour chaque visiteur :

- **Chaque page visitee** (page_path, referrer, timestamp)
- **Le temps passe sur chaque page** (enregistre au moment ou le visiteur quitte la page)
- **Les clics sur les boutons et liens importants** (CTA, liens de navigation, boutons de formulaire)
- **Un identifiant de session anonyme** (genere via `sessionStorage` pour regrouper les pages d'une meme visite)

Le tracking utilisera la table existante `analytics_events` avec differents `event_type` :
- `page_view` : vue de page classique
- `page_exit` : quand le visiteur quitte une page (avec la duree dans metadata)
- `click` : clic sur un element important (avec le texte du bouton et la page dans metadata)

#### B. Nouveau schema de donnees (migration SQL)

Ajout de colonnes a la table `analytics_events` :
- `session_id` (text) : identifiant anonyme de session
- `duration_seconds` (integer) : temps passe sur la page (pour les evenements page_exit)

#### C. Tableau de bord Analytics enrichi

La page `/admin/analytics` sera entierement refaite avec les sections suivantes :

**1. Barre de filtrage par periode**
- Selecteur : 7 jours / 30 jours / 90 jours / Personnalise
- Toutes les donnees se mettent a jour en fonction de la periode choisie

**2. Cartes KPI en haut**
- Visiteurs uniques (sessions distinctes)
- Pages vues totales
- Temps moyen par page
- Taux de rebond (sessions avec une seule page vue)

**3. Graphique d'evolution**
- Courbe sur la periode selectionnee (par jour ou par semaine selon la duree)
- Affichage des pages vues et des visiteurs uniques

**4. Pages les plus visitees**
- Classement par nombre de vues
- Avec temps moyen passe sur chaque page
- Taux de rebond par page

**5. Parcours utilisateurs**
- Les enchainements de pages les plus frequents (ex: Accueil -> Prepa ECG -> Candidature)
- Les 10 parcours les plus courants

**6. Clics et interactions**
- Les boutons/CTA les plus cliques
- Sur quelle page et quel texte de bouton

### Details techniques

**Fichier 1 : Migration SQL**
```sql
ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS session_id text;
ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS duration_seconds integer;
CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at);
```

**Fichier 2 : `src/hooks/useAnalyticsTracker.ts` (nouveau)**
- Genere un `session_id` unique dans `sessionStorage`
- Ecoute les changements de route (via `useLocation` de react-router)
- Enregistre un `page_view` a chaque navigation
- Calcule le temps passe sur la page precedente et enregistre un `page_exit`
- Attache un ecouteur de clics sur les elements `button`, `a[href]`, et `[data-track]` pour enregistrer les clics importants
- Exclut les routes `/admin/*` du tracking

**Fichier 3 : `src/App.tsx`**
- Ajout du composant `AnalyticsTracker` a l'interieur du `BrowserRouter` (il a besoin de `useLocation`)

**Fichier 4 : `src/pages/admin/AdminAnalytics.tsx` (refonte)**
- Selecteur de periode en haut
- Hook `useAdminAnalytics(period)` qui recupere toutes les donnees
- Sections modulaires : KPI cards, graphique d'evolution (Recharts LineChart), top pages avec temps moyen, parcours utilisateurs, top clics
- Calcul du taux de rebond : nombre de sessions avec 1 seul page_view / nombre total de sessions

**Fichier 5 : `src/hooks/useAdminAnalytics.ts` (nouveau)**
- Centralise toutes les requetes pour le dashboard analytics
- Requetes optimisees avec filtres cote Supabase (pas de `SELECT *` sur toute la table)
- Calculs cote client pour le temps moyen, taux de rebond, parcours

### Points importants

- Le tracking est **anonyme** : pas de donnees personnelles, juste un identifiant de session temporaire
- Les pages admin (`/admin/*`) ne sont **pas trackees**
- La politique RLS existante autorise deja les insertions anonymes (`Anyone can insert analytics`)
- Le composant respecte le consentement cookies : il verifiera le cookie consent avant de tracker
- Recharts est deja installe dans le projet, il sera utilise pour les graphiques

