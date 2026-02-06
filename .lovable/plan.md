
# Plan : Reprise de candidature avec persistance par cookies

## Objectif

Permettre à un candidat de reprendre sa candidature exactement là où il l'a laissée, même après avoir fermé son navigateur. Les données (y compris les documents partiellement uploadés) seront récupérées depuis la base de données grâce à un identifiant stocké en cookie/localStorage.

## Analyse de l'existant

### Ce qui fonctionne déjà
- Les candidatures partielles sont sauvegardées en base à chaque changement d'étape
- Le champ `current_step` indique l'étape atteinte
- Les documents uploadés sont stockés dans `bulletins_urls` et `copies_bac_urls`
- Le panneau admin affiche déjà tous les documents uploadés, y compris partiels

### Ce qui manque
- Aucune persistance côté client (les IDs sont en mémoire React seulement)
- Pas de récupération automatique au retour sur la page
- Les fichiers ne sont uploadés qu'à la soumission finale, pas en partiel

---

## Implémentation

### Partie 1 : Persistance de l'identifiant de candidature

**Fichier : `src/pages/Candidature.tsx`**

1. **Sauvegarder l'email et l'ID de candidature en localStorage** après chaque sauvegarde partielle :

```text
localStorage.setItem('weid_candidature_email', formData.email);
localStorage.setItem('weid_candidature_id', candidatureId);
localStorage.setItem('weid_contact_id', contactId);
```

2. **Au chargement de la page**, vérifier si une candidature en cours existe :
   - Lire l'email depuis localStorage
   - Appeler une nouvelle fonction pour récupérer la candidature partielle
   - Pré-remplir le formulaire avec les données récupérées
   - Positionner l'utilisateur sur la bonne étape

### Partie 2 : Nouvelle edge function de récupération

**Nouveau fichier : `supabase/functions/get-candidature-progress/index.ts`**

Cette fonction récupère une candidature partielle basée sur l'email ou l'ID :

Entrée :
- `email` : email du candidat
- `candidatureId` (optionnel) : ID direct de la candidature

Sortie :
- Données du contact (prénom, nom, téléphone, etc.)
- Données de la candidature (programme, étape, motivation, etc.)
- URLs des documents déjà uploadés
- Données du parent (si déjà saisies)

### Partie 3 : Modification du formulaire de candidature

**Fichier : `src/pages/Candidature.tsx`**

1. **Nouvel état** pour gérer la récupération :
   - `isRecovering` : indique si on est en train de récupérer une candidature
   - `hasExistingCandidature` : indique si une candidature partielle a été trouvée

2. **Nouvel effet au montage** (`useEffect`) :
   - Vérifier localStorage pour un email existant
   - Appeler l'edge function de récupération
   - Pré-remplir `formData` avec les données récupérées
   - Restaurer les IDs (`contactId`, `candidatureId`)
   - Positionner `step` sur `current_step` récupéré

3. **Affichage d'un indicateur visuel** :
   - Si candidature récupérée : afficher un message "Reprise de votre candidature"
   - Permettre à l'utilisateur de "recommencer à zéro" s'il le souhaite

4. **Gestion des fichiers déjà uploadés** :
   - Afficher les bulletins déjà présents dans `bulletins_urls`
   - L'utilisateur peut les conserver ou en re-uploader de nouveaux
   - Indicateur visuel "Fichier déjà envoyé" pour chaque document

### Partie 4 : Upload anticipé des fichiers (étape 3)

**Fichier : `src/pages/Candidature.tsx`**

Modifier la fonction de transition étape 3 → 4 pour :
1. Uploader immédiatement les fichiers sélectionnés vers le storage
2. Sauvegarder les URLs dans la candidature partielle via l'edge function
3. Cela permet de récupérer les fichiers même si l'utilisateur ne termine pas

### Partie 5 : Amélioration du panneau admin

**Fichier : `src/pages/admin/AdminCandidatures.tsx`**

Le panneau admin affiche déjà les documents. Vérifier que :
- Les candidatures partielles avec 2/5 bulletins affichent bien "Bulletin 1" et "Bulletin 2"
- Les copies partiellement uploadées sont visibles
- Ajouter un indicateur "Documents manquants" (ex: "2/5 bulletins")

**Fichier : `src/components/admin/PartialCandidaturesTable.tsx`**

Ajouter une colonne ou info pour montrer :
- Nombre de bulletins uploadés (ex: "2/5")
- Nombre de copies uploadées (ex: "1/2")

---

## Flux utilisateur

### Scénario : Candidat qui revient

```text
1. L'utilisateur commence une candidature
2. Il remplit les étapes 1 et 2
3. À l'étape 3, il uploade 2 bulletins sur 5
4. Il ferme son navigateur

5. Plus tard, il revient sur /candidature
6. Le système détecte son email en localStorage
7. Un appel récupère sa candidature partielle
8. Message : "Nous avons retrouvé votre candidature en cours"
9. Le formulaire est pré-rempli
10. L'utilisateur reprend à l'étape 3
11. Les 2 bulletins déjà uploadés sont affichés
12. Il peut continuer où il s'était arrêté
```

### Scénario : Admin qui consulte

```text
1. L'admin filtre sur "Partielles"
2. Il voit la candidature avec "Étape 3/4"
3. Il clique sur "Détails"
4. Dans l'onglet "Documents", il voit :
   - Bulletin 1 ✓
   - Bulletin 2 ✓
   - (Bulletins 3-5 manquants)
5. Il peut contacter le candidat pour l'encourager à terminer
```

---

## Structure des fichiers modifiés

1. **`src/pages/Candidature.tsx`** - Logique de récupération et persistance
2. **`supabase/functions/get-candidature-progress/index.ts`** - Nouvelle edge function (création)
3. **`src/components/admin/PartialCandidaturesTable.tsx`** - Affichage des documents partiels (optionnel)

---

## Sécurité et conformité

- L'email stocké en localStorage permet la récupération
- Pas de données sensibles stockées côté client (seulement l'email et les IDs)
- L'edge function vérifie que la candidature correspond bien à l'email
- L'utilisateur peut "effacer" sa session locale et recommencer
- Conforme RGPD : données minimales en local, tout est serveur-side

## Résultat attendu

- Les candidats peuvent reprendre leur candidature après fermeture du navigateur
- Les documents partiellement uploadés sont conservés et visibles
- L'admin voit l'état exact de chaque candidature partielle (2/5 bulletins, etc.)
- Meilleur taux de conversion des candidatures partielles
