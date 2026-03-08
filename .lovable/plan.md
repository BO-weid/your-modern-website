

## Plan: Formulaire multi-etapes pour la brochure WeiD School Talents

### Contexte
Quand l'utilisateur selectionne "Brochure WeiD School Talents" dans le formulaire de brochure (`BrochureRequestForm.tsx`), une seconde page de questions doit apparaitre, inspiree du formulaire Tally et du formulaire de candidature School Talents deja present dans le code.

### Questions de la page 2 (School Talents uniquement)

1. **Selectionnez votre profil** (obligatoire) : Eleve / Parent / Entreprise / Autre
2. **Si "Eleve" :**
   - **Vous etes** : Sportif / Artiste (radio cards comme dans Candidature.tsx)
   - **Quelle est votre discipline sportive ?** (si sportif) OU **Quelle est votre discipline artistique ?** (si artiste) — champ texte libre
   - **Classe actuelle** : Seconde / Premiere / Terminale / Post-bac (select)
3. **Si "Parent" :** memes questions (pour l'enfant)
4. **Si "Entreprise" ou "Autre" :** pas de questions supplementaires, on passe directement a la soumission

### Modifications

**1. `src/components/BrochureRequestForm.tsx`**
- Ajouter un systeme de steps (step 1 = formulaire actuel, step 2 = questions WST)
- Step 2 s'affiche uniquement quand `program === 'school-talents'`
- Ajouter les champs : `profil` (eleve/parent/entreprise/autre), `profilType` (sportif/artiste), `discipline`, `classe`
- Bouton "Suivant" sur step 1 au lieu de "Recevoir la brochure" quand School Talents
- Bouton "Retour" + "Recevoir la brochure" sur step 2
- Envoyer les nouvelles donnees dans le body de l'appel `send-brochure`

**2. `supabase/functions/send-brochure/index.ts`**
- Enrichir l'interface `BrochureRequest` avec les nouveaux champs (`profil_type`, `discipline_sportive`, `discipline_artistique`)
- Stocker `profil`, `classe`, `discipline_artistique` sur le contact (colonnes existantes)
- Ajouter le champ `profil_type` et la discipline au contact — `profil` recevra "eleve"/"parent"/"entreprise"/"autre", `discipline_artistique` recevra la discipline (sportive ou artistique, la colonne existante est generique malgre son nom)
- Enrichir les details Slack avec les nouvelles infos (Profil, Type sportif/artiste, Discipline, Classe)

**3. `src/components/admin/ContactProfileSheet.tsx`**
- Afficher `profil`, `discipline_artistique`, `classe` dans la section "A propos" quand ces champs sont remplis (ces champs existent deja dans l'interface Contact et la table)

### Schema de donnees
Pas de migration necessaire : les colonnes `profil`, `classe`, `discipline_artistique` existent deja sur la table `contacts`. Le champ `profil` stockera le type de visiteur (eleve/parent/etc.), `discipline_artistique` sera utilise pour stocker la discipline (sportive ou artistique).

### Slack
Le message Slack dans `#leads-wst` (via `SLACK_WEBHOOK_TALENTS`) inclura :
- Type de profil (Eleve/Parent/Entreprise/Autre)
- Si eleve/parent : Sportif ou Artiste + Discipline + Classe

### Fichiers modifies
- `src/components/BrochureRequestForm.tsx` (formulaire multi-etapes)
- `supabase/functions/send-brochure/index.ts` (stockage + Slack)
- `src/components/admin/ContactProfileSheet.tsx` (affichage admin)

