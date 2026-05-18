import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface InfoBannerCompactProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

export const InfoBannerCompact = ({
  icon: Icon,
  title,
  description,
  className = '',
}: InfoBannerCompactProps) => {
  return (
    <section className={`py-6 ${className}`}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto rounded-2xl border border-primary/40 bg-primary/10 px-6 py-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left"
        >
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-primary font-semibold text-base md:text-lg">{title}</p>
            <p className="text-foreground/80 text-sm md:text-base">{description}</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default InfoBannerCompact;
