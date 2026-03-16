

# Plan : Création de 2 articles de blog SEO (ECG + MPSI)

## Objectif
Insérer directement 2 articles dans la table `blog_posts` via Supabase SQL, optimisés SEO, avec un CTA vers le téléchargement du programme officiel en PDF (lead magnet existant via `ProgrammeOfficielCTA`).

## Approche technique

Les articles seront insérés via `supabase--read_query` (INSERT SQL) dans la table `blog_posts` avec les champs : `title`, `slug`, `excerpt`, `content` (markdown), `status` (published), `meta_title`, `meta_description`, `featured_image`, `tags`, `formation_tags`, `published_at`.

Le contenu markdown inclura un CTA intégré sous forme de lien vers `/formations/prepa-ecg/programme-officiel` et `/formations/prepa-mpsi/programme-officiel` pour déclencher le formulaire de lead magnet.

Les `formation_tags` activeront automatiquement les `BlogCTA` et `BlogBrochureBanner` existants en bas et en haut de chaque article.

## Article 1 : Programme officiel ECG

- **Slug** : `programme-officiel-prepa-ecg-guide-complet`
- **Meta title** : `Programme officiel Prépa ECG 2025 : Guide complet`
- **Mots-clés ciblés** : programme prépa ECG, mathématiques appliquées ECG, programme officiel classe préparatoire économique
- **Formation tags** : `['prepa-ecg']`
- **Tags** : `['Orientation', 'Prépa ECG']`
- **Contenu** (~800 mots) :
  - Introduction sur l'importance de connaître le programme avant d'intégrer
  - Structure du programme (2 semestres) : maths appliquées, probabilités, informatique Python
  - Objectifs officiels du Ministère (compétences développées)
  - Architecture : algèbre linéaire, graphes, analyse, probabilités, algorithmique
  - CTA markdown vers le téléchargement du programme officiel PDF
  - Pourquoi choisir WeiD pour la prépa ECG

## Article 2 : Programme officiel MPSI

- **Slug** : `programme-officiel-prepa-mpsi-guide-complet`
- **Meta title** : `Programme officiel Prépa MPSI 2025 : Guide complet`
- **Mots-clés ciblés** : programme prépa MPSI, mathématiques MPSI, programme officiel CPGE scientifique
- **Formation tags** : `['prepa-mpsi']`
- **Tags** : `['Orientation', 'Prépa MPSI']`
- **Contenu** (~800 mots) :
  - Introduction sur le programme MPSI et ses objectifs
  - Structure : 2 semestres, 3 champs (algèbre, analyse, probabilités)
  - Détail des thématiques : nombres complexes, calcul différentiel, espaces vectoriels, matrices, déterminants, intégration, probabilités
  - Les 6 compétences développées (chercher, modéliser, représenter, raisonner, calculer, communiquer)
  - CTA markdown vers le téléchargement du programme officiel PDF
  - L'accompagnement WeiD en MPSI

## Fichiers modifiés
Aucun fichier du projet ne sera modifié. Les articles seront insérés directement en base de données via SQL.

