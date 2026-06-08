## Objectif
Sur `/formations/prepa-ecg/khube`, faire apparaître **Lazare Hochet-Raab** sur la ligne du haut entre Benjamin Mephon et Jeanne Février, et lui ajouter sa photo.

## État actuel (ordre dans `student_results`)
1. Benjamin Mephon — sort_order 3
2. Louis Rameix — sort_order 4
3. Jeanne Février — sort_order 5
4. Fouad Nadra Ya — sort_order 6
5. Lazare Hochet-Raab — sort_order 6 (sans photo)

## Changements

### 1. Photo de Lazare
- Copier `src/assets/testimonial-lazare-hochet-raab.png` vers `public/images/students/lazare-hochet-raab.png` (même convention que les autres fiches khûbe).

### 2. Mise à jour data (via outil insert Supabase)
- `UPDATE student_results SET sort_order = 4, photo_url = '/images/students/lazare-hochet-raab.png' WHERE id = 'f2a7c1e4-9b3d-4e6a-8c52-1d0b7a4e9f31';` (Lazare)
- `UPDATE student_results SET sort_order = 7 WHERE id = '3dc9212b-4330-4361-b11c-a35876b1c274';` (Louis, déplacé en bas)

Résultat ligne du haut (grille 3 colonnes) : **Benjamin · Lazare · Jeanne**, puis Fouad et Louis en dessous.

Aucun changement de code applicatif nécessaire — `useStudentResults` trie déjà par `sort_order`.