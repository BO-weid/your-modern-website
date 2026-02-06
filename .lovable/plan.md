
# Plan : Sauvegarde automatique en temps réel des candidatures

## Problèmes identifiés

### 1. Sauvegarde non temps réel
Actuellement, la sauvegarde partielle ne se déclenche que lors du passage à l'étape suivante (`handleStepChange`). Si l'utilisateur :
- Remplit des champs sur une étape
- Ferme l'onglet sans cliquer "Suivant"
- Revient plus tard

**Résultat** : Toutes les données saisies sur l'étape en cours sont perdues.

### 2. Affichage admin incomplet
Le panneau admin affiche les informations mais certains champs partiels ne sont pas visibles comme ils le seraient sur une candidature finale (lycée, ville, majeures, etc. pour les prépas).

---

## Solution proposée

### Partie 1 : Sauvegarde automatique avec debounce

**Fichier : `src/pages/Candidature.tsx`**

Implémenter une sauvegarde automatique qui se déclenche :
- À chaque modification d'un champ (avec un debounce de 2 secondes)
- Cela garantit que même si l'utilisateur ferme l'onglet brutalement, ses données sont sauvegardées

```text
Logique :
1. Créer un effet useEffect qui surveille les changements de formData
2. Utiliser un debounce (setTimeout + clearTimeout) pour éviter trop d'appels
3. Appeler savePartialCandidature après 2 secondes d'inactivité
4. Afficher un indicateur visuel discret "Sauvegarde automatique..."
```

**Modifications techniques :**
- Ajouter un état `lastSavedAt` pour suivre la dernière sauvegarde
- Ajouter un état `isSavingAuto` pour l'indicateur visuel
- Créer un `useEffect` avec debounce qui appelle `savePartialCandidature`
- La sauvegarde ne se déclenche que si `contactId` et `candidatureId` existent (après l'étape 1)

### Partie 2 : Sauvegarde dès l'étape 1

**Fichier : `src/pages/Candidature.tsx`**

Modifier le comportement pour créer le contact et la candidature dès que :
- L'utilisateur a saisi un email valide
- Il a choisi un programme

Cela permet de commencer le suivi partiel plus tôt et de sauvegarder toutes les données de l'étape 1 (civilité, prénom, nom, etc.).

### Partie 3 : Affichage admin complet pour partielles

**Fichier : `src/pages/admin/AdminCandidatures.tsx`**

Améliorer l'affichage dans l'onglet "Infos" du Sheet pour montrer :
- Toutes les informations du contact (lycée, ville, code postal, classe, etc.)
- Toutes les informations de la candidature (majeures, motivation, etc.)
- Même si la candidature est partielle

Ajouter une section "Informations scolaires" pour les prépas ECG/MPSI avec :
- Lycée d'origine
- Ville / Code postal
- Classe actuelle
- LV1 / LV2
- Spécialités
- Option choisie (ESH/HGG pour ECG)
- Motivation

---

## Détails techniques

### Sauvegarde automatique avec debounce

```text
// Nouveau hook personnalisé
const useAutoSave = (formData, contactId, candidatureId, step) => {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  useEffect(() => {
    // Ne pas sauvegarder si pas encore de contact/candidature
    if (!contactId || !candidatureId || step < 1) return;
    
    // Clear previous timeout
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    // Set new timeout (2 secondes)
    timeoutRef.current = setTimeout(async () => {
      setIsSaving(true);
      await savePartialCandidature(step);
      setLastSaved(new Date());
      setIsSaving(false);
    }, 2000);
    
    return () => clearTimeout(timeoutRef.current);
  }, [formData]);
  
  return { isSaving, lastSaved };
};
```

### Indicateur visuel de sauvegarde

Ajouter un petit texte discret sous le formulaire :
- "Sauvegarde automatique..." (pendant la sauvegarde)
- "Dernière sauvegarde à 14:32" (après sauvegarde)
- Rien si jamais sauvegardé

### Modifications de l'admin

Dans le Sheet de détail d'une candidature, ajouter une section "Informations scolaires" qui affiche toujours (pas seulement pour les candidatures complètes) :
- Lycée, ville, code postal
- Classe, LV1, LV2
- Spécialités
- Majeures (pour ECG)
- Option (ESH/HGG pour ECG)

---

## Résumé des fichiers à modifier

1. **`src/pages/Candidature.tsx`**
   - Ajouter la logique de sauvegarde automatique avec debounce
   - Créer le contact/candidature dès l'email saisi (pas seulement au changement d'étape)
   - Ajouter l'indicateur visuel de sauvegarde

2. **`supabase/functions/submit-candidature/index.ts`**
   - Aucune modification nécessaire (gère déjà les mises à jour partielles)

3. **`src/pages/admin/AdminCandidatures.tsx`**
   - Ajouter une section "Informations scolaires" dans l'onglet Infos
   - Afficher les majeures et la motivation même pour les partielles

---

## Résultat attendu

### Pour le candidat
- Ses données sont sauvegardées automatiquement toutes les 2 secondes d'inactivité
- Il voit un discret "Sauvegarde automatique..." quand ça sauvegarde
- S'il ferme l'onglet et revient, il retrouve TOUT ce qu'il avait saisi
- Les champs sont pré-remplis exactement comme il les avait laissés

### Pour l'administrateur
- Il voit toutes les informations partielles exactement comme une candidature finale
- Lycée d'origine, ville, motivation, majeures... tout est visible
- Il peut contacter le candidat avec un maximum d'informations
