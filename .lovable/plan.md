# Pourquoi le badge reste sur "Inconnu"

J'ai inspecté le code. Le problème n'est pas la sauvegarde (la classe est bien écrite en base) — c'est l'**affichage qui n'est pas rafraîchi** dans toutes les listes après la mise à jour.

Deux causes mécaniques :

1. **Dans la fiche contact ouverte**, le badge `NiveauBadge` reçoit `contact.classe` (la prop d'origine figée), pas `formData.classe` (la valeur que tu viens de choisir). Donc même après "Contact mis à jour", le badge à côté du nom continue d'afficher la valeur initiale tant que la fiche n'est pas fermée/rouverte.

2. **Sur la vue `/admin/crm?leadStatus=pending`**, la liste affichée vient du cache React Query `brochure-leads` (alimenté par `BrochureLeadsTable`). Or :
   - La mutation interne du `NiveauBadge` n'invalide que `crm-contacts` + `contacts`.
   - La mutation "Enregistrer" de `ContactProfileSheet` n'invalide que `admin-contacts` + `crm-contacts`.
   - **Aucun des deux ne touche `brochure-leads` ni `crm-brochure-followups-full`** → le contact dans la liste garde sa vieille `classe`, donc badge "Inconnu".

Conséquence : ça marche par chance là où la liste utilise `crm-contacts`, et ça reste muet partout ailleurs (brochures, suivis, priorité quand on édite depuis la fiche, etc.).

# Plan

## 1. Centraliser l'invalidation des contacts (1 helper)

Créer `src/lib/contactQueryKeys.ts` exportant :

```ts
export const CONTACT_QUERY_KEYS = [
  'crm-contacts',
  'contacts',
  'admin-contacts',
  'brochure-leads',
  'crm-brochure-followups-full',
  'crm-dashboard-contacts',
  'priority-leads',
];

export function invalidateAllContactQueries(qc: QueryClient) {
  CONTACT_QUERY_KEYS.forEach(k => qc.invalidateQueries({ queryKey: [k] }));
}
```

Avantage : une seule source de vérité, plus de divergences entre composants.

## 2. Utiliser le helper aux 2 points d'écriture de `classe`

- `src/components/admin/NiveauBadge.tsx` (`updateMutation.onSuccess`) → remplacer les 2 `invalidateQueries` par `invalidateAllContactQueries(queryClient)`.
- `src/components/admin/ContactProfileSheet.tsx` (`updateMutation.onSuccess`) → idem.

Effet : dès qu'on change la classe (badge OU sélecteur de la fiche), **toutes les listes** se rafraîchissent.

## 3. Fix visuel immédiat dans la fiche ouverte

Dans `ContactProfileSheet.tsx` ligne 269-274, remplacer :
```tsx
<NiveauBadge classe={(contact as any).classe} inferenceTexts={[(contact as any).notes]} />
```
par :
```tsx
<NiveauBadge classe={formData.classe} inferenceTexts={[formData.notes]} />
```

Effet : le badge à côté du nom change **instantanément** quand on choisit "Terminale" dans le `<Select>`, sans attendre le refetch réseau.

## 4. (Optionnel mais recommandé) Optimistic update sur la mutation de classe

Dans `NiveauBadge.updateMutation`, ajouter un `onMutate` qui patch directement le cache `crm-contacts` / `brochure-leads` avec la nouvelle `classe`. Avantage : zéro flicker, même sur une connexion lente. À ne faire que si l'effet "léger délai" est jugé gênant après les fixes 1-3.

# Fichiers touchés

- ➕ `src/lib/contactQueryKeys.ts` (nouveau, ~15 lignes)
- ✏️ `src/components/admin/NiveauBadge.tsx` (~3 lignes)
- ✏️ `src/components/admin/ContactProfileSheet.tsx` (~5 lignes)

Aucun changement de schéma DB, aucun impact backend, aucun risque de régression sur les workflows / templates email.

# Résultat attendu

- Tu choisis "Terminale" dans la fiche → le badge passe en rouge "Terminale" instantanément dans la fiche.
- Tu fermes la fiche → le badge "Terminale" apparaît aussi dans la liste `/admin/crm?leadStatus=pending`, dans le Kanban prioritaire, dans le dashboard, partout.
- Idem si tu cliques directement sur le badge "Inconnu" dans une liste pour le changer.
