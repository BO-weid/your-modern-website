import { motion } from 'framer-motion';
import { useState } from 'react';
import { useTestimonials } from '@/hooks/useTestimonials';
import { getTestimonialPhoto } from '@/lib/testimonialPhotos';
import { User } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Star, Zap, Shield, Target, Award, BookOpen, Users, TrendingUp, ChevronLeft, ChevronRight, Quote, CheckCircle2 } from 'lucide-react';

// TP Photos for landing pages
import tpElectricite1 from '@/assets/tp-electricite-1.jpg';
import tpElectricite2 from '@/assets/tp-electricite-2.jpg';
import tpElectricite3 from '@/assets/tp-electricite-3.jpg';
import tpElectricite5 from '@/assets/tp-electricite-5.jpg';
import tpElectricite6 from '@/assets/tp-electricite-6.jpg';
import tpElectricite7 from '@/assets/tp-electricite-7.jpg';

// School logos
import logoPolytechnique from '@/assets/ecoles/logo-polytechnique.png';
import logoENS from '@/assets/ecoles/logo-ens.png';
import logoCentraleSupelec from '@/assets/ecoles/logo-centralesupelec.png';
import logoMinesPonts from '@/assets/ecoles/logo-mines-ponts.png';
import logoCCINP from '@/assets/ecoles/logo-ccinp.png';
import logoE3aPolytech from '@/assets/ecoles/logo-e3a-polytech.png';

// Campus images
import campusClassroom from '@/assets/campus-classroom.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';

// Asset resolver for DB-stored keys
const assetMap: Record<string, string> = {
  'tp-electricite-1': tpElectricite1,
  'tp-electricite-2': tpElectricite2,
  'tp-electricite-3': tpElectricite3,
  'tp-electricite-5': tpElectricite5,
  'tp-electricite-6': tpElectricite6,
  'tp-electricite-7': tpElectricite7,
  'logo-polytechnique': logoPolytechnique,
  'logo-ens': logoENS,
  'logo-centralesupelec': logoCentraleSupelec,
  'logo-mines-ponts': logoMinesPonts,
  'logo-ccinp': logoCCINP,
  'logo-e3a-polytech': logoE3aPolytech,
  'campus-classroom': campusClassroom,
  'cours-tableau-weid': coursTableauWeid,
};

const resolveAsset = (url: string): string => {
  if (url.startsWith('asset:')) {
    return assetMap[url.replace('asset:', '')] || url;
  }
  return url;
};

const iconMap: Record<string, React.ElementType> = {
  star: Star,
  zap: Zap,
  shield: Shield,
  target: Target,
  award: Award,
  book: BookOpen,
  users: Users,
  trending: TrendingUp,
};

interface SectionProps {
  section: any;
  index: number;
}

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { duration: 0.6 },
};

const getSectionBg = (index: number) => {
  const isLight = index % 2 === 0;
  return isLight
    ? 'bg-white text-gray-900'
    : '';
};

const getLightTextClasses = (index: number) => {
  const isLight = index % 2 === 0;
  return {
    heading: isLight ? 'text-gray-900' : 'text-foreground',
    body: isLight ? 'text-gray-600' : 'text-muted-foreground',
    card: isLight ? 'bg-gray-50 border-gray-200' : 'bg-card border-border',
    cardHeading: isLight ? 'text-gray-900' : 'text-foreground',
    cardBody: isLight ? 'text-gray-600' : 'text-muted-foreground',
  };
};

// ─── Text + Image Section ─────────────────────────────
const TextImageSection = ({ section, index }: SectionProps) => {
  const isImageLeft = section.image_position === 'left';
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        <div className={`grid lg:grid-cols-2 gap-12 items-center ${isImageLeft ? '' : 'lg:direction-rtl'}`}>
          <motion.div
            {...fadeInUp}
            className={`${isImageLeft ? 'lg:order-2' : 'lg:order-1'}`}
          >
            {section.title && (
              <h2 className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} mb-6`}>
                {section.title}
              </h2>
            )}
            {section.text && (
              <div
                className={`${t.body} leading-relaxed space-y-4 prose ${index % 2 === 0 ? '' : 'prose-invert'} max-w-none`}
                dangerouslySetInnerHTML={{ __html: section.text }}
              />
            )}
            {section.cta_text && (
              <Button
                className={`mt-6 rounded-full ${index % 2 === 0 ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}`}
                size="lg"
                onClick={() => {
                  if (section.cta_url) {
                    window.location.href = section.cta_url;
                    return;
                  }
                  const target = section.cta_anchor || '#landing-form-bottom';
                  document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {section.cta_text}
              </Button>
            )}
          </motion.div>
          {section.image_url && (
            <motion.div
              {...fadeInUp}
              transition={{ duration: 0.6, delay: 0.2 }}
              className={`${isImageLeft ? 'lg:order-1' : 'lg:order-2'}`}
            >
              <div className="rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={section.image_url}
                  alt={section.title || ''}
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

// ─── Features Section ─────────────────────────────────
const FeaturesSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {items.map((item: any, i: number) => {
            const IconComponent = iconMap[item.icon] || Star;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`${t.card} border rounded-2xl p-6 text-center hover:border-primary/50 transition-colors`}
              >
                <div className="w-14 h-14 bg-primary/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <IconComponent className="h-7 w-7 text-primary" />
                </div>
                <h3 className={`text-lg font-serif font-semibold ${t.cardHeading} mb-2`}>
                  {item.title}
                </h3>
                <p className={`text-sm ${t.cardBody}`}>{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ─── Stats Section ────────────────────────────────────
const StatsSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {items.map((item: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                {item.value}
              </div>
              <p className={`${t.body} text-sm`}>{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Team Section ─────────────────────────────────────
const TeamSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {items.map((item: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center relative"
            >
              {item.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    {item.badge}
                  </span>
                </div>
              )}
              {item.photo_url ? (
                <div className="w-28 h-28 mx-auto mb-4 rounded-full overflow-hidden border-4 border-primary/20">
                  <img
                    src={item.photo_url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="w-28 h-28 mx-auto mb-4 rounded-full bg-muted/30 border-4 border-primary/20 flex items-center justify-center">
                  <BookOpen className="h-10 w-10 text-primary/60" />
                </div>
              )}
              <h3 className={`text-base font-serif font-semibold ${t.heading}`}>
                {item.name}
              </h3>
              {item.role && (
                <p className="text-primary text-sm font-medium">{item.role}</p>
              )}
              {item.subtitle && (
                <p className={`${t.body} text-xs mt-1`}>{item.subtitle}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Testimonials Section (fetches real testimonials from DB) ─────────────────
const TestimonialsSection = ({ section, index }: SectionProps) => {
  const t = getLightTextClasses(index);
  // Filter by program when the section specifies one (e.g. "talents"),
  // otherwise show all featured testimonials (default prépa behaviour).
  const { data: dbTestimonials } = useTestimonials({
    featured: true,
    status: 'active',
    ...(section.program ? { program: section.program } : {}),
  });

  // Use real DB testimonials if available, otherwise fall back to JSON items
  const hasDbTestimonials = dbTestimonials && dbTestimonials.length > 0;

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-4`}
          >
            {section.title}
          </motion.h2>
        )}
        {section.subtitle && (
          <motion.p
            {...fadeInUp}
            className={`text-center ${t.body} max-w-2xl mx-auto mb-12 text-sm`}
          >
            {section.subtitle}
          </motion.p>
        )}
        {hasDbTestimonials ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {dbTestimonials.slice(0, 6).map((testimonial, i) => {
              const authorName = `${testimonial.author_first_name} ${testimonial.author_last_name}`;
              const photoUrl = testimonial.photo_url?.startsWith('http')
                ? testimonial.photo_url
                : getTestimonialPhoto(testimonial.author_first_name, testimonial.author_last_name);
              return (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className={`${t.card} border rounded-2xl p-6`}
                >
                  <Quote className="w-6 h-6 text-primary/40 mb-3" />
                  <p className={`${t.body} italic mb-4 leading-relaxed line-clamp-5`}>
                    "{testimonial.quote}"
                  </p>
                  <div className="flex items-center gap-3 mt-auto">
                    {photoUrl ? (
                      <img
                        src={photoUrl}
                        alt={authorName}
                        className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <p className={`font-semibold ${t.heading} text-sm`}>{authorName}</p>
                      {testimonial.school_integrated && (
                        <p className="text-xs text-primary font-medium">{testimonial.school_integrated}</p>
                      )}
                      {testimonial.role && (
                        <p className={`text-xs ${t.body}`}>{testimonial.role}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(section.items || []).map((item: any, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={`${t.card} border rounded-2xl p-6`}
              >
                <p className={`${t.body} italic mb-4 leading-relaxed`}>
                  "{item.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <div>
                    <p className={`font-semibold ${t.heading} text-sm`}>{item.author}</p>
                    {item.role && <p className={`text-xs ${t.body}`}>{item.role}</p>}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

// ─── Outcomes Section ─────────────────────────────────
const OutcomesSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6 max-w-3xl">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <motion.div
          {...fadeInUp}
          className={`${t.card} border rounded-2xl overflow-hidden`}
        >
          {items.map((item: any, i: number) => (
            <div
              key={i}
              className={`flex justify-between items-center px-6 py-4 ${
                i < items.length - 1 ? 'border-b border-border' : ''
              }`}
            >
              <span className={t.body}>{item.label}</span>
              <span className={`font-semibold ${t.heading}`}>{item.value}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// ─── Partners Section (Marquee) ───────────────────────
const PartnersSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);
  if (items.length === 0) return null;

  return (
    <section className={`py-12 md:py-16 overflow-hidden ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6 mb-8">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-2xl md:text-3xl font-serif font-bold ${t.heading} text-center`}
          >
            {section.title}
          </motion.h2>
        )}
      </div>
      <div className="flex animate-marquee-left" style={{ animationDuration: '30s' }}>
        {[...Array(3)].map((_, setIdx) => (
          <div key={setIdx} className="flex items-center gap-12 px-6">
            {items.map((item: any, i: number) => (
              <div key={i} className="flex-shrink-0">
                {item.logo_url ? (
                  <img
                    src={item.logo_url}
                    alt={item.name}
                    className="h-10 w-auto opacity-60 hover:opacity-100 transition-opacity"
                    loading="lazy"
                  />
                ) : (
                  <span className={`${t.body} font-medium whitespace-nowrap`}>
                    {item.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── FAQ Section ──────────────────────────────────────
const FAQSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6 max-w-3xl">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <motion.div {...fadeInUp}>
          <Accordion type="single" collapsible className="space-y-3">
            {items.map((item: any, i: number) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className={`${t.card} border rounded-xl px-6`}
              >
                <AccordionTrigger className={`text-left font-medium hover:no-underline ${t.heading}`}>
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className={t.body}>
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};

// ─── CTA Banner Section ───────────────────────────────
const CTABannerSection = ({ section, index }: SectionProps) => {
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6 text-center">
        <motion.div {...fadeInUp}>
          {section.title && (
            <h2 className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} mb-4`}>
              {section.title}
            </h2>
          )}
          {section.subtitle && (
            <p className={`text-lg ${t.body} mb-8 max-w-2xl mx-auto`}>
              {section.subtitle}
            </p>
          )}
          {section.cta_text && (
            <Button
              size="lg"
              className={`text-lg px-8 rounded-full ${index % 2 === 0 ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}`}
              onClick={() => {
                if (section.cta_url) {
                  window.location.href = section.cta_url;
                  return;
                }
                const target = section.cta_anchor || '#landing-form-bottom';
                document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {section.cta_text}
            </Button>
          )}
        </motion.div>
      </div>
    </section>
  );
};

// ─── Photo Gallery Section ────────────────────────────
const PhotoGallerySection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);
  const [current, setCurrent] = useState(0);

  if (items.length === 0) return null;

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)} overflow-hidden`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-4`}
          >
            {section.title}
          </motion.h2>
        )}
        {section.subtitle && (
          <motion.p {...fadeInUp} className={`${t.body} text-center mb-10 max-w-2xl mx-auto`}>
            {section.subtitle}
          </motion.p>
        )}
        <motion.div {...fadeInUp} className="relative">
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {items.map((item: any, i: number) => (
                <div key={i} className="w-full flex-shrink-0">
                  <img
                    src={resolveAsset(item.image_url)}
                    alt={item.alt || ''}
                    className="w-full h-64 md:h-96 object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
          {items.length > 1 && (
            <>
              <button
                onClick={() => setCurrent((c) => (c - 1 + items.length) % items.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="h-5 w-5 text-gray-800" />
              </button>
              <button
                onClick={() => setCurrent((c) => (c + 1) % items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                aria-label="Photo suivante"
              >
                <ChevronRight className="h-5 w-5 text-gray-800" />
              </button>
              <div className="flex justify-center gap-2 mt-4">
                {items.map((_: any, i: number) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`w-2.5 h-2.5 rounded-full transition-all ${i === current ? 'bg-primary w-6' : 'bg-gray-300'}`}
                    aria-label={`Photo ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
};

// ─── Logos Grid Section ───────────────────────────────
const LogosGridSection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);

  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6">
        {section.title && (
          <motion.h2
            {...fadeInUp}
            className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} text-center mb-12`}
          >
            {section.title}
          </motion.h2>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {items.map((item: any, i: number) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`${t.card} border rounded-2xl p-6 flex flex-col items-center text-center hover:border-primary/40 transition-colors`}
            >
              {item.logo_url && (
                <img
                  src={resolveAsset(item.logo_url)}
                  alt={item.name}
                  className="h-16 w-auto object-contain mb-4"
                  loading="lazy"
                />
              )}
              <h3 className={`font-serif font-semibold ${t.cardHeading} text-base`}>{item.name}</h3>
              {item.subtitle && (
                <p className={`${t.cardBody} text-xs mt-1`}>{item.subtitle}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─── Quote Banner Section ─────────────────────────────
const QuoteBannerSection = ({ section }: SectionProps) => {
  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      {section.background_image && (
        <img
          src={resolveAsset(section.background_image)}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-black/70" />
      <div className="container mx-auto px-6 relative z-10 text-center">
        <motion.div {...fadeInUp}>
          <Quote className="h-10 w-10 text-white/40 mx-auto mb-6" />
          <blockquote className="text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-white leading-snug max-w-4xl mx-auto">
            {section.quote}
          </blockquote>
          {section.author && (
            <p className="text-white/60 mt-6 text-lg">{section.author}</p>
          )}
        </motion.div>
      </div>
    </section>
  );
};

// ─── Scarcity Banner Section ──────────────────────────
const ScarcityBannerSection = ({ section }: SectionProps) => {
  const items = section.items || [];
  return (
    <section className="py-6 md:py-8 bg-primary text-primary-foreground">
      <div className="container mx-auto px-6">
        <motion.div {...fadeInUp} className="flex flex-wrap justify-center gap-6 md:gap-10">
          {items.map((item: any, i: number) => (
            <div key={i} className="flex items-center gap-2 text-center">
              {i > 0 && (
                <span className="hidden md:inline text-primary-foreground/40 text-xl mr-2">·</span>
              )}
              <span className="text-2xl md:text-3xl font-bold">{item.value}</span>
              <span className="text-sm md:text-base opacity-80">{item.label}</span>
            </div>
          ))}
        </motion.div>
        {section.text && (
          <motion.p {...fadeInUp} className="text-center text-sm opacity-70 mt-4">
            {section.text}
          </motion.p>
        )}
      </div>
    </section>
  );
};

// ─── Checklist Identity Section ───────────────────────
const ChecklistIdentitySection = ({ section, index }: SectionProps) => {
  const items = section.items || [];
  const t = getLightTextClasses(index);
  return (
    <section className={`py-16 md:py-24 ${getSectionBg(index)}`}>
      <div className="container mx-auto px-6 max-w-3xl">
        <motion.div {...fadeInUp}>
          {section.title && (
            <h2 className={`text-3xl md:text-4xl font-serif font-bold ${t.heading} mb-4`}>
              {section.title}
            </h2>
          )}
          {section.subtitle && (
            <p className={`${t.body} mb-8 text-lg`}>{section.subtitle}</p>
          )}
          <ul className="space-y-4">
            {items.map((item: any, i: number) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className={`flex items-start gap-3 text-base ${t.body}`}
              >
                <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                {item.text}
              </motion.li>
            ))}
          </ul>
          {section.cta_text && (
            <div className="mt-8">
              <Button
                size="lg"
                className="rounded-full"
                onClick={() => {
                  const target = section.cta_anchor || '#landing-form-bottom';
                  document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {section.cta_text}
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

// ─── Section Router ───────────────────────────────────
const sectionComponents: Record<string, React.FC<SectionProps>> = {
  text_image: TextImageSection,
  features: FeaturesSection,
  stats: StatsSection,
  team: TeamSection,
  testimonials: TestimonialsSection,
  outcomes: OutcomesSection,
  partners: PartnersSection,
  faq: FAQSection,
  cta_banner: CTABannerSection,
  photo_gallery: PhotoGallerySection,
  logos_grid: LogosGridSection,
  quote_banner: QuoteBannerSection,
  scarcity_banner: ScarcityBannerSection,
  checklist_identity: ChecklistIdentitySection,
};

interface LandingSectionsProps {
  sections: any[];
}

const LandingSections = ({ sections }: LandingSectionsProps) => {
  if (!sections || sections.length === 0) return null;

  return (
    <>
      {sections.map((section, index) => {
        const Component = sectionComponents[section.type];
        if (!Component) return null;
        return <Component key={index} section={section} index={index} />;
      })}
    </>
  );
};

export default LandingSections;
