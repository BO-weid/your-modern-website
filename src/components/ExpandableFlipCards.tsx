import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, X } from 'lucide-react';

interface CardData {
  icon: LucideIcon;
  title: string;
  content: React.ReactNode;
}

interface ExpandableFlipCardsProps {
  cards: CardData[];
}

export const ExpandableFlipCards = ({ cards }: ExpandableFlipCardsProps) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleCardClick = (index: number) => {
    setSelectedIndex(selectedIndex === index ? null : index);
  };

  const handleClose = () => {
    setSelectedIndex(null);
  };

  return (
    <div className="relative">
      {/* Cards Grid */}
      <div className="flex flex-wrap justify-center gap-4 md:gap-6">
        {cards.map((card, index) => {
          const Icon = card.icon;
          const isSelected = selectedIndex === index;
          const hasSelection = selectedIndex !== null;
          const isOther = hasSelection && !isSelected;

          return (
            <motion.div
              key={card.title}
              layout
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ 
                delay: index * 0.1,
                layout: { duration: 0.4, ease: "easeInOut" }
              }}
              className={`
                cursor-pointer relative
                ${isSelected 
                  ? 'w-full md:w-[calc(100%-2rem)] order-first z-20' 
                  : isOther 
                    ? 'w-[calc(50%-0.5rem)] md:w-[140px] opacity-60 scale-95' 
                    : 'w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-1.125rem)]'
                }
              `}
              onClick={() => handleCardClick(index)}
            >
              <motion.div
                layout
                className={`
                  glass-card rounded-2xl overflow-hidden transition-all duration-300
                  ${isSelected 
                    ? 'min-h-[400px] md:min-h-[350px]' 
                    : isOther 
                      ? 'h-[120px] md:h-[140px]' 
                      : 'h-[280px] md:h-[320px]'
                  }
                `}
              >
                <AnimatePresence mode="wait">
                  {isSelected ? (
                    // Expanded state - show content
                    <motion.div
                      key="expanded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="p-6 md:p-8 h-full"
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
                          </div>
                          <h3 className="text-xl md:text-2xl font-serif font-semibold text-foreground">
                            {card.title}
                          </h3>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleClose();
                          }}
                          className="w-10 h-10 rounded-full bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center transition-colors"
                        >
                          <X className="w-5 h-5 text-foreground/60" />
                        </button>
                      </div>
                      <div className="text-foreground/80 text-sm md:text-base leading-relaxed space-y-4 max-h-[280px] overflow-y-auto pr-2">
                        {card.content}
                      </div>
                    </motion.div>
                  ) : (
                    // Collapsed state - show title only
                    <motion.div
                      key="collapsed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`
                        p-6 md:p-8 h-full flex flex-col items-center justify-center text-center
                        hover:bg-foreground/[0.02] transition-colors
                      `}
                    >
                      <div className={`
                        rounded-xl bg-primary/10 flex items-center justify-center mb-4
                        ${isOther ? 'w-10 h-10 mb-2' : 'w-14 h-14 md:w-16 md:h-16 mb-6'}
                      `}>
                        <Icon className={`text-primary ${isOther ? 'w-5 h-5' : 'w-7 h-7 md:w-8 md:h-8'}`} />
                      </div>
                      <h3 className={`
                        font-serif font-semibold text-foreground
                        ${isOther ? 'text-xs md:text-sm' : 'text-lg md:text-xl'}
                      `}>
                        {card.title}
                      </h3>
                      {!isOther && !hasSelection && (
                        <p className="text-foreground/50 text-sm mt-4">
                          Cliquez pour en savoir plus
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* Other cards row when one is selected */}
      {selectedIndex !== null && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center gap-3 mt-6"
        >
          {cards.map((card, index) => {
            if (index === selectedIndex) return null;
            const Icon = card.icon;
            
            return (
              <motion.button
                key={card.title}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardClick(index)}
                className="glass-card rounded-xl p-4 flex flex-col items-center gap-2 hover:bg-foreground/[0.02] transition-colors w-[100px] md:w-[120px]"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-medium text-foreground/70 text-center line-clamp-2">
                  {card.title}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};
