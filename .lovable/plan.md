## Contexte (état actuel)

- **Statuts contacts** (`contacts.status`) : 5 valeurs — `new / contacted / qualified / converted / lost`. En base : **3 827 "new"**, 28 "qualified", 1 "contacted". Aucun mécanisme automatique ne fait évoluer le statut → c'est pour ça que "tout reste en Nouveau". Les transitions ne se font qu'à la main (drag dans le Kanban global ou édition manuelle).
- **Onglet "À prioriser"** : filtre dynamique (manuel ⭐ + brochures chaud/tiède + inscrits JPO, hors candidats déjà soumis). Deux vues : Liste + Kanban (Source/Niveau). Mais aucune notion de **fraîcheur d'interaction / qui rappeler aujourd'hui**, contrairement à l'onglet Brochures.
- **Onglet Brochures** : statut dérivé en cascade (`candidate > lost > follow_up > qualified > to_follow > no_answer > pending > raw`) basé sur les appels enregistrés dans `brochure_follow_ups`. C'est ce modèle qu'on va répliquer.
- **NiveauBadge** : déjà présent dans le header de la fiche contact, déjà éditable (popover au clic). Mais visuellement ça ne ressemble pas à un champ éditable → l'utilisateur ne le voit pas comme tel.
- **Inscription JPO** (`/portes-ouvertes` + edge function `submit-jpo-registration`) : ne demande **pas** le niveau. Le formulaire brochure (`BrochureRequestForm.tsx`) le demande déjà (Seconde / Première / Terminale / Bac+1).

---

## Ce qu'on va faire

### 1. Statuts CRM "vivants" (vue d'ensemble globale qui sert)

Refonte des 5 colonnes du Kanban "Tous" pour qu'elles soient **dérivées** et calculées en temps réel à partir des interactions, plutôt que d'un champ manuel quasi figé. Champ `status` toujours stocké pour la rétro-compatibilité, mais surcouché par un **statut dérivé** :

| Colonne | Définition dérivée |
|---|---|
| **Nouveau** | Aucune interaction sortante depuis la création, < 7 jours |
| **À contacter** | Aucune interaction sortante, > 7 jours (lead "tiède dormant") |
| **Contacté** | Au moins un appel/email sortant enregistré, pas encore qualifié |
| **Qualifié** | Brochure marquée hot/warm, inscription JPO confirmée, ou statut manuel `qualified` |
| **Inscrit** | Candidature soumise OU inscription stage payante OU statut `converted` |
| **Perdu** | Statut manuel `lost`, ou appel `lost` enregistré |

Implémentation : nouveau `src/lib/contactDerivedStatus.ts` (même esprit que `brochureLeadStatus.ts`) qui prend en entrée le contact + ses signaux (déjà calculés dans `contactSignals` de `AdminCRM.tsx`) et renvoie la colonne. Le drag & drop Kanban continue de mettre à jour `status` en base ; le statut dérivé reste prioritaire en affichage tant qu'il y a un signal plus récent.

Bénéfice : on voit **où en est vraiment chaque contact** sans rien saisir manuellement.

### 2. Onglet "À prioriser" : sous-colonnes type Brochures

Refonte de `PriorityKanbanView.tsx` avec un 3ᵉ mode de groupement **"Action" (par défaut)** qui calque la logique brochures, élargie à tous les leads prioritaires :

```text
┌──────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
│ À rappeler   │ Sans réponse │ À relancer   │ À suivre     │ Inscrits     │
│ aujourd'hui  │ (NRP x1-2)   │ (dans X j)   │ (warm long)  │ événement    │
├──────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ • Lead créé  │ • 1 ou 2     │ • follow_up  │ • star ⭐    │ • Inscrit    │
│   avant auj. │   tentatives │   manuel ou  │   manuel     │   JPO/réunion│
│ • Aucun call │   sans rép.  │   relance    │ • hot/warm   │   à venir    │
│ • Brochure   │              │   datée      │   sans appel │              │
│   sans appel │              │              │              │              │
└──────────────┴──────────────┴──────────────┴──────────────┴──────────────┘
```

Chaque carte affiche : nom, niveau (badge éditable), source (JPO/Brochure/Pub/Stage), **date de dernière interaction** ("il y a 3 j"), date du prochain rappel s'il existe. Drag & drop entre colonnes met à jour le bon champ (`brochure_follow_ups.call_status`, `is_priority`, ou crée un `follow_up` rapide).

Les 2 autres modes (Source / Niveau) restent disponibles via le toggle existant.

Bénéfice : on sait du premier coup d'œil **qui rappeler maintenant** vs qui peut attendre.

### 3. Niveau (Première / Terminale / autre) éditable de façon évidente

Sur la fiche contact (`ContactProfileSheet.tsx`), section "Informations" : ajout d'une **ligne dédiée "Niveau scolaire"** avec un vrai `Select` (Seconde et avant / Première / Terminale / Post-Bac / Inconnu), à côté de "Classe" actuelle. Sauvegarde directe dans `contacts.classe` au format canonique (utilise `NIVEAU_CANONICAL_VALUE` déjà défini dans `src/lib/niveau.ts`).

Le badge dans le header reste, avec ajout d'une **icône crayon visible** pour montrer qu'il est cliquable.

### 4. Demander le niveau à l'inscription JPO (comme pour les brochures)

Dans `src/pages/PortesOuvertes.tsx` (formulaire `JpoFormData`) : ajout d'un champ obligatoire **"Niveau de l'élève"** avec les mêmes options que la brochure (Seconde, Première, Terminale, Post-Bac, Autre/Parent).

Propagation jusqu'à la base :
- Le payload passe `classe` à `submit-jpo-registration`.
- L'edge function la stocke sur le contact (champ `classe` existant) lors de l'insert/update.
- Pour les contacts qui s'inscrivent à plusieurs événements, on n'écrase que si vide ou si l'utilisateur a changé.

Résultat : dès qu'un parent s'inscrit à une JPO, on sait s'il faut le rappeler **cette année** (Terminale = urgent) ou **l'année prochaine** (Première = à nourrir), et le badge apparaît automatiquement dans toutes les vues CRM.

### 5. Hors scope (volontairement)

- Pas de migration de schéma : tout passe par les colonnes existantes (`status`, `is_priority`, `classe`, `brochure_follow_ups`).
- Pas de rétro-classification des 3 827 "Nouveau" en base : les statuts dérivés s'affichent dynamiquement, le champ stocké restera "new" tant que personne ne drague la carte.
- Pas de notification / rappel push : on s'arrête à la visibilité dans le CRM.

---

## Détail technique

**Fichiers créés**
- `src/lib/contactDerivedStatus.ts` — fonction `getDerivedContactStatus(contact, signals)`.
- `src/lib/priorityAction.ts` — fonction `getPriorityAction(contact, signals, followUp)` → `'call_today' | 'no_answer' | 'follow_up' | 'to_watch' | 'event_registered'`.

**Fichiers modifiés**
- `src/components/admin/CRMKanbanView.tsx` — regrouper par statut dérivé au lieu de `status` brut ; intitulés de colonnes mis à jour (ajout "À contacter"). Le drag continue de PATCH `status`.
- `src/components/admin/PriorityKanbanView.tsx` — ajout du mode `'action'` (par défaut), avec 5 nouvelles colonnes ; afficher la dernière interaction sur chaque carte.
- `src/pages/admin/AdminCRM.tsx` — passer `brochureFollowUps` à `PriorityKanbanView`, ajouter le mode par défaut "Action".
- `src/components/admin/ContactProfileSheet.tsx` — ajouter la ligne "Niveau scolaire" avec `Select` dans le bloc Informations + icône crayon sur le badge du header.
- `src/pages/PortesOuvertes.tsx` — ajouter champ `classe` (Select obligatoire) au schéma Zod et au formulaire, transmettre au payload.
- `supabase/functions/submit-jpo-registration/index.ts` — accepter `classe`, l'écrire sur le contact si vide, normaliser via la même table que `niveau.ts` (dupliquer la map côté Deno).

**Pas de migration DB** : tous les champs existent déjà.
