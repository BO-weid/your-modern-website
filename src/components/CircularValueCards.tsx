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

  // Positions for 4 items at exact circle edge (top, right, bottom, left)
  const positions = [
    { angle: -90 },  // Top
    { angle: 0 },    // Right
    { angle: 90 },   // Bottom
    { angle: 180 },  // Left
  ];

  return (
    <div className="relative bg-navy-deep rounded-3xl py-12 md:py-16">
      <div className="container mx-auto px-6">
        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center max-w-5xl mx-auto">
          
          {/* Circular layout - centered in its column */}
          <div className="flex justify-center">
            <div className="relative w-72 h-72 md:w-80 md:h-80">
              {/* Outer orbit ring */}
              <div className="absolute inset-0 rounded-full border border-white/15" />
              
              {/* Inner circle with logo - perfectly centered */}
              <motion.div 
                className="absolute inset-0 m-auto w-24 h-24 md:w-28 md:h-28 rounded-full border border-white/20 bg-navy-deep flex items-center justify-center z-10"
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <img 
                  src={logoWeidWhite} 
                  alt="WeiD" 
                  className="w-14 md:w-16 h-auto opacity-85"
                />
              </motion.div>

              {/* Orbital items - positioned exactly on the circle edge */}
              {cards.slice(0, 4).map((card, index) => {
                const Icon = card.icon;
                const position = positions[index];
                const isHovered = hoveredIndex === index;
                
                // Position exactly at 50% radius (on the circle edge)
                const radius = 50;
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
                    className="absolute z-20 flex flex-col items-center cursor-pointer"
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
                        scale: isHovered ? 1.15 : 1,
                        backgroundColor: isHovered ? 'hsl(var(--primary))' : 'hsl(220 25% 22%)',
                      }}
                      transition={{ duration: 0.2 }}
                      className="w-11 h-11 md:w-12 md:h-12 rounded-full flex items-center justify-center border border-white/25 shadow-lg"
                    >
                      <Icon className="w-5 h-5 text-white/90" strokeWidth={1.5} />
                    </motion.div>
                    
                    {/* Title */}
                    <motion.p
                      className="text-white/80 font-serif text-xs text-center mt-2 whitespace-nowrap font-medium max-w-[100px]"
                      animate={{ color: isHovered ? 'hsl(var(--primary))' : 'rgba(255,255,255,0.8)' }}
                      transition={{ duration: 0.2 }}
                    >
                      {card.title}
                    </motion.p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Text panel - right column */}
          <div className="min-h-[180px] flex items-start">
            <AnimatePresence mode="wait">
              {hoveredIndex !== null ? (
                <motion.div
                  key={hoveredIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {(() => {
                      const Icon = cards[hoveredIndex].icon;
                      return (
                        <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-primary" strokeWidth={1.5} />
                        </div>
                      );
                    })()}
                    <h3 className="text-lg font-serif font-semibold text-white">
                      {cards[hoveredIndex].title}
                    </h3>
                  </div>
                  <div className="text-white/70 text-sm leading-relaxed space-y-3 [&_ul]:space-y-1.5 [&_ul]:pl-4 [&_ul]:list-disc [&_li]:text-white/65 [&_li]:text-sm">
                    {cards[hoveredIndex].content}
                  </div>
                </motion.div>
              ) : (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-white/35 text-sm italic"
                >
                  Survolez un élément pour en savoir plus
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
