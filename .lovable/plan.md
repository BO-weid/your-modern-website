## Diagnostic

Cas Inès (vérifié en base) : `call_status = 'pending'`, `call_date = aujourd'hui 13:16`, `next_follow_up_date = NULL`.

Dans `src/components/admin/CRMDashboard.tsx` (l. 156-163), le filtre `todayFollowUps` inclut tout lead `pending` sans `next_follow_up_date`, sans jamais regarder `call_date`. Inès apparaît donc dans la carte « À rappeler aujourd'hui » alors qu'elle vient d'être appelée.

## Correction (ciblée)

**Un seul fichier modifié** : `src/components/admin/CRMDashboard.tsx`.

Dans le filtre `todayFollowUps`, ajouter en tête une exclusion : si `call_date` existe et tombe aujourd'hui, le lead n'apparaît pas dans la carte. Demain, il réapparaîtra automatiquement.

```ts
const todayFollowUps = followUps?.filter(f => {
  // Déjà appelé aujourd'hui → ne plus afficher dans la carte du jour
  if (f.call_date && isToday(new Date(f.call_date))) return false;
  if (!f.next_follow_up_date) return f.call_status === 'pending';
  const followUpDate = new Date(f.next_follow_up_date);
  return isToday(followUpDate) || followUpDate < new Date();
}) || [];
```

## Hors scope (volontairement)

- **`BrochureLeadsTable` n'est PAS modifié.** Inès doit continuer à apparaître avec le statut « À rappeler » dans la liste call status — c'est son statut absolu, seul l'affichage de la carte du jour change.
- Pas de changement de schéma, pas de modification de `call_status` / logique d'appel.

## Vérification

- Recharger `/admin/crm` : Inès ne doit plus apparaître dans « À rappeler aujourd'hui », et le compteur baisse.
- Dans le tableau des brochures plus bas, son badge reste « À rappeler ».
- Demain, sans nouvel appel, elle réapparaîtra dans la carte du jour.
