import { useLocation } from 'react-router-dom';
import JPOBanner from './JPOBanner';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();

  // Don't show JPO banner on admin pages, landing pages, or paid stage landings
  // (paid stage CTAs must not compete with the JPO "Je m'inscris" banner)
  const isAdminPage = location.pathname.startsWith('/admin');
  const isLandingPage = location.pathname.startsWith('/lp/');
  const isStageLanding =
    location.pathname.startsWith('/formations/prepa-ecg/stages/summer-camp') ||
    location.pathname.startsWith('/formations/prepa-ecg/stages/maths-appliquees-2a');
  const hideBanner = isAdminPage || isLandingPage || isStageLanding;
  
  return (
    <>
      {!hideBanner && <JPOBanner />}
      <div className={!hideBanner ? 'pt-11' : ''}>
        {children}
      </div>
    </>
  );
};

export default Layout;
