
# Plan : Page d'audit des erreurs 404

## Objectif

Créer une page d'administration pour identifier et analyser toutes les URLs qui génèrent des erreurs 404 sur le site, afin de pouvoir les corriger ou créer des redirections appropriées.

---

## Architecture de la solution

```text
┌─────────────────────────────────────────────────────────────────┐
│  Visiteur accède à /page-inexistante                            │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  NotFound.tsx (page 404)                                        │
│  ├── Affiche le message d'erreur                                │
│  └── Enregistre l'événement dans analytics_events               │
│      { event_type: '404', page_path: '/page-inexistante', ... } │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  Table analytics_events (Supabase)                              │
│  ├── event_type: '404'                                          │
│  ├── page_path: URL demandée                                    │
│  ├── referrer: Page d'origine (lien cassé interne/externe)      │
│  └── metadata: { userAgent, ... }                               │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  Admin404Audit.tsx (nouvelle page)                              │
│  ├── Liste des URLs 404 avec nombre d'occurrences               │
│  ├── Referrer (d'où vient le lien cassé)                        │
│  ├── Date de dernière occurrence                                │
│  └── Actions : ignorer, créer redirection, supprimer            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Fonctionnalités de la page admin

### Vue principale

| URL en erreur | Occurrences | Dernier accès | Referrer | Actions |
|---------------|-------------|---------------|----------|---------|
| /old-page-123 | 47 | Il y a 2h | google.com | [Voir] [Ignorer] |
| /membres/john-doe | 12 | Hier | /notre-histoire | [Voir] [Ignorer] |
| /prepa-hec/infos | 8 | Il y a 3j | - | [Voir] [Ignorer] |

### Filtres disponibles

- Par période (7 jours, 30 jours, tout)
- Par nombre minimum d'occurrences
- Masquer les URLs ignorées
- Recherche textuelle

### Statistiques en haut de page

- Total d'erreurs 404 cette semaine
- URLs uniques en erreur
- Tendance vs semaine précédente
- Top referrers (sources des liens cassés)

---

## Détails techniques

### 1. Modification de NotFound.tsx

Ajouter un `useEffect` pour enregistrer chaque visite 404 :

```tsx
useEffect(() => {
  const track404 = async () => {
    await supabase.from('analytics_events').insert({
      event_type: '404',
      page_path: window.location.pathname,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
      metadata: {
        search: window.location.search,
        hash: window.location.hash,
        full_url: window.location.href
      }
    });
  };
  
  track404();
}, []);
```

### 2. Nouvelle page Admin404Audit.tsx

Structure du composant :

```tsx
// Requête pour récupérer les 404 groupés
const { data: errors404 } = await supabase
  .from('analytics_events')
  .select('page_path, referrer, created_at, metadata')
  .eq('event_type', '404')
  .order('created_at', { ascending: false });

// Agrégation côté client pour avoir le count par URL
const grouped = errors404.reduce((acc, item) => {
  // Grouper par page_path avec count et dernière date
}, {});
```

### 3. Intégration dans le menu admin

Ajouter dans `AdminLayout.tsx` :

```tsx
{ name: 'Erreurs 404', href: '/admin/404', icon: AlertTriangle },
```

### 4. Route dans App.tsx

```tsx
<Route path="/admin/404" element={<Admin404Audit />} />
```

---

## Fichiers à créer/modifier

| Fichier | Action | Description |
|---------|--------|-------------|
| `src/pages/NotFound.tsx` | Modifier | Ajouter le tracking des visites 404 |
| `src/pages/admin/Admin404Audit.tsx` | Créer | Nouvelle page d'audit des erreurs 404 |
| `src/components/admin/AdminLayout.tsx` | Modifier | Ajouter le lien dans la navigation |
| `src/App.tsx` | Modifier | Ajouter la route `/admin/404` |

---

## Interface de la page d'audit

La page affichera :

1. **Cartes statistiques** (comme AdminLinkAudit)
   - Total erreurs 404
   - URLs uniques
   - Erreurs cette semaine vs précédente

2. **Tableau des erreurs** avec colonnes :
   - URL demandée
   - Nombre de fois
   - Dernière occurrence
   - Source du lien (referrer)
   - Bouton pour voir les détails

3. **Panneau de détails** (au clic sur une ligne) :
   - Historique complet des accès
   - Suggestion de redirection basée sur le système existant
   - Option pour créer une nouvelle règle de redirection

---

## Exemple de rendu

```text
┌──────────────────────────────────────────────────────────────────┐
│  Audit des erreurs 404                                           │
│  Identifiez les liens cassés pour améliorer l'expérience        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐                 │
│  │  127   │  │   34   │  │  +12%  │  │   5    │                 │
│  │ Total  │  │ Uniques│  │Tendance│  │Sources │                 │
│  └────────┘  └────────┘  └────────┘  └────────┘                 │
│                                                                  │
│  [Filtres: Période ▼] [Min. occurrences: 1] [Recherche...]      │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │ URL                    │ Hits │ Dernier   │ Referrer        │ │
│  ├─────────────────────────────────────────────────────────────┤ │
│  │ /weid-prepa-ecg/xyz    │  47  │ Il y a 2h │ google.com      │ │
│  │ /membres/ancien-prof   │  23  │ Hier      │ /notre-histoire │ │
│  │ /blog/article-supprime │  12  │ 3 jours   │ facebook.com    │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                  │
│  ⚠️ Suggestion : /weid-prepa-ecg/xyz pourrait rediriger vers    │
│     /formations/prepa-ecg (basé sur les règles existantes)       │
└──────────────────────────────────────────────────────────────────┘
```

---

## Avantages de cette approche

1. **Données réelles** : Basé sur le trafic réel, pas une liste statique
2. **Prioritisation** : Les URLs les plus visitées en premier
3. **Source tracking** : Identifie d'où viennent les liens cassés (interne vs externe)
4. **Actionnable** : Permet de créer des redirections directement
5. **Historique** : Garde une trace pour mesurer l'amélioration
