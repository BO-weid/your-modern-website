
# Plan : Correction des titres MPSI → MPSI/MP

## Objectif

Mettre à jour tous les titres et mentions de la classe préparatoire "MPSI" en "MPSI/MP" sur l'ensemble du site, car la formation couvre les deux années (MPSI en 1ère année et MP en 2ème année).

## Fichiers à modifier

### 1. Navigation et menus

**`src/components/Navbar.tsx`** (ligne 24-26)
- `'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`
- `'Classe préparatoire scientifique à effectifs réduits'` (description inchangée)

**`src/components/FormationSubNav.tsx`** (lignes 252-257)
- `title: "WeiD Prépa MPSI"` → `"WeiD Prépa MPSI/MP"`
- `{ label: 'Notre Prépa MPSI', href: ... }` → `'Notre Prépa MPSI/MP'`

**`src/components/Footer.tsx`** (ligne 8)
- `{ label: 'Prépa MPSI', href: ... }` → `'Prépa MPSI/MP'`

### 2. Pages de formation MPSI

**`src/pages/formations/PrepaMPSI.tsx`** (lignes 200, 206, 298, 343, 952)
- Titre hero : `"WeiD Prépa Scientifique"` (garder tel quel car c'est un titre générique)
- `"classe prépa scientifique MPSI"` → `"classe prépa scientifique MPSI/MP"`
- `"prépa scientifique MPSI"` → `"prépa scientifique MPSI/MP"`  
- `"La prépa MPSI ouvre les portes..."` → `"La prépa MPSI/MP ouvre les portes..."`

**`src/pages/formations/PrepaMPSIProfesseurs.tsx`** (ligne 65, 211)
- Breadcrumb : `'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`
- Message équipe : `"la prépa MPSI"` → `"la prépa MPSI/MP"`

**`src/pages/formations/PrepaMPSIProgramme.tsx`** (lignes 89, 96)
- Titre : `"Le programme MPSI"` → `"Le programme MPSI/MP"`
- Breadcrumb : `"Prépa MPSI"` → `"Prépa MPSI/MP"`

**`src/pages/formations/PrepaMPSIObjectifs.tsx`** (lignes 98, 102, 182)
- Description et breadcrumb : `"MPSI"` → `"MPSI/MP"`
- `"La filière MPSI/MP"` (déjà correct à la ligne 182)

**`src/pages/formations/PrepaMPSIAdmission.tsx`** (ligne 95)
- Breadcrumb : `"Prépa MPSI"` → `"Prépa MPSI/MP"`

**`src/pages/formations/PrepaMPSIProgrammeOfficiel.tsx`** (ligne 28)
- `"Retour à la prépa MPSI"` → `"Retour à la prépa MPSI/MP"`

### 3. Section formations (page d'accueil)

**`src/components/FormationsSection.tsx`** (lignes 20-21)
- `title: 'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`
- `subtitle: 'Classes Préparatoires Scientifiques'` (garder tel quel)

### 4. Formulaires et sélecteurs

**`src/pages/Candidature.tsx`** (ligne 21)
- `label: 'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`

**`src/pages/PortesOuvertes.tsx`** (lignes 36, 42)
- `label: 'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`
- `label: 'Prépa MPSI'` → `'Prépa MPSI/MP'`

**`src/pages/ContactPage.tsx`** (ligne 23)
- `label: 'Question sur Prépa MPSI'` → `'Question sur Prépa MPSI/MP'`

**`src/pages/AssisterCours.tsx`** (ligne 26)
- `label: 'WeiD Prépa MPSI'` → `'WeiD Prépa MPSI/MP'`

### 5. Composants admin

**`src/pages/admin/AdminCandidatures.tsx`** (lignes 91, 94, 860)
- Labels de programme à mettre à jour

**`src/pages/admin/AdminProfessors.tsx`** (ligne 39)
- `label: 'Prépa MPSI'` → `'Prépa MPSI/MP'`

**`src/pages/admin/AdminWorkflows.tsx`** (ligne 137)
- `'prepa-mpsi': 'Prépa MPSI'` → `'Prépa MPSI/MP'`

**`src/pages/admin/AdminPortesOuvertes.tsx`** (ligne 145)
- `'prepa-mpsi': 'Prépa MPSI'` → `'Prépa MPSI/MP'`

**`src/components/admin/FormationTagsSelect.tsx`** (ligne 7)
- `label: 'Prépa MPSI'` → `'Prépa MPSI/MP'`

**`src/components/admin/ContactJPOManager.tsx`** (ligne 20)
- `'JPO Prépa MPSI'` → `'JPO Prépa MPSI/MP'`

**`src/components/admin/AddCandidatureDialog.tsx`** (ligne 403)
- `'Prépa MPSI'` → `'Prépa MPSI/MP'`

### 6. Autres composants

**`src/components/BlogBrochureBanner.tsx`** (ligne 22)
- `label: 'Prépa MPSI'` → `'Prépa MPSI/MP'`

## Éléments à ne PAS modifier

- Les identifiants techniques (`prepa-mpsi` dans les URLs et les valeurs)
- Les noms de fichiers et imports
- Les références au concours MPSI dans le contexte des options (SII → MP ou MPI)
- Les textes qui parlent spécifiquement de la 1ère année MPSI (distinction pédagogique)

## Résumé

Environ **25 fichiers** contiennent des mentions à corriger, pour un total d'environ **35-40 modifications** de texte visibles par les utilisateurs.
