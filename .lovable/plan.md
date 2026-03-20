

## Plan : Corriger la contrainte d'unicité des slugs d'événements

### Probleme

Quand on cree un evenement dont le titre genere un slug deja existant en base, l'insertion echoue avec l'erreur `duplicate key value violates unique constraint "evenements_slug_key"`.

### Solution

Modifier la logique de creation dans `src/pages/admin/AdminEvenements.tsx` pour :

1. **Ajouter un suffixe unique au slug** : Apres avoir genere le slug a partir du titre, ajouter automatiquement un suffixe base sur la date de l'evenement ou un timestamp (ex: `concert-piano-2026-06-23`).

2. **Verifier l'unicite avant insertion** : Avant d'inserer, faire un `SELECT` rapide pour verifier si le slug existe deja. Si oui, ajouter un compteur incremental (`concert-piano-2`, `concert-piano-3`, etc.).

3. **Afficher un message d'erreur plus clair** : Si malgre tout l'insertion echoue, afficher un toast indiquant que le slug est deja pris et proposer de le modifier manuellement.

### Fichier modifie

| Fichier | Modification |
|---|---|
| `src/pages/admin/AdminEvenements.tsx` | Logique de deduplication du slug dans `createMutation` + message d'erreur ameliore |

### Detail technique

Dans `createMutation.mutationFn` :
```
const baseSlug = event.slug || generateSlug(event.titre);
// Verifier si le slug existe
const { data: existing } = await supabase
  .from('evenements')
  .select('slug')
  .like('slug', `${baseSlug}%`);

let finalSlug = baseSlug;
if (existing && existing.length > 0) {
  finalSlug = `${baseSlug}-${existing.length + 1}`;
}
```

