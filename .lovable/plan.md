

# Plan : Refonte du bandeau de cookies - Design minimaliste et incitatif

## Objectif

Transformer le bandeau de cookies actuel (trop imposant) en un design discret et incitatif à l'acceptation, tout en restant conforme à la législation RGPD française.

## Approche proposée

Adopter un design en **deux étapes** :
1. **Étape 1 - Bandeau compact** : Une petite barre discrète en bas de l'écran avec seulement "Accepter" et "Voir plus"
2. **Étape 2 - Modal détaillé** : Si l'utilisateur clique sur "Voir plus", afficher les options complètes de personnalisation

## Design du nouveau bandeau

### Étape 1 : Bandeau minimaliste
- **Position** : Coin inférieur gauche (pas toute la largeur)
- **Taille** : Compact, une seule ligne ou deux lignes max
- **Contenu** : 
  - Icône cookie + texte court "Ce site utilise des cookies"
  - Bouton principal "Accepter" (mis en avant visuellement)
  - Lien discret "Paramétrer" ou "En savoir plus"
- **Pas de croix visible** : Le bouton "Paramétrer" permet de refuser si besoin

### Étape 2 : Panel de personnalisation (optionnel)
- S'affiche uniquement si l'utilisateur clique sur "Paramétrer"
- Affiche les options détaillées (essentiels, analytics, marketing)
- Boutons "Tout accepter", "Tout refuser", "Enregistrer"

## Conformité RGPD

Le design reste conforme car :
- L'utilisateur peut toujours refuser (via "Paramétrer" → "Tout refuser")
- Les options sont accessibles et claires
- Le consentement n'est pas présumé (cookies non-essentiels ne sont pas activés par défaut)
- Le lien vers la politique cookies reste accessible

---

## Détails techniques

### Modifications du fichier `src/components/CookieConsent.tsx`

1. **Restructurer le composant** avec deux modes d'affichage :
   - `mode: 'compact'` (état initial)
   - `mode: 'detailed'` (quand l'utilisateur veut personnaliser)

2. **Nouveau design compact** :
   - Conteneur positionné en bas à gauche
   - Largeur maximale de ~400px
   - Fond semi-transparent avec backdrop-blur
   - Padding réduit

3. **Hiérarchie visuelle des boutons** :
   - "Accepter" : bouton principal (primary, plus grand)
   - "Paramétrer" : lien discret ou bouton ghost (petit)

4. **Suppression de la croix X** visible qui incite à fermer sans accepter

5. **Animation d'entrée** : Glissement depuis le coin inférieur gauche

### Structure du code

```
CookieConsent
├── Mode Compact (initial)
│   ├── Icône cookie
│   ├── Texte court
│   ├── Bouton "Accepter" (principal)
│   └── Lien "Paramétrer"
│
└── Mode Détaillé (si "Paramétrer" cliqué)
    ├── Description complète
    ├── Toggle cookies analytiques
    ├── Toggle cookies marketing
    ├── Bouton "Tout accepter"
    ├── Bouton "Tout refuser"
    └── Bouton "Enregistrer"
```

## Résultat attendu

- Bandeau beaucoup moins intrusif visuellement
- Bouton "Accepter" clairement mis en avant
- Option de refus accessible mais moins visible
- Meilleur taux d'acceptation des cookies pour optimiser le tracking

