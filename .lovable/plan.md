## Modifications de `src/pages/stages/StageSummerSchool.tsx`

### 1. Bannière haute & badge
- Bandeau orange : « Places limitées — Inscription avant le **15 juillet 2026** ».
- Supprimer le pill « 9e meilleure prépa de France · Major Prépa 2025 ».

### 2. Hero
- Supprimer « Vous entrez en classe préparatoire ? ».
- Titre unique : **« Prenez une longueur d'avance dès cet été »** entièrement en blanc (plus en orange).
- Sous-titre remplacé par : **« Une semaine pour consolider le programme de mathématiques sans sacrifier ses vacances »**.
- Image de fond : utiliser la photo jointe (tennisman + élève + château de Blois). Upload via lovable-assets, posée derrière l'overlay sombre actuel `bg-[#1a2744]/80` (overlay adouci à ~60 % pour laisser respirer la photo).

### 3. CTA du hero
- Supprimer le bouton « Prendre un RDV avec l'équipe pédagogique ».
- Remplacer par **deux boutons côte à côte** :
  - « 🎾 Formule Tennis » → ouvre la modal brochure Tennis
  - « 🏕️ Formule Aventure » → ouvre la modal brochure Aventure
- Petite phrase au‑dessus : **« Téléchargez le programme détaillé »**.
- Le lien secondaire « S'inscrire au Summer Camp » est conservé en dessous.

### 4. Timeline « Le meilleur des deux mondes »
Mettre à jour les horaires :
- 7h30 — Petit-déjeuner
- 8h — Mathématiques
- 12h30 — Déjeuner
- 14h — Sport / Aventure (inchangé)
- 19h — Soirée (inchangé)

### 5. Bloc Mathématiques
- Pill du haut : retirer « Matin ou après-midi » → garder uniquement « Le cœur du stage ».
- Mobile : retirer `leading-none` du `<h2>Mathématiques.</h2>` et autoriser le retour à la ligne (`break-words`) pour qu'il s'affiche en entier.
- Remplacer le rond « A » par une vraie photo d'Ambroise Soubrier (composant `<img>` rond 44 px).
  - ⚠️ Le champ `photo_url` du professeur en base est vide. Je préviens : il faudra que tu m'envoies la photo d'Ambroise (je l'uploaderai via lovable-assets). En attendant, je remplacerai le rond par une initiale stylisée plus propre, prête à recevoir l'image dès qu'elle arrive.

### 6. Bloc « Choisis ta voie sportive »
- Titre renommé : **« Choisis ta formule »** (l'italique reste sur « formule »).
- Remplacer la photo de fond actuelle (`summerCampAventure`) de la carte Aventure par une nouvelle image d'accrobranche, générée via imagegen (photo réaliste d'un adolescent en accrobranche dans une forêt, lumière dorée).

### 7. Bloc « Un séjour clé en main »
- Carte « Hébergement » → description remplacée par **« Internat au cœur de Blois au campus La Providence »**.

### 8. Brochures (cartes Tennis & Aventure en bas)
Remplacer les 3 puces de chaque carte par :
- ✓ Détail de l'organisation du Summer Camp
- ✓ Informations pratiques : hébergement, repas et planning complet
- ✓ La méthode WeiD

### Hors-scope
Aucune modification de logique métier, base de données ou edge functions. Uniquement la page `StageSummerSchool.tsx` + 2 nouveaux assets (photo hero fournie + image accrobranche générée).
