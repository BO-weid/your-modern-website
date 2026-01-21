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
    { angle: -90, textPosition: 'top' as const },
    { angle: 0, textPosition: 'right' as const },
    { angle: 90, textPosition: 'bottom' as const },
    { angle: 180, textPosition: 'left' as const },
  ];

  return (
    <div className="relative bg-navy-deep rounded-3xl py-16 md:py-20">
      <div className="container mx-auto px-6">
        {/* Layout with circle and text panel side by side */}
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12">
          
          {/* Circular layout - left side */}
          <div className="relative w-80 h-80 md:w-96 md:h-96 flex-shrink-0">
            {/* Outer orbit ring */}
            <div className="absolute inset-0 rounded-full border border-white/10" />
            
            {/* Inner circle with logo */}
            <motion.div 
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 md:w-32 md:h-32 rounded-full border border-white/15 bg-navy-deep flex items-center justify-center z-10"
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <img 
                src={logoWeidWhite} 
                alt="WeiD" 
                className="w-16 md:w-20 h-auto opacity-80"
              />
            </motion.div>

            {/* Orbital items */}
            {cards.slice(0, 4).map((card, index) => {
              const Icon = card.icon;
              const position = positions[index];
              const isHovered = hoveredIndex === index;
              
              // Calculate position on orbit
              const radius = 42;
              const angleRad = (position.angle * Math.PI) / 180;
              const x = 50 + radius * Math.cos(angleRad);
              const y = 50 + radius * Math.sin(angleRad);

              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
                  className="absolute z-20"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {/* Icon button */}
                  <motion.div
                    animate={{
                      scale: isHovered ? 1.1 : 1,
                      backgroundColor: isHovered ? 'hsl(var(--primary))' : 'hsl(220 30% 25%)',
                    }}
                    transition={{ duration: 0.25 }}
                    className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center cursor-pointer border border-white/20 shadow-lg mx-auto"
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6 text-white/90" strokeWidth={1.5} />
                  </motion.div>
                  
                  {/* Title below icon */}
                  <motion.p
                    className="text-white/90 font-serif text-xs md:text-sm text-center mt-2 whitespace-nowrap font-medium"
                    animate={{
                      opacity: isHovered ? 1 : 0.7,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    {card.title}
                  </motion.p>
                </motion.div>
              );
            })}
          </div>

          {/* Text panel - right side (fixed position, not floating) */}
          <div className="w-full lg:w-96 min-h-[200px]">
            <AnimatePresence mode="wait">
              {hoveredIndex !== null ? (
                <motion.div
                  key={hoveredIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {(() => {
                      const Icon = cards[hoveredIndex].icon;
                      return (
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
                        </div>
                      );
                    })()}
                    <h3 className="text-lg font-serif font-semibold text-white">
                      {cards[hoveredIndex].title}
                    </h3>
                  </div>
                  <div className="text-white/75 text-sm leading-relaxed space-y-3 [&_ul]:space-y-1.5 [&_ul]:pl-4 [&_li]:text-white/70 [&_li]:text-sm">
                    {cards[hoveredIndex].content}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center h-full"
                >
                  <p className="text-white/40 text-sm text-center italic">
                    Survolez un élément pour en savoir plus
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
