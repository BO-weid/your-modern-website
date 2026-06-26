import { Outlet } from "react-router-dom";
import { Navbar } from "@/components/ascension/Navbar";
import { Footer } from "@/components/ascension/Footer";

/*
  Coque du site (équivalent du layout du groupe (site) en Next.js) :
  Navbar + contenu + Footer. Les landing pages (/lp/...) sont rendues HORS de
  cette coque (ni navbar ni footer), comme en Next.
  Le bandeau défilant (TopBanner) est rendu DANS l'accueil, sous le hero.
*/
export function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-navy text-cream">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
