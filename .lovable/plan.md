## 1. Formulaire public — variante School Talents

Ajout du programme `school-talents` au formulaire `/inscription-finale` (page `InscriptionFinale.tsx`), pré-rempli via `?programme=school-talents`.

**Champs retirés** quand `programme === 'school-talents'` :
- Toute la section "Programme & Inscription" sauf le choix "Inscription en" (donc on retire Niveau d'inscription, Option choisie ESH/HGG, LV1, LV2, Majeures)
- Section "Informations complémentaires" (Passions + Commentaires)

**Champs conservés** : Taille de t-shirt (déplacée juste après "Inscription en").

**Nouvelle section "Structure sportive / artistique"** affichée uniquement pour School Talents, avec :
- Structure sportive/artistique dans laquelle vous évoluerez en septembre 2026
- Référent / entraîneur (prénom, nom)
- Email du référent
- Téléphone du référent

## 2. Admin — bouton "School Talents" dans `AdminInscriptionsFinales.tsx`

Dans `InscriptionLinkCopier`, ajout d'un 4e bouton `CopyBtn label="School Talents" programme="school-talents"` qui copie `https://weid.education/inscription-finale?programme=school-talents`.

Le tableau, les stats, l'export XLSX et la fiche détail prennent en compte ce nouveau programme (label + filtres). Les colonnes spécifiques (LV1/LV2/Option/Majeures) restent vides pour ces inscriptions.

## 3. Champs admin (saisis manuellement, non visibles côté public)

Nouvelle section dans la fiche détail d'une inscription (Dialog existant déclenché par l'œil 👁) :

**Frais de scolarité**
- Montant total des frais (en €, saisie libre par étudiant)
- Notes / commentaire libre

**Échéancier sur 4 ans** — éditeur de lignes (ajout/suppression), chaque ligne :
- Libellé (ex. "Acompte", "Avant rentrée", "Échéance octobre 1A"…)
- Pourcentage (%) du total
- Date d'échéance (DatePicker)
- Montant calculé en € (auto = total × %)

Bouton **"Appliquer le modèle par défaut"** qui génère les lignes suivantes (modifiables ensuite) :
- 15 % — Acompte — date du jour
- 35 % — Avant rentrée — 1er septembre 2026
- 10 % × 5 — Mensualité — 5 octobre, 5 novembre, 5 décembre, 5 janvier, 5 février

Validation : somme des % = 100 (avertissement non bloquant si ≠ 100).

Export XLSX étendu pour inclure : Frais totaux + une feuille "Échéanciers" listant toutes les échéances de tous les étudiants (pour l'équipe compta).

## Détails techniques

**DB — migration** :
- Ajouter colonnes à `inscriptions_finales` :
  - `frais_scolarite_cents bigint NULL`
  - `frais_scolarite_notes text NULL`
  - `structure_sport_art text NULL`, `referent_prenom text`, `referent_nom text`, `referent_email text`, `referent_telephone text`
- Nouvelle table `inscriptions_finales_echeances` : `id`, `inscription_id` (FK cascade), `libelle text`, `pourcentage numeric(5,2)`, `montant_cents bigint`, `date_echeance date`, `ordre int`, timestamps. RLS : SELECT/INSERT/UPDATE/DELETE réservés aux admins via `public.is_admin()`. INSERT public refusé (ces champs ne passent pas par le formulaire public).
- Update du check existant sur `programme` pour autoriser `'school-talents'` (si présent).

**Modèle par défaut** : constante côté front `DEFAULT_ECHEANCIER_TEMPLATE` (libellé + % + offset jours par rapport à une date pivot type "rentrée"). Modifiable facilement dans le code.

**Schema Zod** : rendre `niveauInscription`, `lv1`, `lv2`, `tailleTshirt`, `passions`, `commentaires` optionnels au niveau Zod et appliquer les contraintes dynamiquement selon le programme dans `onSubmit`. Pour `school-talents` : ajout des champs `structureSportArt`, `referentPrenom`, `referentNom`, `referentEmail`, `referentTelephone` (tous requis).

**Fichiers touchés** :
- `src/pages/InscriptionFinale.tsx` (rendu conditionnel + nouvelle section)
- `src/pages/admin/AdminInscriptionsFinales.tsx` (bouton lien, fiche détail enrichie, export)
- Nouveau composant `src/components/admin/inscriptions/EcheancierEditor.tsx`
- Nouveau hook/queries dans la fiche détail pour `inscriptions_finales_echeances`
- Migration SQL Supabase

Aucun changement dans `ManualInscriptionDialog` tant que tu ne demandes pas explicitement d'y ajouter la saisie manuelle pour School Talents — à confirmer si besoin.
