# Plan — 2 améliorations CRM

## Estimation totale : ~2h30
- Feature 1 (inscription JPO depuis la fiche) : **~1h30**
- Feature 2 (sync tag Niveau ↔ case Niveau) : **~1h**

---

## Feature 1 — Inscrire un lead à une JPO depuis sa fiche

**Contexte trouvé**
- Le composant `ContactJPOManager` existe déjà (`src/components/admin/ContactJPOManager.tsx`) : il liste les JPO d'un contact, permet d'en ajouter une via type + date, et écrit dans `interactions` (`interaction_type='nous_rencontrer'`).
- Mais il n'est **utilisé nulle part** dans `ContactProfileSheet`.
- La table `evenements` contient les JPO à venir (avec `date_evenement`, `type_evenement`, `status='published'`).

**Changements**
1. Modifier légèrement `ContactJPOManager` :
   - Remplacer le double champ (type libre + date picker) par **un seul `Select` listant les JPO à venir** lues depuis `evenements` (filtre `status='published'` + `date_evenement >= now()`, triées par date).
   - À l'enregistrement : insert dans `interactions` (event_type = titre/type de l'évènement, event_date = date_evenement) — code déjà en place.
   - Après insert : insérer aussi une ligne dans `contact_activity_logs` avec `action_type='jpo_manual_registration'` et `notes='Inscrit à la JPO {titre} du {date} manuellement'` → apparaîtra dans l'onglet Activité existant.
2. Brancher `<ContactJPOManager contactId={contact.id} />` dans `ContactProfileSheet` dans une nouvelle section "Inscrire à une JPO" (colonne droite, près des autres encarts type Tasks/Reminders).

**Non-impacts**
- Aucune modif aux pages publiques JPO, ni à `AddJPORegistrationDialog` (utilisé sur `AdminPortesOuvertes`).
- Aucune migration DB nécessaire (tables `interactions` et `contact_activity_logs` déjà ouvertes en insert admin).

---

## Feature 2 — Sync du tag de niveau et de la case Niveau dans la modale "À prioriser"

**Diagnostic**
La source de vérité est bien **`contacts.classe`**. Le mismatch vient de deux endroits :

1. `PriorityLeadsTable.tsx:221` :
   ```ts
   const studentLevel = interaction?.student_level || contact.classe;
   ```
   → le tag de la **ligne du tableau** affiche `interaction.student_level` (champ déclaré dans le formulaire brochure) en priorité, alors que la modale affiche `contacts.classe`. Donc les deux peuvent diverger.
2. `NiveauBadge.tsx:42-54` : si `contacts.classe` est vide, le badge **infère** un niveau depuis les notes (`inferNiveauFromText`) et l'affiche sans l'enregistrer. La case `Niveau/Classe` de la modale, elle, reste vide. → divergence visuelle.

**Changements** (zéro fonctionnalité cassée, on aligne tout sur `contacts.classe`)
1. Dans `PriorityLeadsTable.tsx` : remplacer le tag par `<NiveauBadge contactId classe={contact.classe} … />` (même composant que la modale, même source). On ne lit plus `interaction.student_level` pour l'affichage du tag.
   - Si on veut tout de même bénéficier des `student_level` issus de brochures pour les contacts dont `classe` est vide : ajouter un **backfill ponctuel** (UPDATE `contacts.classe = interactions.student_level` WHERE `classe IS NULL`). À confirmer si tu veux que je l'inclue.
2. Dans `NiveauBadge.tsx` : quand le niveau est **inféré** (non stocké), au lieu d'afficher silencieusement, **persister automatiquement** l'inférence dans `contacts.classe` (un seul `UPDATE` au premier rendu) → la case du Select de la modale affichera alors la même valeur. Alternative plus safe : ne plus afficher d'inférence si `classe` est vide, le tag affiche "Inconnu" → l'utilisateur clique et choisit (la case et le tag restent toujours strictement synchrones). **Recommandation : option safe** (pas d'écriture auto en DB).

**Non-impacts**
- `crm_talents.niveau_etudes` n'est pas touché (table séparée pour le CRM Talents).
- Aucune autre modale, ni le Kanban (qui utilise déjà `NiveauBadge` correctement).

---

## Questions avant de coder
1. Feature 1 : OK pour limiter le `Select` aux JPO futures publiées de la table `evenements` ? (vs liste libre actuelle)
2. Feature 2 : tu préfères **option safe** (badge affiche "Inconnu" si `classe` vide, sync garantie) ou **option auto-persist** (le badge écrit l'inférence en DB et la case se remplit) ?
3. Feature 2 : je fais aussi le backfill ponctuel `contacts.classe ← interactions.student_level` pour les vides ?
