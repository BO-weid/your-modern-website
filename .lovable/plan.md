## Ce qui cloche avec la version actuelle

J'ai extrait les vrais compteurs de la base (dernière interaction brochure par contact, statut d'appel dérivé) :

```text
Brochures « à appeler » (call_status = pending) :
  Terminale non qualifié ............... 23
  Première non qualifié ................ 16
  Seconde non qualifié .................  8
  Post-bac / prépa (« Autre ») ......... 26
  Niveau INCONNU (classe vide) ........ 169   ← le vrai coupable du "mille gus"
     dont récents < 30 j .............. 101
     dont 30-90 j ......................  59
     dont > 90 j .......................  10

Brochures « à relancer » (call_status = follow_up) : ~14 (dont ~2 Terminale, ~1 Première, ~3 Inconnu, ~8 Autre)
Brochures « sans réponse » (no_answer dérivé)      : ~225   ← à EXCLURE de "à appeler"
```

Deux bugs dans mon implémentation précédente :

1. **Bloc 1 gonflé par 170 "Inconnus"** → le gros chiffre devient absurde.
2. **Bloc 1 « Parcoursup à appeler »** utilisait un test trop laxiste (`!has(follow_up|qualified|lost|candidate)`), qui laissait passer les « sans réponse » et créait des faux posiuttifs — d'où ton reproche.

## Nouvelle logique (proposée)

Règle simple : **« à appeler »** = brochure dont le statut d'appel est explicitement `pending` (= « À appeler » dans l'onglet brochure) OU contact Priorité Parcoursup dont le bucket brochure est `pending` (jamais `no_answer`, jamais `follow_up`). Les 170 « niveau inconnu » sortent de bloc 1 et descendent en bloc 3 pour qualification différée — sauf ceux de moins de 7 jours qui restent urgents.

### Bloc 1 — À appeler · aujourd'hui  (gros chiffre)

Union dédupliquée par `contact_id`, chaque item vérifie `derived === 'pending'` (donc jamais `no_answer`, jamais `follow_up`, jamais `qualified`, jamais `candidate`) :

- **Terminale non qualifié** — `niveau_actuel === 'Terminale'` ET `followUp.qualification` vide → ~23
- **Post-bac / prépa** (classe renseignée hors Seconde/Première) → ~26
- **Niveau inconnu récent** — `niveau_actuel` non résolu ET `interaction.created_at > now - 7 j` → ~25 (estimation ; à mesurer précisément à l'exécution)
- **Priorité Parcoursup à appeler** — `computeContactPriority(...).isPriority === true` ET (soit aucun brochureLead, soit le brochureLead le plus récent a `derived === 'pending'`). Exclut explicitement `no_answer`, `follow_up`, `qualified`, `lost`, `candidate`.

Ordre de grandeur attendu du gros chiffre : **~60-80**, plus **~50** de Priorité Parcoursup à appeler (à mesurer). Plus jamais 250.  
  
précisions : Non, pour le bloc à rappeler aujourd'hui c'est terminale + statut pending / post bac/prépa + statut pending / niveau inconnu et statut pending des appels aussi + compute comme tu fais pour priority

### Bloc 2 — À relancer

Union dédupliquée, chaque item vérifie `derived === 'follow_up'` :

- **Brochure follow_up** — `derived === 'follow_up'` → ~14 bruts, sans doute ~7 après exclusion des candidats/perdus (cohérent avec ton estimation)
- **Priorité Parcoursup à relancer** — contact prioritaire ET le brochureLead le plus récent a `derived === 'follow_up'` (OU `next_follow_up_date` échue côté priorité) → ~20 attendus

### Bloc 3 — Ultérieurement à qualifier

Sous-catégories, chacune = brochureLeads `derived === 'pending'` non déjà comptés en bloc 1 ou 2 :

- **Secondes** — `niveau_actuel === 'Seconde'` → ~8
- **Premières** — `niveau_actuel === 'Première'` → ~16 (inclut bien les Seconde/Première que tu n'as pas encore appelés et qui étaient marqués « à appeler » dans l'onglet brochure)
- **Niveau inconnu (à qualifier)** — `niveau_actuel` non résolu ET interaction > 7 j → ~145 (les 170 moins les ~25 récents)  
  
Je comprends toujours pas ton niveau inconnu comment il est si haut...

Les 3 sous-catégories restent des liens cliquables discrets, en `text-muted-foreground`, pour bien signaler « pas urgent ».

## Fichier modifié

Un seul : `src/components/admin/CRMDashboard.tsx` (blocs déjà en place, on ajuste le calcul et on ajoute une 3ᵉ sous-catégorie à bloc 3 pour les Inconnus). Aucun autre composant touché, aucune migration.

### Détail technique du calcul (à confirmer)

- `**isParcoursupPriority(cid)**` = `computeContactPriority(signals).isPriority`, avec les mêmes `signals` que `AdminCRM.tsx` (candidature partielle, brochure hot/warm, JPO passée sans suite, `is_priority` manuel, hors `priority_dismissed_at`). Pas juste `is_priority OR hasCandidature` comme actuellement.
- `**brochureBucketByContact(cid)**` = le `derived` du brochureLead le plus récent de ce contact (`pending | follow_up | no_answer | qualified | candidate | lost | to_follow | event`). Si aucun lead : `null`.
- Bloc 1 : `derived === 'pending'` OU (`isParcoursupPriority` ET `bucket in {null, 'pending'}`).
- Bloc 2 : `derived === 'follow_up'` OU (`isParcoursupPriority` ET `bucket === 'follow_up'`).
- Bloc 3 : `derived === 'pending'` ET pas déjà en bloc 1/2, splitté par `niveau_actuel`.

Le gros chiffre reste = `bloc1.length`. Chaque ligne linke avec les paramètres CRM appropriés (`?leadStatus=pending&niveau=...`).

## Points à confirmer

1. Est-ce OK de sortir les **170 "niveau inconnu"** de bloc 1 pour les mettre en bloc 3 « à qualifier plus tard », en gardant uniquement les **< 7 j** en bloc 1 ? (Alternative : tous en bloc 3, ou seuil différent — 14 j, 30 j.) es-tu bien sûr qu'il y a 170 personnes à la fois en niveau inconnu et qui n'ont jamais été rappelés (meme en sans réponse) ?
2. Est-ce OK de mettre les **~26 Post-bac/prépa non qualifiés** dans bloc 1 (ils sont proches de tes candidats immédiats) ? Alternative : les faire descendre en bloc 3 comme sous-catégorie « Autres ».
3. Une fois validé, je switche en build et je fais les modifs + je vérifie visuellement via Playwright.