

## Trois corrections : renommage "Recrutement RH", formulaire lisible, et notification Slack

### 1. Renommer "Recrutement" en "Recrutement RH"

Partout dans l'espace admin, l'onglet et le menu lateral affichent "Recrutement". Cela porte a confusion avec les candidatures etudiantes. Le renommage concerne :

- **Menu lateral** (`src/components/admin/AdminLayout.tsx`) : "Recrutement" devient "Recrutement RH"
- **Onglet CRM** (`src/pages/admin/AdminCRM.tsx`) : l'onglet "Recrutement" devient "Recrutement RH"

### 2. Corriger les problemes visuels du formulaire de recrutement

Le formulaire sur `/recrutement` est dans une section a fond clair (`bg-section-light-bg`) avec un conteneur blanc (`bg-white`). Or les composants `Input`, `Textarea` et `Select` utilisent les classes Tailwind `bg-background` (navy fonce) et `text-foreground` (creme) par defaut. Le texte saisi est donc clair sur fond fonce, ce qui cree un contraste anormal dans un formulaire blanc.

**Correction dans `src/pages/Recrutement.tsx`** : ajouter des classes explicites a chaque champ du formulaire pour forcer un style clair :
- `Input` : ajouter `bg-white text-gray-900 border-gray-300`
- `Textarea` : ajouter `bg-white text-gray-900 border-gray-300`
- `SelectTrigger` : ajouter `bg-white text-gray-900 border-gray-300`

Cela concerne les 7 champs du formulaire (civilite, prenom, nom, email, telephone, qualifications, motivation, poste).

### 3. Notification Slack pour les candidatures RH (professeurs)

Actuellement, la soumission du formulaire de recrutement (`src/pages/Recrutement.tsx`) insere directement les donnees en base via le client Supabase (contact + hr_application + interaction), sans passer par une edge function et sans notification Slack.

**Solution** : Apres l'insertion reussie en base, appeler une edge function existante ou ajouter un appel direct a `sendSlackNotification` depuis une nouvelle edge function dediee.

**Approche retenue** : creer une edge function `notify-hr-application` minimaliste qui :
- Recoit le nom, email et poste du candidat
- Appelle `sendSlackNotification` avec `leadType: 'candidature'` et sans programme specifique (ce qui route vers `SLACK_WEBHOOK_GENERAL` = canal Lead General)
- Est appelee depuis le formulaire apres l'insertion reussie

**Fichiers concernes :**
- Nouveau fichier : `supabase/functions/notify-hr-application/index.ts`
- Ajout dans `supabase/config.toml` : `[functions.notify-hr-application]` avec `verify_jwt = false`
- Modification de `src/pages/Recrutement.tsx` : appel `supabase.functions.invoke('notify-hr-application', ...)` apres la creation reussie

### Details techniques

**Edge function `notify-hr-application`** :
```text
- Import sendSlackNotification depuis _shared/slack-notifications.ts
- CORS headers standard
- Recoit { contactName, email, positionType } en POST
- Appelle sendSlackNotification avec leadType 'candidature' et sans programme
  (route vers SLACK_WEBHOOK_GENERAL)
- Retourne { success: true }
```

**Formulaire Recrutement.tsx** - apres le bloc `await supabase.from('interactions').insert(...)` :
```text
- Appel best-effort (sans bloquer le formulaire) a notify-hr-application
- Passage de { contactName, email, positionType }
```

**Renommage** - deux lignes a modifier :
- AdminLayout.tsx ligne 59 : "Recrutement" -> "Recrutement RH"
- AdminCRM.tsx ligne 406 : "Recrutement" -> "Recrutement RH"

