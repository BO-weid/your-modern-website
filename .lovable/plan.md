# Lead score : explication + nouveau KPI « Conversion appels → candidatures »

Deux sujets dans ce ticket. Le premier est une explication (lecture seule, aucun changement). Le second est un nouveau KPI dans `CRMDashboard`.

---

## Partie 1 — Comment est calculé le « lead score » aujourd'hui

Il y a en réalité **deux choses différentes** appelées « lead chaud » dans le projet, et c'est probablement ce qui te paraît discutable.

### A) « Heat score » de la fiche contact (`LeadTimeline.tsx`)

Score de 0 à 100 affiché dans le panneau latéral d'un contact. Calcul (lignes 251-294) :

| Signal | Points |
|---|---|
| par brochure téléchargée | +5 |
| par inscription JPO | +10 |
| par JPO « venu » (`attended=true`) | +15 bonus |
| par candidature | +25 |
| par inscription à un stage | +15 |
| par stage payé | +10 bonus |
| par email **ouvert** (chaque ligne `email_events.opened_at`) | +2 |
| par email **cliqué** | +5 |
| dernière interaction ≤ 7 j | +10 bonus |
| dernière interaction ≤ 30 j | +5 bonus |
| candidature acceptée / inscrit / acompte / inscription finalisée | +20 bonus |

Plafonné à 100. Niveau dérivé : `Chaud ≥ 70`, `Tiède ≥ 40`, sinon `Froid`.

**Limites visibles** :
- Un contact qui a juste téléchargé 4 brochures + ouvert 5 mails = 30 pts → noté « Froid » alors qu'il est très actif côté navigation.
- Un contact qui a candidaté = 25 + 20 si accepté = 45 → seulement « Tiède ».
- Aucun signal téléphonique : un appel réussi, un appel qualifié « chaud », des notes positives n'augmentent **pas** le score. C'est probablement ce qui te paraît bizarre.
- Les ouvertures d'email sont comptées par ligne `email_events`, pas par mail unique : 1 mail ouvert 4 fois compte 4×2 = 8 pts.

### B) « Leads chauds » du dashboard CRM (carte « 5 à prioriser » sur ta capture)

Logique totalement différente, dans `CRMDashboard.tsx` lignes 247-259 :

Un contact est listé si **au moins une** de ces conditions est vraie :
1. **Engagement email récent** : sur les 7 derniers jours, `open_count ≥ 2` OU `click_count ≥ 1` dans `email_events`.
2. **Lead récent + multi-programmes** : `created_at` ≤ 7 jours ET `programs_interested.length ≥ 2`.

Puis on prend les 5 premiers retournés par la base (pas de tri par score). Ce n'est donc **pas** lié au heat score de la fiche, et ça n'inclut **aucun signal d'appel ou de candidature**.

**Limites** :
- Bénédicte Ourbak / Christian Girardon / Eugénie Mwangelu ressortent uniquement parce qu'ils ouvrent leurs mails ou qu'ils ont coché plusieurs filières — pas parce qu'ils sont qualitativement « chauds ».
- Un lead qualifié manuellement « hot » par l'équipe n'apparaît pas ici.
- L'ordre est arbitraire (`slice(0, 5)` sans `ORDER BY`).

> **À noter** : il n'y a pas, aujourd'hui, de score unifié stocké en base. Tout est recalculé à chaque chargement.

Si tu veux, on peut faire passer ces règles en revue et réécrire les pondérations (par exemple : appel « done » + qualification = +30, ajouter le statut manuel `qualification = hot` du `brochure_follow_ups`, plafonner les ouvertures email, etc.). Dis-moi simplement ce qu'on doit pousser ou retirer et je propose un plan d'écriture séparé.

---

## Partie 2 — Nouveau KPI « Conversion appels effectifs → candidatures »

Objectif demandé : sur les leads brochure **réellement parlés au téléphone** (pas un voicemail, pas un « pas de réponse »), combien finissent par candidater **après** l'appel.

### Définitions retenues

**Lead « appelé pour de vrai »** = il existe un `brochure_follow_ups` lié à l'`interaction` brochure qui remplit AU MOINS UNE des conditions :

- `first_call_status = 'done'` ou `second_call_status = 'done'` (échange réussi enregistré), OU
- `call_notes` non vide (notes saisies après l'appel — preuve d'une vraie conversation).

On ignore explicitement : `pending`, `no_answer`, `voicemail`, `no_response`, follow-ups vides.

**Conversion comptée** = ce lead a une `candidature` dont `created_at > date du call retenue`.

- « Date du call » = `brochure_follow_ups.call_date` du follow-up qui satisfait la règle ci-dessus (sinon `updated_at`).
- On ne compte qu'**une fois** par contact (un contact = soit converti, soit non).
- Toutes filières confondues sauf `program = 'school-talents'` (cohérent avec l'onglet Brochures juste en dessous).

### Affichage

Nouvelle 5ᵉ carte dans `CRMDashboard`, après « Conversion Brochure ». Format :

```
┌────────────────────────────────┐
│ 📞 Conversion appels           │
│ 28 %                           │
│ 25 appelés → 7 candidats       │
│ ▓▓▓▓▓▓░░░░░░░░░░░░░            │
└────────────────────────────────┘
```

- Grand chiffre = taux.
- Sous-titre : `N appelés → M candidats`.
- Couleur : vert (cohérent avec les autres cartes de conversion).

### Implémentation technique

Fichier impacté : **`src/components/admin/CRMDashboard.tsx`** uniquement. Pas de migration, pas de nouvelle table.

1. Réutiliser la query `brochureLeads` ajoutée lors du précédent fix (qui renvoie déjà les `brochure_follow_ups` complets et les `candidatures` par contact, avec le bon scope « hors school-talents »).
2. Étendre la query pour récupérer **la date de candidature par contact** : ajouter `created_at` au `select` de `candidatures` puis stocker une `Map<contact_id, earliestCandidatureDate>`.
3. Dans `kpis`, calculer :
   ```ts
   // 1 ligne par contact (dédupliquer les brochures multiples)
   const byContact = new Map<string, { calledAt: Date | null }>();
   for (const lead of brochureLeads) {
     const fu = lead.followUp;
     const isRealCall =
       fu?.first_call_status === 'done' ||
       fu?.second_call_status === 'done' ||
       !!(fu?.call_notes && fu.call_notes.trim());
     if (!isRealCall || !lead.contact_id) continue;
     const callDate = fu?.call_date ? new Date(fu.call_date)
                    : fu?.updated_at ? new Date(fu.updated_at)
                    : null;
     const existing = byContact.get(lead.contact_id);
     // garde la date d'appel la plus ancienne
     if (!existing || (callDate && existing.calledAt && callDate < existing.calledAt)) {
       byContact.set(lead.contact_id, { calledAt: callDate });
     } else if (!existing) {
       byContact.set(lead.contact_id, { calledAt: callDate });
     }
   }
   const calledTotal = byContact.size;
   const calledThenCandidated = [...byContact].filter(([cid, { calledAt }]) => {
     const candDate = candidatureDateByContact.get(cid);
     if (!candDate) return false;
     return calledAt ? candDate > calledAt : true; // si pas de date d'appel fiable, on accepte
   }).length;
   const callConversionRate = calledTotal > 0
     ? Math.round((calledThenCandidated / calledTotal) * 100)
     : 0;
   ```
4. Insérer la carte UI après la carte « Conversion Brochure » (entre lignes ~430 et ~455 actuelles), même style que les autres.
5. La grille passe de `lg:grid-cols-4` à `lg:grid-cols-5` (sur ta capture il y a déjà 5 cartes en réalité, dont « Leads chauds » qui déborde — vérifier le rendu et adapter en `xl:grid-cols-5` si trop serré sur les écrans courants).

### Vérification

- Recharger `/admin/crm`, lire la nouvelle carte.
- Cross-check rapide : le nombre « N appelés » doit être ≤ au nombre de leads ayant un follow-up non-`pending` (filtre `À rappeler` du tableau Brochures). Si `M candidats` > nombre total de candidatures dans la barre verte (33), il y a un bug et je débugue avec un `supabase--read_query`.

### Hors scope

- Pas de modification du heat score de la fiche contact (Partie 1 = explication seulement).
- Pas de modification des autres cartes du dashboard.
- Pas de prise en compte des appels logués dans `contact_activity_logs` (action_type `appel_sortant`) — uniquement les `brochure_follow_ups`. Si tu veux qu'on inclue aussi les appels passés depuis la fiche contact (hors brochure), c'est une variante à traiter dans un second temps.
