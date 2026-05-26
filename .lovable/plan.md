Clarification intégrée : la **structure sportive/artistique** et le **référent/entraîneur** sont remplis par l'étudiant dans le formulaire public. Seuls **frais de scolarité + échéancier** restent admin.

## 1. Formulaire public `/inscription-finale` — variante School Talents

Ajout du programme `school-talents` (pré-rempli via `?programme=school-talents`).

**Champs retirés** quand `programme === 'school-talents'` :
- Niveau d'inscription, Option choisie (ESH/HGG), LV1, LV2, Majeures
- Section "Informations complémentaires" (Passions + Commentaires)

**Champs conservés** : Taille de t-shirt.

**Nouvelle section "Structure sportive / artistique"** (publique, School Talents uniquement, tous les champs requis) :
- Structure sportive/artistique dans laquelle vous évoluerez en septembre 2026
- Référent / entraîneur — Prénom
- Référent / entraîneur — Nom
- Email du référent
- Téléphone du référent

## 2. Admin — lien School Talents

Dans `AdminInscriptionsFinales.tsx` → `InscriptionLinkCopier`, ajout d'un bouton **"School Talents"** copiant `https://weid.education/inscription-finale?programme=school-talents`.

Stats, filtre, fiche détail et export XLSX prennent en compte le nouveau programme et affichent les champs structure/référent. Colonnes LV1/LV2/Option/Majeures restent vides pour ces inscriptions.

## 3. Champs admin (saisis uniquement côté admin, jamais via le public)

Dans la fiche détail d'une inscription (Dialog existant 👁), nouvelle section **"Frais & échéancier (compta)"** :

**Frais de scolarité**
- Montant total des frais (€, libre par étudiant)
- Notes libres

**Échéancier sur 4 ans** — éditeur de lignes (ajout / suppression / réordonnancement), chaque ligne :
- Libellé
- Pourcentage (%)
- Date d'échéance (DatePicker)
- Montant € calculé automatiquement (= total × %)

Bouton **"Appliquer le modèle par défaut"** générant (modifiable ensuite) :
- 15 % — Acompte — date du jour
- 35 % — Avant rentrée — 1er septembre 2026
- 10 % × 5 — Mensualités — 5 octobre, 5 novembre, 5 décembre, 5 janvier, 5 février (le 5 de chaque mois)

Avertissement non bloquant si somme % ≠ 100.

Export XLSX étendu : colonne Frais totaux + onglet "Échéanciers" listant toutes les échéances de tous les étudiants pour la compta.

## Détails techniques

**Migration DB** :
- `inscriptions_finales` : `niveau_inscription` devient NULLABLE ; ajout colonnes `frais_scolarite_cents bigint`, `frais_scolarite_notes text`, `structure_sport_art text`, `referent_prenom text`, `referent_nom text`, `referent_email text`, `referent_telephone text` (toutes nullables — les 5 dernières sont remplies par le formulaire public School Talents, les 2 premières uniquement par l'admin).
- Nouvelle table `inscriptions_finales_echeances` : `id`, `inscription_id` (FK ON DELETE CASCADE), `libelle text`, `pourcentage numeric(6,2)`, `montant_cents bigint`, `date_echeance date`, `ordre int`, timestamps.
- RLS sur `inscriptions_finales_echeances` : policy ALL réservée aux admins via `public.is_admin()`. Pas de policy publique → aucune fuite possible.
- Important : les colonnes admin (`frais_scolarite_*`) sont nullables et **ne sont jamais envoyées par le formulaire public** (l'insert client liste explicitement les colonnes). Pas de risque d'écriture publique.

**Schema Zod (`InscriptionFinale.tsx`)** : `niveauInscription`, `lv1`, `lv2`, `tailleTshirt`, `passions`, `commentaires` deviennent optionnels au niveau Zod ; contraintes appliquées dynamiquement dans `onSubmit` selon le programme. Pour `school-talents` : `structureSportArt`, `referentPrenom`, `referentNom`, `referentEmail`, `referentTelephone` requis.

**Fichiers touchés** :
- `src/pages/InscriptionFinale.tsx` — rendu conditionnel + nouvelle section sport/art
- `src/pages/admin/AdminInscriptionsFinales.tsx` — bouton lien, fiche détail enrichie (structure/référent + frais/échéancier), export XLSX étendu
- Nouveau `src/components/admin/inscriptions/EcheancierEditor.tsx`
- Migration SQL Supabase
