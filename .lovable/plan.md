## Pourquoi tu vois deux fois Stéphanie Gorguet

La table « Demandes de brochures » (`BrochureLeadsTable`) liste **une ligne par téléchargement de brochure** (`interactions` avec `interaction_type = 'brochure'`), pas une ligne par contact.

Stéphanie a téléchargé **2 brochures différentes** :

- Programme ECG
- Prépa ECG

→ Donc 2 lignes pour le même contact. Le suivi d'appel (`brochure_follow_ups`) est lui aussi stocké par interaction, ce qui explique que la 1ère ligne ait « — » / « À suivre » et la 2ème ait « Message vocal » / « Pas de réponse » : ce sont deux suivis distincts pour le même prospect.

## Comment éviter les doublons

Trois options possibles, à choisir selon l'usage souhaité :

### Option A — Une ligne par contact, brochures agrégées (recommandé)

- Grouper côté front par `contact_id` après le fetch.
- Garder l'interaction la plus récente comme ligne principale.
- Afficher dans la colonne « Programme » un badge « Prépa ECG +1 » (tooltip avec la liste complète).
- Le suivi d'appel affiché = celui de l'interaction la plus récente (les anciens restent accessibles dans la fiche contact).
- Avantage : vrai suivi par personne, plus de doublons visuels.
- Inconvénient : si tu veux suivre indépendamment chaque brochure téléchargée, tu perds cette granularité dans la liste.

### Option B — Garder une ligne par interaction mais fusionner visuellement

- Conserver la requête actuelle.
- Détecter les lignes consécutives ayant le même `contact_id` et les regrouper visuellement (sous-lignes indentées sous une ligne « parent »).
- Avantage : on voit toujours chaque brochure.
- Inconvénient : plus complexe à implémenter, l'agrégation des compteurs/filtres reste ambiguë.

### Option C — Filtre « Cacher les doublons de contact »

- Ajouter un toggle dans la barre de filtres : « 1 ligne par contact ».
- Quand activé, ne garder que l'interaction la plus récente par `contact_id`.
- Avantage : choix laissé à l'utilisateur.
- Inconvénient : par défaut on continue à voir les doublons.

## Recommandation

**Option A**, car :

- Tu m'as demandé un « vrai suivi de qui est en quelle classe », ce qui est un suivi *par personne*, pas par brochure.
- Le statut d'appel / niveau / statut CRM sont des attributs du **contact**, pas de la brochure.
- Ça résoudra naturellement les futurs cas (un même prospect qui télécharge 3-4 brochures).

## Détails techniques (Option A)

Fichier : `src/components/admin/BrochureLeadsTable.tsx`

1. Après le `interactions?.map(...)` qui produit les lignes, ajouter une étape de dédup :
  ```ts
   const byContact = new Map<string, Lead>();
   for (const lead of leads) {
     const key = lead.contact_id ?? `anon-${lead.id}`;
     const existing = byContact.get(key);
     if (!existing) {
       byContact.set(key, { ...lead, allPrograms: [lead.program] });
     } else {
       existing.allPrograms.push(lead.program);
       // garder la ligne la plus récente comme base (déjà triée DESC)
     }
   }
   return Array.from(byContact.values());
  ```
2. Dans la colonne « Programme », afficher le badge principal + `+N` si `allPrograms.length > 1`, avec un `Tooltip` listant toutes les brochures et leurs dates.
3. Aucune modif DB ni RLS nécessaire.
4. Les filtres et compteurs (`pending`, `to_follow`, etc.) continuent de fonctionner puisqu'ils opèrent sur la liste retournée.

Optionnel mais propre : exposer `allPrograms` et `interactionsCount` sur le type `Lead` pour clarifier le contrat.  
  
Go option A