## Tableau brochures — Dernier appel, « À rappeler » revu, « À suivre » et « Candidat »

Modifications dans `src/components/admin/BrochureLeadsTable.tsx` (sans changement de schéma DB).

### 1. Nouvelle colonne « Dernier appel »

- Insérer une colonne entre « 2e appel » et « Statut appel ».
- Affiche dynamiquement la date la plus récente parmi :
  - `brochure_follow_ups.call_date`,
  - dernière entrée pertinente de `contact_activity_logs` du contact dont `action_type` correspond à un appel/tentative.
- Format : « il y a X jours » + date courte. `—` si jamais appelé.
- Étendre le `useQuery` pour récupérer `contact_activity_logs` filtrés sur les `contact_id` de la liste.

### 2. Condition « À rappeler aujourd'hui » revue

Un lead est « à rappeler aujourd'hui » si **toutes** les conditions :
- statut d'appel n'est ni `qualified`, `lost`, ni « candidat » (cf. §4),
- au moins un appel a été noté **OU** la demande date d'avant aujourd'hui,
- la dernière date d'appel est **strictement antérieure à aujourd'hui** (date du jour exclue).

Quelqu'un appelé aujourd'hui n'apparaît plus comme à rappeler.

### 3. Catégorie dynamique « À suivre » (exclut les perdus)

Ajouts UI :
- Nouvelle carte stat « À suivre ».
- Nouvelle valeur de filtre `to_follow` + badge dans la colonne statut, calculé dynamiquement (jamais stocké).

**Exclusions strictes** — un lead n'est jamais « à suivre » si :
- `call_status === 'qualified'`, ou `'lost'`,
- `qualification` est renseignée,
- le contact est « Candidat » (cf. §4).

Sinon, est « à suivre » si **l'un** des cas :
- un échange noté (`first_call_status`, `second_call_status`, `call_notes` non vides, ou une entrée `contact_activity_logs`),
- ou contact avec une ligne active dans `contact_tasks` (pending), `contact_reminders` (pending) ou `contact_scheduled_activities` (scheduled).

Trois requêtes parallèles ajoutées au `useQuery` pour construire un `Set` de contacts « à suivre ».

### 4. Nouvelle catégorie dynamique « Candidat »

Ajouts UI :
- Nouvelle carte stat « Candidat » (couleur emerald/teal, distincte de qualifié).
- Nouvelle valeur dans le select « Statut appel » et nouveau badge dans la colonne statut.

Définition (calculée côté front, jamais stockée, **prioritaire sur tout le reste** — y compris « pending », « À suivre », statuts d'appel manuels) :

Un lead est « Candidat » si le contact a au moins une ligne dans `candidatures` (peu importe `submitted_at`/`status`, dès qu'une candidature existe).

Le `useQuery` ajoute une requête `candidatures` filtrée sur `contact_id IN (...)` pour construire un `Set` de contacts ayant candidaté.

Conséquence : à l'arrivée d'une nouvelle demande de brochure d'un contact qui a déjà candidaté, son statut affiché est d'emblée « Candidat » et non « À rappeler ».

### Ordre de priorité d'affichage du statut (de haut en bas)

1. **Candidat** — si une candidature existe
2. **Lost** — si `call_status === 'lost'`
3. **Qualified** — si `call_status === 'qualified'` ou `qualification` renseignée
4. **À suivre** — si conditions §3
5. **À rappeler** — si conditions §2
6. Sinon : statut brut existant (no_answer, called, follow_up, ou pending par défaut)

### 5. Impact sur le compteur « brochures → candidatures » du dashboard CRM

Vérification dans `src/components/admin/CRMDashboard.tsx` (ligne ~193) :

```
candidaturesFromBrochure = candidatures.filter(c =>
  brochureContactIds.has(c.contact_id) || c.source_type === 'brochure'
)
```

Le compteur **utilise déjà la même règle** (présence d'une candidature pour un contact ayant demandé une brochure). Donc :
- afficher le badge « Candidat » dans le tableau **n'altère rien** au compteur,
- toute personne notée « Candidat » dans le tableau est déjà comptabilisée dans le « X candidatures / Y brochures » du dashboard,
- aucune modification à faire dans `CRMDashboard.tsx`.

### Hors périmètre

- Aucun changement de schéma DB.
- Pas de modification du composant brochures School Talents partielles.
- Pas de modification de la logique du compteur dashboard (déjà cohérente).
