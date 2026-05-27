## Contexte

Luc Cathebras (`luccathebras@gmail.com`) :
- Brochure prépa-scientifique demandée le 04/05
- Appel "Effectué" + "Message vocal", `call_status = qualified`, qualification `hot`, note "Devrait candidater rapidement"
- **Candidature `prepa-mpsi` soumise aujourd'hui** (status `complete`, contact_id correctement lié)

Pourtant :
1. Sa ligne dans le tableau Brochures s'affiche toujours en "Qualifié" (devrait être "Candidat").
2. Il n'est pas compté dans la KPI "Conversion appels" (3/94 ce mois) alors qu'il est un cas typique d'appel → candidature.

## Diagnostic

Toute la chaîne UI calcule "Candidat" via `getDerivedBrochureStatus(lead)` qui repose sur `lead.isCandidate`, lui-même calculé à partir de la requête :

```ts
supabase.from('candidatures').select('contact_id').in('contact_id', uniqueContactIds)
```

…puis `candidateSet.has(contact_id)`. Le `contact_id` côté brochure et côté candidature est bien le même UUID. La requête devrait donc le détecter.

Deux causes probables :

### Cause A — cache React Query obsolète
Le hook `useMutation` de `submit-candidature` (page InscriptionFinale / Candidature) n'invalide pas les query keys :
- `['brochure-leads']` (BrochureLeadsTable)
- `['crm-dashboard-brochure-leads']`
- `['crm-dashboard-candidatures-contact-ids']`

Tant que l'admin ne ferme/rouvre pas l'onglet, l'UI reste figée sur "Qualifié" et le KPI "Conversion appels" reste à 3/94.

### Cause B — mismatch sur le rapprochement candidature ↔ contact pour la conversion appels
Dans `CRMDashboard.tsx`, le numérateur du KPI fait :
```ts
const lead = brochureLeads.find(l => l.contact_id === cid && l.candidatureDate);
```
`candidatureDate` n'est rempli que sur **un** des leads brochure du contact (le dernier rencontré). Si Luc avait plusieurs brochures, ce `find` pourrait retomber sur un lead sans `candidatureDate`. Pas le cas ici (1 seule brochure) → cause A est la plus probable, mais on sécurise.

## Plan

1. **Invalider les caches CRM dès qu'une candidature est créée**
   - Côté front (`Candidature.tsx` / `InscriptionFinale.tsx` / `CandidaturePartielleResume.tsx` — partout où `submit-candidature` est appelé), après succès :
     - `queryClient.invalidateQueries({ queryKey: ['brochure-leads'] })`
     - `queryClient.invalidateQueries({ queryKey: ['crm-dashboard-brochure-leads'] })`
     - `queryClient.invalidateQueries({ queryKey: ['crm-dashboard-candidatures-contact-ids'] })`
     - `queryClient.invalidateQueries({ queryKey: ['crm-dashboard-followups'] })`
   - Activer `refetchOnMount: 'always'` sur ces 4 queries pour qu'un retour sur la page CRM force un refetch (et pas seulement le focus fenêtre).

2. **Robustifier le KPI "Conversion appels"** (`CRMDashboard.tsx`, lignes ~377-409)
   - Remplacer la recherche `brochureLeads.find(l => l.contact_id === cid && l.candidatureDate)` par une `Map<contact_id, candidatureDate>` calculée une seule fois à partir de `candidaturesRows`. Comme ça, un contact compte comme converti dès qu'il a **au moins une** candidature postérieure à son premier appel, indépendamment du lead brochure utilisé.
   - Appliquer la même logique au compteur "candidats" mensuel et global.

3. **Sanity check texte du tooltip**
   - Le tooltip dit "Prépa Scientifique & ECG uniquement". Or `PREPA_PROGRAMS` contient aussi `programme-officiel-mpsi` et `programme-officiel-ecg`. Pas un bug bloquant mais à mentionner pour qu'on aligne plus tard si besoin (hors scope de ce ticket sauf si tu veux).

4. **Vérification**
   - Recharger `/admin/crm` après les changements : la ligne Luc doit passer en "Candidat", et la KPI "Conversion appels" passer de 3/94 à 4/94 (4 %).

## Hors scope

- Pas de changement de schéma DB.
- Pas de modification du workflow d'inscription / email automatique.
- Aucun autre KPI ou page touché.
