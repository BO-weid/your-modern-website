import { useEffect } from "react";

/*
  Remplace les `export const metadata` de Next.js : chaque page règle le titre
  de l'onglet du navigateur. Le `<title>` par défaut (et le noindex) restent
  dans index.html. Léger, sans dépendance.
*/
export function usePageTitle(title?: string) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
