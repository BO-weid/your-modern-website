# Regroupement visuel des doublons CRM Talents

Objectif : afficher une seule ligne par email unique dans le CRM Talents, avec une timeline consolidée et une section dépliable listant les autres entrées. Aucune fusion ni suppression en base — purement UI + un index DB et un ajustement de `compute_campaign_segment`.

## 1. Index DB (non destructif)

Migration :
```sql
CREATE INDEX IF NOT EXISTS idx_crm_talents_email_lower
  ON public.crm_talents (lower(email));
```

## 2. Dédup côté liste CRM Talents

Fichier : `src/components/admin/crm-talents/CRMTalentsTable.tsx`

- Après le fetch existant, construire un `useMemo` qui groupe par `lower(trim(email))` :
  - Clé sans email (email null/vide) → ligne autonome (pas de groupement).
  - Pour chaque groupe, "primaire" = entrée la plus récente (par `updated_at` puis `created_at` puis `date_contact`).
  - Métadonnée par primaire : `_groupSize`, `_groupIds: string[]`, `_groupEntries: CRMTalent[]`.
- La table/Kanban/Calendrier reçoivent désormais la liste dédupliquée.
- Filtres et recherche : effectuer le matching sur **toutes les entrées du groupe** avant la dédup (un groupe matche si au moins une entrée matche), puis garder la primaire.
- Badge « X entrées » : à droite du nom dans la cellule prénom/nom (réutilise le style des badges existants — pill `bg-[#EFF4FB] text-[#1F4E7A] border-[#C9DDF1]`). Cliquer le badge ouvre la fiche sur l'onglet Activité scrollé à la section « Autres entrées ».

## 3. Compteur global

- Header de la table : remplacer le compteur actuel par :
  - Affiché : `~{uniques}` (ex. `2 304`)
  - Tooltip (Radix tooltip déjà disponible) : « {uniques} candidats uniques · {total} entrées · {doublons} doublons regroupés »
  - `doublons = total - uniques` (compté sur les entrées avec email).

## 4. Timeline consolidée multi-entrées

Fichier : `src/components/admin/ContactActivityTimeline.tsx`

Cette timeline reçoit déjà `contactEmail`. Étendre :
- Charger toutes les `crm_talents` où `lower(email) = lower(contactEmail)` (pas seulement la primaire).
- Pour chaque entrée du groupe, générer un événement timeline :
  - **Date** : `created_at` (fallback `date_contact`)
  - **Type / icône / libellé** dérivé de `source` :
    - `tally*`, `brochure*` → 📥 « Formulaire brochure rempli » (source : Tally)
    - `meta`, `facebook`, `instagram` → 📱 « Lead Meta reçu » (campagne « {meta_campaign_name} », {meta_placement})
    - `site`, `website`, `weid.education` → 🌐 « Demande de contact via site web »
    - `jpo*`, `portes-ouvertes` → 🎓 « Inscription JPO »
    - `manual`, `crm` → ✍️ « Entrée manuelle CRM »
    - défaut → 📌 « Nouvelle entrée CRM » (source brute affichée)
- Fusionner avec les events existants (campagnes, ouvertures/clics, désabos, Gmail, brochure follow-ups, scheduled activities) déjà chargés par le composant.
- Tri unifié : du plus récent au plus ancien.
- Format date : `12 mai 2026` (`date-fns` + `fr`).

## 5. Section pliable « Autres entrées (X) »

Dans `EditTalentSheet.tsx`, onglet Activité, au-dessus de `<ContactActivityTimeline>` :

- Si `_groupSize > 1` (passé via prop depuis la table), afficher `<Collapsible>` :
  - Trigger : « Autres entrées ({size - 1}) » + chevron.
  - Contenu : liste des autres `crm_talents` (toutes sauf la primaire), triées par date desc. Pour chaque :
    - Date de création (jour mois année)
    - Source (badge)
    - Statut au moment de la création (`statut_contact` à défaut `qualification`)
    - Bouton « Voir cette entrée » → ouvre un mini-Sheet/Dialog **lecture seule** affichant tous les champs de cette entrée (réutilise les `propertyConfig` existantes en mode disabled).

Passer `groupEntries` à `EditTalentSheet` via props (déjà disponible côté table après dédup).

## 6. `compute_campaign_segment` — déduplication email

Vérifier le code SQL actuel (`supabase/migrations/20260513133932_*.sql`). Si la fonction renvoie une ligne par `crm_talents.id`, modifier pour ne renvoyer qu'**un destinataire par `lower(email)`** :
- Utiliser `DISTINCT ON (lower(email))` ordonné par `updated_at DESC`.
- Garantit qu'Ophélie reçoit 1 mail, pas 26.

Migration supplémentaire avec la nouvelle version de la fonction.

## 7. Fichiers touchés

- `supabase/migrations/<new>_crm_talents_email_index.sql` — index + redéf `compute_campaign_segment` avec DISTINCT ON.
- `src/components/admin/crm-talents/CRMTalentsTable.tsx` — dédup, badge, compteur, propagation `groupEntries`.
- `src/components/admin/crm-talents/EditTalentSheet.tsx` — section pliable + mini-sheet lecture seule + ouverture onglet Activité ciblée.
- `src/components/admin/ContactActivityTimeline.tsx` — fetch toutes les `crm_talents` du groupe et merge dans la timeline.

## 8. Non-objectifs

- Aucune suppression, aucune écriture sur `crm_talents` autre que la migration d'index.
- Aucun changement Kanban Talents au-delà de la consommation de la liste dédupliquée (visuellement identique).
- Pas de "fusion suggérée" automatique — purement présentationnel.

Question avant build : confirme-tu que dans la section « Autres entrées », un bouton **lecture seule** suffit (pas d'édition par entrée secondaire) ? Et le compteur global doit-il aussi être dédupliqué dans les KPIs du Dashboard (Tâches du jour, MQL validés, etc.) ou uniquement dans le header de la table ?
