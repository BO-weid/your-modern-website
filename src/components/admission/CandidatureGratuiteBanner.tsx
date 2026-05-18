import { motion } from 'framer-motion';
import { HandHeart, Sparkles } from 'lucide-react';

interface CandidatureGratuiteBannerProps {
  variant?: 'full' | 'compact';
  className?: string;
}

export const CandidatureGratuiteBanner = ({
  variant = 'compact',
  className = '',
}: CandidatureGratuiteBannerProps) => {
  if (variant === 'compact') {
    return (
      <section className={`py-8 ${className}`}>
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto rounded-2xl border border-primary/40 bg-primary/10 px-6 py-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left"
          >
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <HandHeart className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-primary font-semibold text-base md:text-lg">
                Candidature 100% gratuite
              </p>
              <p className="text-foreground/80 text-sm md:text-base">
                Parce que la rencontre d'un candidat (dossier + entretien) ne devrait jamais être lucrative.
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  return (
    <section className={`py-10 ${className}`}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto rounded-3xl border-2 border-primary/40 bg-gradient-to-br from-primary/15 via-primary/10 to-transparent p-8 md:p-10"
        >
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-7 h-7 text-primary" />
            </div>
            <div className="flex-1">
              <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-2">
                Engagement WeiD
              </span>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3">
                Une candidature <span className="text-primary">100% gratuite</span>
              </h2>
              <p className="text-foreground/80 leading-relaxed">
                Chez WeiD, depuis notre création, l'étude de votre dossier et un entretien
                de 45 minutes à 1 heure n'ont jamais été payants. Ce moment ne doit pas
                être lucratif : il est autant pour nous l'occasion d'évaluer un candidat
                que pour vous celle de vérifier si vous partagez nos valeurs et nos
                ambitions.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CandidatureGratuiteBanner;
