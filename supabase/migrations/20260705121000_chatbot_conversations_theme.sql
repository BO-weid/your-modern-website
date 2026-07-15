-- Thème de chaque conversation du chatbot + agrégation pour le dashboard.

-- 1. Champ thème (classé par l'IA à l'enregistrement, cf. Edge Function weid-chat).
alter table public.chatbot_conversations
  add column if not exists theme text;

create index if not exists chatbot_conversations_theme_idx
  on public.chatbot_conversations (theme);

-- 2. Agrégation du nombre de conversations par thème sur une période.
--    SECURITY INVOKER (défaut) : la RLS de chatbot_conversations s'applique →
--    seuls les admins (is_admin()) obtiennent des résultats ; les autres : vide.
create or replace function public.chatbot_theme_distribution(
  p_from timestamptz default null,
  p_to   timestamptz default null
)
returns table(theme text, count bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(nullif(btrim(c.theme), ''), 'Autre') as theme,
         count(*)::bigint as count
  from public.chatbot_conversations c
  where (p_from is null or c.created_at >= p_from)
    and (p_to   is null or c.created_at <= p_to)
  group by 1
  order by 2 desc;
$$;

grant execute on function public.chatbot_theme_distribution(timestamptz, timestamptz) to authenticated;
