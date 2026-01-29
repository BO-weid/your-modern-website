
## Correction du CTA WeiD School Talents

### Probleme identifie

Le bloc CTA "Pret a rejoindre WeiD School Talents ?" (visible sur la capture d'ecran) utilise un lien externe Tally (`tally.so/r/wMXOW8`) au lieu du lien interne `/candidature?program=school-talents`. De plus, ce bloc n'est pas present sur toutes les pages de la section WeiD School Talents.

### Etat actuel des pages WeiD School Talents

| Page | CTA specifique present ? | Lien Candidater |
|------|-------------------------|-----------------|
| SchoolTalents.tsx (principale) | Non | - |
| SchoolTalentsAdmission.tsx | Oui | tally.so (incorrect) |
| SchoolTalentsCours.tsx | Non (CTASection generique) | - |
| SchoolTalentsPhilosophie.tsx | Non (CTASection generique) | - |
| SchoolTalentsProfesseurs.tsx | Non | - |
| SchoolTalentsTemoignages.tsx | Oui (variante) | /candidature (correct) |

### Solution proposee

1. **Creer un composant reutilisable** `SchoolTalentsCTA.tsx` qui encapsule le bloc CTA specifique a WeiD School Talents avec :
   - Icone GraduationCap
   - Titre "Pret a rejoindre WeiD School Talents ?"
   - Sous-titre descriptif
   - Bouton "Candidater" pointant vers `/candidature?program=school-talents`
   - Bouton "En savoir plus sur les bourses" pointant vers `/boursiers?program=talents`

2. **Ajouter ce composant** a la fin de chaque page WeiD School Talents, juste avant `<Footer />` :
   - SchoolTalents.tsx
   - SchoolTalentsAdmission.tsx (remplacer le bloc existant)
   - SchoolTalentsCours.tsx (remplacer CTASection par le nouveau composant)
   - SchoolTalentsPhilosophie.tsx (remplacer CTASection par le nouveau composant)
   - SchoolTalentsProfesseurs.tsx (ajouter avant Footer)
   - SchoolTalentsTemoignages.tsx (remplacer le CTA existant pour uniformite)

### Nouveau composant SchoolTalentsCTA

Emplacement : `src/components/SchoolTalentsCTA.tsx`

Structure :
```text
+------------------------------------------------------------------+
|                    [Icone GraduationCap]                         |
|                                                                  |
|           Pret a rejoindre WeiD School Talents ?                 |
|                                                                  |
|    Deposez votre candidature des maintenant et commencez         |
|           votre parcours vers l'excellence.                      |
|                                                                  |
|  [Candidater ->]        [En savoir plus sur les bourses]         |
+------------------------------------------------------------------+
```

- Fond : `bg-muted/30` (coherent avec les sections existantes)
- Bouton principal : lien interne `/candidature?program=school-talents`
- Bouton secondaire : lien interne `/boursiers?program=talents`

### Autres corrections de liens Tally

En parallele, corriger les liens de telechargement de brochure qui pointent vers Tally :
- SchoolTalentsPhilosophie.tsx ligne 306 : remplacer par `/brochure?program=school-talents`
- SchoolTalentsCours.tsx ligne 503 : remplacer par `/brochure?program=school-talents`

### Fichiers a modifier

| Fichier | Modification |
|---------|--------------|
| `src/components/SchoolTalentsCTA.tsx` | Creer le nouveau composant |
| `src/pages/formations/SchoolTalents.tsx` | Ajouter le composant avant Footer |
| `src/pages/formations/SchoolTalentsAdmission.tsx` | Remplacer le bloc CTA par le composant |
| `src/pages/formations/SchoolTalentsCours.tsx` | Remplacer CTASection + corriger lien brochure |
| `src/pages/formations/SchoolTalentsPhilosophie.tsx` | Remplacer CTASection + corriger lien brochure |
| `src/pages/formations/SchoolTalentsProfesseurs.tsx` | Ajouter le composant avant Footer |
| `src/pages/formations/SchoolTalentsTemoignages.tsx` | Remplacer le CTA par le composant |

### Resultat attendu

- Toutes les pages WeiD School Talents affichent le meme bloc CTA en fin de page
- Le bouton "Candidater" redirige vers le formulaire interne `/candidature?program=school-talents`
- Coherence visuelle et fonctionnelle sur l'ensemble de la section
