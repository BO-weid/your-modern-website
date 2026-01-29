

## Mise en page côte à côte : JPO et Réunions d'information en ligne

### Objectif

Réorganiser la page "Portes Ouvertes" pour afficher les deux types d'événements côte à côte :
- **Colonne gauche** : Journées Portes Ouvertes (en présentiel)
- **Colonne droite** : Réunions d'information en ligne (WeiD School Talents)

---

### Architecture proposée

```text
+------------------------------------------------------------------+
|                    DÉCOUVREZ NOS ÉVÉNEMENTS                       |
+------------------------------------------------------------------+
|                                                                   |
|  +---------------------------+   +----------------------------+  |
|  |    EN PRÉSENTIEL          |   |      EN LIGNE              |  |
|  +---------------------------+   +----------------------------+  |
|  |                           |   |                            |  |
|  |  JOURNÉES PORTES          |   |  RÉUNIONS D'INFORMATION    |  |
|  |  OUVERTES                 |   |  EN LIGNE                  |  |
|  |                           |   |                            |  |
|  |  Durée 2h30               |   |  Description détaillée     |  |
|  |  Visitez le campus        |   |  (directeur + étudiant)    |  |
|  |                           |   |                            |  |
|  |  [Date 1] [Date 2]        |   |  Exclusif WeiD School      |  |
|  |  [Date 3] [Date 4]        |   |  Talents                   |  |
|  |                           |   |                            |  |
|  |  Icône: MapPin            |   |  [Date 1] [Date 2]         |  |
|  |                           |   |  [Date 3]                  |  |
|  |                           |   |                            |  |
|  |                           |   |  Icône: Video              |  |
|  +---------------------------+   +----------------------------+  |
|                                                                   |
+------------------------------------------------------------------+
```

---

### Modifications techniques

#### Fichier : `src/pages/PortesOuvertes.tsx`

**1. Créer une nouvelle section unifiée** (remplacer les sections JPO et Webinaires séparées)

La nouvelle section utilisera une grille à 2 colonnes (`grid md:grid-cols-2`) :

| Élément | Colonne gauche | Colonne droite |
|---------|----------------|----------------|
| Badge | EN PRÉSENTIEL (MapPin) | EN LIGNE (Video) |
| Titre | Journées Portes Ouvertes | Réunions d'information en ligne |
| Description | Durée 2h30, visite campus | Description détaillée (directeur + étudiant) |
| Sous-badge | Toutes les formations | Exclusif WeiD School Talents |
| Cartes dates | Grille des dates JPO | Grille des dates webinaires |

**2. Condition d'affichage**

La section s'affiche uniquement quand `showJPO` est vrai (au moins un programme sélectionné).

**3. Styles harmonisés**

| Aspect | JPO (gauche) | Réunions en ligne (droite) |
|--------|--------------|---------------------------|
| Fond | Blanc/crème (`bg-section-light-bg`) | Violet clair (`bg-purple-50`) |
| Bordure | `border-border` | `border-purple-100` |
| Couleur accent | Primary (doré) | Violet (`purple-600`) |
| Coins | `rounded-2xl` | `rounded-2xl` |

**4. Responsive**

- Desktop : 2 colonnes côte à côte
- Mobile : 1 colonne, JPO en premier puis Réunions en ligne

---

### Structure du code

```typescript
{/* Section unifiée - Choisissez votre format */}
{showJPO && (
  <section className="py-16 bg-background">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        
        {/* Titre de section optionnel */}
        <h2 className="text-center text-2xl font-serif mb-8">
          Choisissez votre format de découverte
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Colonne gauche - EN PRÉSENTIEL */}
          <div className="bg-section-light-bg rounded-2xl p-8 border">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-primary uppercase tracking-wide">
                En présentiel
              </span>
            </div>
            <h3 className="text-xl font-serif font-semibold text-navy-deep mb-2">
              Journées Portes Ouvertes
            </h3>
            <p className="text-gray-600 mb-4">
              Durée : 2h30 — Rencontrez professeurs et étudiants, visitez le campus
            </p>
            <div className="badge mb-6">Toutes les formations</div>
            
            {/* Grille des dates JPO */}
            <div className="grid gap-3">
              {availableJpoDates.map(date => (
                <DateCard key={date.id} date={date} ... />
              ))}
            </div>
          </div>
          
          {/* Colonne droite - EN LIGNE */}
          <div className="bg-purple-50 rounded-2xl p-8 border border-purple-100">
            <div className="flex items-center gap-2 mb-4">
              <Video className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">
                En ligne
              </span>
            </div>
            <h3 className="text-xl font-serif font-semibold text-purple-900 mb-2">
              Réunions d'information en ligne
            </h3>
            <div className="text-gray-600 mb-4 space-y-2 text-sm">
              <p>Au cours de ces réunions, le directeur...</p>
              <p>La présentation est suivie...</p>
            </div>
            <div className="badge-purple mb-6">Exclusif WeiD School Talents</div>
            
            {/* Grille des dates webinaires */}
            <div className="grid gap-3">
              {availableWebinaireDates.map(date => (
                <DateCard key={date.id} date={date} variant="purple" ... />
              ))}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  </section>
)}
```

---

### Sections à supprimer/modifier

| Section actuelle | Action |
|------------------|--------|
| JPO Dates (lignes 328-387) | Intégrer dans la nouvelle section unifiée |
| Webinaires (lignes 457-527) | Intégrer dans la nouvelle section unifiée |
| Réunions d'info hybrides (lignes 389-455) | Conserver séparément (uniquement pour Prépa) |

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/PortesOuvertes.tsx` | Refonte de la section événements avec layout 2 colonnes |

---

### Résultat attendu

Les visiteurs verront clairement deux options distinctes côte à côte :

- **À gauche** : Une carte claire "EN PRÉSENTIEL" avec les JPO et leurs dates
- **À droite** : Une carte violette "EN LIGNE" avec les réunions d'information pour WeiD School Talents

Cette disposition permet de comprendre immédiatement qu'il s'agit de deux formats différents pour découvrir l'école.

