

## Plan: Refonte du template email brochure WeiD School Talents

### Corrections par rapport au plan precedent

1. **Calendly** : `https://calendly.com/francois-libert/echange-avec-f-libert-directeur-du-programme` (et non simon-chaussende)
2. **JPO dates** : Prochaine JPO = 14 mars 2026, suivante = 30 mai 2026 (base de donnees). Programme "tous" donc inclut School Talents
3. **Webinaire** : Prochain = 22 avril 2026 (programme school-talents)
4. **Bullet points** : Utiliser exactement le texte demande (methode pedagogique, cursus 4 ans, debouches, temoignages)

### Pre-requis : Upload de la photo

La photo `margaux-cheval.jpg` (fichier local `src/assets/talents-action/margaux-cheval.jpg`) doit etre uploadee manuellement dans le bucket public Supabase `blog-images` pour obtenir une URL publique utilisable dans un email. URL resultante : `https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/margaux-cheval.jpg`

### Fichier 1 : `supabase/functions/_shared/email-templates.ts`

- Ajouter des styles CSS pour `ol`, `li`, les encarts d'action (`.action-card`) avec `font-family: Georgia, serif` partout
- Forcer la police sur **tous** les elements HTML (y compris `td`, `a`, `span`) pour eviter les incoherences entre clients mail

### Fichier 2 : `supabase/functions/send-brochure/index.ts`

Remplacer `FALLBACK_SCHOOL_TALENTS_BROCHURE_CONTENT` (lignes 43-66) par un template enrichi :

**Structure du nouvel email :**

```text
┌─────────────────────────────────┐
│ Bonjour,                        │
│                                 │
│ Merci de l'interet...           │
│ Brochure en PJ avec :          │
│ • Methode sport/art + etudes    │
│ • Cursus sur 4 ans              │
│ • Debouches du Bachelor         │
│ • Temoignages etudiants         │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ 📷 Margaux a cheval        │ │
│ │ "Citation temoignage"      │ │
│ │ — Margaux B., cavaliere    │ │
│ └─────────────────────────────┘ │
│                                 │
│ Pour en savoir plus :           │
│                                 │
│ ┌────────┐┌────────┐┌────────┐ │
│ │📞 RDV  ││🏫 JPO  ││💻 Info ││
│ │directeur││14 mars ││22 avr. ││
│ │Calendly││campus  ││en ligne││
│ │[Prendre││[S'ins- ││[S'ins- ││
│ │ RDV]   ││crire]  ││crire]  ││
│ └────────┘└────────┘└────────┘ │
│                                 │
│ Bien cordialement,              │
│ L'equipe WeiD School Talents    │
└─────────────────────────────────┘
```

**Liens des 3 encarts CTA :**
1. **RDV directeur** → `https://calendly.com/francois-libert/echange-avec-f-libert-directeur-du-programme`
2. **JPO** → `https://weid.one/portes-ouvertes?program=school-talents#formulaire-inscription` (prochaine : 14 mars)
3. **Webinaire** → `https://weid.one/portes-ouvertes?program=school-talents&date=2026-04-22#formulaire-inscription`

**Design des encarts** : Layout HTML table (compatibilite email), fond `#f8f7f4`, pictogrammes Unicode, boutons dores, tout en Georgia serif inline.

### Fichiers modifies
- `supabase/functions/send-brochure/index.ts`
- `supabase/functions/_shared/email-templates.ts`

### Action utilisateur requise
Uploader `src/assets/talents-action/margaux-cheval.jpg` dans le bucket Supabase `blog-images` (public) avant que l'image ne s'affiche dans les emails.

