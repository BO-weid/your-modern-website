## Harmonisation des statuts « Pas de réponse » (règle clarifiée)

### Règle métier

Pour un lead brochure, le statut dérivé final dépend de la combinaison `first_call_status` (fc) × `second_call_status` (sc) :

| fc            | sc           | Statut dérivé        |
|---------------|--------------|----------------------|
| `no_response` | (vide)       | **`pending`** (À rappeler) |
| `no_response` | `voicemail`  | **`no_answer`** (Pas de réponse) |
| (vide)        | `voicemail`  | **`no_answer`** (Pas de réponse) |
| `no_response` | `no_response`/`no_answer` | **`no_answer`** (Pas de réponse) |
| `voicemail`   | n'importe quoi non `done` | **`no_answer`** (Pas de réponse) |
| `done` ou sc=`done` | —      | statut brut (appel abouti) |

**Règle synthétique** à appliquer dans `getDerivedStatus` (après les exclusions prioritaires `candidate` / `lost` / `qualified` / `to_follow`, et avant la branche « À rappeler aujourd'hui ») :

```text
noResp = { 'no_response', 'no_answer', 'voicemail' }
hasSuccess = (fc === 'done') || (sc === 'done')

si !hasSuccess et:
  - sc ∈ noResp                          → 'no_answer'   (couvre voicemail seul, no_response+voicemail, 2 pas-de-réponse)
  - fc === 'voicemail' et sc vide        → 'no_answer'
  - fc === 'no_response' et sc vide      → laisser passer en 'pending' (À rappeler)
```

Autrement dit : **dès qu'il y a un `voicemail` (n'importe où) OU un second appel sans réponse, c'est `no_answer`**. Le seul cas qui reste « À rappeler » est `first_call = no_response` sans aucun second appel.

### Code (BrochureLeadsTable.tsx, fonction `getDerivedStatus`)

Remplacer le bloc actuel « Deux appels successifs sans réponse → no_answer » par :

```ts
const noResp = new Set(['no_response', 'no_answer', 'voicemail']);
const hasSuccess = fc === 'done' || sc === 'done';
if (!hasSuccess) {
  // Un voicemail (1er ou 2e) OU un second appel sans réponse → Pas de réponse
  if (sc && noResp.has(sc)) return 'no_answer';
  if (fc === 'voicemail') return 'no_answer';
}
// fc === 'no_response' sans sc → continue vers la branche « À rappeler aujourd'hui »
```

### Stat « Pas de réponse »

Ajouter une carte stat « Pas de réponse » (palette orange `bg-orange-500/10 text-orange-400 border-orange-500/30`) cliquable → `setFilterStatus('no_answer')`. Compteur : `filteredLeads.filter(l => getDerivedStatus(l) === 'no_answer').length`.

La grille `grid-cols-2 md:grid-cols-6` passe à `md:grid-cols-7` pour accueillir la nouvelle carte (Total / Candidat / À rappeler / À suivre / Pas de réponse / Qualifié / Perdu).

### Hors périmètre

- Pas de changement de palette (les badges orange existent déjà).
- Pas de modification de `candidate` / `qualified` / `lost` / `to_follow`.
- Pas de migration SQL ni de modif du `CRMDashboard`.

### Fichier modifié

- `src/components/admin/BrochureLeadsTable.tsx` — règle clarifiée dans `getDerivedStatus`, ajout de la carte stat « Pas de réponse ».
