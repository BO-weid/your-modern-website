
## Ajout des webinaires WeiD School Talents 2026

### Dates a ajouter

| Date | Jour | Horaire |
|------|------|---------|
| 4 mars 2026 | Mercredi | 18h - 19h |
| 22 avril 2026 | Mercredi | 18h - 19h |
| 26 mai 2026 | Mardi | 18h - 19h |

### Action technique

Insertion de 3 nouvelles lignes dans la table `jpo_dates` avec :

- **event_type** : `webinaire`
- **program** : `school-talents`
- **heure_debut** : `18:00`
- **heure_fin** : `19:00`
- **lieu** : En ligne (Webinaire)
- **description** : Webinaire de presentation WeiD School Talents
- **is_active** : `true`
- **allow_registration** : `true`

### Fichiers a modifier

| Fichier | Action |
|---------|--------|
| Table `jpo_dates` | Insertion de 3 lignes via SQL |
| `src/hooks/useEventDates.tsx` | Mise a jour des fallback dates (facultatif, car la DB sera utilisee) |

### Resultat attendu

Les trois webinaires apparaitront automatiquement :
- Sur la page Portes Ouvertes pour les utilisateurs ayant selectionne "WeiD School Talents"
- Dans le formulaire d'inscription aux evenements
- Dans le CRM des inscriptions evenements cote admin
