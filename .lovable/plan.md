# Synchronisation CRM ↔ onglet Brochure (cas SANDRINE WEISS)

## Cause racine confirmée

Pour cette contact, la table `brochure_follow_ups` contient **12 lignes** pour le **même `interaction_id`** (`dec577cb-079c-4d58-8534-d113e36ffd72`) — au lieu d'une seule. Les qualifications enregistrées alternent entre `warm`, `hot`, `qualified` (sans qualification), etc.

Conséquences observées :
- Onglet **Brochure** : impossible de "fixer" la qualification à *Tiède* — chaque clic crée une nouvelle ligne au lieu d'écraser l'ancienne, et la table relit une ligne arbitraire parmi les 12.
- Onglet **CRM général** : le statut dérivé regarde une autre ligne (ex. `call_status = qualified`) → affichage *Qualifié sans précisions*, alors que côté Brochure on voit *À rappeler / Tiède*.

### Pourquoi ces doublons existent

Dans `src/components/admin/BrochureLeadsTable.tsx` (`updateFollowUpMutation`, lignes ~275-313) :

```ts
const { data: existing } = await supabase
  .from('brochure_follow_ups')
  .select('id')
  .eq('interaction_id', interactionId)
  .maybeSingle();           // ← lève une erreur si > 1 ligne
                            //   ⇒ data = null, error ignoré
if (existing) { update… } else { insert… }
```

`maybeSingle()` renvoie une erreur dès qu'il existe plusieurs lignes. L'erreur n'est pas vérifiée, donc `existing` vaut `null` et le code **réinsère** une nouvelle ligne à chaque modification. Plus on clique, plus on aggrave le problème. Il n'existe aucune contrainte d'unicité sur `interaction_id` pour s'en prémunir.

## Plan de correction

### 1. Nettoyer les doublons existants (migration)

Pour chaque `interaction_id` de `brochure_follow_ups`, ne conserver que la ligne la plus récente (`updated_at` puis `created_at` desc), en fusionnant les champs renseignés des doublons (priorité au plus récent non-null) :

```text
- call_status, qualification, manual_to_follow, first_call_status,
  second_call_status, call_notes, next_follow_up_date, call_date
- garder la valeur non-NULL la plus récente de chaque champ
- supprimer les autres lignes du même interaction_id
```

### 2. Ajouter une contrainte d'unicité

```sql
ALTER TABLE public.brochure_follow_ups
  ADD CONSTRAINT brochure_follow_ups_interaction_id_key UNIQUE (interaction_id);
```

Cela rendra impossible toute future duplication, même en cas de race condition.

### 3. Remplacer l'insert/update manuel par un vrai UPSERT

Dans `BrochureLeadsTable.tsx` (`updateFollowUpMutation`) :

```ts
await supabase
  .from('brochure_follow_ups')
  .upsert(
    { interaction_id, contact_id, ...updateData },
    { onConflict: 'interaction_id' }
  );
```

Plus de `select().maybeSingle()` ni de branche insert/update — une seule requête atomique, alignée sur la nouvelle contrainte UNIQUE.

### 4. Vérification du cas WEISS après migration

- Onglet **Brochure** : la ligne *prepa-scientifique* doit afficher *À rappeler* + *Tiède* (warm), et un clic sur *Tiède* doit persister.
- Onglet **CRM général** : `getDerivedContactStatus` retournera alors *Qualifié* (qualification *warm* → branche `hasHotOrWarmBrochure`), sans plus dépendre d'une ligne fantôme à `call_status = qualified`.

Aucun changement n'est nécessaire dans `contactDerivedStatus.ts` ni dans les sources de signaux : une fois la table dédupliquée et l'UPSERT en place, les deux vues lisent la même ligne et restent synchronisées.

## Fichiers touchés

- Nouvelle migration SQL (dédoublonnage + UNIQUE).
- `src/components/admin/BrochureLeadsTable.tsx` (mutation → upsert).
