import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const BrochureFileRedirect = () => {
  const { filename } = useParams<{ filename: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    if (!filename) {
      navigate('/brochure', { replace: true });
      return;
    }

    const storageUrl = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/brochures/${filename}`;
    window.location.replace(storageUrl);
  }, [filename, navigate]);

  return null;
};

export default BrochureFileRedirect;