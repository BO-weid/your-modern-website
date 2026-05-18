## Objectif
Finir les 4 chantiers CRM qui restaient en attente :
1. ✅ Statuts dérivés Kanban Tous → **déjà en place** (rien à faire).
2. 🆕 `PriorityKanbanView` — ajouter un troisième mode **Action**.
3. 🆕 Niveau **éditable** dans la fiche contact (au-delà du badge en en-tête).
4. 🆕 Champ **Niveau** (Première / Terminale / Autre) sur l'inscription JPO + persistance contact, sur le même modèle que la brochure.

---

## 1. Statuts CRM dérivés — vérification
Rien à coder : `src/lib/contactDerivedStatus.ts` + `CRMKanbanView` calculent déjà
`new / to_contact / contacted / qualified / converted / lost` à partir des signaux,
et le drag-and-drop écrit le `dbStatus` correspondant dans `contacts.status`.
On garde tel quel.

---

## 2. PriorityKanbanView — mode "Action"

### Toggle (UI)
Ajouter un 3e bouton dans le sélecteur `Grouper par :` à côté de Source / Niveau :
```
[ Source ]  [ Niveau ]  [ Action ]
```
État local étendu : `type GroupBy = 'source' | 'niveau' | 'action'`.

### Colonnes
Reprend exactement `PRIORITY_ACTION_CONFIG` (déjà défini dans `src/lib/priorityAction.ts`) :
```
À rappeler aujourd'hui · Sans réponse · À relancer · À suivre · Inscrits événement
```
Chaque colonne avec son `color`, `label`, et un tooltip basé sur `description`.

### Calcul du bucket par contact
Pour chaque contact, appeler `getPriorityAction({ ... })` avec :
- `is_priority` → colonne `contacts.is_priority`
- `created_at` → `contacts.created_at`
- `hasUpcomingEvent` → dérivé d'un nouveau Map `eventRegistrationsMap` (passé en prop)
- `hasHotOrWarmBrochure` → dérivé du `signalsMap` (badge brochure chaud/tiède déjà calculé en amont)
- `followUp` → dérivé d'un nouveau Map `followUpMap` (call_status, qualification, next_follow_up_date, first/second_call_status)

`AdminCRM.tsx` construit déjà `brochureFollowUps` (utilisé pour `callNotesMap`).
On en dérive `followUpMap` = `Map<contact_id, PriorityFollowUp>` et on le passe en prop.
Pareil pour `eventRegistrationsMap` à partir de la requête `jpo_registrations`
déjà existante côté `AdminCRM` (sinon on ajoute une query légère).

### Drag-and-drop
Le mode Action est **lecture seule** côté DnD (comme l'est aujourd'hui le mode Source).
`isDropDisabled / isDragDisabled = groupBy !== 'niveau'` reste identique — on ne touche pas.

### Affichage carte en mode Action
- Pas de drag handle.
- Badge Niveau visible (utile pour scanner la colonne).
- Pas de badges Source (sinon trop chargé) — éventuellement 1 badge "source dominante" en petit.
- Phone + email cliquables comme aujourd'hui.

---

## 3. Niveau éditable dans la fiche contact

État actuel : le badge `<NiveauBadge editable />` est déjà présent dans l'en-tête de
`ContactProfileSheet` (clic → popover bucket). Mais dans la section "À propos" la valeur
`contact.classe` est affichée en **texte brut non éditable** (ligne 329-334), ce qui prête
à confusion : l'utilisateur ne sait pas qu'il faut cliquer sur le badge en haut.

### Modifications
Dans `ContactProfileSheet.tsx`, section À propos :
- Remplacer le `<p>{contact.classe}</p>` par un vrai `<Select>` lié à `formData.classe`
  avec les options canoniques de `NIVEAU_BUCKETS`
  (`Seconde`, `Première`, `Terminale`, `Bac+1`, `Bac+2`, `Bac+3+`, `Autre / Adulte`, `Inconnu`).
- Sauvegarde via le bouton "Enregistrer" existant (`handleSave` qui pousse déjà
  `classe: formData.classe`).
- Garder `<NiveauBadge>` dans l'en-tête (vue rapide + édition popover).
- Quand la classe est vide mais qu'on a inféré un niveau via les notes,
  pré-sélectionner la valeur inférée et afficher un petit hint
  *"Niveau détecté automatiquement — enregistrer pour confirmer"*.

---

## 4. Niveau à l'inscription JPO

### Formulaire public — `src/pages/PortesOuvertes.tsx`
- Ajouter au schéma Zod `jpoSchema` :
  `classe: z.enum(['seconde','premiere','terminale','bac+1','bac+2','bac+3+','autre']).optional()` (rendu **obligatoire** pour les programmes lycéens : `prepa-ecg`, `prepa-mpsi`, `school-talents`).
- Ajouter un `<Select>` "En quelle classe es-tu actuellement ?" dans le formulaire JPO et le
  formulaire Réunion d'info, juste après le champ `programme`. Mêmes 7 options que la brochure.
- Inclure `classe` dans le payload envoyé à l'edge function.

### Edge function — `supabase/functions/submit-jpo-registration/index.ts`
- Ajouter `classe?: string` à `JpoRegistrationRequest` + validation `safeString`.
- Lors de l'upsert du contact (cherche `contacts` par email) :
  - Si **nouveau contact** : insérer avec `classe`.
  - Si **contact existant** : ne mettre à jour `classe` **que si vide** (ne pas écraser une
    saisie admin existante).
- Logger un `contact_activity_logs` "Niveau renseigné via inscription JPO" si on a écrit la valeur.

### Persistance dans la table d'inscription
Si la table `jpo_registrations` n'a pas de colonne `classe`, on en ajoute une (`text NULL`)
via migration. À confirmer (voir question 1 ci-dessous).

---

## Détails techniques

### Fichiers touchés
```
src/components/admin/PriorityKanbanView.tsx        (+ mode action)
src/pages/admin/AdminCRM.tsx                       (build followUpMap + eventRegistrationsMap)
src/components/admin/ContactProfileSheet.tsx       (Select classe éditable)
src/pages/PortesOuvertes.tsx                       (champ classe sur le formulaire)
supabase/functions/submit-jpo-registration/index.ts (persistance classe)
supabase/migrations/<ts>_jpo_classe.sql            (si colonne à ajouter)
```

### Aucune nouvelle dépendance.
### Hors scope
- Refonte CRMKanbanView (déjà fait).
- Backfill rétroactif de `contacts.classe` à partir des notes existantes.
- Champ "Niveau" sur tous les autres formulaires (candidature, assister-cours, etc.) —
  uniquement JPO ici.

---

## Question avant implémentation

1. **Table `jpo_registrations`** : tu veux qu'on persiste la `classe` aussi sur l'inscription
   elle-même (pour avoir l'historique par date) ou seulement sur `contacts.classe` ?
   Je suggère **les deux** (migration + colonne `classe text`), pour qu'un même contact qui
   s'inscrit en Première puis en Terminale 1 an après garde la trace.
