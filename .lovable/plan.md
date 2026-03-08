
Objectif: rendre le téléchargement PDF fiable dans tous les cas (desktop/mobile, adblock, anciens liens, pages blog, LP, formulaire brochure).

1) Diagnostic confirmé (racines du problème)
- Blocage navigateur: le message `ERR_BLOCKED_BY_CLIENT` vient d’un blocage des URLs Supabase (`wvzpj...supabase.co`) par extension/adblock.
- Incohérence de slug: plusieurs entrées utilisent `prepa-mpsi`, `mpsi`, `ecg`, `talents`, alors que le formulaire/Edge Function attend surtout `prepa-scientifique`, `prepa-ecg`, `school-talents`, etc.
- Fichiers manquants: des PDFs référencés existent dans le code mais pas dans `public/brochures` ni dans le bucket `brochures` (ex: `programme-officiel-mpsi.pdf`, `programme-officiel-ecg.pdf`, `PLAQUETTE_SUMMERCAMP_WEID.pdf`), ce qui produit des 404.

2) Normaliser les programmes (source unique)
- Créer une config partagée “brochure programs” avec:
  - slug canonique
  - alias acceptés (ex: `prepa-mpsi`/`mpsi` → `prepa-scientifique`, `ecg` → `prepa-ecg`, `talents` → `school-talents`)
  - nom d’affichage
  - nom de fichier PDF
  - statut “disponible” (true/false)
- Utiliser cette config dans:
  - `BrochureRequestForm`
  - `LandingPageThankYou`
  - `ProgrammeOfficielCTA`
  - `LandingBrochureForm`
  - `send-brochure` (Edge Function) pour accepter les anciens slugs sans erreur 400.

3) Corriger tous les points d’entrée qui envoient de mauvais slugs
- Mettre à jour les liens/calls où on voit encore `program=mpsi|ecg|talents|prepa-mpsi` vers les slugs canoniques.
- Cibles prioritaires déjà identifiées:
  - `BrochuresSection.tsx`
  - `BlogCTA.tsx`
  - `BlogBrochureBanner.tsx`
  - CTAs des pages Prépa MPSI pointant vers `/brochure?program=prepa-mpsi`.

4) Fiabiliser l’ouverture PDF côté UX
- Conserver l’ouverture même domaine `/brochures/...` (anti-adblock).
- Avant ouverture auto: vérifier que le fichier est réellement disponible.
- Si indisponible:
  - ne pas ouvrir d’onglet vide
  - afficher un message clair “Document temporairement indisponible”
  - proposer fallback immédiat (email déjà envoyé + bouton alternatif si fichier présent).

5) Traiter les PDFs manquants (éviter 404)
- Option A (recommandée): ajouter les 3 PDFs manquants dans `public/brochures` + bucket Supabase.
- Option B (temporaire): masquer/désactiver les options correspondantes tant que les fichiers ne sont pas en place.
- Harmoniser frontend + Edge Function pour qu’aucun programme affiché ne pointe vers un fichier absent.

6) Validation end-to-end (obligatoire)
- Tester chaque parcours depuis ses vrais points d’entrée:
  - `/brochure?program=prepa-mpsi` (alias)
  - School Talents
  - Programme officiel MPSI/ECG
  - pages blog (CTA/bannière)
  - landing thank-you
- Vérifier 3 scénarios:
  - avec adblock activé
  - sans adblock
  - mobile
- Vérifier logs `send-brochure` pour confirmer: slug reçu, slug normalisé, fichier trouvé, email envoyé.

Détails techniques (résumé)
- Ajouter un resolver central `resolveProgramSlug(input)` + `getBrochureByProgram(input)`.
- Remplacer les maps dupliquées par import de config partagée.
- Dans l’Edge Function: normaliser `data.program` au début, puis utiliser uniquement la valeur canonique pour lookup, interaction et workflow.
- Ajouter garde-fou “fichier non disponible” pour éviter tout comportement silencieux.

Résultat attendu
- Plus de dépendance à une URL Supabase côté navigateur pour le download immédiat.
- Plus de casse liée aux anciens slugs.
- Plus de 404/erreurs aléatoires selon la page d’entrée.
- Comportement stable et prévisible pour 100% des parcours brochure.
