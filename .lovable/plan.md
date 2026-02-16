

## Création de la Landing Page "Summer Camp WeiD"

### Contenu de la page (basé sur la plaquette PDF)

La landing page sera créée comme une entrée dans la table `landing_pages` avec le slug `summer-camp`, accessible via `/lp/summer-camp`.

### Structure des sections

1. **Hero** : "WeiD Summer Camp - Stage de Mathématiques" avec sous-titre "Du 22 au 29 août à Blois - Un stage intensif alliant maths et sport pour les futurs préparationnaires"
2. **Section text_image** : "Au Programme" -- Description du stage intensif pour les eleves de Terminale, avec image
3. **Section features** : Les 2 formules (Tennis + Aventure) et les Maths, presentees en 3 cartes
4. **Section text_image** : "A qui s'adresse le Summer Camp ?" -- Public cible (futurs preparationnaires ECG, MPSI, PCSI)
5. **Section text_image** : "Le cadre : Blois" -- Lieu, AAJ Tennis, Auberge de jeunesse, transferts mini-van
6. **Section text_image** : "Encadrement" -- Professeurs de prepa + moniteurs diplomes
7. **Section stats** : Chiffres cles (8 jours, 2 formules, etc.)
8. **Section cta_banner** : "Inscriptions ouvertes jusqu'au 15 mai 2026"
9. **Section FAQ** : Questions frequentes (public cible, niveau requis, logement, inscription)

### Formulaire

- Programme : `summer-camp`
- Titre formulaire : "Recevoir la brochure Summer Camp"
- CTA : "Telecharger la brochure"
- Source : `landing_page_summer-camp`

### Actions techniques

1. **Copier la brochure PDF** dans le bucket Supabase `brochures` pour qu'elle soit telechargeable (ou utiliser le fichier upload comme asset)
2. **Inserer la landing page** dans la table `landing_pages` via SQL INSERT avec toutes les sections en JSONB
3. **Copier des images** du PDF vers `public/images/landing/` pour les utiliser dans les sections

### Fichiers modifies

Aucun fichier de code a modifier -- la landing page est entierement dynamique via la base de donnees. Seule une insertion SQL est necessaire.

### Details techniques

L'insertion SQL creera un enregistrement dans `landing_pages` avec :
- `slug`: "summer-camp"
- `status`: "published"
- `title`: "Summer Camp WeiD"
- `hero_title`: "WeiD Summer Camp"
- `hero_subtitle`: "Du 22 au 29 aout a Blois -- Stage intensif de mathematiques et sport pour les futurs preparationnaires"
- `hero_cta_text`: "Telecharger la brochure"
- `form_program`: "summer-camp"
- `form_source`: "landing_page_summer-camp"
- `sections`: tableau JSONB contenant les 8 sections decrites ci-dessus
- `show_navbar`: false
- `show_footer`: false

Les images de la plaquette (tennis, accrobranche, tableau de maths) seront copiees dans le projet et referencees dans les sections.

