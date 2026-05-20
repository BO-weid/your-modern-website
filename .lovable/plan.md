## Diagnostic

Le contact `coletteadida@yahoo.com` existe bien en base mais n'apparaît dans aucun onglet du CRM prépa. Cause identifiée :

- `created_at = 18/12/2025` (date d'entrée dans le CRM, après import)
- `first_interaction_at = 29/05/2025` (date de première interaction réelle)
- Dans `AdminCRM.tsx` (ligne 283-303), la fonction qui sépare `currentYearContacts` / `previousYearContacts` utilise **`first_interaction_at` en priorité** sur `created_at`.
- Comme `29/05/2025 < 01/09/2025` (début d'année scolaire), Colette est rangée dans **"Année précédente"** et invisible dans "Tous", "Brochures", "À prioriser", etc.

**Ampleur** : `733 contacts` sont dans le même cas (créés après le 01/09/2025 mais avec `first_interaction_at` avant). Ce sont essentiellement des leads importés (lycées, écoles partenaires, sources externes type "GSMB", "IPEST", "Lycée…"). **Tous ces leads sont actuellement invisibles dans les onglets principaux du CRM.**

## Correction proposée

**Changer la règle de classification** dans `AdminCRM.tsx` (lignes 283-303) :

Utiliser `GREATEST(first_interaction_at, created_at)` au lieu de `first_interaction_at ?? created_at`.

Rationale : un contact appartient à l'année scolaire en cours dès lors qu'**au moins l'une des deux dates** y tombe. Cela couvre :
- les leads "frais" (les deux dates récentes) ✅
- les leads importés rétroactivement (created_at récent, first_interaction_at ancien) ✅ — corrige le bug
- les vrais leads anciens (les deux dates anciennes) → restent en "Année précédente" ✅

```ts
const refDate = new Date(Math.max(
  contact.first_interaction_at ? new Date(contact.first_interaction_at).getTime() : 0,
  contact.created_at ? new Date(contact.created_at).getTime() : 0,
));
if (refDate >= schoolYearStart) current.push(contact);
else previous.push(contact);
```

## Vérifications après correction

1. Rechercher Colette Adida dans l'onglet "Tous" → doit apparaître.
2. Compteur "Année précédente" doit baisser de ~733.
3. Compteur "Tous" / "Année courante" doit augmenter d'autant.
4. Aucun lead ne doit disparaître ailleurs (les contacts vraiment anciens ont leurs 2 dates < 01/09/2025).

## Fichiers modifiés

- `src/pages/admin/AdminCRM.tsx` (lignes 283-303) — uniquement la logique de tri par année. Aucune autre fonctionnalité touchée. Aucune migration SQL.

## Note

Aucun lead n'a été perdu : ils sont tous présents en base, simplement rangés au mauvais endroit. Après le fix, les 733 leads concernés réapparaîtront immédiatement.
