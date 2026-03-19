import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import campusBlackboard from '@/assets/mathematiques-tableau-vert.jpg';

interface LandingHeroProps {
  title: string;
  subtitle?: string;
  heroImage?: string | null;
  heroImages?: Array<{ url: string; alt?: string }>;
  ctaText?: string;
  program: string;
  formTitle?: string;
  formSubtitle?: string;
  formSource?: string;
  landingPageSlug: string;
  metaPixelId?: string | null;
  googleAdsId?: string | null;
  googleAdsConversionLabel?: string | null;
  defaultUtmSource?: string | null;
  defaultUtmMedium?: string | null;
  defaultUtmCampaign?: string | null;
  onCtaClick?: (buttonLabel: string) => void;
  onLeadSubmit?: () => void;
}

const LandingHero = ({
  title,
  subtitle,
  heroImage,
  heroImages,
  ctaText,
  program,
  formTitle,
  formSubtitle,
  formSource,
  landingPageSlug,
  metaPixelId,
  googleAdsId,
  googleAdsConversionLabel,
  defaultUtmSource,
  defaultUtmMedium,
  defaultUtmCampaign,
  onCtaClick,
  onLeadSubmit,
}: LandingHeroProps) => {
  const images = heroImages && heroImages.length > 0 ? heroImages : [];

  const handleCtaClick = () => {
    // Track le clic CTA dans Meta + Supabase
    if (onCtaClick) {
      onCtaClick(ctaText || 'Télécharger la brochure');
    }
    // Scroll vers le formulaire
    document.querySelector('#landing-form-bottom')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[80vh] flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img src={heroImage || campusBlackboard} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/60 to-background/30" />
      </div>

      <div className="container mx-auto px-6 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground leading-tight mb-6">
              {title}
            </h1>
            {subtitle && (
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-xl">
                {subtitle}
              </p>
            )}
            {/* Image collage (si plusieurs images) */}
            {images.length > 0 && (
              <div className="hidden lg:grid grid-cols-3 gap-3 mt-8">
                {images.slice(0, 3).map((img, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 + index * 0.15 }}
                    className="aspect-[4/3] rounded-xl overflow-hidden"
                  >
                    <img
                      src={img.url}
                      alt={img.alt || ''}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Right: CTA Button */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
            className="flex justify-center lg:justify-end"
          >
            <Button
              size="lg"
              className="text-lg px-10 py-6"
              onClick={handleCtaClick}
            >
              {ctaText || 'Télécharger la brochure'}
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
