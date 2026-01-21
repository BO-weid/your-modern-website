import { useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { useRef } from 'react';

interface CardData {
  icon: LucideIcon;
  title: string;
  content: React.ReactNode;
}

interface ExpandableFlipCardsProps {
  cards: CardData[];
}

export const ExpandableFlipCards = ({ cards }: ExpandableFlipCardsProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, margin: "-100px" });

  return (
    <div ref={containerRef} className="relative">
      {/* Cards Grid - Fixed positions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isHovered = hoveredIndex === index;
          const hasHover = hoveredIndex !== null;
          const isOther = hasHover && !isHovered;

          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { 
                opacity: isOther ? 0.5 : 1, 
                y: 0,
                scale: isHovered ? 1.02 : isOther ? 0.95 : 1,
              } : { opacity: 0, y: 40 }}
              transition={{ 
                delay: isInView && !hasHover ? index * 0.12 : 0,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer relative"
            >
              <motion.div
                animate={{
                  height: isHovered ? 'auto' : isOther ? 120 : 280,
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`
                  glass-card rounded-2xl overflow-hidden
                  ${isHovered ? 'shadow-2xl shadow-primary/10 ring-2 ring-primary/20' : ''}
                `}
                style={{ minHeight: isHovered ? 320 : undefined }}
              >
                {/* Card Content */}
                <div className="p-5 md:p-6 h-full">
                  {/* Header - Always visible */}
                  <div className={`
                    flex items-center gap-3 transition-all duration-300
                    ${isHovered ? 'mb-5' : isOther ? 'flex-col text-center' : 'flex-col text-center mb-4'}
                  `}>
                    <motion.div 
                      animate={{ 
                        scale: isHovered ? 1 : 1,
                        width: isOther ? 32 : isHovered ? 48 : 48,
                        height: isOther ? 32 : isHovered ? 48 : 48,
                      }}
                      transition={{ duration: 0.3 }}
                      className="rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"
                    >
                      <Icon className={`text-primary transition-all duration-300 ${
                        isOther ? 'w-4 h-4' : 'w-6 h-6'
                      }`} />
                    </motion.div>
                    <h3 className={`
                      font-serif font-semibold text-foreground transition-all duration-300
                      ${isOther ? 'text-xs leading-tight mt-2' : isHovered ? 'text-xl md:text-2xl' : 'text-base md:text-lg mt-3'}
                    `}>
                      {card.title}
                    </h3>
                  </div>

                  {/* Hint text - Only when not hovered and no other card is hovered */}
                  <AnimatePresence>
                    {!isHovered && !hasHover && (
                      <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-foreground/40 text-xs md:text-sm text-center mt-2"
                      >
                        Survolez pour découvrir
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Content - Only when hovered */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.25, delay: 0.1 }}
                        className="text-foreground/80 text-sm md:text-base leading-relaxed space-y-3 max-h-[220px] overflow-y-auto pr-2"
                      >
                        {card.content}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
