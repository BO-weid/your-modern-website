import { motion } from 'framer-motion';
import { Video } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const CALENDLY_URL = 'https://calendly.com/simon-chaussende/rdv';

export const CalendlyWidget = () => {
  const location = useLocation();

  // Hide on admin pages
  if (location.pathname.startsWith('/admin')) return null;

  // Hide on mobile for the Summer Camp page (CTA buttons must stay visible)
  const hideOnMobile = location.pathname.startsWith('/formations/prepa-ecg/stages/summer-camp');

  return (
    <motion.a
      href={CALENDLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1.5, type: 'spring', damping: 20, stiffness: 300 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`fixed bottom-4 right-4 z-[90] ${hideOnMobile ? 'hidden md:flex' : 'flex'} items-center gap-2 bg-primary text-primary-foreground px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-shadow cursor-pointer group`}
    >

      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
        <Video className="w-4 h-4" />
      </div>
      <div className="pr-1">
        <p className="text-xs font-medium opacity-90">Besoin d'infos ?</p>
        <p className="text-sm font-semibold">Prenez RDV en visio</p>
      </div>
    </motion.a>
  );
};

export default CalendlyWidget;
