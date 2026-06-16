-- Expose le schéma `marketing` dans l'API PostgREST (en plus de public/graphql_public).
-- Idempotent. Permet au front de lire les tables marketing via RLS sans réglage manuel
-- dans le Dashboard. La RLS reste la seule barrière d'accès réelle.
alter role authenticator set pgrst.db_schemas = 'public, graphql_public, marketing';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
