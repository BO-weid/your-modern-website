## Ajouter 2 cards "Spécial Première" dans la section School Talents

### Contexte
Sur `/portes-ouvertes`, lorsque l'utilisateur sélectionne **WeiD School Talents**, deux cards s'affichent côte à côte :
- gauche (orange/beige) : "Journées Portes Ouvertes"
- droite (violet) : "Réunions d'information en ligne"

On ajoute en dessous une seconde rangée de 2 cards reproduisant exactement le même style, mais dédiées aux élèves de Première.

### Modifications

**1. `src/pages/PortesOuvertes.tsx`**

a) Ajouter deux entrées synthétiques (hardcodées) typées `EventDate` pour les deux nouveaux événements :
   - JPO Spécial Première — `2026-07-01`, `18h - 20h30`, `event_type: 'jpo'`
   - Webinaire Spécial Première — `2026-07-02`, `18h30 - 19h30`, `event_type: 'webinaire'`

   Ces objets ne sont pas mélangés aux listes existantes : ils sont stockés à part (`specialPremiereJpo`, `specialPremiereWebinaire`).

b) Sous la grille existante (après `</div>` de fermeture de la grid `md:grid-cols-2` ligne ~571), ajouter, **conditionné à `showWebinaires`**, un nouveau bloc :

```text
<div className="grid md:grid-cols-2 gap-8 mt-8">
  ├── Card 1 — copie EXACTE du markup de la card JPO (lignes 372-431)
  │   • Badge "EN PRÉSENTIEL" + MapPin orange (inchangé)
  │   • Titre : "Journée Portes Ouvertes — Spécial Première"
  │   • Description : "Durée : 2h30 — Une session pensée tout particulièrement
  │     pour les élèves de Première : venez découvrir le campus, échanger avec
  │     les professeurs et les étudiants, et anticiper sereinement votre
  │     orientation post-bac."
  │   • Tag (même style que "Toutes les formations") :
  │     icône GraduationCap + "Spécial élèves de Première"
  │   • Bouton date unique : "Mercredi 1er juillet 2026" — "18h - 20h30"
  │
  └── Card 2 — copie EXACTE du markup de la card Webinaire (lignes 444-508)
      • Badge "EN LIGNE" + Video violet (inchangé)
      • Titre : "Réunion d'information en ligne — Spécial Première"
      • Description (2 paragraphes identiques aux fournis)
      • Tag (même style que "Exclusif WeiD School Talents") :
        icône Video + "Spécial élèves de Première"
      • Bouton date unique : "Jeudi 2 juillet 2026" — "18h30 - 19h30"
```

c) Les deux boutons date utilisent le même `handleDateClick(...)` que les cards existantes pour :
   - mettre à jour `selectedDate`
   - pré-remplir `form.date_jpo`
   - scroller vers `#formulaire-inscription`

d) Inclure ces deux dates dans `allAvailableDates` (afin que `onSubmit` puisse retrouver `event_type` et `event_time`) lorsque `showWebinaires` est vrai.

### Détails techniques
- Aucun changement de schéma BDD : les événements sont rendus côté front uniquement (comme les `fallbackJPODates`).
- Aucune nouvelle dépendance, aucun nouvel import (tous les icônes — `MapPin`, `Video`, `GraduationCap`, `Calendar`, `Clock`, `CheckCircle2` — sont déjà importés).
- Classes Tailwind copiées à l'identique pour garantir une charte graphique strictement identique (arrondis, ombres, espacements, typographies, couleurs).
- Les nouveaux libellés sont en dur dans le JSX (pas de table de traduction nécessaire).

### Hors scope
- Pas d'ajout dans la table `jpo_dates` ni dans l'admin Portes Ouvertes (à faire ultérieurement si besoin de tracking).
- Pas de modification du composant Admin ni de `useEventDates`.
