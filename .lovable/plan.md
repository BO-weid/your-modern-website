

## Plan : Corriger le hero, renforcer l'alternance des sections et utiliser des photos locales

### 1. Photo du hero : utiliser une image plus large montrant le tableau

La photo actuelle (`campus-blackboard-1.jpg`) est trop zoomee. On la remplace par `campus-blackboard-2.jpg` ou `mathematiques-tableau-vert.jpg` qui sont disponibles dans `src/assets/`. Ces photos montrent davantage le tableau et offrent un cadrage plus large.

**Fichier modifie :** `src/components/landing/LandingHero.tsx`
- Changer l'import de `campus-blackboard-1.jpg` vers la photo selectionnee (ex: `mathematiques-tableau-vert.jpg`)

### 2. Alternance claire/foncee plus marquee

Actuellement les sections alternent entre fond par defaut et `bg-secondary/30` (tres subtil). On rendra les sections claires avec un fond blanc franc.

**Fichier modifie :** `src/components/landing/LandingSections.tsx`
- Remplacer la logique d'alternance dans chaque composant de section :
  - Section paire (index pair) : `bg-white` (fond blanc)
  - Section impaire (index impair) : fond fonce existant (pas de changement, c'est le fond par defaut `bg-background`)
- Appliquer cette logique aux composants : `TextImageSection`, `FeaturesSection`, `StatsSection`, `TeamSection`, `TestimonialsSection`, `OutcomesSection`, `PartnersSection`, `FAQSection`, `CTABannerSection`

### 3. Remplacer les photos des sections par des photos locales du site

Les sections utilisent actuellement des URLs externes (cdn.prod.website-files.com). On mettra a jour la base de donnees pour pointer vers des photos locales importees depuis `src/assets/`.

**Fichier modifie :** Base de donnees (`landing_pages.sections`) via migration SQL

Correspondance proposee pour les 5 sections `text_image` :
1. **"Integrez les meilleures Grandes Ecoles"** : `campus-classroom-1.jpg` (salle de classe)
2. **"Quelle filiere ?"** : `mathematiques-tableau-vert.jpg` (mathematiques au tableau)
3. **"Les majeures"** : `campus-conference.jpg` (conference/seminaire)
4. **"Le corps professoral"** : `professeur-correction-copies.jpg` (professeur en action)
5. **"Accompagnement ultra-personnalise"** : `campus-working-1.jpg` (etudiants qui travaillent)

Comme les images de sections sont actuellement des URLs dans le JSON de la base de donnees, il faudra soit :
- Importer ces images dans le composant `LandingSections` et creer un mapping par nom
- Soit copier les images dans `/public/images/` pour les referencer par URL directe dans la BDD

L'approche la plus simple : copier les photos dans `public/images/landing/` et mettre a jour les URLs dans la BDD.

---

### Details techniques

#### Fichiers modifies :
1. `src/components/landing/LandingHero.tsx` -- changement d'import image
2. `src/components/landing/LandingSections.tsx` -- alternance fond blanc / fond fonce
3. Copie de 5 photos vers `public/images/landing/`
4. Migration SQL pour mettre a jour les `image_url` des sections

#### Alternance des couleurs (detail) :
```text
Section index 0 (text_image) --> bg-white text-gray-900
Section index 1 (features)   --> bg-background (fonce)
Section index 2 (text_image) --> bg-white
Section index 3 (text_image) --> bg-background (fonce)
...
```

Les sections blanches devront aussi adapter la couleur du texte pour garantir la lisibilite (texte fonce sur fond blanc).

