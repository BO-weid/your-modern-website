## Pourquoi 525 (au lieu de ~50)

J'ai remonté deux bugs dans `src/components/admin/CRMDashboard.tsx` en croisant les données réelles :

**Données brutes (base) :**
- Contacts prépa dont le **dernier** lead brochure est en `pending` : **157** (Terminale 17 · Post-Bac ~14 · Seconde 6 · Première 17 · Inconnu 103)
- Contacts ayant au moins **un** lead brochure pending (même si un autre lead plus récent est qualified/candidate/lost) : **181**
- Candidatures : 503 lignes, dont 197 « partielles » (soumises non finalisées OU status `en_cours`), 306 finalisées

Résultat attendu bloc 1 ≈ Terminale + Post-Bac + Inconnus <7 j + Priorité Parcoursup vraiment ouverte ≈ **50-70**.  
Résultat affiché : **525**.

### Bug 1 — bloc 1 raisonne par LEAD au lieu de par CONTACT

`leadsWithDerived.filter(x => x.derived === 'pending').forEach(...)` parcourt **chaque** interaction brochure. Un contact avec plusieurs interactions (ancienne pending + récente qualified/candidate) est quand même compté via son ancienne interaction pending. Les Sets dédupent le contact_id, mais l'inclusion elle-même est fausse : le contact n'a plus rien à faire en « à appeler ».

Fix : itérer `latestLeadByContact` (déjà construit lignes 362-371) et ne garder un contact que si **son dernier** brochure lead a `derived === 'pending'`. Même correction pour bloc 2 (follow_up) et bloc 3 (Secondes/Premières/Inconnus).

### Bug 2 — `hasPartialCandidature` prend TOUS les candidats

Ligne 387 : `hasPartialCandidature: hasCand` — donc les 306 candidatures **finalisées** déclenchent quand même la priorité `partial_candidature`. Résultat : ~265 contacts (475 candidats − 210 dismissed) marqués priority alors qu'ils ne devraient pas l'être, et la boucle `priorityByContact.forEach` les rajoute dans bloc 1 dès que leur bucket brochure est `null` ou `pending`.

Fix : dans la query `candidaturesRows` (ligne 152), sélectionner aussi `submitted_at, status`. Construire une `partialCandidateIds` = contacts ayant AU MOINS une candidature avec `submitted_at IS NULL` OU `status = 'en_cours'`. Passer `hasPartialCandidature: partialCandidateIds.has(cid)` (et garder `hasCandidature: candidatedIds.has(cid)` inchangé). C'est aligné avec la doc de `computeContactPriority` et avec la logique de l'onglet Priorité Parcoursup.

### Effet attendu après fix

- Bloc 1 « À appeler aujourd'hui » : passe de 525 à **~60-80**
- Bloc 2 « À relancer » : reste ~7-25
- Bloc 3 : Secondes ~6, Premières ~17, Inconnus (>7 j) ~80-90

## Fichier modifié

Un seul : `src/components/admin/CRMDashboard.tsx`
- Ajout `submitted_at, status` dans le select `brochure_follow_ups`… pardon, dans `candidatures` (ligne 152).
- Construction `partialCandidateIds: Set<string>` à côté de `candidateSet`.
- `computeContactPriority({...})` : `hasPartialCandidature: partialCandidateIds.has(cid)`.
- Blocs 1/2/3 : remplacer les 3 `leadsWithDerived.filter(...).forEach(...)` par une itération sur `latestLeadByContact` pour ne juger le contact que sur son lead le plus récent.

Aucune migration, aucun autre composant touché. Vérif type-check puis Playwright pour confirmer le nouveau chiffre visuel.
