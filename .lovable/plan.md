## Harmonisation couleurs CRM brochures

### 1. Cartes stats — hiérarchiser les 3 importantes

Dans `BrochureLeadsTable.tsx` (lignes 388-431), garder les 7 cartes mais :

- **En avant (couleur pleine, conservées telles quelles)** :
  - À rappeler (amber)
  - À suivre (cyan)
  - Qualifiés (green)

- **En discret (fond neutre `bg-[hsl(220,20%,14%)]`, bordure `border-[hsl(220,20%,20%)]`, texte `text-muted-foreground` pour le label, valeur en couleur de la catégorie mais atténuée `text-{color}-400/60`)** :
  - Total brochures
  - Candidat
  - Pas de réponse
  - À relancer

### 2. « À relancer » → fuchsia

Remplacer partout `purple-500` par `fuchsia-500` pour le statut `follow_up` :
- `callStatusConfig['follow_up']` (ligne 52) : `bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30`
- Carte stat À relancer (lignes 425-430) : version discrète (cf. point 1) avec accent fuchsia atténué

### 3. « Pas de réponse » — orange unifié

Tous les badges « Pas de réponse » utilisent la même classe orange :
- `callStatusConfig['no_answer']` ligne 49 : déjà `bg-orange-500/10 text-orange-400 border-orange-500/30` ✓
- `firstCallOptions['no_response']` ligne 87 : déjà orange ✓
- Carte stat Pas de réponse (lignes 401-406) : passe en version discrète

Le badge **Message vocal** (`secondCallOptions['voicemail']`, ligne 92) **conserve l'amber** pour le distinguer visuellement (il déclenche bien le statut dérivé `no_answer`, mais reste un libellé différent).

### Hors périmètre

- Pas de modification de la logique `getDerivedStatus` (déjà correcte).
- Pas de migration SQL.
- Pas de modification de `CRMDashboard.tsx`.

### Fichier modifié

- `src/components/admin/BrochureLeadsTable.tsx`
