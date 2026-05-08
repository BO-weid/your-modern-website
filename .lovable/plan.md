## Révision « À suivre » + correction compteur conversion brochures

### 1. « À suivre » — logique resserrée (BrochureLeadsTable.tsx)

Trop de leads tombent en « À suivre » parce que tout appel noté (même `no_answer` ou `voicemail`) déclenche le statut. Nouvelle règle :

**Un lead est « À suivre » uniquement si l'une de ces conditions est vraie :**
- une tâche `pending` dans `contact_tasks`, ou
- un rappel `pending` dans `contact_reminders`, ou
- une activité `scheduled` dans `contact_scheduled_activities`, ou
- l'utilisateur l'a manuellement classé « À suivre » (nouveau champ stocké, cf. §2).

**Ne déclenchent plus « À suivre » automatiquement** :
- un `first_call_status` à `no_answer` / `voicemail`,
- deux appels successifs (`no_answer` + `voicemail` ou toute combinaison de pas-de-réponse),
- la simple présence de `call_notes`,
- une entrée dans `contact_activity_logs`.

Exclusions inchangées : `candidate`, `qualified`, `lost`, `qualification` renseignée → jamais « À suivre ».

`hasInteractionNoted` est supprimée. `isToFollow = !exclu && (hasPlanned || isManuallyToFollow)`.

### 1bis. « À rappeler » — exclusion des deux pas-de-réponse

Quand les **deux** appels (`first_call_status` ET `second_call_status`) sont renseignés en `no_answer` ou `voicemail`, le lead **ne doit plus apparaître en « À rappeler »**. Il bascule automatiquement en statut dérivé `no_answer` (badge gris/neutre déjà existant) jusqu'à ce que l'utilisateur reprenne contact ou planifie une action.

Règle appliquée dans `getDerivedStatus` :
- si `first_call_status` ∈ {`no_answer`,`voicemail`} ET `second_call_status` ∈ {`no_answer`,`voicemail`} → renvoyer `no_answer` (et donc ni `pending`/à rappeler, ni `to_follow`).
- un seul `no_answer`/`voicemail` (sans 2e appel) → reste en « À rappeler ».

Cas couvert : « no_answer + no_answer », « no_answer + voicemail », « voicemail + voicemail », « voicemail + no_answer ».

### 2. Classement manuel « À suivre »

- Migration : `ALTER TABLE brochure_follow_ups ADD COLUMN manual_to_follow boolean NOT NULL DEFAULT false;`
- Dans la colonne « Statut appel » du tableau, ajout d'une option `to_follow` dans le `Select`. La sélectionner met `manual_to_follow = true`.
- Le badge dérivé « À suivre » s'affiche dès que `manual_to_follow` est vrai (et hors exclusions).
- Repasser sur un autre statut → `manual_to_follow = false`.

### 3. Correction du compteur « brochures → candidatures » (CRMDashboard.tsx)

Diagnostic : la requête `brochureInteractions` (`from('interactions').eq('interaction_type','brochure')`) est plafonnée à 1000 lignes par défaut Supabase. Si la table dépasse 1000 brochures sur l'année, les `contact_id` des candidats récents peuvent ne pas figurer dans `brochureContactIds` ; le `||` fallback `c.source_type === 'brochure'` ne matche jamais (les candidatures n'ont pas ce `source_type`). Résultat : compteur à 0 malgré la présence de candidats.

Corrections :
- Pagination par `.range()` récursive (pattern conforme à la mémoire projet) sur `brochureInteractions`.
- Idem sur `candidatures` par sécurité.
- Conserver la fenêtre `gte('created_at', 1er sept de l'année courante)` (cohorte rentrée).

### Ordre de priorité d'affichage du statut

```text
Candidate > Lost > Qualified > À suivre (manuel ou planifié)
  > no_answer (2 pas-de-réponse) > À rappeler > pending brut
```

### Hors périmètre

- Pas de modification des logiques `qualified`, `lost`, `candidate`.
- Pas de touche au composant brochures School Talents partielles.

### Fichiers à modifier

- `src/components/admin/BrochureLeadsTable.tsx` — refonte `isToFollow`, nouvelle règle 2 pas-de-réponse → `no_answer`, option `to_follow` dans le Select, mutation `manual_to_follow`.
- `src/components/admin/CRMDashboard.tsx` — pagination `.range()` récursive.
- Migration SQL : ajout `brochure_follow_ups.manual_to_follow`.
