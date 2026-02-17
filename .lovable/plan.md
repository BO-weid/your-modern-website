

## Rediriger le bouton "En savoir plus sur les bourses" vers la section bourses de la page Admission

### Ce qui change

1. **Ajouter un id `bourses`** sur le paragraphe d'introduction du systeme de bourse dans `SchoolTalentsAdmission.tsx` (au niveau du texte "systeme de bourse structure autour de deux volets"), pour servir d'ancre de scroll.

2. **Modifier le lien** dans `SchoolTalentsCTA.tsx` : remplacer `/boursiers?program=talents` par `/formations/weid-school-talents/admission#bourses`.

### Fichiers concernes

| Fichier | Modification |
|---------|-------------|
| `src/pages/formations/SchoolTalentsAdmission.tsx` | Ajout de `id="bourses"` sur le bloc contenant "systeme de bourse" (la balise `motion.p` vers la ligne 189) |
| `src/components/SchoolTalentsCTA.tsx` | Changer le `to` du bouton "En savoir plus sur les bourses" de `/boursiers?program=talents` vers `/formations/weid-school-talents/admission#bourses` |

