## Corrections à la section cursus (CursusV2.tsx)

Toutes les modifications se font dans `src/components/CursusV2.tsx`. Aucune autre page/section n'est touchée.

### 1. Titre & sous-titre
- Titre : « Le **détail du cursus** » avec « détail du cursus » en `<b>` (italique gras orange #e67e22 — déjà stylé via `.cursus-v2 h2 b`).
- Sous-titre : « 4 années, 180 crédits ECTS, 3 piliers fondamentaux et 12 mois de terrain pour construire ton avenir. »

### 2. Stats du haut
Mettre à jour le tableau `stats` :
- 4 Années
- 180 Crédits ECTS (au lieu de 200+)
- 3 Piliers
- 12 mois De terrain (au lieu de 14 mois)

### 3. Suppression du badge ECTS dans les bandeaux d'année
- Retirer le bloc `<div className="yects">…</div>` dans le rendu.
- Retirer la propriété `ects` de tous les objets `years`.
- CSS `.yhead` : passer `grid-template-columns: auto 1fr auto` → `auto 1fr`.
- Supprimer les règles `.yects*` devenues inutiles.

### 4. Mise à jour des cours (pilier Humanités)
- **Année 1** : supprimer « Mathématiques appliquées ». Remplacer « Option Maths ou Sciences éco » par « Option à choisir : Mathématiques appliquées, Mathématiques approfondies, ou Sciences économiques et managériales approfondies ».
- **Année 2** : supprimer « Mathématiques appliquées II ». Remplacer « Option Maths ou Sciences éco II » par « Option à choisir : Mathématiques appliquées II, Mathématiques approfondies II, ou Sciences économiques et managériales approfondies II ».
- **Année 3** : remplacer « Option Maths ou Sciences éco II » par « Option à choisir : Mathématiques appliquées, Mathématiques approfondies, ou Sciences économiques et managériales approfondies » avec la mention « plus de volume horaire » affichée discrètement en italique gris à côté de « Mathématiques appliquées ».

Implémentation technique pour le 4c : autoriser un sous-élément optionnel par item via un petit `<em>` gris (`color:#94a3b8;font-style:italic;font-weight:400;font-size:12.5px;margin-left:4px`) inséré dans le texte du cours.

### 5. Stage année 4
- « 8 mois en entreprise » → « 6 mois en entreprise ».

### 6. Refonte visuelle des listes de cours
Remplacer dans le bloc `<style>` les règles `.cursus-v2 .pillar ul` et `.cursus-v2 .pillar li` (et supprimer la règle `::before`) par :

```css
.cursus-v2 .pillar ul{list-style:none;margin:0;padding:0}
.cursus-v2 .pillar li{padding:10px 0;display:flex;align-items:center;gap:12px;border-bottom:1px solid #f5f5f5}
.cursus-v2 .pillar li:last-child{border:none}
.cursus-v2 .pillar li:first-child{padding-top:0}
.cursus-v2 .pillar li .dot{width:6px;height:6px;background:#e67e22;border-radius:50%;flex-shrink:0}
.cursus-v2 .pillar li .t{font-size:14px;color:#1a2138;line-height:1.4;font-weight:500;letter-spacing:-.1px}
```

Et dans le JSX des `<ul>` :
```tsx
<li key={c}><span className="dot" /><span className="t">{c}</span></li>
```

### 7. Compteurs
- Année 1 Humanités : « 6 cours »
- Année 2 Humanités : « 5 cours »
- Année 3 Humanités : « 4 cours » (inchangé — vérifié : pas de suppression, juste reformulation de l'option)
- Année 4 Humanités : « 3 cours » (inchangé)

### 8. Vérification
- Lecture finale du fichier pour valider la cohérence.
- Vérifier visuellement le rendu sur preview (1095px et mobile) que :
  - la ligne « Option à choisir : … » reste lisible (wrap autorisé via `align-items:center` + `line-height:1.4`),
  - la mention italique « plus de volume horaire » apparaît bien à côté en année 3,
  - les bandeaux d'année s'affichent en 2 colonnes.
- ECTS total et 12 mois de stage cohérents avec les nouveaux libellés.
