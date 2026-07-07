## Objectif

Sur `/admin/crm` (dashboard CRM Prépa, composant `CRMDashboard.tsx`), remplacer la carte actuelle « À recontacter » (qui compte uniquement `todayFollowUps.length` = tous les leads brochure `pending`) par une carte structurée en **3 blocs** qui séparent ce qui est vraiment urgent aujourd'hui de ce qui peut attendre — pour ne plus donner l'impression de « mille gus à rappeler » quand la majorité sont des Secondes/Premières à qualifier plus tard.

## Nouvelle structure de la carte

```text
┌─ À recontacter ──────────────────────────┐
│                                          │
│  À appeler                               │
│  Aujourd'hui · <n>                       │
│    • Terminales non qualifiés (à appeler)│
│    • Niveau de classe inconnu            │
│    • Priorités Parcoursup à appeler      │
│                                          │
│  À relancer · <n>                        │
│    • Priorités Parcoursup en « à relancer »│
│    • Brochures en « à relancer »         │
│                                          │
│  Ultérieurement à qualifier              │
│    • Terminales à qualifier · <n>        │
│    • Secondes · <n>                      │
│    • Premières · <n>                     │
│                                          │
└──────────────────────────────────────────┘
```

Chaque ligne reste cliquable et navigue vers `/admin/crm` avec le filtre correspondant (comme le fait déjà le bouton actuel avec `?leadStatus=pending`).

## Règles de calcul (à confirmer si besoin)

Sources déjà chargées dans `CRMDashboard.tsx` : `brochureLeads` (avec `derived` via `getDerivedBrochureStatus`), `contacts` (`contacts_prepa`), `followUps`, `priorityMap` équivalent (à recalculer localement via `computeContactPriority` — même règles que `PriorityLeadsTable`). Niveau de classe : champ `niveau_actuel` sur `contacts_prepa` (normalisé via `src/lib/niveauActuel.ts` en `Seconde | Première | Terminale | Post-Bac`).

**Bloc 1 — « À appeler / Aujourd'hui »** (union, dédupliquée par `contact_id`) :

- Leads brochure dont `derived === 'pending'` ET le contact est **Terminale** ET non qualifié (`followUp.qualification` vide et `derived !== 'qualified'`).
- Leads brochure dont `derived === 'pending'` ET niveau de classe **inconnu / non renseigné** (pour qualifier).
- Contacts « Priorité Parcoursup » (`computeContactPriority(...).isPriority`) dont le `priorityCallBucket === 'pending'`.

**Bloc 2 — « À relancer »** (union dédupliquée) :

- Leads brochure `derived === 'follow_up'` (peu importe le niveau).
- Contacts Priorité Parcoursup dont `priorityCallBucket === 'follow_up'`.

**Bloc 3 — « Ultérieurement à qualifier »** (leads brochure `derived === 'pending'` uniquement, pas de doublons avec le bloc 1) :

- Terminales déjà qualifiés mais encore en pending ne comptent pas (ils sont exclus par la règle qualification).
- Sous-catégorie **Secondes** : `niveau_actuel === 'Seconde'`.
- Sous-catégorie **Premières** : `niveau_actuel === 'Première'`.
- On ajoute discrètement une petite ligne « Terminales à qualifier » = Terminales avec `qualification` déjà renseigné mais encore en pending (edge case), pour ne rien perdre — supprimable si tu préfères. --> supprimable

Le chiffre affiché en gros sur la carte devient uniquement **Bloc 1 (« À appeler aujourd'hui »)** — c'est le vrai indicateur d'urgence. Les blocs 2 et 3 sont affichés en dessous avec leur propre compteur mais ne rentrent pas dans le gros chiffre.

## Ce qu'on ne touche pas

- Les autres cartes du dashboard (Confirmations JPO, Réunions, Conversion brochure, Conversion appels, Hot leads). 
- Les autres onglets du CRM (Priorité Parcoursup, Brochures, etc.) — seuls les liens de navigation depuis la nouvelle carte pointent vers eux avec les bons filtres.
- Les statuts en base : tout reste dérivé côté front (aucune migration).

## Détails techniques

Fichier modifié : `src/components/admin/CRMDashboard.tsx`.

1. Dans le `useMemo` `kpis` :
  - Construire `contactById` (déjà présent) et un `niveauById` normalisé.
  - Construire un `priorityBucketByContact` en appelant `computeContactPriority` par contact (signals déjà largement calculés — factoriser avec ce que fait `AdminCRM.tsx`).
  - Remplacer `todayFollowUps` par 3 tableaux : `toCallToday`, `toRelance`, `laterToQualify` (avec sous-listes `secondes`, `premieres`, `terminalesQualifies`), dédupliqués par `contact_id`.
2. Dans le JSX de la carte « À recontacter » (lignes ~629-655) :
  - Garder le `Card` sombre existant.
  - 3 sections empilées avec titre + compteur + petite liste de motifs, chaque bloc cliquable vers `/admin/crm` avec le filtre approprié (`?leadStatus=pending`, `?leadStatus=follow_up`, `?niveau=seconde|premiere`).
  - Le `text-3xl` en haut = `toCallToday.length`.
3. Vérifier qu'on ne casse pas les autres consommateurs de `kpis.todayFollowUps` (rg confirme qu'il n'est utilisé que dans cette carte).

## Validation

- `tsgo` puis ouvrir `/admin/crm` via Playwright : capture d'écran de la carte, vérifier que les 3 compteurs s'affichent et que le gros chiffre correspond à `toCallToday.length` (petit sur un dataset réel).
- Cliquer sur chaque bloc, vérifier la redirection avec le bon paramètre.

## Points à me confirmer avant build (si tu veux ajuster)

- OK pour prendre `niveau_actuel` (via `resolveNiveauActuel`) comme source du niveau de classe ? (Alternative : `niveau_etudes` brut.) --> niveau actuel
- OK pour définir « Priorité Parcoursup » = `computeContactPriority(...).isPriority` (même règle que l'onglet Priorité) ?
- OK pour que le gros chiffre reflète **uniquement** le bloc 1 (« À appeler aujourd'hui ») ? oui