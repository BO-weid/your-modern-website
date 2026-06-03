## Problème

Dans l'onglet **Priorité Parcoursup** du CRM :

1. **Compteur « Parti ailleurs » bloqué à 0** — quand on clique sur la croix (lost) d'un lead, il disparaît immédiatement de la liste et n'est plus compté. Léo-Paul Chen est bien marqué `lost` en base, mais comme le contact n'a aucune raison de priorité manuelle ni de candidature, plus rien ne le maintient dans la liste.
2. **Badge « Gagné » manquant** sur un lead dont la candidature est devenue complète — la détection automatique existe (`completeCandidatureContactIds`) mais ne couvre pas tous les statuts post-Parcoursup utilisés en base.

## Cause technique

### Bug 1 — disparition des « lost »

`src/lib/contactPriority.ts` désactive toutes les raisons auto (`past_jpo`, `hot_no_jpo`, `partial_candidature`) dès que `isLost = true`. Le contact sort donc de `priorityContacts` (`AdminCRM.tsx` ligne 753), et le résumé du tableau (`PriorityLeadsTable.tsx` ligne 292) compte les statuts à partir de cette liste filtrée → `lost = 0`.

### Bug 2 — détection « Gagné » trop stricte

`AdminCRM.tsx` ligne 538 : `isComplete = c.submitted_at !== null && c.status !== 'en_cours'`. Or beaucoup de candidatures complètes ont `submitted_at IS NULL` mais un statut non-`en_cours` (`acompte_verse`, `proposition_acceptation`, `a_ete_recontacte`, `delai_depasse`, `proposition_declinee`, etc., vérifié en base). Ces leads ne sont jamais détectés comme « gagnés ».

Précision : Proposition déclinée n'est pas un gagné, c'est un perdu. Ensuite, ils ne doivent être comptés comme gagnés que si ils ont été gagnés (sens large) après le 2 juin 2026.

De plus, dans `PriorityLeadsTable.tsx` ligne 296, l'issue « Gagné » court-circuite le comptage : un lead à la fois « lost » et « complete » serait compté comme gagné et jamais comme lost. Il faut donner la priorité au choix manuel `lost`.

## Correctifs

### 1. Garder les leads marqués « Perdu » visibles dans la liste

Dans `src/lib/contactPriority.ts`, ajouter une nouvelle raison de priorité `manual_lost` qui maintient le contact dans la liste quand `brochureCallStatus === 'lost'` (uniquement si pas dismissé). Ainsi :

- le contact reste visible avec son bouton « X » actif,
- il est compté dans « Parti ailleurs »,
- il garde son comportement actuel pour les autres signaux (les autres raisons restent désactivées par `isLost`).

Ajouter le code `manual_lost` à `PriorityReasonCode` (sans l'afficher dans le filtre déroulant `priorityReasonFilter`, pour ne pas polluer l'UX).

### 2. Élargir la détection « Gagné »

Dans `src/pages/admin/AdminCRM.tsx` (mémo `completeCandidatureContactIds`), changer la condition pour considérer une candidature « complète » dès que son `status` est dans la liste des statuts post-instruction, indépendamment de `submitted_at` :

Statuts comptés comme complets :
`complete`, `accepte`, `refuse`, `liste_attente`, `acompte_verse`, `proposition_acceptee`, `proposition_acceptation`, `entretien_fixe`, `a_ete_recontacte`, `delai_depasse`.

Statuts NON complets : `en_cours`, `abandonne`.

Cela couvre les ~158 candidatures réellement instruites au lieu des ~5 actuelles.

### 3. Priorité du choix manuel sur l'auto-Gagné dans le résumé et l'affichage

Dans `PriorityLeadsTable.tsx` :

- résumé (ligne 292) : si `call_status === 'lost'`, compter comme `lost` avant de tester `isWon`.
- rendu de la colonne Statut (ligne 649) : afficher les 5 boutons (et garder le X actif) si `call_status === 'lost'`, même si `isWon` serait vrai. Le badge « Gagné » continue de s'afficher pour tous les autres cas.

## Fichiers modifiés

- `src/lib/contactPriority.ts` — ajout raison `manual_lost`
- `src/pages/admin/AdminCRM.tsx` — condition `isComplete` élargie
- `src/components/admin/PriorityLeadsTable.tsx` — priorité `lost` > `won` dans summary et rendu

## Hors scope

- Pas d'ajout de bouton manuel « Gagné » (confirmé par l'utilisatrice : détection auto uniquement).
- Pas de modification de la table `candidatures` ni d'edge function.
- Pas de realtime Supabase (les invalidations React Query suffisent dès que la liste cesse de filtrer le contact).