import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Euro, Clock, MapPin, GraduationCap } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

import preRentreeImg from '@/assets/travail/cours-tableau-weid.jpg';
import mathsAppImg from '@/assets/mathematiques-tableau-vert.jpg';
import ascensionImg from '@/assets/concours-blanc-weid.jpg';
import suiviAnnuelImg from '@/assets/travail/coaching-individuel-2.jpg';
import summerCampImg from '@/assets/summer-camp/tennisman.png';
import fallbackImg from '@/assets/travail/groupe-travail-documents.jpg';

type Stage = Tables<'stages'>;

const SLUG_TO_IMAGE: Record<string, string> = {
  'pre-rentree': preRentreeImg,
  'maths-appliquees-2a': mathsAppImg,
  'weid-ascension': ascensionImg,
  'suivi-annuel': suiviAnnuelImg,
  'summer-camp': summerCampImg,
};

const SLUG_TO_AUDIENCE: Record<string, string> = {
  'pre-rentree': 'Terminale → Prépa ECG',
  'maths-appliquees-2a': 'Prépa ECG · 1ʳᵉ → 2ᵉ année',
  'weid-ascension': '2ᵉ année & khûbes',
  'suivi-annuel': 'Lycéens · Première & Terminale',
  'summer-camp': 'Terminale → Prépa',
};

const getAudience = (stage: Stage): string => {
  const fromMap = SLUG_TO_AUDIENCE[stage.slug];
  if (fromMap) return fromMap;
  if (stage.target_audience) {
    return stage.target_audience.split(/[\.\n]/)[0].slice(0, 90);
  }
  return 'Tous niveaux';
};

const getImage = (stage: Stage): string => {
  if (stage.image_url) return stage.image_url;
  return SLUG_TO_IMAGE[stage.slug] || fallbackImg;
};

interface StageCardProps {
  stage: Stage;
  index?: number;
  basePath?: string;
}

export const StageCard = ({ stage, index = 0, basePath = '/formations/prepa-ecg/stages' }: StageCardProps) => {
  const image = getImage(stage);
  const audience = getAudience(stage);
  const priceLabel = stage.price_on_request
    ? 'Sur demande'
    : stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : 'À définir');

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08 }}
      className="h-full"
    >
      <Link to={`${basePath}/${stage.slug}`} className="block h-full">
        <article className="group h-full flex flex-col overflow-hidden rounded-2xl bg-navy-deep shadow-xl border border-navy-deep/50 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300">
          {/* Image bandeau */}
          <div className="relative aspect-[16/10] overflow-hidden bg-navy-deep/60">
            <img
              src={image}
              alt={stage.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-navy-deep/10 to-transparent" />

            {/* Badge public */}
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-md">
                <GraduationCap className="w-3.5 h-3.5" />
                {audience}
              </span>
            </div>
          </div>

          {/* Contenu */}
          <div className="flex flex-col flex-1 p-7">
            <h3 className="text-2xl font-serif font-bold text-white mb-1.5 group-hover:text-primary transition-colors">
              {stage.title}
            </h3>

            {stage.subtitle && (
              <p className="text-primary font-medium mb-4">{stage.subtitle}</p>
            )}

            <p className="text-white/70 mb-6 line-clamp-3 flex-1">
              {stage.description}
            </p>

            <div className="space-y-2 mb-6 text-sm">
              <div className="flex items-center gap-2 text-white/80">
                <Euro className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{priceLabel}</span>
              </div>
              {stage.duration && (
                <div className="flex items-center gap-2 text-white/80">
                  <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{stage.duration}</span>
                </div>
              )}
              {stage.dates_text && (
                <div className="flex items-center gap-2 text-white/80">
                  <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{stage.dates_text}</span>
                </div>
              )}
              {stage.location && (
                <div className="flex items-center gap-2 text-white/80">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate">{stage.location}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 text-primary font-semibold mt-auto">
              En savoir plus
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
};
