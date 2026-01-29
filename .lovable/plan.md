

## Suppression du bouton "Nous contacter" et optimisation

### Objectif

1. **Supprimer** le bouton "Nous contacter" (redondant avec le lien "Contact" déjà présent dans le menu)
2. **Renommer** "JPO & Réunions d'info" en "Nous rencontrer"

---

### Résultat final

La barre de navigation aura 2 boutons CTA au lieu de 3 :

| Position | Bouton | Style |
|----------|--------|-------|
| 1 | Nous rencontrer | secondary + icône calendrier |
| 2 | Candidater | nav (principal) |

Le lien "Contact" reste accessible dans le menu de navigation (déjà présent).

---

### Modifications

#### Fichier : `src/components/Navbar.tsx`

**1. Desktop - Section CTA (lignes 223-239)**

Supprimer le bouton "Nous contacter" et garder les 2 autres :

```typescript
{/* CTA Buttons */}
<div className="hidden lg:flex items-center gap-3">
  <Button variant="secondary" size="lg" className="gap-2" asChild>
    <Link to="/portes-ouvertes">
      <Calendar className="w-4 h-4" />
      Nous rencontrer
    </Link>
  </Button>
  <Button variant="nav" size="lg" asChild>
    <Link to="/candidature">
      Candidater
    </Link>
  </Button>
</div>
```

**2. Mobile - Section CTA (lignes 263-280)**

Même modification pour le menu mobile :

```typescript
<div className="flex flex-col gap-3 pb-4 mb-2 border-b border-border/50">
  <Button variant="secondary" size="lg" className="w-full gap-2" asChild>
    <Link to="/portes-ouvertes" onClick={() => setIsMobileMenuOpen(false)}>
      <Calendar className="w-4 h-4" />
      Nous rencontrer
    </Link>
  </Button>
  <Button variant="nav" size="lg" className="w-full" asChild>
    <Link to="/candidature" onClick={() => setIsMobileMenuOpen(false)}>
      Candidater
    </Link>
  </Button>
</div>
```

---

### Changements

| Élément | Avant | Après |
|---------|-------|-------|
| Bouton "Nous contacter" | Présent (desktop + mobile) | Supprimé |
| Texte bouton JPO | "JPO & Réunions d'info" | "Nous rencontrer" |
| Nombre de boutons CTA | 3 | 2 |

---

### Fichier à modifier

| Fichier | Modifications |
|---------|---------------|
| `src/components/Navbar.tsx` | Supprimer bouton "Nous contacter", renommer "Nous rencontrer" |

