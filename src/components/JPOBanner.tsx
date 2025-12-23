import { Link } from 'react-router-dom';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';

export const JPOBanner = () => {
  const bannerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const setOffset = () => {
      const height = bannerRef.current?.offsetHeight ?? 0;
      document.documentElement.style.setProperty('--jpo-banner-offset', `${height}px`);
    };

    setOffset();
    window.addEventListener('resize', setOffset);

    return () => {
      window.removeEventListener('resize', setOffset);
      document.documentElement.style.removeProperty('--jpo-banner-offset');
    };
  }, []);

  return (
    <div
      ref={bannerRef}
      className="bg-primary text-primary-foreground overflow-hidden fixed top-0 left-0 right-0 z-[60]"
    >
      <div className="relative py-2">
        {/* Scrolling marquee */}
        <div className="flex animate-marquee-left" style={{ animationDuration: '20s' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 px-8 whitespace-nowrap">
              <span className="flex items-center gap-2 font-medium">
                <CalendarDays className="h-4 w-4" />
                Ne manquez pas notre prochaine Journée Portes Ouvertes !
              </span>
              <Link to="/portes-ouvertes" className="inline-flex items-center gap-1 font-semibold underline hover:no-underline">
                Je m'inscris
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
