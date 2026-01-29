
## Plan de modifications pour le formulaire de candidature

### Objectifs

1. **Ajouter deux emplacements de copies obligatoires** apres les bulletins pour les Prepa ECG et MPSI
2. **Router toutes les candidatures vers le canal Slack #candidature**

---

### 1. Copies de terminale par programme

| Programme | Copie 1 | Copie 2 |
|-----------|---------|---------|
| **WeiD Prepa ECG** | Copie de Philosophie (terminale) | Copie d'ESH ou d'HGG (terminale) |
| **WeiD Prepa MPSI** | Copie de Mathematiques (terminale) | Copie de Physique-Chimie (terminale) |
| **WeiD School Talents** | *Aucune copie requise* | *Aucune copie requise* |

Ces copies sont **obligatoires** pour les deux programmes Prepa.

---

### 2. Modifications techniques

#### A. Fichier Frontend : `src/pages/Candidature.tsx`

**1. Ajouter les champs de fichiers dans le state** (ligne 153-169)

```typescript
const [files, setFiles] = useState<{
  bulletin1: File | null;
  bulletin2: File | null;
  bulletin3: File | null;
  bulletin4: File | null;
  bulletin5: File | null;
  // Nouveaux champs pour copies de terminale
  copieTerminale1: File | null;  // Philo (ECG) ou Maths (MPSI)
  copieTerminale2: File | null;  // ESH/HGG (ECG) ou Physique-Chimie (MPSI)
  cv: File | null;
  lettreMotivation: File | null;
}>
```

**2. Modifier la validation** (fonction `validatePrepaForm`, lignes 421-458)

Ajouter la validation des copies obligatoires :
```typescript
// Copies de terminale (obligatoires pour Prepa)
if (!files.copieTerminale1) {
  errors.push(formData.program === 'prepa-ecg' 
    ? 'Copie de Philosophie (terminale)' 
    : 'Copie de Mathematiques (terminale)');
}
if (!files.copieTerminale2) {
  errors.push(formData.program === 'prepa-ecg' 
    ? 'Copie d\'ESH ou d\'HGG (terminale)' 
    : 'Copie de Physique-Chimie (terminale)');
}
```

**3. Ajouter l'upload des copies** dans `handleSubmit` (lignes 484-506)

```typescript
// Upload copies de terminale
let copiesUrls: string[] = [];
if (files.copieTerminale1) {
  const url = await uploadFile(files.copieTerminale1, 'copies');
  copiesUrls.push(url);
}
if (files.copieTerminale2) {
  const url = await uploadFile(files.copieTerminale2, 'copies');
  copiesUrls.push(url);
}
```

**4. Envoyer les copies dans le payload** (lignes 556-561)

```typescript
files: {
  bulletinsUrls: bulletinsUrls.length > 0 ? bulletinsUrls : undefined,
  copiesUrls: copiesUrls.length > 0 ? copiesUrls : undefined,  // Nouveau
  cvUrl: cvUrl || undefined,
  lettreUrl: lettreUrl || undefined,
},
```

**5. Ajouter les champs UI dans Step 3** (apres ligne 1338)

Afficher conditionnellement les emplacements de copies selon le programme :

```typescript
{/* Copies de terminale - Only for Prepa */}
{!isSchoolTalents && (
  <div className="space-y-4">
    <Label className="mb-3 block font-medium">
      Copies de terminale *
    </Label>
    
    {/* Copie 1 */}
    <div className="border-2 border-dashed ...">
      <Label>
        {formData.program === 'prepa-ecg' 
          ? 'Copie de Philosophie (terminale) *'
          : 'Copie de Mathematiques (terminale) *'}
      </Label>
      <Input type="file" ... />
    </div>
    
    {/* Copie 2 */}
    <div className="border-2 border-dashed ...">
      <Label>
        {formData.program === 'prepa-ecg'
          ? 'Copie d\'ESH ou d\'HGG (terminale) *'
          : 'Copie de Physique-Chimie (terminale) *'}
      </Label>
      <Input type="file" ... />
    </div>
  </div>
)}
```

---

#### B. Edge Function : `supabase/functions/submit-candidature/index.ts`

**1. Ajouter le champ `copiesUrls` dans l'interface** (ligne 61)

```typescript
files?: {
  bulletinsUrls?: string[];
  copiesUrls?: string[];  // Nouveau
  cvUrl?: string;
  lettreUrl?: string;
};
```

**2. Sauvegarder les copies dans la table** (ligne 242)

```typescript
copies_bac_urls: data.files?.copiesUrls?.length ? data.files.copiesUrls : null,
```

---

#### C. Notifications Slack : `supabase/functions/_shared/slack-notifications.ts`

**1. Ajouter un webhook dedie pour les candidatures**

Creer une nouvelle variable d'environnement : `SLACK_WEBHOOK_CANDIDATURE`

**2. Modifier la logique de routage**

Pour le type `candidature`, toujours utiliser le webhook `SLACK_WEBHOOK_CANDIDATURE` :

```typescript
export function getSlackWebhookForProgram(program?: string, leadType?: string): string | null {
  // Pour les candidatures, utiliser le canal dedie #candidature
  if (leadType === 'candidature') {
    return Deno.env.get("SLACK_WEBHOOK_CANDIDATURE") || null;
  }
  
  // Reste de la logique existante pour les autres types...
}
```

**3. Mettre a jour l'appel dans `sendSlackNotification`**

```typescript
const webhookUrl = getSlackWebhookForProgram(payload.program, payload.leadType);
```

---

### 3. Secret Supabase a ajouter

| Secret | Description |
|--------|-------------|
| `SLACK_WEBHOOK_CANDIDATURE` | Webhook URL pour le canal #candidature |

L'utilisateur devra creer un webhook Slack Incoming Webhook pour le canal #candidature et l'ajouter comme secret.

---

### 4. Resume des fichiers a modifier

| Fichier | Modifications |
|---------|---------------|
| `src/pages/Candidature.tsx` | State, validation, upload, UI des copies |
| `supabase/functions/submit-candidature/index.ts` | Interface et sauvegarde copies |
| `supabase/functions/_shared/slack-notifications.ts` | Routage vers #candidature |
| `supabase/functions/send-candidature-confirmation/index.ts` | Passer `leadType` pour le routage |

---

### 5. Resultat attendu

- Les candidats Prepa ECG devront fournir : 5 bulletins + copie de Philo + copie ESH/HGG
- Les candidats Prepa MPSI devront fournir : 5 bulletins + copie de Maths + copie de Physique-Chimie
- Les candidats School Talents : 5 bulletins uniquement (pas de copies)
- Toutes les candidatures (ECG, MPSI, School Talents) arrivent dans le canal Slack #candidature
