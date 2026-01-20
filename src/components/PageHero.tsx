import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PageHeroProps {
  title: string;
  titleHighlight?: string;
  subtitle?: React.ReactNode;
  description?: string;
  images: string[];
  imagePositions?: string[];
  breadcrumb?: {
    label: string;
    href: string;
  };
  badge?: string;
  badgeIcon?: React.ReactNode;
  primaryAction?: {
    label: string;
    href: string;
    external?: boolean;
  };
  secondaryAction?: {
    label: string;
    href: string;
    external?: boolean;
  };
  subheading?: string;
  centered?: boolean;
  minHeight?: string;
  overlayOpacity?: number;
  transitionDuration?: number;
}

export const PageHero = ({
  title,
  titleHighlight,
  subtitle,
  description,
  images,
  imagePositions,
  breadcrumb,
  badge,
  badgeIcon,
  primaryAction,
  secondaryAction,
  subheading,
  centered = false,
  minHeight = 'min-h-[60vh]',
  overlayOpacity = 40,
  transitionDuration = 6000,
}: PageHeroProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, transitionDuration);

    return () => clearInterval(interval);
  }, [images.length, transitionDuration]);

  return (
    <section className={`relative ${minHeight} flex items-center justify-center overflow-hidden`}>
      {/* Background Images with Transition */}
      <div className="absolute inset-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentImageIndex}
            src={images[currentImageIndex]}
            alt="Hero background"
            className="w-full h-full object-cover"
            style={{ objectPosition: imagePositions?.[currentImageIndex] || 'center' }}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
          />
        </AnimatePresence>
        {/* Overlay */}
        <div 
          className="absolute inset-0" 
          style={{ backgroundColor: `hsl(var(--background) / ${overlayOpacity / 100})` }}
        />
      </div>

      {/* Content */}
      <div className={`container mx-auto px-6 relative z-10 py-32 ${centered ? 'text-center' : ''}`}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className={centered ? 'max-w-4xl mx-auto' : 'max-w-4xl'}
        >
          {/* Breadcrumb */}
          {breadcrumb && (
            <Link 
              to={breadcrumb.href} 
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              {breadcrumb.label}
            </Link>
          )}

          {/* Subheading */}
          {subheading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              <span className="section-subheading">{subheading}</span>
            </motion.div>
          )}

          {/* Badge */}
          {badge && (
            <div className={`flex items-center gap-4 mb-6 mt-4 ${centered ? 'justify-center' : ''}`}>
              {badgeIcon && (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                  {badgeIcon}
                </div>
              )}
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-gold-light text-background">
                {badge}
              </span>
            </div>
          )}

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground mb-6 mt-4"
          >
            {title}
            {titleHighlight && (
              <>
                {' '}
                <span className="text-gradient">{titleHighlight}</span>
              </>
            )}
          </motion.h1>

          {/* Subtitle */}
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-xl md:text-2xl text-foreground/80 leading-relaxed mb-4"
            >
              {subtitle}
            </motion.p>
          )}

          {/* Description */}
          {description && (
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-lg text-foreground/60 leading-relaxed mb-8"
            >
              {description}
            </motion.p>
          )}

          {/* Actions */}
          {(primaryAction || secondaryAction) && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className={`flex flex-wrap gap-4 ${centered ? 'justify-center' : ''}`}
            >
              {primaryAction && (
                <Button size="lg" className="rounded-full" asChild>
                  {primaryAction.external ? (
                    <a href={primaryAction.href} target="_blank" rel="noopener noreferrer">
                      {primaryAction.label}
                    </a>
                  ) : (
                    <Link to={primaryAction.href}>{primaryAction.label}</Link>
                  )}
                </Button>
              )}
              {secondaryAction && (
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  {secondaryAction.external ? (
                    <a href={secondaryAction.href} target="_blank" rel="noopener noreferrer">
                      {secondaryAction.label}
                    </a>
                  ) : (
                    <Link to={secondaryAction.href}>{secondaryAction.label}</Link>
                  )}
                </Button>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Image indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentImageIndex 
                  ? 'bg-primary w-6' 
                  : 'bg-foreground/30 hover:bg-foreground/50'
              }`}
              aria-label={`Go to image ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
