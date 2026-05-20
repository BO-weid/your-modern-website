## Diagnostic — pourquoi aucun mail ne part

**Méthode utilisée**: oui, le bouton « Tester ce workflow » est la bonne méthode. Il appelle `start-workflow-test` → crée un contact + une exécution → lance `execute-workflow-step`.

**Exécutions trouvées** (`email_workflow_executions` pour ce workflow):
- 7 exécutions de test depuis 14:27 — toutes en `status=completed`, jamais d'erreur.
- Les 3 premières (14:27 → 15:09) ont effectivement envoyé un mail (`context.lastEmailId` présent).
- Les 4 dernières (15:22 → 16:11) se terminent en < 1 s, sans `lastEmailId` → **le trigger se termine instantanément sans atteindre le node Email**.

**Cause exacte** (table `email_workflow_nodes`, workflow `f2b02f58…`):
```
trigger     Demande de brochure        parent=NULL    branch=NULL
action      Email Téléchargement prog. parent=NULL    branch=NULL   ← orphelin
condition   Email ouvert ?             parent=NULL    branch=NULL   ← orphelin
delay       Attendre 2min              parent=NULL    branch=NULL   ← orphelin
action      Email Téléchargement broch parent=NULL    branch=NULL   ← orphelin
action      Email test                 parent=condition branch=no   ← seul lien
```
Tous les nodes ont été ré-sauvegardés à 16:11:01 avec `parent_node_id = NULL` sauf un. `execute-workflow-step` traverse le graphe via `parent_node_id` (voir `findNextNode` ligne 493-500 de `execute-workflow-step/index.ts`) → depuis le trigger il ne trouve aucun enfant → l'exécution est marquée `completed` immédiatement, le premier Email n'est jamais exécuté, Resend n'est jamais appelé.

**Pourquoi**: la sauvegarde (`AdminWorkflowEditor.tsx` lignes 629-684) calcule `parent_node_id` à partir des `edges` du canvas. Lors du dernier save, seul l'edge `condition → email_no` existait dans l'état React Flow ; les autres edges avaient été perdus (probablement après un refresh / changement de structure / drag manqué). La sauvegarde a effacé et réinséré tous les nodes sans leurs liens. Aucun garde-fou n'a bloqué l'opération.

**Templates**: les 3 templates référencés existent et sont valides — ce n'est pas le problème.

**Resend**: clé OK, `from: contact@weid.education` correct, fonctionne dans `send-brochure`. Pas en cause.

---

## Plan d'action (par ordre de priorité)

### 1. Réparer le workflow cassé (migration SQL)
Reconstruire la chaîne `parent_node_id` selon la structure que tu as décrite (Trigger → Email#1 → Délai → Condition → {yes: Email#2, no: Email#3}). L'ordre `sort_order` actuel en base ne correspond pas tout à fait à ta structure (le délai est après la condition au lieu d'avant), donc le mapping sera:

```
trigger(0)        → email "Téléchargement programme officiel" (1)
email(1)          → delay "Attendre 2min" (3)
delay(3)          → condition "Email ouvert ?" (2)
condition(2) yes  → email "Téléchargement brochure" (4)
condition(2) no   → email "test" (5)   [déjà lié]
```

Migration: `UPDATE email_workflow_nodes SET parent_node_id = …, branch_type = …` pour chacun des 4 liens manquants. Après cette migration, un nouveau test enverra le premier mail.

### 2. Durcir la sauvegarde (plus jamais d'orphelins silencieux)
Dans `AdminWorkflowEditor.tsx` (`saveMutation`):
- Avant `INSERT`, calculer la liste des nodes non-trigger sans `parentEdge`.
- Si > 0 → **bloquer la sauvegarde** avec un toast d'erreur listant les nodes orphelins (« Email "Téléchargement programme" n'est rattaché à rien »).
- Forcer l'utilisateur à connecter ou supprimer ces nodes avant de sauvegarder.

### 3. Lisibilité visuelle des connexions
Actuellement (`AddStepEdge.tsx`): les edges **réels** sont déjà en trait plein coloré (gris/vert/rouge, `strokeWidth: 2.5`). Ce sont les edges **fantômes** vers les boutons « + » qui sont en pointillés pâles (par design, pour les distinguer). Améliorations :
- **Edges réels**: épaissir à `strokeWidth: 3`, augmenter le contraste (gris plus foncé pour le défaut: `hsl(220 12% 75%)` sur fond sombre).
- **Edges fantômes**: garder pointillés mais préciser le label du bouton fantôme : « + Étape suivante » au lieu d'un simple « + », pour signaler clairement qu'il manque une suite.
- **Badge orphelin sur les nodes**: dans `ActionNode`, `ConditionNode`, `DelayNode`, afficher un petit cercle rouge pulsant en haut-droite si le node n'a aucune sortie connectée (ou si une branche `yes`/`no` d'une condition n'a pas de suite), avec tooltip « Étape sans suite ».
- **Compteur dans la barre du haut**: à côté du bouton « Sauvegarder », afficher `N étape(s) sans suite` en orange/rouge si > 0, pour un coup d'œil global.

### 4. Note opérationnelle
- Le mode « Test » ré-utilise toujours le même contact (basé sur l'email). C'est OK, mais pense à cocher `force_restart` si une exécution précédente est restée en `waiting` (par ex. en attente d'ouverture d'email sur le délai de 2 min).

---

## Fichiers touchés
- **Migration SQL** (nouvelle) — reconnecte les 4 liens cassés sur le workflow `f2b02f58-6725-457b-98aa-baa51afde92b`.
- `src/pages/admin/AdminWorkflowEditor.tsx` — validation pré-save + compteur d'orphelins dans le header.
- `src/components/admin/workflow/AddStepEdge.tsx` — épaisseur/contraste, label du « + » terminal.
- `src/components/admin/workflow/ActionNode.tsx`, `ConditionNode.tsx`, `DelayNode.tsx` — badge rouge « sans suite » + tooltip.

## Hors scope
- Pas de modification de `execute-workflow-step` (la logique est correcte, c'est juste les données qui étaient cassées).
- Pas de modification de Resend ou des templates.

Confirme et je lance la réparation + les améliorations dans la foulée.