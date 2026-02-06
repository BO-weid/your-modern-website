

# Plan : Systeme de Landing Pages pour campagnes payantes

## Objectif

Creer un systeme complet de landing pages pilotees depuis l'admin, optimisees pour la conversion (campagnes payantes), avec :
- Pixels de tracking specifiques par page (Meta Pixel, Google Ads, scripts custom)
- Formulaire de demande de brochure avec template email potentiellement different de celui des brochures classiques
- Option d'afficher ou masquer la navbar/footer par page
- Pages accessibles via URL directe (`/lp/slug`) mais non visibles dans la navigation du site

Le design s'inspire de la landing page existante sur Webflow (weid.webflow.io) tout en la modernisant et la dynamisant avec les composants et le style du site actuel (animations Framer Motion, design system WeiD).

---

## Inspiration : page Webflow existante

La landing page actuelle sur Webflow suit cette structure que nous reprendrons et ameliorerons :

```text
1. HERO : Titre accrocheur + collage photos + formulaire CTA visible des le premier ecran
2. PRESENTATION : Texte + image de la plaquette + bouton CTA
3. LOGOS PARTENAIRES : Marquee d'entreprises partenaires
4. ARGUMENTS : 4 blocs (Excellence, Polyvalence, Valorisation, Adaptation) avec icones
5. SECTIONS TEXTE+IMAGE : Blocs alternant texte et photo (programme, methode hybride, matieres, accompagnement)
6. EQUIPE : Portraits des fondateurs et directeur
7. TEMOIGNAGES : Carousel de temoignages etudiants
8. DEBOUCHES : Tableau recapitulatif (programme, duree, options de sortie)
9. CTA FINAL : Derniere relance + bouton de telechargement brochure
10. FAQ : Questions/reponses en accordeon
11. FOOTER : Coordonnees et liens
```

**Ameliorations prevues par rapport a la version Webflow :**
- Animations d'entree modernes (Framer Motion)
- Formulaire integre au hero (visible sans scroll, comme sur le Webflow actuel)
- Design responsive natif (mobile-first)
- Tracking de conversion au submit du formulaire
- Contenu entierement editable depuis l'admin
- Sections reordonnables et configurables

---

## Architecture technique

### 1. Table `landing_pages` en base de donnees

```text
landing_pages
  id              uuid PK
  title           text          -- Titre interne (admin uniquement)
  slug            text UNIQUE   -- URL : /lp/mon-slug
  status          text          -- draft | published

  -- Affichage
  show_navbar     boolean       -- Afficher la navbar du site
  show_footer     boolean       -- Afficher le footer du site

  -- Hero (premier ecran)
  hero_title          text      -- Titre H1 (ex: "Cultivez votre talent...")
  hero_subtitle       text      -- Sous-titre descriptif
  hero_image          text      -- URL image hero
  hero_cta_text       text      -- Texte du bouton CTA ("Telecharger la brochure")
  hero_images         jsonb     -- Images du collage hero (comme sur le Webflow)

  -- Sections de contenu (flexibles)
  sections            jsonb     -- Tableau de blocs configurables

  -- Formulaire / brochure
  form_program        text      -- Programme brochure (prepa-ecg, school-talents, etc.)
  form_title          text      -- Titre du formulaire ("Recevoir la brochure")
  form_subtitle       text      -- Sous-titre du formulaire
  form_source         text      -- Identifiant source (ex: "landing_page_talents_fb")
  email_template_id   uuid FK   -- Template email specifique (nullable, FK -> email_templates)

  -- Tracking / Pixels
  meta_pixel_id                 text    -- ID Pixel Meta specifique
  google_ads_id                 text    -- ID Google Ads (AW-XXXXXXXXX)
  google_ads_conversion_label   text    -- Label de conversion
  custom_scripts                text    -- Scripts additionnels (TikTok, LinkedIn...)

  -- UTM par defaut
  default_utm_source    text
  default_utm_medium    text
  default_utm_campaign  text

  -- SEO
  meta_title        text
  meta_description  text

  created_at    timestamptz
  updated_at    timestamptz
```

**RLS :**
- SELECT public : `status = 'published'`
- ALL admin : `is_admin()`

### 2. Types de sections (stockees en JSON)

Chaque section est un objet dans le tableau `sections` avec un `type` :

| Type | Description | Champs |
|------|-------------|--------|
| `text_image` | Bloc texte + image (alternance gauche/droite) | title, text, image_url, image_position (left/right), cta_text, cta_anchor |
| `features` | Grille d'arguments avec icones (Excellence, Polyvalence...) | items: [{icon, title, description}] |
| `stats` | Chiffres cles | items: [{value, label}] |
| `team` | Portraits equipe | items: [{name, role, photo_url, subtitle}] |
| `testimonials` | Temoignages | items: [{quote, author, role, photo_url}] |
| `outcomes` | Tableau debouches | items: [{label, value}] |
| `partners` | Logos partenaires en marquee | items: [{name, logo_url}] |
| `faq` | Questions/reponses en accordeon | items: [{question, answer}] |
| `cta_banner` | Banniere CTA intermediaire | title, subtitle, cta_text, cta_anchor, image_url |

---

## Fichiers a creer

### 1. Migration SQL

- Creation de la table `landing_pages`
- Politiques RLS

### 2. `src/pages/LandingPage.tsx`

Page publique dynamique. Structure de rendu :

```text
+----------------------------------------------+
|  [Navbar] (conditionnel)                      |
+----------------------------------------------+
|                                               |
|  HERO avec formulaire integre                 |
|  +-------------------+  +------------------+  |
|  | Titre H1          |  | Formulaire       |  |
|  | Sous-titre        |  | Nom, Prenom      |  |
|  | [Collage images]  |  | Email, Tel       |  |
|  |                   |  | [CTA Button]     |  |
|  +-------------------+  +------------------+  |
|                                               |
+----------------------------------------------+
|                                               |
|  SECTIONS DYNAMIQUES                          |
|  (rendues dans l'ordre du JSON)               |
|                                               |
+----------------------------------------------+
|  [Footer] (conditionnel)                      |
+----------------------------------------------+
```

Le formulaire du hero :
- Reprend les champs du `BrochureRequestForm` (prenom, nom, email, telephone)
- Le programme est pre-configure via `form_program` (pas de select visible)
- Au submit : appel a `send-brochure` avec `form_source` et `landing_page_slug`
- Declenchement des evenements de conversion (`fbq('track', 'Lead')`, `gtag('event', 'conversion')`)

### 3. `src/components/landing/LandingPixelTracker.tsx`

Composant qui injecte les pixels specifiques :
- Meta Pixel specifique (en plus du global)
- Google Ads tag + conversion
- Scripts personnalises via `dangerouslySetInnerHTML` dans le head
- Nettoyage au demontage du composant

### 4. `src/components/landing/LandingHero.tsx`

Section hero inspiree du Webflow :
- Layout deux colonnes : contenu a gauche, formulaire a droite
- Collage d'images animees (comme sur le Webflow actuel)
- Formulaire integre avec les champs (prenom, nom, email, telephone)
- Animations d'entree Framer Motion
- Responsive : formulaire passe en dessous sur mobile

### 5. `src/components/landing/LandingBrochureForm.tsx`

Formulaire specialise pour les landing pages :
- Champs : prenom, nom, email, telephone (pas de select programme, il est pre-configure)
- Passe `form_source: landing_page_slug` a l'edge function
- Passe `landing_page_slug` pour permettre le choix du template email
- Capture les UTM de l'URL ou utilise les valeurs par defaut
- Au submit : declenche les evenements de conversion pixels

### 6. `src/components/landing/LandingSections.tsx`

Rendu des sections de contenu. Chaque type de section a son propre composant de rendu :
- `TextImageSection` : alternance texte/image avec animations au scroll
- `FeaturesSection` : grille 2x2 ou 4 colonnes d'arguments avec icones
- `TeamSection` : cartes de l'equipe
- `TestimonialsSection` : carousel de temoignages
- `OutcomesSection` : tableau recapitulatif des debouches
- `PartnersSection` : marquee de logos partenaires
- `FAQSection` : accordeon Radix UI
- `CTABannerSection` : banniere avec bouton qui scrolle au formulaire
- `StatsSection` : chiffres cles animes

### 7. `src/pages/admin/AdminLandingPages.tsx`

Interface d'administration complete :
- **Liste** : tableau avec titre, slug, statut, date, lien de preview
- **Creation/Edition** :
  - Informations generales (titre, slug, statut, navbar/footer)
  - Configuration du hero (titre, sous-titre, images)
  - Editeur de sections (ajout, suppression, reordonnement avec drag & drop)
  - Configuration du formulaire (programme, titre, template email)
  - Configuration des pixels (Meta Pixel ID, Google Ads, scripts)
  - Parametres UTM par defaut
  - SEO (meta title, meta description)
- **Preview** : lien direct vers `/lp/slug` ouvrable dans un nouvel onglet

### 8. Modification de `supabase/functions/send-brochure/index.ts`

Ajout de la prise en charge du champ optionnel `landing_page_slug` :
- Si `landing_page_slug` est fourni, chercher la landing page en base
- Si un `email_template_id` est associe, utiliser ce template au lieu du template par defaut
- Passer `form_source` dans l'interaction pour differencier les leads issus de landing pages des leads classiques

### 9. Modifications globales

| Fichier | Modification |
|---------|-------------|
| `src/App.tsx` | Ajouter route `/lp/:slug` + import du composant + route admin `/admin/landing-pages` |
| `src/components/Layout.tsx` | Masquer le JPO banner sur les routes `/lp/` |
| `src/components/admin/AdminLayout.tsx` | Ajouter "Landing Pages" dans la navigation admin (icone `Megaphone` ou `Target`) |

---

## Gestion des pixels de tracking

### Meta Pixel specifique par page

```text
Page chargee :
  1. Pixel global du site -> fbq('init', 'PIXEL_GLOBAL') (via CookieConsent)
  2. Pixel LP specifique -> fbq('init', 'PIXEL_LP_SPECIFIQUE')

Formulaire soumis :
  1. fbq('track', 'Lead') sur le pixel global
  2. fbq('trackSingle', 'PIXEL_LP_SPECIFIQUE', 'Lead') sur le pixel specifique
```

### Google Ads Conversion

```text
Formulaire soumis :
  gtag('event', 'conversion', {
    send_to: 'AW-XXXXXXXXX/LABEL_SPECIFIQUE'
  })
```

### Scripts personnalises

Champ texte libre permettant d'injecter des scripts additionnels (TikTok Pixel, LinkedIn Insight Tag, etc.) dans le `<head>` au chargement de la page.

---

## Tracking UTM

- Si l'URL contient des parametres UTM (`?utm_source=facebook&utm_campaign=campagne1`), ces valeurs sont utilisees
- Sinon, les valeurs par defaut definies dans l'admin sont utilisees
- Les UTM sont transmis a `send-brochure` pour etre enregistres sur le contact et l'interaction

---

## Workflow de creation d'une landing page

1. L'admin cree une landing page avec un titre et un slug
2. Il choisit s'il veut afficher la navbar et/ou le footer
3. Il configure le hero (titre, sous-titre, images du collage)
4. Il ajoute des sections de contenu dans l'ordre souhaite
5. Il configure le formulaire (programme de brochure, titre, template email optionnel)
6. Il renseigne les pixels de tracking (Meta Pixel, Google Ads)
7. Il passe le statut en "published"
8. Il copie le lien `/lp/mon-slug` et l'utilise dans ses campagnes publicitaires

---

## Resume des fichiers

| Fichier | Action |
|---------|--------|
| Migration SQL | Creer table `landing_pages` avec RLS |
| `src/pages/LandingPage.tsx` | Page publique dynamique |
| `src/components/landing/LandingPixelTracker.tsx` | Injection des pixels specifiques |
| `src/components/landing/LandingHero.tsx` | Section hero avec formulaire integre |
| `src/components/landing/LandingBrochureForm.tsx` | Formulaire brochure + evenements conversion |
| `src/components/landing/LandingSections.tsx` | Rendu des sections de contenu dynamiques |
| `src/pages/admin/AdminLandingPages.tsx` | Interface d'administration complete |
| `supabase/functions/send-brochure/index.ts` | Support template email par landing page |
| `src/App.tsx` | Routes `/lp/:slug` et `/admin/landing-pages` |
| `src/components/Layout.tsx` | Masquer JPO banner sur `/lp/` |
| `src/components/admin/AdminLayout.tsx` | Lien "Landing Pages" dans le menu admin |

---

## Securite

- RLS : seules les pages `published` sont visibles publiquement
- Les pixels et scripts sont injectes cote client uniquement
- Les donnees de formulaire passent par `send-brochure` qui valide les inputs
- Les UTM sont sanitises avant insertion en base

