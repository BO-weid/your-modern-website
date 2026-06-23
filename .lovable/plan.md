# Workflow déclenché par une date de JPO

## Objectif
Permettre de créer un workflow qui cible **les inscrits d'une JPO précise** et envoie des mails à **J-10, J-1**, etc., calculés depuis la date de la JPO (pas depuis l'inscription). Pas de rattrapage : si quelqu'un s'inscrit après J-10, il ne reçoit que les mails encore à venir.

## Ce qu'on ajoute côté UI

### 1. Nouveau type de déclencheur "Inscrits à une JPO" (admin/emailing/workflows)
- Dans le sélecteur de déclencheur (création + éditeur), nouvelle option `jpo_date` = "Inscrits à une JPO précise".
- Quand ce déclencheur est choisi : un **second select** apparaît listant les JPO à venir (`jpo_dates` filtrées `event_type='jpo'`, `is_active=true`, `>= today`).
- Le nœud Trigger affiche la date de la JPO sélectionnée.

### 2. Nœud "Délai" enrichi
Dans l'éditeur du nœud délai, **toggle** entre deux modes :
- **Délai relatif** (existant) : Attendre X minutes/heures/jours après l'étape précédente.
- **Avant la JPO** *(nouveau, dispo uniquement si trigger = `jpo_date`)* : Attendre jusqu'à **J-X jours** avant la date de la JPO. Input simple "Jours avant la JPO".

Le label du nœud devient automatiquement "J-10", "J-1", etc.

### 3. Activation = démarrage rétroactif
Quand on active un workflow `jpo_date` (toggle "Actif"), on déclenche automatiquement la création d'une exécution pour **chaque contact déjà inscrit** à cette JPO (via la table `interactions`). Toast de confirmation : "12 contacts programmés".

## Ce qu'on ajoute côté back

### Migration DB
- `email_workflows` : ajouter `trigger_jpo_date_id uuid references jpo_dates(id) on delete set null`.
- (Aucun changement de schéma pour les nœuds : `node_data` est JSONB, on stocke `delay_mode: 'before_event'` + `days_before_event: 10`.)

### Edge function `execute-workflow-step` (modifier `case "delay"`)
- Si `node.node_data.delay_mode === 'before_event'` et `execution.context.jpo_date` est défini :
  - `waitUntil = jpo_date - days_before_event jours` à 09:00 Europe/Paris.
  - Si `waitUntil <= now` → on saute le nœud (pas d'envoi rétroactif) et on passe directement au suivant.
  - Sinon `waiting=true, waitUntil`.

### Edge function `send-jpo-confirmation` (extension existante)
Après l'envoi, en plus du workflow `trigger_type='jpo'` actuel, on cherche aussi les workflows `trigger_type='jpo_date'` dont `trigger_jpo_date_id` correspond à la JPO de l'inscription, et on crée une exécution avec `context.jpo_date`.

### Nouvelle edge function `start-jpo-date-workflow`
Appelée à l'activation d'un workflow `jpo_date`. Prend `workflow_id`, charge la JPO liée, liste les `interactions` de type JPO sur cette date, crée une `email_workflow_executions` par contact (en évitant les doublons via une vérif existante), met `context.jpo_date`, et chaîne sur `execute-workflow-step`.

## Hors scope
- Pas de notion de "rattrapage immédiat" (l'utilisateur a choisi "non").
- Pas de déclencheur date générique (autres événements) — uniquement JPO pour l'instant.
- Pas de modification de la fonction `send-jpo-reminder` existante : c'est complémentaire, le workflow ne la remplace pas.

## Risques / points à valider après build
- Vérifier que `process-workflow-delays` (cron) reprend bien les exécutions dont `next_execution_at` est arrivé — c'est déjà son rôle, pas de changement.
- Bien stocker `jpo_date` en ISO date (YYYY-MM-DD) dans le contexte pour que le calcul J-X soit déterministe.
