import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { findRedirect, isLegacyWordPressUrl } from "@/lib/redirects";

/**
 * Composant qui gère les redirections 301 depuis l'ancien site WordPress
 * Doit être placé à l'intérieur du BrowserRouter
 */
export function RedirectHandler() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const redirectTo = findRedirect(location.pathname);
    
    if (redirectTo && redirectTo !== location.pathname) {
      // Log pour analytics (optionnel)
      if (isLegacyWordPressUrl(location.pathname)) {
        console.log(`[Redirect 301] ${location.pathname} → ${redirectTo}`);
      }
      
      // Redirection avec replace pour simuler un 301
      navigate(redirectTo, { replace: true });
    }
  }, [location.pathname, navigate]);

  return null;
}

export default RedirectHandler;
