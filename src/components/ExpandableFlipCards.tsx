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

  const hasHover = hoveredIndex !== null;

  return (
    <div ref={containerRef} className="relative">
      {/* Depth overlay when a card is hovered */}
      <AnimatePresence>
        {hasHover && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 -m-8 bg-gradient-to-b from-background/60 via-primary/5 to-background/60 backdrop-blur-[2px] rounded-3xl z-0 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Cards Grid - Fixed positions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 relative z-10">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isHovered = hoveredIndex === index;
          const isOther = hasHover && !isHovered;

          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { 
                opacity: isOther ? 0.3 : 1, 
                y: 0,
                scale: isOther ? 0.85 : 1,
                filter: isOther ? 'blur(2px)' : 'blur(0px)',
              } : { opacity: 0, y: 40 }}
              transition={{ 
                delay: isInView && !hasHover ? index * 0.12 : 0,
                duration: 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`cursor-pointer relative ${isHovered ? 'z-20 lg:col-span-2' : 'z-10'}`}
              style={{
                gridColumn: isHovered ? 'span 2' : 'span 1',
              }}
            >
              <motion.div
                animate={{
                  height: isHovered ? 'auto' : isOther ? 80 : 260,
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`
                  glass-card rounded-2xl overflow-hidden transition-shadow duration-300
                  ${isHovered ? 'shadow-2xl shadow-primary/20 ring-2 ring-primary/30' : 'shadow-lg'}
                `}
              >
                {/* Card Content */}
                <div className="p-5 md:p-6">
                  {/* Header - Always visible */}
                  <div className={`
                    flex items-center gap-3 transition-all duration-300
                    ${isHovered ? 'mb-5' : isOther ? 'flex-col text-center' : 'flex-col text-center mb-3'}
                  `}>
                    <motion.div 
                      animate={{ 
                        width: isOther ? 28 : isHovered ? 52 : 44,
                        height: isOther ? 28 : isHovered ? 52 : 44,
                      }}
                      transition={{ duration: 0.3 }}
                      className="rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"
                    >
                      <Icon className={`text-primary transition-all duration-300 ${
                        isOther ? 'w-3.5 h-3.5' : isHovered ? 'w-7 h-7' : 'w-5 h-5'
                      }`} />
                    </motion.div>
                    <h3 className={`
                      font-serif font-semibold text-foreground transition-all duration-300
                      ${isOther ? 'text-[10px] leading-tight mt-1' : isHovered ? 'text-xl md:text-2xl' : 'text-sm md:text-base mt-2'}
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
                        className="text-foreground/40 text-xs text-center mt-2"
                      >
                        Survolez pour découvrir
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Content - Only when hovered - Full height, no scroll */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.25, delay: 0.1 }}
                        className="text-foreground/80 text-sm md:text-base leading-relaxed space-y-3"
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
