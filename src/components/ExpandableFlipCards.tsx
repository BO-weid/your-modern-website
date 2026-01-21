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
      {/* Cards Grid */}
      <div className="flex flex-wrap justify-center gap-4 md:gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isHovered = hoveredIndex === index;
          const hasHover = hoveredIndex !== null;
          const isOther = hasHover && !isHovered;

          return (
            <motion.div
              key={card.title}
              layout
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={isInView ? { 
                opacity: 1, 
                y: 0, 
                scale: 1,
              } : {}}
              transition={{ 
                delay: index * 0.15,
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
                layout: { duration: 0.4, ease: "easeInOut" }
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className={`
                cursor-pointer relative transition-all duration-300
                ${isHovered 
                  ? 'w-full md:w-[55%] order-first z-20' 
                  : isOther 
                    ? 'w-[calc(50%-0.5rem)] md:w-[14%] opacity-70' 
                    : 'w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-1.125rem)]'
                }
              `}
            >
              <motion.div
                layout
                className={`
                  glass-card rounded-2xl overflow-hidden transition-all duration-300
                  ${isHovered 
                    ? 'min-h-[380px] md:min-h-[320px] shadow-2xl shadow-primary/10' 
                    : isOther 
                      ? 'h-[100px] md:h-[140px]' 
                      : 'h-[260px] md:h-[300px]'
                  }
                `}
              >
                <AnimatePresence mode="wait">
                  {isHovered ? (
                    // Expanded state - show content
                    <motion.div
                      key="expanded"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="p-6 md:p-8 h-full"
                    >
                      <div className="flex items-center gap-4 mb-6">
                        <motion.div 
                          initial={{ scale: 0.8, rotate: -10 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                          className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0"
                        >
                          <Icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                        </motion.div>
                        <motion.h3 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 }}
                          className="text-xl md:text-2xl font-serif font-semibold text-foreground"
                        >
                          {card.title}
                        </motion.h3>
                      </div>
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-foreground/80 text-sm md:text-base leading-relaxed space-y-3 max-h-[240px] overflow-y-auto pr-2 scrollbar-thin"
                      >
                        {card.content}
                      </motion.div>
                    </motion.div>
                  ) : (
                    // Collapsed state - show title only
                    <motion.div
                      key="collapsed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-5 md:p-6 h-full flex flex-col items-center justify-center text-center"
                    >
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className={`
                          rounded-xl bg-primary/10 flex items-center justify-center
                          ${isOther ? 'w-8 h-8 md:w-10 md:h-10 mb-2' : 'w-12 h-12 md:w-14 md:h-14 mb-4'}
                        `}
                      >
                        <Icon className={`text-primary ${isOther ? 'w-4 h-4 md:w-5 md:h-5' : 'w-6 h-6 md:w-7 md:h-7'}`} />
                      </motion.div>
                      <h3 className={`
                        font-serif font-semibold text-foreground transition-all duration-300
                        ${isOther ? 'text-[10px] md:text-xs leading-tight' : 'text-base md:text-lg'}
                      `}>
                        {card.title}
                      </h3>
                      {!isOther && !hasHover && (
                        <motion.p 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 + index * 0.1 }}
                          className="text-foreground/40 text-xs md:text-sm mt-3"
                        >
                          Survolez pour découvrir
                        </motion.p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
