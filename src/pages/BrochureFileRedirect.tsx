import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

const BrochureFileRedirect = () => {
  const { filename } = useParams<{ filename: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const resolvedFilename = filename || decodeURIComponent(location.pathname.split('/').pop() || '');

    if (!resolvedFilename) {
      navigate('/brochure', { replace: true });
      return;
    }

    const storageUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/brochures/${resolvedFilename}`;
    window.location.replace(storageUrl);
  }, [filename, location.pathname, navigate]);

  return null;
};

export default BrochureFileRedirect;