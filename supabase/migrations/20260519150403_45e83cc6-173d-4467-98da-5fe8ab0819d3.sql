update math_test_inscriptions
set candidature_id = sub.cand_id, updated_at = now()
from (
  select mti.id as ins_id, c.id as cand_id,
         row_number() over (partition by mti.id order by c.created_at desc nulls last) as rn
  from math_test_inscriptions mti
  join contacts ct on lower(ct.email) = lower(mti.email)
  join candidatures c on c.contact_id = ct.id
  where mti.candidature_id is null
) sub
where math_test_inscriptions.id = sub.ins_id and sub.rn = 1;