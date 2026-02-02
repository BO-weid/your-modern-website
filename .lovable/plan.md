

## Plan d'implementation : Gestion complete des candidatures

### Analyse de la situation actuelle

Apres analyse du code, voici les fonctionnalites **deja implementees** :

| Fonctionnalite | Etat actuel |
|----------------|-------------|
| Modifier le statut | Fonctionne via Select dans le panel detail (onglet Infos) |
| Ajouter des documents | Fonctionne via upload dans l'onglet Documents |
| Modifier les notes | Fonctionne dans l'onglet Notes |
| Supprimer une candidature | **Non implemente** |
| Supprimer des documents individuels | **Non implemente** |
| Modifier les informations du candidat | **Non implemente** |

Les policies RLS permettent deja aux admins de supprimer et modifier les candidatures (`Admins can manage candidatures` avec `cmd: ALL`).

---

### Fonctionnalites a implementer

#### 1. Suppression de candidature

Ajout d'un bouton de suppression dans le panel de detail avec confirmation.

**Fichier** : `src/pages/admin/AdminCandidatures.tsx`

**Modifications** :
- Importer `AlertDialog` de shadcn/ui
- Ajouter une mutation `deleteCandidatureMutation` utilisant Supabase pour supprimer l'enregistrement
- Supprimer egalement les fichiers associes dans le storage (`candidatures-documents`)
- Ajouter un bouton "Supprimer" avec confirmation dans le header du Sheet

```text
┌────────────────────────────────────────┐
│  [Nom Candidat]               [🗑️]     │
│                                        │
│  Etes-vous sur de vouloir supprimer   │
│  cette candidature ? Cette action     │
│  est irreversible.                     │
│                                        │
│         [Annuler] [Supprimer]          │
└────────────────────────────────────────┘
```

#### 2. Suppression de documents individuels

Ajout de boutons de suppression a cote de chaque document dans l'onglet Documents.

**Fichier** : `src/pages/admin/AdminCandidatures.tsx`

**Modifications** :
- Ajouter une mutation `deleteDocumentMutation` 
- Supprimer le fichier du storage Supabase
- Mettre a jour l'array `bulletins_urls` ou `copies_bac_urls` dans la candidature
- Ajouter une icone poubelle a cote de chaque document

```text
[📄 Bulletin 1] [👁️ Voir] [🗑️ Supprimer]
[📄 Bulletin 2] [👁️ Voir] [🗑️ Supprimer]
```

#### 3. Modification des informations du candidat

Ajout d'un mode edition dans l'onglet Infos permettant de modifier les champs cles.

**Fichier** : `src/pages/admin/AdminCandidatures.tsx`

**Modifications** :
- Ajouter un state `isEditing` pour basculer en mode edition
- Creer des inputs editables pour les champs : `first_name`, `last_name`, `email`, `phone`, `ville`, `code_postal`, `lycee_origine`
- Ajouter une mutation pour mettre a jour la table `contacts`
- Bouton "Modifier" / "Enregistrer" dans l'en-tete de la section Coordonnees

---

### Recapitulatif des modifications

| Fichier | Modifications |
|---------|---------------|
| `src/pages/admin/AdminCandidatures.tsx` | Ajouter suppression candidature, suppression documents, edition contact |

### Details techniques

**Mutation suppression candidature** :
```typescript
const deleteCandidatureMutation = useMutation({
  mutationFn: async (id: string) => {
    // 1. Supprimer les fichiers du storage
    const { data: candidature } = await supabase
      .from('candidatures')
      .select('bulletins_urls, copies_bac_urls, cv_url, lettre_motivation_url')
      .eq('id', id)
      .single();
    
    // Supprimer chaque fichier du bucket
    const filesToDelete = [
      ...(candidature?.bulletins_urls || []),
      ...(candidature?.copies_bac_urls || []),
      candidature?.cv_url,
      candidature?.lettre_motivation_url,
    ].filter(Boolean);
    
    if (filesToDelete.length > 0) {
      await supabase.storage
        .from('candidatures-documents')
        .remove(filesToDelete);
    }
    
    // 2. Supprimer la candidature
    const { error } = await supabase
      .from('candidatures')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
    setSelectedCandidature(null);
    toast({ title: 'Candidature supprimee' });
  },
});
```

**Mutation suppression document** :
```typescript
const deleteDocumentMutation = useMutation({
  mutationFn: async ({ 
    candidatureId, 
    docType, 
    docPath, 
    index 
  }: { 
    candidatureId: string; 
    docType: 'bulletin' | 'copie_bac' | 'cv' | 'lettre'; 
    docPath: string;
    index?: number;
  }) => {
    // 1. Supprimer du storage (si pas URL externe)
    if (!docPath.startsWith('http')) {
      await supabase.storage
        .from('candidatures-documents')
        .remove([docPath]);
    }
    
    // 2. Mettre a jour la candidature
    if (docType === 'bulletin') {
      const current = selectedCandidature.bulletins_urls || [];
      const updated = current.filter((_: string, i: number) => i !== index);
      await supabase
        .from('candidatures')
        .update({ bulletins_urls: updated })
        .eq('id', candidatureId);
    } else if (docType === 'cv') {
      await supabase
        .from('candidatures')
        .update({ cv_url: null })
        .eq('id', candidatureId);
    }
    // ... etc pour les autres types
  },
});
```

**Edition contact** :
```typescript
const updateContactMutation = useMutation({
  mutationFn: async ({ 
    contactId, 
    data 
  }: { 
    contactId: string; 
    data: Partial<Contact>; 
  }) => {
    const { error } = await supabase
      .from('contacts')
      .update(data)
      .eq('id', contactId);
    if (error) throw error;
  },
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
    toast({ title: 'Contact mis a jour' });
  },
});
```

---

### Interface utilisateur finale

Apres implementation, le panel de detail aura :

1. **En-tete** : Nom du candidat + bouton Supprimer (avec confirmation)

2. **Onglet Infos** :
   - Select pour changer le statut (deja present)
   - Section Coordonnees avec bouton "Modifier" pour activer le mode edition
   - Champs editables en mode edition

3. **Onglet Documents** :
   - Liste des documents avec boutons Voir et Supprimer pour chacun
   - Section pour ajouter des documents (deja presente)

4. **Onglet Historique** : Inchange

5. **Onglet Notes** : Inchange

