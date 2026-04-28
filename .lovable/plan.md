## Ajouter PCSI au formulaire d'inscription finale + dashboards admin

### Objectif
Permettre aux candidats PCSI de s'inscrire via `/inscription-finale`, et faire apparaître la catégorie PCSI dans les dashboards admin (Inscriptions Finales et Candidatures).

### Changements

**1. `src/pages/InscriptionFinale.tsx`** — formulaire public
- Ajouter une 3ᵉ option `PCSI` dans le RadioGroup "Inscription en *" (lignes 372-381), à côté de ECG et MPSI.
- Étendre l'autorisation des query-params (ligne 79) : `['ECG', 'MPSI', 'PCSI']`.
- Étendre le masquage LV1/LV2 (ligne 421) pour aussi cacher pour PCSI : `programme !== 'MPSI' && programme !== 'PCSI'` (PCSI = filière scientifique sans LV2 obligatoire, comme MPSI).

**2. `src/pages/admin/AdminInscriptionsFinales.tsx`** — dashboard inscriptions finales
- Bouton "Copier le lien PCSI" : ajouter `<CopyBtn label="PCSI" programme="PCSI" />` à côté de ECG/MPSI (ligne 85).
- Stats : ajouter `pcsi = inscriptions.filter(i => i.programme === 'PCSI').length` (ligne 292).
- Carte breakdown Programme : ajouter `<BreakdownRow label="PCSI" value={stats?.pcsi || 0} />` (ligne 420).

**3. `src/components/admin/candidatures/CandidaturesDashboard.tsx`** — dashboard candidatures
- Renommer la clé `MPSI` en deux entrées séparées dans `programs` :
  - `{ key: 'MPSI', label: 'Prépa MPSI/MP' }`
  - `{ key: 'PCSI', label: 'Prépa PCSI' }`
- Affiner `matchesProgram` :
  - `MPSI` : `lower.includes('mpsi') || lower.includes('mp2i')` (retirer le fallback "scientifique" trop large).
  - `PCSI` : `lower.includes('pcsi')`.
- Le calcul `autresCount` continuera de capturer toute valeur non reconnue.

**4. `src/pages/admin/AdminCandidatures.tsx`** — page candidatures admin
- `programLabels` (ligne 92) : ajouter `'prepa-pcsi': 'Prépa PCSI'`.
- Filtre programme (Select ligne 968) : ajouter `<SelectItem value="PCSI">Prépa PCSI</SelectItem>`.
- Sélecteur d'édition de candidature (ligne 1466) : ajouter `<SelectItem value="prepa-pcsi">Prépa PCSI</SelectItem>`.

**5. `src/components/admin/AddCandidatureDialog.tsx`** — création manuelle de candidature
- Ajouter `<SelectItem value="prepa-pcsi">Prépa PCSI</SelectItem>` (ligne 403).

**6. `src/components/admin/inscriptions/ManualInscriptionDialog.tsx`** — création manuelle d'inscription finale
- Ajouter le radio PCSI à côté de ECG/MPSI (ligne 340).

### Hors scope
- Pas de migration BDD : `inscriptions_finales.programme` et `candidatures.program` sont des `text` libres, donc PCSI s'insère tel quel.
- L'AdminCRM affiche `programs_interested` en tags bruts → pas de modification nécessaire.
- Le formulaire de candidature `Candidature.tsx` accepte déjà `prepa-pcsi` (vérifié dans la conversation précédente).
