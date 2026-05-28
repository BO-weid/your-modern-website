-- 1. Fusionner les valeurs non-NULL les plus récentes dans la ligne "keeper" (la plus récente)
WITH ranked AS (
  SELECT
    id,
    interaction_id,
    ROW_NUMBER() OVER (
      PARTITION BY interaction_id
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST
    ) AS rn
  FROM public.brochure_follow_ups
  WHERE interaction_id IS NOT NULL
),
keepers AS (
  SELECT id, interaction_id FROM ranked WHERE rn = 1
),
merged AS (
  SELECT
    k.id AS keeper_id,
    k.interaction_id,
    (SELECT call_status FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.call_status IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS call_status,
    (SELECT qualification FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.qualification IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS qualification,
    (SELECT first_call_status FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.first_call_status IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS first_call_status,
    (SELECT second_call_status FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.second_call_status IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS second_call_status,
    (SELECT call_notes FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.call_notes IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS call_notes,
    (SELECT call_date FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.call_date IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS call_date,
    (SELECT next_follow_up_date FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id AND f.next_follow_up_date IS NOT NULL
       ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST LIMIT 1) AS next_follow_up_date,
    (SELECT bool_or(COALESCE(manual_to_follow, false)) FROM public.brochure_follow_ups f
       WHERE f.interaction_id = k.interaction_id) AS manual_to_follow
  FROM keepers k
)
UPDATE public.brochure_follow_ups bfu
SET
  call_status         = COALESCE(m.call_status, bfu.call_status),
  qualification       = COALESCE(m.qualification, bfu.qualification),
  first_call_status   = COALESCE(m.first_call_status, bfu.first_call_status),
  second_call_status  = COALESCE(m.second_call_status, bfu.second_call_status),
  call_notes          = COALESCE(m.call_notes, bfu.call_notes),
  call_date           = COALESCE(m.call_date, bfu.call_date),
  next_follow_up_date = COALESCE(m.next_follow_up_date, bfu.next_follow_up_date),
  manual_to_follow    = COALESCE(m.manual_to_follow, bfu.manual_to_follow, false),
  updated_at          = now()
FROM merged m
WHERE bfu.id = m.keeper_id;

-- 2. Supprimer toutes les lignes non-keepers
DELETE FROM public.brochure_follow_ups bfu
WHERE bfu.interaction_id IS NOT NULL
  AND bfu.id NOT IN (
    SELECT id FROM (
      SELECT id,
             ROW_NUMBER() OVER (
               PARTITION BY interaction_id
               ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST
             ) AS rn
      FROM public.brochure_follow_ups
      WHERE interaction_id IS NOT NULL
    ) r
    WHERE r.rn = 1
  );

-- 3. Contrainte d'unicité pour empêcher tout futur doublon
ALTER TABLE public.brochure_follow_ups
  ADD CONSTRAINT brochure_follow_ups_interaction_id_key UNIQUE (interaction_id);