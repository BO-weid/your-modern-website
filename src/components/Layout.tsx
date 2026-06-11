import { useLocation } from 'react-router-dom';
import JPOBanner from './JPOBanner';
import { ChatWidget } from './ChatWidget';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();

  // Don't show JPO banner on admin pages or landing pages
  const isAdminPage = location.pathname.startsWith('/admin');
  const isLandingPage = location.pathname.startsWith('/lp/');
  const hideBanner = isAdminPage || isLandingPage;

  return (
    <>
      {!hideBanner && <JPOBanner />}
      <div className={!hideBanner ? 'pt-11' : ''}>
        {children}
      </div>
      {/* Chatbot : affiché sur toutes les pages publiques (pas admin, pas landing) */}
      {!isAdminPage && !isLandingPage && <ChatWidget />}
    </>
  );
};

export default Layout;
