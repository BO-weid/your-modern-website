
# Plan d'ajout d'une vidéo de fond dans le Hero

## Objectif

Remplacer l'image statique du hero par une vidéo en boucle silencieuse, tout en conservant d'excellentes performances de chargement.

---

## Approche recommandée : YouTube en fond (non répertoriée)

L'hébergement sur YouTube en "non répertorié" est la **meilleure solution** pour votre cas :

| Critère | YouTube (recommandé) | Fichier auto-hébergé |
|---------|---------------------|---------------------|
| Performance | Excellent (CDN mondial) | Variable (dépend du serveur) |
| Coût | Gratuit | Espace de stockage utilisé |
| Temps de chargement | Optimisé automatiquement | Peut être lourd (10-50 Mo) |
| Qualité adaptative | Oui (auto selon connexion) | Non |
| Simplicité | Un lien suffit | Conversion + upload |

---

## Fonctionnement technique

### Structure du code

```text
┌─────────────────────────────────────────────────────┐
│ HeroSection                                         │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 1. Image de fallback (poster)                   │ │ ← Affichée pendant le chargement
│ │    hero-students.jpg (conservée)                │ │
│ ├─────────────────────────────────────────────────┤ │
│ │ 2. YouTube iFrame (fond)                        │ │ ← Démarre automatiquement
│ │    - autoplay, mute, loop                       │ │
│ │    - controls=0, showinfo=0                     │ │
│ │    - pointer-events: none                       │ │
│ └─────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 3. Overlay gradient (inchangé)                  │ │ │
│ └─────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────┐ │
│ │ 4. Contenu (titre, boutons)                     │ │ │
│ └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### Paramètres YouTube pour fond de vidéo

```
?autoplay=1        → Lecture automatique
&mute=1            → Sans son (requis pour autoplay)
&loop=1            → Boucle infinie
&playlist=VIDEO_ID → Requis pour loop
&controls=0        → Pas de contrôles
&showinfo=0        → Pas d'infos
&rel=0             → Pas de suggestions
&modestbranding=1  → Logo YouTube minimal
&playsinline=1     → Lecture inline sur mobile
```

---

## Stratégie de performance

1. **Image poster conservée** : L'image actuelle `hero-students.jpg` reste visible jusqu'à ce que la vidéo soit prête
2. **Chargement différé** : La vidéo YouTube se charge après le contenu critique
3. **Fallback automatique** : Si la vidéo ne charge pas (connexion lente, mobile économie données), l'image reste visible
4. **Pas d'impact sur LCP** : L'image apparaît instantanément, la vidéo prend le relais progressivement

---

## Étapes d'implémentation

### Étape 1 : Préparer la vidéo YouTube

**Action requise de votre part :**
1. Télécharger votre vidéo sur YouTube
2. Définir la visibilité sur "Non répertoriée"
3. Me fournir l'ID de la vidéo (11 caractères après `v=` dans l'URL)

### Étape 2 : Modifier HeroSection.tsx

Remplacer le code de l'image de fond par :

```tsx
{/* Background Video */}
<div className="absolute inset-0">
  {/* Fallback Image (visible pendant le chargement) */}
  <img
    src={heroImage}
    alt="Campus WeiD"
    className="w-full h-full object-cover"
  />
  
  {/* YouTube Video Background */}
  <div className="absolute inset-0 overflow-hidden">
    <iframe
      src="https://www.youtube.com/embed/VOTRE_VIDEO_ID?autoplay=1&mute=1&loop=1&playlist=VOTRE_VIDEO_ID&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1"
      className="absolute top-1/2 left-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      allow="autoplay; encrypted-media"
      loading="lazy"
    />
  </div>
  
  {/* Gradient Overlay */}
  <div 
    className="absolute inset-0"
    style={{ background: '...' }}
  />
</div>
```

### Étape 3 : Optimisations mobiles (optionnel)

Ajouter une détection pour désactiver la vidéo sur mobile si souhaité :

```tsx
const [isMobile, setIsMobile] = useState(false);

useEffect(() => {
  setIsMobile(window.innerWidth < 768);
}, []);

// Puis conditionner l'affichage de l'iframe
{!isMobile && <iframe ... />}
```

---

## Fichiers modifiés

| Fichier | Modification |
|---------|--------------|
| `src/components/HeroSection.tsx` | Ajout de l'iframe YouTube en fond + gestion fallback |

---

## Rendu final attendu

- L'utilisateur voit **immédiatement** l'image du château au chargement
- La vidéo **démarre en arrière-plan** après 1-2 secondes
- La vidéo joue **en boucle silencieuse**
- Le texte et les boutons restent **parfaitement lisibles** grâce à l'overlay gradient
- Sur connexion lente ou mobile : l'image reste visible (fallback)

---

## Prochaine étape

Une fois que vous aurez uploadé votre vidéo sur YouTube en "non répertoriée", partagez-moi le lien et je procéderai à l'implémentation.
