
-- Set sort order via created_at to control display order
-- Desired order (newest first since query is DESC): suivi-annuel, summer-camp, pre-rentree, maths-appliquees-2a, weid-ascension
UPDATE stages SET created_at = '2025-12-17 19:51:10+00' WHERE slug = 'suivi-annuel';
UPDATE stages SET created_at = '2025-12-17 19:51:09+00' WHERE slug = 'summer-camp';
UPDATE stages SET created_at = '2025-12-17 19:51:08+00' WHERE slug = 'pre-rentree';
UPDATE stages SET created_at = '2025-12-17 19:51:07+00' WHERE slug = 'maths-appliquees-2a';
UPDATE stages SET created_at = '2025-12-17 19:51:06+00' WHERE slug = 'weid-ascension';
