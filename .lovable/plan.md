

## Repositionnement des boutons CTA dans le menu mobile

### Probleme identifie

Dans le menu mobile (visible sur la capture d'ecran), les boutons "Nous contacter" et "Candidater" sont places tout en bas du menu, apres toutes les sections de navigation. L'utilisateur doit faire defiler pour les voir.

### Solution proposee

Deplacer les boutons CTA en haut du menu mobile, juste apres l'ouverture du menu, avant les sections "Formations", "A propos", etc.

**Structure actuelle du menu mobile** :
```text
+----------------------------------+
| Formations                       |
|   - WeiD Prepa ECG              |
|   - WeiD Prepa MPSI             |
|   - WeiD School Talents         |
+----------------------------------+
| A propos                         |
|   - Notre Histoire              |
|   - Vision pedagogique          |
|   - Campus WeiD                 |
|   - Hebergement & Restauration  |
|   - Les partenaires             |
|   - Galerie photo               |
+----------------------------------+
| Temoignages                      |
| Actualites                       |
| Blog                             |
| Contact                          |
+----------------------------------+
| [Nous contacter]                 |  <-- Actuellement en bas
| [Candidater]                     |
+----------------------------------+
```

**Nouvelle structure proposee** :
```text
+----------------------------------+
| [Nous contacter]                 |  <-- Deplaces en haut
| [Candidater]                     |
+----------------------------------+
| Formations                       |
|   - WeiD Prepa ECG              |
|   - WeiD Prepa MPSI             |
|   - WeiD School Talents         |
+----------------------------------+
| A propos                         |
|   - Notre Histoire              |
|   - ...                         |
+----------------------------------+
| Temoignages                      |
| Actualites                       |
| Blog                             |
| Contact                          |
+----------------------------------+
```

### Modification technique

Fichier : `src/pages/Navbar.tsx`

Deplacer le bloc des boutons CTA (lignes 343-354) au debut du contenu du menu mobile, juste apres l'ouverture du conteneur (ligne 255).

Le code sera reorganise ainsi :
1. Boutons CTA en premier (avec `pb-4 mb-2 border-b border-border/50` pour la separation)
2. Section Formations
3. Section A propos
4. Autres liens de navigation

### Resultat attendu

- Les boutons "Nous contacter" et "Candidater" seront immediatement visibles a l'ouverture du menu mobile
- L'utilisateur n'aura plus besoin de faire defiler pour acceder aux actions principales
- Coherence sur toutes les tailles d'ecran (tablette et telephone)

