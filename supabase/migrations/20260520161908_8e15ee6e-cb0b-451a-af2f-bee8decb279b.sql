-- Réparer les liens parent_node_id du workflow f2b02f58-6725-457b-98aa-baa51afde92b
-- Tous les nodes (sauf le trigger et l'email "no") avaient parent_node_id = NULL,
-- ce qui empêchait l'exécution de progresser au-delà du trigger.
-- Structure rebâtie : Trigger → Email#1 → Délai → Condition → {yes: Email#2, no: Email#3 (déjà lié)}

UPDATE public.email_workflow_nodes
SET parent_node_id = '0cbdf598-91f5-4645-a9a6-96303cd32229', branch_type = NULL
WHERE id = '4a1d6dd8-f54b-4042-a962-ae6ceb8655e4'; -- Email#1 ← Trigger

UPDATE public.email_workflow_nodes
SET parent_node_id = '4a1d6dd8-f54b-4042-a962-ae6ceb8655e4', branch_type = NULL
WHERE id = 'e4f1e209-f986-4c42-b9f9-e0e783538c21'; -- Délai ← Email#1

UPDATE public.email_workflow_nodes
SET parent_node_id = 'e4f1e209-f986-4c42-b9f9-e0e783538c21', branch_type = NULL
WHERE id = 'd820fe2a-f856-42af-8c81-13ba66b3012e'; -- Condition ← Délai

UPDATE public.email_workflow_nodes
SET parent_node_id = 'd820fe2a-f856-42af-8c81-13ba66b3012e', branch_type = 'yes'
WHERE id = '8fadb70d-02ed-489b-a8c6-a2351c8e4144'; -- Email#2 ← Condition (yes)