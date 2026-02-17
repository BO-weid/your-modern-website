

## Ajout de 2 nouveaux temoignages etudiants - WeiD School Talents

### Contexte

Le bloc "Nos etudiants" sur les pages Presentation (`SchoolTalents.tsx`) et Temoignages (`SchoolTalentsTemoignages.tsx`) affiche actuellement 4 temoignages (Imad, Margaux, Melvin, Martin) sous forme de carousel avec miniatures. Il faut ajouter Lisa de Fabiani et Francesca Denisse.

### Donnees des temoignages

**Lisa de Fabiani**
- Sport : Piano
- Role : Pianiste au CRR de Paris
- Annee : Etudiante en 2eme annee
- Citation : "Integrer Weid School Talents a ete une revelation dans la realisation de mon double projet. Je me prepare sereinement au concours d'entree du CNSMDP, tout en poursuivant des etudes academiques exigeantes afin d'integrer une grande ecole de commerce en master."

**Francesca Denisse**
- Sport : Equitation
- Role : Cavaliere de niveau national en CSO
- Annee : Etudiante en 2eme annee
- Citation : "Grace a l'accompagnement personnalise et a l'organisation adaptee des cours, WeiD School Talents me permet de maintenir un equilibre essentiel en conciliant des etudes ambitieuses et la pratique de mon sport a haut niveau sans compromis."

### Etapes de mise en oeuvre

1. **Copier les photos** dans `src/assets/talents-action/` :
   - `lisa-piano.jpg` (depuis l'upload Lisa_de_Fabiani_-_piano.jpg)
   - `francesca-equitation.jpg` (depuis l'upload Francesca_Denisse.jpg)

2. **Inserer les 2 temoignages en base de donnees** (table `testimonials`) avec `program = 'talents'`, `status = 'active'`, `sort_order = 5` et `6`

3. **Mettre a jour `src/hooks/useTalentsTestimonials.tsx`** :
   - Ajouter les imports des 2 nouvelles images
   - Ajouter les entrees dans `localImageMap` : `'Lisa': lisaPiano`, `'Francesca': francescaEquitation`

4. **Adapter la grille de miniatures** dans `src/pages/formations/SchoolTalents.tsx` :
   - Passer de `grid-cols-4` a `grid-cols-3 md:grid-cols-6` pour afficher 6 miniatures proprement

5. **Adapter la grille de miniatures** dans `src/pages/formations/SchoolTalentsTemoignages.tsx` :
   - Meme ajustement de la grille si cette page utilise le meme pattern

### Details techniques

| Fichier | Modification |
|---------|-------------|
| `src/assets/talents-action/lisa-piano.jpg` | Nouveau fichier (copie de l'upload) |
| `src/assets/talents-action/francesca-equitation.jpg` | Nouveau fichier (copie de l'upload) |
| `src/hooks/useTalentsTestimonials.tsx` | Ajout imports + entrees localImageMap |
| `src/pages/formations/SchoolTalents.tsx` | Grille miniatures : `grid-cols-3 md:grid-cols-6` |
| `src/pages/formations/SchoolTalentsTemoignages.tsx` | Grille miniatures : meme ajustement |
| Base de donnees `testimonials` | 2 INSERT pour Lisa et Francesca |

Aucune modification de schema -- les colonnes existantes couvrent toutes les donnees necessaires.

