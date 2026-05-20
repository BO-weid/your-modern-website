# Plan — clarifier et corriger la carte « Conversion appels »

## Problème

Le dashboard affiche **75 appelés** avec le libellé « Annuel », alors que :
- La requête directe sur la base donne **102 contacts** appelés (avec ta définition actuelle : statut `done` OU note d'appel)
- Le compteur est en réalité **depuis la rentrée (1ᵉʳ sept.)**, pas annuel

Deux choses à régler.

## 1. Renommer le libellé pour qu'il dise la vérité

Fichier : `src/components/admin/CRMDashboard.tsx` (ligne ~622-624 et ~633)

- `Annuel : 75 appelés` → **`Depuis la rentrée : 102 appelés`**
- Bas de carte « Appels avec échange réel · Prépa Scientifique & ECG uniquement · Semaine = lundi → maintenant » → ajouter « · Cumul depuis le 1ᵉʳ sept. »

## 2. Corriger l'écart 75 vs 102

Hypothèse : le `useMemo` (lignes 318-348) itère sur `brochureLeads` et lit `lead.followUp`. Si un contact a 3 brochures et que seule la 1ʳᵉ a un `followUp` peuplé dans le merge front, on rate ses appels. Inversement, si plusieurs lignes `brochure_follow_ups` existent pour un même contact (relances successives), seule la première vue passe le filtre `isRealCall`.

**Fix proposé** : remplacer la boucle "par lead" par une boucle "par contact prépa", en chargeant tous les `brochure_follow_ups` rattachés aux contacts prépa et en marquant `isRealCall` dès qu'**au moins un** follow-up du contact remplit le critère.

Concrètement, dans le `useMemo` :

```text
- itérer sur l'ensemble des prepaContactIds
- pour chaque contact, regarder tous les brochure_follow_ups dont contact_id = cid
- si au moins un : first_call_status='done' OU second_call_status='done' OU call_notes non vide
  → contact est "appelé"
- garder la date d'appel la plus ancienne pour la conversion
```

Cela demande de charger `brochure_follow_ups` indépendamment (pas seulement via la jointure lead), ou de s'assurer que `brochureLeads` contient bien **toutes** les lignes follow_up. À vérifier dans `useBrochureLeads` (ou équivalent) avant de coder le fix — je regarderai la source du chargement quand on passera en build.

## 3. (Bonus) ajouter un sous-libellé hover/tooltip

Afficher au survol de la carte la définition exacte : *« Contact unique en Prépa Sci/ECG ayant eu au moins un appel avec échange réel (statut « done » ou note d'appel saisie) depuis le 1ᵉʳ septembre. »*

## Hors scope

- Pas de changement de la définition (échange réel maintenu)
- Pas de changement de périmètre (prépa uniquement maintenu)
- Pas de changement de période (depuis sept. maintenu — c'était déjà le cas)
