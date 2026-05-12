# Affiner « Conversion appels » et « Leads chauds » du dashboard CRM

Toutes les modifs dans `**src/components/admin/CRMDashboard.tsx**` uniquement. Aucune migration, aucun nouveau composant.

---

## 1. Conversion appels — restreindre aux prépas

Aujourd'hui la carte « Conversion appels » prend tous les leads brochure (sauf school-talents). On la restreint aux brochures prépa.

**Programmes considérés comme « prépa »** :

- `prepa-scientifique` (MPSI/PCSI)
- `prepa-ecg`
- `programme-officiel-mpsi`
- `programme-officiel-ecg`

(les `summer-camp-*`, `comparatif-sportifs`, `school-talents` sont exclus)

### Implémentation

Dans le `useMemo` des KPIs, juste avant le calcul `calledByContact`, ajouter :

```ts
const PREPA_PROGRAMS = new Set([
  'prepa-scientifique',
  'prepa-ecg',
  'programme-officiel-mpsi',
  'programme-officiel-ecg',
]);
const prepaContactIds = new Set<string>(
  (brochureLeads || [])
    .filter((l: any) => PREPA_PROGRAMS.has(l.program))
    .map((l: any) => l.contact_id)
    .filter(Boolean)
);
```

Puis dans la boucle qui remplit `calledByContact`, ignorer les contacts hors prépa :

```ts
if (!prepaContactIds.has(cid)) continue;
```

Le calcul du `callConversionRate`, des compteurs `calledTotal` / `calledThenCandidated` reste identique — il portera mécaniquement uniquement sur les contacts prépa.

### UI

Sous-titre de la carte « Conversion appels » mis à jour :

> « Appels avec échange réel · Prépa Scientifique & ECG uniquement »

---

## 2. Leads chauds — nouveau scoring

Remplace la règle actuelle (`engaged || (recent && multi-programmes)` puis `slice(0,5)`) par un vrai score, avec exclusion des candidats.

### Règles

**Exclusions absolues** :

- Contact ayant déjà candidaté → jamais un lead chaud (on retire les `contact_id` présents dans `candidaturesRows`).
- Contact appelé pour de vrai (`first_call_status='done'` OU `second_call_status='done'` OU `call_notes` non vide) **dans les 5 derniers jours** → exclu (on les a déjà eus).

**Score (0-100, plafonné)** :


| Signal                                                            | Points                                         |
| ----------------------------------------------------------------- | ---------------------------------------------- |
| 1 ouverture email récente (≤ 7 j)                                 | +5 par ouverture, plafonné à +20               |
| 1 clic email récent (≤ 7 j)                                       | +10 par clic, plafonné à +20                   |
| Inscrit à une JPO (à venir ou récente, depuis l'année académique) | +25                                            |
| JPO « venu » (`attended=true`)                                    | +10 bonus                                      |
| Inscrit à une réunion d'info                                      | +15                                            |
| 2ᵉ brochure téléchargée et +                                      | +10 par brochure additionnelle, plafonné à +20 |
| &nbsp;                                                            | &nbsp;                                         |
| &nbsp;                                                            | &nbsp;                                         |


Tri décroissant par score, on garde les 5 premiers avec `score ≥ 20` (en-dessous, pas vraiment chaud).

### Données nécessaires (déjà chargées sauf une)

- `emailEvents` ✅ (déjà chargé, 7 derniers jours)
- `allEventRegistrations` ✅ (JPO + réunions de l'année académique, avec `attended` et `interaction_type`)
- `brochureLeads` ✅ (compte les brochures par contact, on a les `followUp` pour les appels)
- `contacts` ✅
- `candidaturesRows` : déjà calculé à l'intérieur de la query `brochureLeads` (`candidateSet`) — on l'expose en sortant un `Set<contact_id>` au niveau `kpis`. Pour rester simple : le `brochureLeads` retourne déjà `isCandidate` par lead → on construit `candidatedContactIds = new Set(brochureLeads.filter(l => l.isCandidate).map(l => l.contact_id))`. **Limite** : un candidat qui n'a jamais demandé de brochure ne sera pas exclu. Acceptable car les leads chauds proviennent essentiellement de la base `contacts` qui a aussi `programs_interested`. Si tu veux une exclusion stricte, on ajoute une requête supplémentaire `select contact_id from candidatures` (un seul appel léger). **Je propose d'ajouter cette mini-query dédiée** pour être propre.

### Pseudo-code

```ts
// Nouvelle query légère
const { data: allCandidatureContacts } = useQuery({
  queryKey: ['crm-dashboard-candidatures-contact-ids'],
  queryFn: async () => {
    const { data } = await supabase.from('candidatures').select('contact_id');
    return new Set((data || []).map(r => r.contact_id).filter(Boolean));
  },
});

// Dans kpis :
const recentCallByContact = new Map<string, Date>(); // dernier appel effectif par contact
for (const lead of brochureLeads) {
  const fu = lead.followUp;
  if (!fu || !lead.contact_id) continue;
  const isReal = fu.first_call_status === 'done' || fu.second_call_status === 'done' || !!fu.call_notes?.trim();
  if (!isReal) continue;
  const d = fu.call_date ? new Date(fu.call_date) : new Date(fu.updated_at);
  const prev = recentCallByContact.get(lead.contact_id);
  if (!prev || d > prev) recentCallByContact.set(lead.contact_id, d);
}

const fiveDaysAgo = subDays(new Date(), 5);
const brochureCountByContact = new Map<string, number>();
brochureLeads.forEach(l => {
  if (!l.contact_id) return;
  brochureCountByContact.set(l.contact_id, (brochureCountByContact.get(l.contact_id) || 0) + 1);
});

const jpoByContact = new Map<string, { registered: boolean; attended: boolean }>();
const reunionByContact = new Set<string>();
allEventRegistrations.forEach(r => {
  const cid = r.contact_id;
  if (!cid) return;
  const isReunion = r.interaction_type === 'reunion_info' || r.event_type?.toLowerCase().includes('réunion');
  if (isReunion) reunionByContact.add(cid);
  else {
    const prev = jpoByContact.get(cid) || { registered: false, attended: false };
    jpoByContact.set(cid, { registered: true, attended: prev.attended || !!r.attended });
  }
});

const emailByContact = new Map<string, { opens: number; clicks: number }>();
emailEvents.forEach(e => {
  const prev = emailByContact.get(e.contact_id) || { opens: 0, clicks: 0 };
  prev.opens += e.open_count || 0;
  prev.clicks += e.click_count || 0;
  emailByContact.set(e.contact_id, prev);
});

const scored = (contacts || [])
  .filter(c => !allCandidatureContacts.has(c.id))
  .filter(c => {
    const last = recentCallByContact.get(c.id);
    return !last || last < fiveDaysAgo;
  })
  .map(c => {
    const em = emailByContact.get(c.id) || { opens: 0, clicks: 0 };
    const jp = jpoByContact.get(c.id);
    const brochures = brochureCountByContact.get(c.id) || 0;
    const lastCall = recentCallByContact.get(c.id);
    let score = 0;
    score += Math.min(em.opens * 5, 20);
    score += Math.min(em.clicks * 10, 20);
    if (jp?.registered) score += 25;
    if (jp?.attended) score += 10;
    if (reunionByContact.has(c.id)) score += 15;
    if (brochures >= 2) score += Math.min((brochures - 1) * 10, 20);
    if (lastCall && lastCall < fiveDaysAgo && lastCall > subDays(new Date(), 30)) score += 5;
    if (!lastCall && em.opens + em.clicks > 0) score += 10;
    return { contact: c, score };
  })
  .filter(x => x.score >= 20)
  .sort((a, b) => b.score - a.score)
  .slice(0, 5);

const hotLeads = scored.map(s => ({ ...s.contact, _score: s.score }));
```

### UI

Carte « Leads chauds » : afficher le score à droite du nom.

```
🔥 Bénédicte Ourbak     · 65
🔥 Christian Girardon   · 50
```

Remplace l'icône flame seule par `score · 🔥`.

---

## Vérification

1. Recharger `/admin/crm`.
2. Carte « Conversion appels » : `N appelés` doit être ≤ au nombre de contacts ayant fait une demande sur prépa-scientifique / prepa-ecg / programme-officiel-*. Le numérateur doit baisser proportionnellement.
3. Carte « Leads chauds » : aucun candidat ne doit apparaître. Aucun contact appelé dans les 5 derniers jours ne doit apparaître. Les scores doivent être visibles et cohérents.

## Hors scope

- Pas de modification du heat score de la fiche contact (`LeadTimeline`).
- Pas de modification des autres cartes (À recontacter, JPO, Réunions, Conversion Brochure).
- Pas de prise en compte des appels logués hors `brochure_follow_ups` (ex. `contact_activity_logs`).