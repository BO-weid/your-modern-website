## Contexte

Refonte de la carte du haut du dashboard CRM (`src/components/admin/CRMDashboard.tsx`) et correction du compteur "À relancer".

## Diagnostic complémentaire — pourquoi un lead "follow_up" peut ne pas apparaître dans "À relancer"

Dans `BrochureLeadsTable.tsx` (`getDerivedStatus`, lignes 311-347), l'ordre de priorité est :

```
candidate > lost > qualified (incluant tout lead avec qualification renseignée) 
   > to_follow > no_answer > pending > raw (follow_up)
```

Conséquence : si un lead a `call_status = 'follow_up'` **mais aussi** un champ `qualification` renseigné (chaud / tiède / froid…), il bascule en `qualified` et disparaît du compteur "À relancer". C'est très probablement le cas d'Olivia Hababou.

## Spécification de la nouvelle carte "À recontacter"

Remplace la carte actuelle "À rappeler aujourd'hui" en haut à gauche du `CRMDashboard`.

**Format** : un grand chiffre (somme) + 2 sous-lignes cliquables.

```
📞 À recontacter
   42
   ─────────────────
   • 25 à rappeler aujourd'hui
   • 17 sans réponse depuis +21j
```

### Sous-compteur 1 — "À rappeler aujourd'hui"
Logique inchangée, alignée sur l'onglet (statut dérivé `pending`) :
- `call_status = 'pending'` (brut)
- ET (déjà appelé au moins une fois OU `created_at` < aujourd'hui)
- ET dernier appel (`call_date`) strictement antérieur à aujourd'hui

### Sous-compteur 2 — "Sans réponse depuis +21j" (nouveau)
- statut dérivé = `no_answer` (voicemail, ou 2e appel sans réponse)
- ET `call_date` (dernier appel passé) ≤ aujourd'hui − **21 jours**
- Si pas de `call_date` mais un voicemail enregistré, on prend `updated_at` du `brochure_follow_ups`

Les deux sous-compteurs sont cliquables et appliquent automatiquement le filtre correspondant dans `BrochureLeadsTable` (filterStatus = `pending` ou `no_answer_overdue`).

## Correction du compteur "À relancer"

Dans `getDerivedStatus`, modifier la priorité pour que **`call_status = 'follow_up'` ne soit plus écrasé par la simple présence d'une qualification** :

```
candidate > lost > follow_up (raw explicite) > qualified > to_follow > no_answer > pending
```

Justification : "À relancer" est une **action future** explicitement choisie par le user, alors que "Qualifié" est un attribut du lead. Les deux ne sont pas exclusifs.

Effet : tous les leads où l'utilisateur a sélectionné le statut "À relancer" via le menu d'appel apparaîtront désormais dans le compteur fuchsia "À relancer", même s'ils ont une qualification chaude/tiède.

## Fichiers à modifier

1. **`src/components/admin/CRMDashboard.tsx`** — lignes 154-165 (calcul `kpis.todayFollowUps`) :
   - Garder le calcul actuel pour `todayFollowUps`
   - Ajouter `noAnswerOverdue` (no_answer + dernier appel ≤ J-21)
   - Refondre le JSX de la carte (lignes 264-314) avec 2 sous-lignes
   - Ajouter `onClick` sur chaque sous-ligne pour naviguer vers `/admin/crm` avec un filtre pré-appliqué (via querystring ou état partagé selon ce qui existe)

2. **`src/components/admin/BrochureLeadsTable.tsx`** :
   - Lignes 311-347 : déplacer le test `raw === 'follow_up'` **avant** le test `qualified`
   - Vérifier que la stats card "À relancer" se met à jour correctement après ce changement
   - (Optionnel) Lire un paramètre URL `?status=pending` ou `?status=no_answer` pour pré-sélectionner le filtre quand on arrive depuis le dashboard

## Hors scope

- Pas de changement de schéma DB
- Pas de changement des règles `pending` / `no_answer` elles-mêmes (uniquement ajout du seuil 21j pour la mise en avant dashboard)
- Pas de détection par mot-clé dans les notes