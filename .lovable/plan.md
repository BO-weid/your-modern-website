

## Ajout du bouton "JPO et Réunions d'informations"

### Objectif

Ajouter un troisième bouton d'appel à l'action dans la barre de navigation, entre "Nous contacter" et "Candidater", qui dirige vers la page Portes Ouvertes.

---

### Modifications

#### Fichier : `src/components/Navbar.tsx`

**1. Desktop - Section CTA (lignes 222-234)**

Ajouter le bouton "JPO et Réunions d'informations" entre les deux boutons existants :

| Position | Bouton actuel | Action |
|----------|---------------|--------|
| 1 | Nous contacter | Conserver |
| 2 | *Nouveau* | Ajouter "JPO et Réunions d'informations" |
| 3 | Candidater | Conserver |

Le nouveau bouton utilisera un variant différent pour le distinguer visuellement (par exemple `variant="secondary"` ou un style avec icône Calendar).

**2. Mobile - Section CTA (lignes 256-268)**

Ajouter le même bouton dans le menu mobile, en respectant la structure existante.

---

### Structure du code

**Desktop :**
```typescript
<div className="hidden lg:flex items-center gap-4">
  <Button variant="outline" size="lg" asChild>
    <Link to="/contact">Nous contacter</Link>
  </Button>
  <Button variant="secondary" size="lg" className="gap-2" asChild>
    <Link to="/portes-ouvertes">
      <Calendar className="w-4 h-4" />
      JPO & Réunions d'info
    </Link>
  </Button>
  <Button variant="nav" size="lg" asChild>
    <Link to="/candidature">Candidater</Link>
  </Button>
</div>
```

**Mobile :**
```typescript
<div className="flex flex-col gap-3 pb-4 mb-2 border-b border-border/50">
  <Button variant="outline" size="lg" className="w-full" asChild>
    <Link to="/contact">Nous contacter</Link>
  </Button>
  <Button variant="secondary" size="lg" className="w-full gap-2" asChild>
    <Link to="/portes-ouvertes">
      <Calendar className="w-4 h-4" />
      JPO & Réunions d'info
    </Link>
  </Button>
  <Button variant="nav" size="lg" className="w-full" asChild>
    <Link to="/candidature">Candidater</Link>
  </Button>
</div>
```

---

### Import à ajouter

Ajouter `Calendar` aux imports de lucide-react (ligne 3).

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/components/Navbar.tsx` | Import Calendar, ajout bouton desktop et mobile |

---

### Résultat attendu

Les trois boutons apparaîtront côte à côte (desktop) ou empilés (mobile) :
1. **Nous contacter** - Style outline
2. **JPO & Réunions d'info** - Style secondaire avec icône calendrier
3. **Candidater** - Style nav (principal)

