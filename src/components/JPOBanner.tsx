import { Link } from 'react-router-dom';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const JPOBanner = () => {
  return (
    <div className="bg-section-light-bg overflow-hidden">
      <div className="relative py-3">
        {/* Scrolling marquee */}
        <div className="flex animate-marquee-left" style={{ animationDuration: '30s' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 px-8 whitespace-nowrap">
              <span className="flex items-center gap-2 text-section-light-fg font-medium">
                <CalendarDays className="h-4 w-4 text-primary" />
                Journées Portes Ouvertes 2025
              </span>
              <span className="text-section-light-muted">•</span>
              <span className="text-section-light-muted">Découvrez nos formations</span>
              <span className="text-section-light-muted">•</span>
              <span className="text-section-light-muted">Rencontrez nos professeurs</span>
              <span className="text-section-light-muted">•</span>
              <Link to="/portes-ouvertes" className="inline-flex items-center gap-1 text-primary font-semibold hover:underline">
                Inscrivez-vous
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JPOBanner;
