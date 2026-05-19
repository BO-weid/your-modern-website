## Objectif

1. Importer 11 inscriptions JPO du 30 mai 2026 en base (déduplication email).
2. Ajouter un bouton « Ajouter une inscription » dans `AdminPortesOuvertes` ouvrant un formulaire qui insère réellement dans `contacts` + `interactions`.

## Contexte vérifié

- Table `contacts` possède bien la colonne `lycee_origine`.
- JPO du 2026-05-30 existe (`id = dc4b4a5c-a282-4e8e-955e-b3838107956a`, `event_type='jpo'`, actif).
- Sur les 11 emails à importer, **9 existent déjà** dans `contacts` :
  - À créer : `leonorlansac136@gmail.com` (Eleonore Lansac), `clarencerouhier@gmail.com` (Clarence Rouhier)
  - À réutiliser (lookup par email) : les 9 autres
- Dans tous les cas, une ligne `interactions` est créée pour les 11 contacts.

## Étape 1 — Import des 11 inscriptions (migration SQL via insert)

Pour chaque contact :
- `INSERT … ON CONFLICT(email) DO UPDATE SET email=EXCLUDED.email RETURNING id` (ou upsert manuel) afin d'obtenir l'`id` qu'il soit existant ou nouveau. Si pas de contrainte unique sur email, on fait un `WITH … INSERT … WHERE NOT EXISTS … UNION SELECT id FROM contacts WHERE email = …`.
- Nouveaux contacts insérés avec `status='new'`, `source='jpo_manuel'`, `first_name`, `last_name`, `email`, `phone`, `classe`, `lycee_origine`.
- Insertion `interactions` avec :
  - `contact_id` = id récupéré
  - `interaction_type='jpo'`
  - `event_type='portes-ouvertes'`
  - `event_date='2026-05-30'`
  - `form_source='portes-ouvertes'`
  - `program='prepa-ecg'`
  - `call_confirmed=false`, `no_response=false`
  - `comments='Nombre de personnes: X'`

Garde-fou : check `NOT EXISTS` sur `interactions` (même contact_id + event_date + interaction_type='jpo') pour éviter de dupliquer si la migration est rejouée.

## Étape 2 — Formulaire « Ajouter une inscription »

Fichier modifié : `src/pages/admin/AdminPortesOuvertes.tsx`.

- Bouton **« Ajouter une inscription »** placé à côté des boutons « Actualiser » / « Exporter CSV ».
- Ouvre un `Dialog` (shadcn) contenant un formulaire avec :
  - Civilité (optionnel, Select Mme/M.)
  - Prénom, Nom, Email, Téléphone
  - Classe (Select : Seconde / Première / Terminale / Post-Bac / CPGE 1ère année / Autre)
  - Lycée d'origine (Input texte)
  - Nombre de personnes (Input number, défaut 1)
  - **Sélecteur d'événement JPO** alimenté par `jpo_dates` filtré `event_type='jpo'` AND `is_active=true`, libellé = date formatée FR.
- Validation Zod (email, champs requis).
- Submission :
  1. SELECT contact par email (lowercased). Si trouvé → réutilise l'id ; sinon INSERT contacts avec `status='new'`, `source='jpo_manuel'`.
  2. INSERT interactions avec les mêmes champs que l'étape 1, `event_date` = date de la JPO sélectionnée, `program='prepa-ecg'`, `comments='Nombre de personnes: X'`.
  3. Toast de confirmation : « Inscription créée pour {prénom} {nom} ».
  4. `queryClient.invalidateQueries(['jpo-registrations'])` pour rafraîchir la table.

## Notes techniques

- RLS : les pages admin tournent déjà en contexte admin (cf. autres `INSERT` dans `ContactJPOManager`), pas de policy à modifier.
- Le sélecteur JPO ne propose que les futures dates `event_type='jpo'` + `is_active=true`. Tri ascendant par date.
- Aucune modification d'autres écrans CRM.
