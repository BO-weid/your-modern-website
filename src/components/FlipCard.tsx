import { useState } from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface FlipCardProps {
  icon: LucideIcon;
  title: string;
  content: React.ReactNode;
  index?: number;
}

export const FlipCard = ({ icon: Icon, title, content, index = 0 }: FlipCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="perspective-1000 h-[400px] cursor-pointer"
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="relative w-full h-full preserve-3d transition-transform duration-500"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front of card */}
        <div 
          className="absolute inset-0 glass-card rounded-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
            <Icon className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-serif font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-foreground/50 text-sm mt-4">
            Survolez pour en savoir plus
          </p>
        </div>

        {/* Back of card */}
        <div 
          className="absolute inset-0 glass-card rounded-2xl p-6 overflow-y-auto backface-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
        >
          <h4 className="text-lg font-serif font-semibold text-primary mb-4 sticky top-0 bg-card/95 backdrop-blur-sm py-2">
            {title}
          </h4>
          <div className="text-foreground/80 text-sm leading-relaxed space-y-3">
            {content}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
