import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Download, FileText } from 'lucide-react';

interface BrochureCTAProps {
  /** 'inline' = small button, 'banner' = full-width band, 'card' = encart dédié */
  variant?: 'inline' | 'banner' | 'card';
  text?: string;
  program?: string;
}

const BrochureCTA = ({ variant = 'inline', text, program = 'prepa-scientifique' }: BrochureCTAProps) => {
  const href = `/brochure?program=${program}`;

  if (variant === 'banner') {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="py-10 bg-gradient-to-r from-primary to-primary/80"
      >
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-primary-foreground">
            <FileText className="w-8 h-8 flex-shrink-0" />
            <p className="text-sm sm:text-base font-medium leading-snug">
              {text || 'Retrouvez toutes les informations dans notre brochure détaillée'}
            </p>
          </div>
          <Link
            to={href}
            className="inline-flex items-center gap-2 bg-white text-primary px-6 py-3 rounded-full font-semibold hover:bg-white/90 transition-colors whitespace-nowrap shadow-md"
          >
            <Download className="w-4 h-4" />
            Télécharger la brochure
          </Link>
        </div>
      </motion.section>
    );
  }

  if (variant === 'card') {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="py-12"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto bg-navy-deep rounded-2xl p-8 md:p-10 text-center">
            <FileText className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl md:text-2xl font-serif font-bold text-white mb-3">
              Tout savoir sur WeiD Prépa Scientifique
            </h3>
            <p className="text-white/70 leading-relaxed mb-6 max-w-xl mx-auto text-sm md:text-base">
              {text || 'Toutes les informations détaillées sur nos programmes, nos professeurs et nos résultats se retrouvent dans notre brochure. Téléchargez-la pour tout savoir sur WeiD Prépa Scientifique.'}
            </p>
            <Link
              to={href}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-primary to-amber-500 text-primary-foreground px-8 py-4 rounded-full font-semibold hover:from-primary/90 hover:to-amber-500/90 transition-all shadow-lg"
            >
              <Download className="w-5 h-5" />
              Télécharger notre brochure complète
            </Link>
          </div>
        </div>
      </motion.section>
    );
  }

  // inline variant
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="flex justify-center py-6"
    >
      <Link
        to={href}
        className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold hover:bg-primary/90 transition-colors shadow-md"
      >
        <Download className="w-4 h-4" />
        {text || 'Télécharger la brochure'}
      </Link>
    </motion.div>
  );
};

export default BrochureCTA;
