## 1. Stats « Programme » : afficher Talents

Dans `src/pages/admin/AdminInscriptionsFinales.tsx`, le bloc stats compte uniquement ECG / MPSI / PCSI. Les inscriptions « School Talents » (`programme = 'school-talents'`) ne sont jamais comptabilisées dans la carte Programme.

Changements :
- Ajouter le compte `talents` dans le `useMemo` des stats (filtrage sur `programme === 'school-talents'`).
- Ajouter une ligne « Talents » dans la carte Programme (sous PCSI), même style que les autres lignes.

Aucun autre comportement (filtres, liste, export) n'est touché — ils s'appuient déjà sur les vraies valeurs de la base et affichent donc Talents correctement.

## 2. Suivi paiement des échéances

Aujourd'hui la table `inscriptions_finales_echeances` ne stocke pas l'état de paiement. Il faut le rendre persistant.

### Base de données (migration)
Ajouter deux colonnes à `public.inscriptions_finales_echeances` :
- `paye boolean NOT NULL DEFAULT false`
- `date_paiement date NULL` (renseignée automatiquement quand on coche « payé », effaçable manuellement)

### UI — `src/components/admin/inscriptions/EcheancierEditor.tsx`
Sur chaque ligne d'échéance :
- Ajouter une case à cocher « Payé » + un petit champ date de paiement (visible/éditable uniquement si coché).
- Cocher → pré-remplit la date de paiement avec aujourd'hui ; décocher → vide la date.
- Indication visuelle : badge vert « Payé le JJ/MM/AAAA » si payé, sinon état neutre.

Sauvegarde : l'éditeur fait déjà delete+insert de l'ensemble des échéances ; on garde ce modèle en incluant `paye` et `date_paiement` dans le payload. Le chargement initial mappe également ces deux champs.

### Résumé visible dans la fiche
Sous l'échéancier, afficher un petit récap : « X / Y échéances payées · Z € encaissés sur T € » pour que l'admin voie d'un coup d'œil l'état du financement.

Aucune autre fonctionnalité (filtres, lien d'inscription, export XLSX, formulaire de modification) n'est modifiée.
