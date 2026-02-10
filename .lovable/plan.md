
# Supprimer la video YouTube du Hero

Modification simple du fichier `src/components/HeroSection.tsx` :

1. **Supprimer** le bloc iframe YouTube (lignes 24-35) qui affiche la video en fond sur desktop
2. **Supprimer** l'import `useIsMobile` et la constante `YOUTUBE_VIDEO_ID` qui ne seront plus utilises
3. **Conserver** l'image `hero-students.jpg` comme unique fond du hero, avec le gradient overlay existant

Le resultat : le hero affichera uniquement la photo du campus avec le gradient sombre par-dessus, comme c'etait le cas avant l'ajout de la video.

### Detail technique

Fichier modifie : `src/components/HeroSection.tsx`
- Suppression de `import { useIsMobile }` (ligne 5)
- Suppression de `const YOUTUBE_VIDEO_ID` (ligne 8)
- Suppression de `const isMobile = useIsMobile()` (ligne 11)
- Suppression du bloc `{!isMobile && (...)}` contenant l'iframe YouTube (lignes 24-35)
