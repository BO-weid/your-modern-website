## D'où viennent les 96

Le KPI « Relances » du dashboard compte, dans `contact_activity_logs`, les **contacts distincts** ayant reçu au moins un appel sortant (`action_type = 'appel_sortant'`) cette semaine. Une personne appelée 3 fois = 1. C'est pour ça que tu vois 96 alors qu'il y a bien plus de lignes d'appels en base.

Sur les 7 derniers jours par exemple : ~80 tentatives, mais seulement ~31 personnes réellement jointes (`new_value = 'repondu'`), le reste étant messagerie / pas de réponse.

## Ce que je propose

Transformer la carte « Relances » en KPI double, plus parlant :

- **Joints** (chiffre principal) : contacts distincts avec au moins un appel `repondu` cette semaine
- **Tentatives** (sous-ligne) : nombre total d'appels passés (toutes issues), + taux de décroché

Comparaison semaine précédente conservée sur les deux.

### Détails techniques

- `useWeeklyStats` (`src/hooks/useDashboardData.ts`) : remplacer les 2 requêtes `contact_activity_logs` par des requêtes qui remontent aussi `new_value`, et exposer `{ reached, attempts }` au lieu d'un seul nombre. Idem `useWeeklyChartData` pour la courbe (à choisir : joints ou tentatives — je partirais sur **joints** pour rester cohérent).
- `AdminDashboard.tsx` (ligne ~62) et la carte KPI correspondante : afficher joints en gros, tentatives + % décroché en petit dessous.
- « Joints » = `new_value = 'repondu'`. Les valeurs `messagerie`, `pas_de_reponse` et `NULL` comptent comme tentative seulement.

## Question rapide avant de coder

Le chiffre principal (celui en gros sur la carte), tu veux :

1. **Joints** (contacts distincts effectivement en ligne) — le plus « qualitatif »
2. **Tentatives** (toutes les lignes d'appel) — le plus « volume d'activité »
3. Les deux côte à côte, sans hiérarchie

Dis-moi et je pars là-dessus.

Oui, mais modulo attention on était en mensuel ! Or, je pense qu'il faut le faire sur 15 jours glissants.