## Objectif
Permettre la création manuelle d'un lead (contact) directement depuis le CRM prépa (`/admin/crm`), accessible depuis les onglets "Tous", "À prioriser", "Brochures", etc.

## Estimation
**~1h** (composant dialog + bouton + insert Supabase + invalidation des queries).

## Implémentation

### 1. Nouveau composant `src/components/admin/AddContactDialog.tsx`
Modale d'ajout d'un contact dans la table `contacts` (CRM prépa, distinct de `crm_talents` qui sert au CRM Talents).

Champs du formulaire, regroupés en sections (style identique à `AddTalentDialog`) :
- **Identité** : civilité, prénom*, nom*, email*, téléphone
- **Profil** : profil (élève / parent), classe / niveau (`classe`), lycée d'origine, ville, code postal, date de naissance
- **Intérêt** : programmes intéressés (`programs_interested`), spécialités, LV1/LV2
- **Suivi** : statut, source (préremplie à `manual_crm`), notes, tags
- **Option** : checkbox "Marquer comme prioritaire" (`is_priority`)

À la soumission :
- `insert` dans `contacts` avec `source = 'manual_crm'`, `first_interaction_at = now()`
- log dans `contact_activity_logs` (`action_type: 'manual_creation'`)
- toast succès + invalidation des queries `['crm-contacts']`, `['crm-brochure-*']`, etc.
- fermeture de la modale, option "Ouvrir la fiche" qui appelle `openContactProfile`

### 2. Bouton "+ Ajouter un lead" dans `AdminCRM.tsx`
Placé à droite du `TabsList` (à côté du toggle list/kanban, ligne ~850), visible **en permanence** quel que soit l'onglet actif. Variant `primary`, icône `UserPlus`.

State local `addOpen` + `<AddContactDialog open={addOpen} onOpenChange={setAddOpen} onCreated={handleOpenProfile} />`.

### 3. Garanties
- Aucune autre fonctionnalité touchée (pas de modif des tables existantes, ni des autres onglets, ni du CRM Talents).
- Email unique : si email déjà présent → toast d'erreur explicite + proposition d'ouvrir la fiche existante.
- RLS déjà OK : policy "Admins can manage contacts" couvre l'INSERT.

### Fichiers modifiés / créés
- **Créé** : `src/components/admin/AddContactDialog.tsx`
- **Édité** : `src/pages/admin/AdminCRM.tsx` (import + bouton + state)
