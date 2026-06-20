import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/*
  En Next.js, chaque navigation repartait en haut de page automatiquement.
  En SPA React Router il faut le faire nous-mêmes : à chaque changement d'URL,
  on remonte en haut.
*/
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
