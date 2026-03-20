

## Plan : Amélioration de la Landing Page Prépa Scientifique

### Contexte actuel

La landing page `/lp/prepa-scientifique` est une page marketing dont le contenu est stocké en base de données (table `landing_pages`). Elle utilise le composant générique `LandingPage.tsx` + `LandingSections.tsx` qui supporte plusieurs types de sections : `text_image`, `features`, `stats`, `team`, `testimonials`, `partners`, `faq`, `cta_banner`.

Actuellement, la page est assez textuelle avec 6 sections `text_image` et 1 section `features`. Elle manque de visuels forts, de photos TP, des logos des ecoles cibles, et de CTA variés.

La page principale `PrepaMPSI.tsx` contient beaucoup de contenu riche exploitable : carrousel TP (9 photos), logos des 6 ecoles cibles, statistiques, corps professoral avec badges, emploi du temps visuel.

### Approche

Plutot que de modifier uniquement les donnees en base (ce qui limiterait aux types de sections existants), on va enrichir le systeme de sections de landing pages avec de nouveaux types visuels, puis mettre a jour le contenu en base.

---

### 1. Nouveau type de section : `photo_gallery` (carrousel de photos)

**Fichier** : `src/components/landing/LandingSections.tsx`

Ajouter un composant `PhotoGallerySection` qui affiche un carrousel horizontal de photos avec navigation, similaire au `TPPhotoCarousel` de PrepaMPSI. Utilise les URLs d'images stockees dans `section.items[].image_url` et `section.items[].alt`.

### 2. Nouveau type de section : `logos_grid` (grille de logos ecoles)

**Fichier** : `src/components/landing/LandingSections.tsx`

Ajouter un composant `LogosGridSection` : grille de cartes avec logo, nom et sous-titre, identique a la section "Ecoles cibles" de PrepaMPSI. Donnees dans `section.items[].logo_url`, `section.items[].name`, `section.items[].subtitle`.

### 3. Nouveau type de section : `quote_banner` (bandeau citation plein ecran)

**Fichier** : `src/components/landing/LandingSections.tsx`

Ajouter un composant `QuoteBannerSection` : section pleine largeur avec image de fond, overlay sombre et citation en grand. Utilise `section.background_image`, `section.quote`.

### 4. Ameliorer les CTA dans `LandingSections.tsx`

- Dans `TextImageSection` et `CTABannerSection` : ajouter le support d'un `section.cta_url` pour les liens externes (candidature, brochure) en plus du scroll vers le formulaire.
- Ajouter le style "rounded-full" avec gradient aux boutons CTA pour un look plus premium, coherent avec PrepaMPSI.

### 5. Mettre a jour le contenu en base (migration SQL)

**Fichier** : nouvelle migration SQL

Mettre a jour le JSON `sections` de la landing page `prepa-scientifique` :

1. **Section hero** : changer `hero_image` pour utiliser une photo TP ou campus plus percutante (ex: `tp-electricite-3.jpg` ou `campus-classroom.jpg`)
2. **Ajouter une section `photo_gallery`** avec les 6 meilleures photos TP (electricite), titre "Nos travaux pratiques en images"
3. **Ajouter une section `logos_grid`** "Les ecoles cibles" avec les 6 logos (Polytechnique, ENS, Centrale-Supelec, Mines-Ponts, CCINP, E3A-Polytech) -- URLs pointant vers les fichiers dans `/assets/ecoles/`
4. **Ajouter une section `quote_banner`** "Former des ingenieurs : une affaire trop serieuse pour ne pas etre confiee aux meilleurs"
5. **Ameliorer les CTA existants** : varier les textes ("Candidater maintenant", "Decouvrir nos professeurs", "Telecharger la brochure") et ajouter des `cta_url` vers `/candidature?program=prepa-mpsi`
6. **Ajouter une section `stats`** avec les 4 stats cles (28 etudiants max, 3h anglais/francais, 100% transparence, 24h/7j)
7. **Reorganiser l'ordre** : Hero → Stats → Text+Image (pourquoi WeiD) → Photo Gallery TP → Quote Banner → Logos Grid ecoles → Team professeurs → Text+Image (accompagnement) → CTA Banner

### Details techniques

- Les images TP et logos ecoles sont deja dans `src/assets/` — pour la landing page (contenu DB), on referencera les URLs publiques apres build ou on les hebergera via Supabase Storage si necessaire
- Les nouveaux types de section (`photo_gallery`, `logos_grid`, `quote_banner`) seront ajoutes au `sectionComponents` map dans `LandingSections.tsx`
- La migration SQL fera un `UPDATE landing_pages SET sections = '...' WHERE slug = 'prepa-scientifique'`
- Aucun changement sur `PrepaMPSI.tsx` (page principale inchangee)

### Fichiers modifies

| Fichier | Modification |
|---|---|
| `src/components/landing/LandingSections.tsx` | +3 types de section, amelioration CTA |
| Migration SQL | Mise a jour du contenu de la LP |

