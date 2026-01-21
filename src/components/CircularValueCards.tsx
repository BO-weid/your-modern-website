import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import logoWeidWhite from '@/assets/weid-logo-white.svg';

interface CardData {
  icon: LucideIcon;
  title: string;
  content: React.ReactNode;
}

interface CircularValueCardsProps {
  cards: CardData[];
}

export const CircularValueCards = ({ cards }: CircularValueCardsProps) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Positions for 4 items around a circle with text placement direction
  const positions = [
    { angle: -90, textPosition: 'top' as const },      // Top - text above
    { angle: 0, textPosition: 'right' as const },      // Right - text to the right
    { angle: 90, textPosition: 'bottom' as const },    // Bottom - text below
    { angle: 180, textPosition: 'left' as const },     // Left - text to the left
  ];

  return (
    <div className="relative bg-navy-deep rounded-3xl py-12 md:py-16 overflow-hidden">
      <div className="container mx-auto px-6">
        {/* Compact circular layout */}
        <div className="relative w-full max-w-lg mx-auto aspect-square">
          {/* Outer orbit ring - subtle */}
          <div className="absolute inset-4 rounded-full border border-white/10" />
          
          {/* Inner circle with logo - centered */}
          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[28%] aspect-square rounded-full border border-white/15 bg-navy-deep flex items-center justify-center z-10"
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <img 
              src={logoWeidWhite} 
              alt="WeiD" 
              className="w-[65%] h-auto opacity-80"
            />
          </motion.div>

          {/* Orbital items with inline text */}
          {cards.slice(0, 4).map((card, index) => {
            const Icon = card.icon;
            const position = positions[index];
            const isHovered = hoveredIndex === index;
            
            // Calculate position on orbit (38% from center for tighter layout)
            const radius = 38;
            const angleRad = (position.angle * Math.PI) / 180;
            const x = 50 + radius * Math.cos(angleRad);
            const y = 50 + radius * Math.sin(angleRad);

            // Determine text panel position based on location
            const getTextPanelStyles = () => {
              switch (position.textPosition) {
                case 'top':
                  return 'bottom-full left-1/2 -translate-x-1/2 mb-4 w-72';
                case 'bottom':
                  return 'top-full left-1/2 -translate-x-1/2 mt-4 w-72';
                case 'left':
                  return 'right-full top-1/2 -translate-y-1/2 mr-4 w-64';
                case 'right':
                  return 'left-full top-1/2 -translate-y-1/2 ml-4 w-64';
              }
            };

            return (
              <div
                key={card.title}
                className="absolute z-20"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
                  className="relative"
                >
                  {/* Icon button - muted colors */}
                  <motion.div
                    animate={{
                      scale: isHovered ? 1.1 : 1,
                      backgroundColor: isHovered ? 'hsl(var(--primary))' : 'hsl(220 30% 25%)',
                    }}
                    transition={{ duration: 0.25 }}
                    className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center cursor-pointer border border-white/20 shadow-lg"
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6 text-white/90" strokeWidth={1.5} />
                  </motion.div>
                  
                  {/* Title below/beside icon */}
                  <motion.p
                    className="text-white/90 font-serif text-xs md:text-sm text-center mt-2 whitespace-nowrap font-medium"
                    animate={{
                      opacity: isHovered ? 1 : 0.7,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    {card.title}
                  </motion.p>

                  {/* Inline text panel - appears next to the hovered item */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`absolute ${getTextPanelStyles()} z-30`}
                      >
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/15 shadow-xl">
                          <div className="text-white/80 text-xs md:text-sm leading-relaxed space-y-2 [&_ul]:space-y-1 [&_li]:text-white/70 [&_li]:text-xs">
                            {card.content}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Hint when nothing is hovered */}
        <AnimatePresence>
          {hoveredIndex === null && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-white/40 text-xs text-center mt-6"
            >
              Survolez un élément pour en savoir plus
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
