

## Audit: Remplacement de `contact@weid.education` par `contact@weid.one`

L'audit a identifié toutes les occurrences de `contact@weid.education` dans le projet. Seules les adresses **affichées** (sur le site et dans le contenu des emails) seront remplacées par `contact@weid.one`. Les adresses d'**expédition** (`from:`) resteront sur `weid.education`.

### Fichiers frontend (3 fichiers)

| Fichier | Changement |
|---------|-----------|
| `src/components/CTASection.tsx` | `mailto:` et texte affiché |
| `src/pages/MentionsLegales.tsx` | Texte affiché |
| `src/pages/Cookies.tsx` | `mailto:` et texte affiché |

### Fichier footer

Le footer (`src/components/Footer.tsx`) n'affiche pas d'email -- aucun changement.

### Edge Functions -- contenu des emails uniquement (pas le `from:`)

| Fichier | Ce qui change |
|---------|--------------|
| `supabase/functions/send-contact-confirmation/index.ts` | Texte "📧 contact@weid.education" dans le body + adresse `to:` admin notification (`to: ["contact@weid.one"]`) |
| `supabase/functions/submit-assister-cours/index.ts` | `mailto:` et texte dans le body |
| `supabase/functions/submit-jpo-registration/index.ts` | `mailto:` et texte dans le body |
| `supabase/functions/send-jpo-confirmation/index.ts` | `mailto:` et texte dans le footer email |
| `supabase/functions/send-candidature-confirmation/index.ts` | Adresse `to:` admin notification (remplacer `contact@weid.education` par `contact@weid.one`) |

### Template partagé

`supabase/functions/_shared/email-templates.ts` utilise déjà `contact@weid.one` -- aucun changement.

### Ce qui ne change PAS

Toutes les lignes `from: "WeiD <contact@weid.education>"` restent inchangées (domaine d'expédition Resend).

### Détails techniques

- Remplacement textuel simple dans chaque fichier
- Les Edge Functions modifiées seront redéployées automatiquement
- Total : 8 fichiers modifiés

