## Modification du mail de relance (mailto en dur)

### Fichiers à modifier

- `src/components/admin/PartialCandidaturesTable.tsx` — fonction `handleEmailClick`
- `src/components/admin/PartialCandidaturesKanban.tsx` — fonction `handleEmail`

### Contenu dynamique

Helper local `getProgramLabel(program)` :
- `prepa-mpsi`, `prepa-pcsi`, `WeiD Prépa MPSI/MP2I` → **"classe préparatoire scientifique"**
- `prepa-ecg`, `WeiD Prépa ECG` → **"classe préparatoire ECG"**
- `school-talents` → **"School Talents"**
- fallback : `"classe préparatoire"`

Le prénom est lu sur `candidature.contacts?.first_name` (fallback vide).

### Nouveau corps du mail

```
Sujet : Votre candidature WeiD

Bonjour {prénom},

Vous avez commencé une candidature en {libellé programme} chez WeiD. Souhaitez-vous la continuer ?

👉 https://weid.education/candidature

En l'état, votre candidature ne peut être étudiée par la commission pédagogique.

Si vous souhaitez en discuter, vous pouvez prendre rendez-vous ici :
https://calendly.com/benedicte-ourbak-weid/30min

À très bientôt,
L'équipe WeiD
+33 7 56 84 67 57
```

### Implémentation technique

- Mettre à jour les deux signatures pour recevoir l'objet `candidature` complet (et non plus juste l'email).
- Mettre à jour les appels (`onClick={(e) => handleEmailClick(e, candidature)}`).
- Construire `body` via un template literal puis `encodeURIComponent(body)` pour le `mailto:` (évite l'encodage manuel `%0A` fragile).
- Mettre à jour aussi le `subject` via `encodeURIComponent`.

### Hors périmètre

- Pas de mail test (demande explicite)
- Pas d'edge function, pas de Supabase
- Aucun autre changement