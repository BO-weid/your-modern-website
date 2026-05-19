## Objectif

Sur `/portes-ouvertes`, remplacer le bandeau mauve PSG (au-dessus de la carte JPO) par :
1. Un ruban d'angle (« turban ») en haut à droite de la carte JPO, navy avec texte blanc « COMPATIBLE FINALE LIGUE DES CHAMPIONS »
2. Sous la date du **samedi 30 mai 2026** uniquement, une ligne italique avec petite icône ballon : « On vous libère à 17h, promis. Allez Paris. »

## Changements

### 1. `src/pages/PortesOuvertes.tsx`
- **Supprimer** `<PSGMatchBanner />` (ligne 406) et son import (ligne 20).
- **Carte JPO** (`<div className="bg-section-light-bg rounded-2xl ...">` ligne 407) :
  - Ajouter `relative overflow-hidden` au container.
  - Ajouter un ruban diagonal en absolute top-right : un `<div>` pivoté à 45°, fond navy (`bg-navy-deep`), texte blanc bold uppercase tracking-wider « COMPATIBLE FINALE · LIGUE DES CHAMPIONS » avec petites étoiles décoratives, taille ~ 220px de largeur, positionné `-top-2 -right-16` environ.
- **Sous chaque date** (bouton de la map ligne 432) : si `date.date_evenement === '2026-05-30'`, afficher juste après le bouton (ou intégré en bas) un petit bloc italic gris :
  ```
  <Trophy className="w-3.5 h-3.5" /> <em>On vous libère à 17h, promis. Allez Paris.</em>
  ```
  (icône Lucide `Trophy` ou `Goal` — `Trophy` est déjà disponible ; sinon utiliser une emoji ⚽ pour le ballon comme dans la capture).

### 2. `src/components/PSGMatchBanner.tsx`
- Le composant n'est plus utilisé → on peut le laisser en place (sera supprimé par tree-shaking) ou le supprimer. Proposition : **supprimer le fichier** pour rester propre.

## Détails ruban

```tsx
<div className="absolute top-0 right-0 w-40 h-40 overflow-hidden pointer-events-none">
  <div className="absolute top-6 -right-12 w-56 rotate-45 bg-navy-deep text-white text-[10px] font-bold tracking-wider text-center py-1.5 shadow-md">
    <div>★ COMPATIBLE FINALE ★</div>
    <div className="text-[9px] font-semibold opacity-90">LIGUE DES CHAMPIONS</div>
  </div>
</div>
```

## Hors scope
- Aucun changement de logique métier, de données, ni d'edge function.
- Aucune autre page touchée.

## Vérification
- Charger `/portes-ouvertes`, sélectionner une formation, vérifier que :
  - Le bandeau mauve a disparu
  - Le ruban d'angle s'affiche en haut à droite de la carte JPO
  - La ligne « On vous libère à 17h… » apparaît uniquement sous la date du 30 mai 2026
