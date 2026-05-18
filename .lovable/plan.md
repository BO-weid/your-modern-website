## Diagnostic du bug "Tous (1000)"

Les requêtes `contacts` de `AdminCRM.tsx` (l.78) et `CRMDashboard.tsx` (l.194) font `.select('*')` **sans pagination**, donc Supabase plafonne à **1000 lignes**. Les deux requêtes n'ont pas le même `order by` → elles renvoient deux sous-ensembles différents de 1000 contacts. C'est pour ça que **Jules Vandecand…** et **Raphaël Ifrah** (présents dans JPO) apparaissent dans "Leads chauds" mais pas dans l'onglet "Tous" : ils sont dans les 1000 du dashboard mais pas dans les 1000 affichés.

Le vrai compteur d'année en cours est proche de **3 000** (cf. mémoire projet : utiliser `.range()` récursivement au-delà de 1000).

## Plan complet

### 1. Corriger le bug de plafond 1000 (critique)

Dans `AdminCRM.tsx` et `CRMDashboard.tsx`, remplacer les `.select('*')` sur `contacts` par une fonction utilitaire `fetchAllContacts()` qui boucle en `.range(from, from+999)` jusqu'à épuisement. Même pattern que celui déjà utilisé pour `interactions` dans `CRMDashboard.tsx` lignes 76-92. Résultat : l'onglet "Tous" passe de 1000 à ~3000 et Jules/Raphaël apparaissent.

### 2. Réorganiser visuellement les onglets (capture jointe)

Ordre actuel : Brochures · Publicité · Événements · Candidatures · **Tous** · Stages · Recrutement RH · Année préc. · Doublons

Nouvel ordre : **Tous** · Brochures · Publicité · Événements · Candidatures · Stages · Recrutement RH · Année préc. · Doublons

→ "Tous" devient le premier onglet, horizontal, juste avant Brochures. `defaultValue="tous"` est conservé.

### 3. Onglet "Tous" : enrichir chaque ligne + filtre Univers

Sous le nom de chaque contact, badges calculés à partir des queries déjà chargées (`brochureLeads`, `jpoRegistrations`, `candidatures`, `stageEnrollments`) + `source` du contact :

- 📘 **Brochure** · 🎓 **JPO** · 📝 **Candidat** · 🎒 **Stage** · ⭐ **Talents** · 📣 **Pub** · ✋ **Manuel**

À droite : `Dernière interaction : il y a Xj` (max entre `last_interaction_at`, brochure, JPO, candidature, stage).

Nouveau Select **Univers** à côté du filtre Statut :
- Tous · **Prépa** (programs_interested contient MPSI/PCSI/ECG OU candidature prépa) · **Stage** (a une inscription stage ou source stage_checkout) · **Talents** (source `crm_talents_*` ou programme School Talents) · **Autre**

### 4. Onglet "Brochures" : ajouter le filtre Univers

Dans `BrochureLeadsTable.tsx`, ajouter un Select Univers **à côté du filtre Programme existant** (Prépa / Stage / Talents / Autre). Logique : on regarde `lead.program` (mpsi, pcsi, ecg → Prépa ; school-talents → Talents ; stage-* → Stage). Filtres cumulables avec le filtre Programme.

### 5. Page `/admin/publicite` : marqueur "a téléchargé une brochure ?"

Dans `AdminPublicite.tsx`, pour chaque lead publicitaire :
- Calcul côté client : lead a-t-il une `interaction` de type `brochure` ? (join sur `contact_id` ou email)
- Affichage : badge **📘 Brochure téléchargée** (vert) OU **○ Sans brochure** (gris)
- Nouveau filtre Select : **Tous** · **Avec brochure** · **Sans brochure** → permet d'isoler facilement les leads pub à relancer.

### 6. Clarifier la carte "Leads chauds"

Petit tooltip `ⓘ` à côté du titre expliquant la formule de score (opens email, clics, JPO inscrit/présent, RDV pris, brochures multiples…) et précisant que ces leads sont **scoring-based**, pas un filtre du tableau. Après fix #1, ils seront tous présents dans l'onglet Tous → cohérence rétablie.

## Fichiers touchés

- `src/pages/admin/AdminCRM.tsx` — pagination contacts, réordonnancement onglets, badges + filtre Univers sur "Tous"
- `src/components/admin/CRMDashboard.tsx` — pagination contacts, tooltip "Leads chauds"
- `src/components/admin/BrochureLeadsTable.tsx` — filtre Univers
- `src/pages/admin/AdminPublicite.tsx` — badge brochure + filtre

## Hors scope

- Aucune migration DB, aucun changement de schéma, aucun impact sur CRM Talents.
- Pas de refonte visuelle des autres onglets.
