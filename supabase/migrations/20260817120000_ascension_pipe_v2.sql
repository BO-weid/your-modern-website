-- Pipe CRM Ascension — refonte v2 du tunnel (décisions Bénédicte, août 2026).
--
-- AVANT : brochure → rdv → plan_travail → rdv_parents → gagne · perdu
-- APRÈS : brochure → lead_marketing → rdv → reflexion → gagne · vivier · perdu
--
--   * « lead_marketing » (nouveau) : a manifesté un intérêt, à travailler par mail.
--   * « reflexion » remplace ET absorbe « plan_travail » + « rdv_parents » (faisait
--     doublon avec rdv) : il a son plan chiffré, il décide.
--   * « vivier » (nouveau) : perdu MAIS réactivable — pool marketing pour les
--     produits connexes. Un perdu ne doit pas devenir un fond de tiroir.
--
-- Additif et non destructif : aucune ligne supprimée, aucune colonne supprimée.
-- Les anciennes colonnes plan_travail_at / rdv_parents_at sont CONSERVÉES (on ne
-- jette pas de l'historique), simplement plus alimentées par l'application.

-- =====================================================================
-- 1. ascension_dossiers : nouvelles étapes
-- =====================================================================

-- On retire l'ancienne contrainte AVANT de convertir les valeurs.
alter table public.ascension_dossiers
  drop constraint if exists ascension_dossiers_stage_check;

-- Conversion des fiches existantes vers le nouveau vocabulaire.
update public.ascension_dossiers
   set stage = 'reflexion'
 where stage in ('plan_travail', 'rdv_parents');

alter table public.ascension_dossiers
  add constraint ascension_dossiers_stage_check
  check (stage in ('brochure','lead_marketing','rdv','reflexion','gagne','vivier','perdu'));

-- =====================================================================
-- 2. ascension_dossiers : nouvelles colonnes
-- =====================================================================
-- perte_motif / relance_produit sont volontairement en texte libre (pas de
-- contrainte figée) : la liste des motifs et des produits connexes bougera avec
-- le marketing, et on ne veut pas une migration de base à chaque ajout. Les
-- valeurs proposées sont cadrées côté application (ascensionPipeStatus.ts).

alter table public.ascension_dossiers
  add column if not exists reflexion_at    timestamptz,  -- entrée en réflexion (plan envoyé)
  add column if not exists perte_motif     text,         -- budget / timing / autre prépa / profil…
  add column if not exists relance_produit text,         -- stage maths / prépa WeiD / Daily English…
  add column if not exists relance_at      timestamptz;  -- quand le recontacter

-- Récupération de l'historique : la date d'entrée en réflexion reprend la date de
-- plan de travail (ou, à défaut, celle du RDV parents) des fiches déjà avancées.
update public.ascension_dossiers
   set reflexion_at = coalesce(plan_travail_at, rdv_parents_at)
 where reflexion_at is null
   and coalesce(plan_travail_at, rdv_parents_at) is not null;

-- Retrouver rapidement le vivier à relancer.
create index if not exists ascension_dossiers_relance_idx
  on public.ascension_dossiers (relance_at)
  where stage = 'vivier';

-- =====================================================================
-- 3. ascension_notes : même vocabulaire d'étapes
-- =====================================================================

alter table public.ascension_notes
  drop constraint if exists ascension_notes_stage_check;

update public.ascension_notes
   set stage = 'reflexion'
 where stage in ('plan_travail', 'rdv_parents');

alter table public.ascension_notes
  add constraint ascension_notes_stage_check
  check (stage in ('brochure','lead_marketing','rdv','reflexion','gagne','vivier','perdu'));
