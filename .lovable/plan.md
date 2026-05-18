## Diagnostic du bug "Univers"

### Ce que j'ai trouvé

Sur la capture, le filtre **Univers = "Prépa"** est sélectionné mais les contacts affichés (Amdjed El bahi, Helen Chapuys, Yanis Mercha, Sébastien Saint-dizier) portent tous le badge **⭐ Talents**. Vérifications en base :

- Tous ces contacts ont `source = 'crm_talents_backfill'` (ils ont été importés depuis la table `crm_talents`, ce sont des sportifs/artistes : basket, etc.).
- `programs_interested` est `null`, aucune candidature.
- D'après `classifyContact`, leur univers calculé est bien `**talents**` (la règle `source ILIKE '%talents%'` matche en priorité).

### Deux problèmes distincts

**Problème 1 — Le filtre Univers ne filtre pas réellement.**
Le `Select` affiche "Prépa" mais des contacts `universe='talents'` apparaissent. Le compteur "Copier les emails (318)" n'est pas cohérent avec les ~6 vrais contacts prépa en base. Le state `filterUniverse` est correctement câblé dans `filteredContacts`, donc le bug est probablement ailleurs : soit la valeur affichée du Select ne correspond pas à la valeur du state (libellé "Prépa" mais value `all`), soit `contactSignals.get(contact.id)` retourne `undefined` pour la majorité des contacts (signals construits sur un sous-ensemble vs `currentYearContacts` plus large), ce qui fait que `sig?.universe === 'prepa'` est `false` et tout passe... mais comme ça reste cohérent avec `all`, je dois confirmer en lisant l'état exact au runtime.

**Problème 2 — La classification "Talents" écrase trop fortement les autres signaux.**
`source = 'crm_talents_backfill'` n'est qu'un **marqueur d'import** (il signale d'où provient la ligne dans le CRM), pas nécessairement l'intention finale du lead. Un contact peut être listé dans `crm_talents` ET avoir téléchargé une brochure prépa, ou venir d'un lycée prépa. La règle actuelle range tout ce qui contient "talents" en `talents`, sans regarder les autres signaux (interactions brochure prépa, follow-ups brochure, etc.).

### Plan d'amélioration

#### 1. Corriger le filtre Univers (Problème 1)

- Auditer `AdminCRM.tsx` ligne 464-477 : ajouter un `console.log(filterUniverse, sig?.universe)` temporaire pour confirmer où la chaîne casse.
- Vérifier que `contactSignals` couvre bien tous les `currentYearContacts` (sinon, défaut à `'autre'` au lieu de laisser passer).
- Patch défensif :
  ```ts
  const universe = contactSignals.get(contact.id)?.universe ?? 'autre';
  const matchesUniverse = filterUniverse === 'all' || universe === filterUniverse;
  ```

#### 2. Affiner `classifyContact` (Problème 2)

Nouvelle priorité (du plus fort au plus faible) :

```text
1. Candidature soumise → universe du programme de la candidature
2. Interaction brochure (table brochure_interactions) → universe de la brochure
3. programs_interested (déclaratif formulaire) → universe correspondant
4. hasStageEnrollment → 'stage'
5. source = stage_checkout / summer-camp → 'stage'
6. Présence dans crm_talents (via contact_id) → 'talents'
7. source ILIKE %prepa%, %mpsi%, %pcsi% → 'prepa'
8. source = 'crm_talents_backfill' SEUL, sans autre signal → 'talents'
9. Sinon → 'autre'
```

Le changement clé : `crm_talents_backfill` ne gagne plus si un signal "prépa" plus récent existe (brochure prépa téléchargée, candidature MPSI/PCSI déposée).

Passer `brochureInteractions` (déjà chargées dans `AdminCRM`) à `classifyContact` via un nouveau paramètre `brochurePrograms: string[]`.

#### 3. Rendre l'univers visible et auditable

Sur chaque ligne de la liste "Tous", ajouter un badge **Univers** distinct des badges source actuels :

```text
[Univers: Prépa]  ⭐ Talents  📘 Brochure  ...
```

Couleurs : Prépa = bleu nuit, Talents = orange, Stage = ambre, Autre = gris. Cela permet de vérifier d'un coup d'œil si la classification est correcte, et de détecter immédiatement les cas litigieux comme ceux de la capture.

#### 4. Outil de réconciliation (optionnel, à valider)

Page admin /debug ou bouton dans CRM : liste les contacts classés `talents` qui ont aussi un signal `prepa` (brochure prépa, candidature MPSI/PCSI). Te permet de corriger manuellement leur `source` ou d'ajouter un override.

### Hors scope

- Pas de changement aux onglets Brochures / À prioriser (la classification améliorée se propagera automatiquement puisqu'ils utilisent le même `contactSignals`).
- Pas de migration de données : on corrige la logique de classification, pas les `source` en base.

### Fichiers concernés

- `src/lib/contactUniverse.ts` — nouvelle priorité de classification, nouveau paramètre `brochurePrograms`.
- `src/pages/admin/AdminCRM.tsx` — passer `brochureInteractionByContact` à `classifyContact`, fix défensif du filtre, ajouter badge Univers dans `ContactRow`.
- Aucune migration SQL.

### Question

Veux-tu que je commence par **(A)** corriger uniquement le filtre + ajouter le badge Univers visible (rapide, te permet de voir où la classification se trompe), ou **(B)** faire les deux d'un coup avec la nouvelle logique de priorité ?

--> Fais les deux