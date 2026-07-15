## Ce que je constate en croisant la base

Décompte réel (contacts_prepa, dernier lead brochure par contact, aujourd'hui 7 juillet 2026, encore année scolaire 2025/2026) :

```text
Latest brochure = pending   Prio  NonPrio  → destination attendue
  Terminale ........ 4        2      2      bloc 1 (Terminale)
  Post-Bac ......... 5        0      5      bloc 1 (Post-Bac)
  Inconnu .......... 71       1     70      bloc 3 (Inconnu à qualifier)
  Première ......... 6        0      6      bloc 3 (Premières)  ← promo peut basculer
  Seconde .......... 0        0      0      bloc 3 (Secondes)

Latest brochure = follow_up
  Terminale ........ 2   |  Post-Bac ........ 4 (2 prio)
  Première ......... 2 (1 prio) | Seconde .... 3 (1 prio)
  Inconnu .......... 3
  → bloc 2 : ~14 brochures + priorité parcoursup en follow_up (~24 relancés)
```

## Ce qui cloche dans l'UI actuelle

1. **Bloc 1 sans sous-chiffres** → tu ne vois pas quel bullet pèse combien, et l'Inconnu semble "compté deux fois" alors que ce sont deux populations différentes (Inconnu <7 j en bloc 1, Inconnu ≥7 j en bloc 3).

2. **Seconde/Première = 0 en bloc 3** est en fait *vrai* dans le scope prépa :
   - Seconde pending prépa = 0 (aucune brochure Seconde toujours en attente dans contacts_prepa).
   - Première pending prépa = 6, MAIS `computeNiveauActuel` promeut chaque « Première » entrée avant sept 2025 en « Terminale » (année scolaire terminée). Donc la plupart des « Première » DB deviennent Terminale côté UI → elles atterrissent dans bloc 1 Terminale. C'est le comportement attendu, mais peu lisible.

3. **À relancer = 0** : la boucle bloc 2 fonctionne (ma vérif DB confirme ~14 brochures follow_up + ~24 parcoursup). Si le compteur reste à 0 dans l'UI, c'est que la boucle a été shuntée par un `bloc1Ids.has(cid)` en amont (les priority parcoursup en `follow_up` sont peut-être vacuumées à tort par le loop priority ; à vérifier une fois le sous-chiffre ajouté).

4. **Aucun sous-compte en bloc 2** non plus → même problème d'opacité.

## Fix proposé (un seul fichier : `src/components/admin/CRMDashboard.tsx`)

### 1. Sous-chiffres partout

Chaque bullet devient une ligne avec compteur à droite, comme le bloc 3.

- **Bloc 1 « À appeler · aujourd'hui »**
  - Brochures « à appeler » Terminale — `bloc1.terminale.length`
  - Brochures « à appeler » Post-Bac / prépa — `bloc1.postBac.length`
  - Priorités Parcoursup à appeler — `bloc1.parcoursup.length`
  - *(la ligne « niveau inconnu » disparaît → voir §2)*

- **Bloc 2 « À relancer »**
  - Brochures « à relancer » — `bloc2.brochures.length`
  - Priorités Parcoursup à relancer — `bloc2.parcoursup.length`

Le gros chiffre du dessus reste = somme dédupliquée = `bloc1Ids.size`. Idem pour « À RELANCER · N » à droite.

### 2. Inconnu : plus de double-affichage

Tous les Inconnus en pending descendent en **bloc 3 → « Niveau inconnu (à qualifier) »**, sans seuil 7 j. Un contact avec niveau inconnu n'a de toute façon pas d'urgence tant qu'il n'est pas qualifié — l'urgence Parcoursup est déjà couverte par la ligne « Priorités Parcoursup à appeler » du bloc 1 (qui, elle, dédup les Inconnus prioritaires).

Effet : le petit chiffre inconnu <7 j (~1-5) qu'on voyait dans bloc 1 disparaît ; on ne verra plus jamais le même contact dans deux blocs à la fois.

### 3. Vérification bloc 2

Une fois les sous-chiffres visibles, on vérifiera dans le navigateur pourquoi il tombait à 0 (soupçon : la boucle priorité vacuumait les parcoursup follow_up dans bloc 1). Si confirmé, patch : dans la boucle priorité de bloc 1, exclure explicitement les `bucket === 'follow_up'` (déjà le cas via le check `bucket in {null,'pending'}`, mais on ajoutera un test symétrique pour éviter que `bucket` renvoie autre chose que ce qu'on attend).

### 4. Note UX pour Seconde/Première

Petit texte gris sous le bloc 3 : *« Les Premières entrées avant sept. 2025 sont désormais comptées en Terminale (promotion automatique). »* — pour désamorcer la surprise « où sont mes Premières ? ».

### Détails techniques

Remplacer le retour `recontacterBuckets` par une structure typée :

```ts
{
  toCallToday: { all: string[], terminale: string[], postBac: string[], parcoursup: string[] },
  toRelance: { all: string[], brochures: string[], parcoursup: string[] },
  laterSecondes: string[],
  laterPremieres: string[],
  laterInconnus: string[],
}
```

Les 3 boucles (bloc 1 brochure, bloc 1 priorité, bloc 2 brochure, bloc 2 priorité, bloc 3) restent basées sur `latestLeadByContact` (fix récent) et remplissent les sous-Sets sans double-comptage grâce à l'ordre : brochure d'abord, puis priorité en excluant ce qui est déjà pris.

Type-check + Playwright pour vérifier chaque sous-chiffre après build.
