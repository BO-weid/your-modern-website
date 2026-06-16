-- Lecture du token Meta depuis Supabase Vault, réservée à service_role (Edge Functions).
-- service_role est déjà tout-puissant : aucune élévation de privilège, et anon/authenticated
-- ne peuvent PAS exécuter cette fonction (donc le token ne fuite jamais côté front).
create or replace function marketing.get_secret(p_name text)
returns text language sql stable security definer set search_path to '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_name limit 1;
$$;

revoke all on function marketing.get_secret(text) from public;
revoke all on function marketing.get_secret(text) from anon;
revoke all on function marketing.get_secret(text) from authenticated;
grant execute on function marketing.get_secret(text) to service_role;
