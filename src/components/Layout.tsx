import { useLocation } from 'react-router-dom';
import JPOBanner from './JPOBanner';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  
  // Don't show JPO banner on admin pages
  const isAdminPage = location.pathname.startsWith('/admin');
  
  return (
    <>
      {!isAdminPage && <JPOBanner />}
      <div className={!isAdminPage ? 'pt-11' : ''}>
        {children}
      </div>
    </>
  );
};

export default Layout;
