import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import logoWeidWhite from '@/assets/logo-weid-white.svg';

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

  // Positions for 4 items around a circle (top, right, bottom, left)
  const positions = [
    { angle: -90, label: 'top' },     // Top
    { angle: 0, label: 'right' },     // Right
    { angle: 90, label: 'bottom' },   // Bottom
    { angle: 180, label: 'left' },    // Left
  ];

  return (
    <div className="relative bg-navy-deep rounded-3xl py-16 md:py-24 overflow-hidden">
      {/* Content container */}
      <div className="container mx-auto px-6">
        {/* Central circle with logo and orbital items */}
        <div className="relative w-full max-w-3xl mx-auto aspect-square">
          {/* Outer orbit ring */}
          <div className="absolute inset-0 rounded-full border border-white/10" />
          
          {/* Inner circle with logo */}
          <motion.div 
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[35%] aspect-square rounded-full border border-white/20 bg-navy-deep flex items-center justify-center z-10"
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <img 
              src={logoWeidWhite} 
              alt="WeiD" 
              className="w-[70%] h-auto opacity-90"
            />
          </motion.div>

          {/* Orbital items */}
          {cards.slice(0, 4).map((card, index) => {
            const Icon = card.icon;
            const position = positions[index];
            const isHovered = hoveredIndex === index;
            
            // Calculate position on orbit (45% from center)
            const radius = 45; // percentage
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
                    scale: isHovered ? 1.15 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                  className={`
                    w-14 h-14 md:w-16 md:h-16 rounded-full bg-primary flex items-center justify-center 
                    cursor-pointer shadow-lg shadow-primary/30 transition-shadow duration-300
                    ${isHovered ? 'shadow-xl shadow-primary/50' : ''}
                  `}
                >
                  <Icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                </motion.div>
                
                {/* Title below icon */}
                <motion.p
                  className="text-white font-bold text-xs md:text-sm text-center mt-3 whitespace-nowrap uppercase tracking-wider"
                  animate={{
                    scale: isHovered ? 1.05 : 1,
                    color: isHovered ? 'hsl(var(--primary))' : 'white',
                  }}
                  transition={{ duration: 0.2 }}
                >
                  {card.title}
                </motion.p>
              </motion.div>
            );
          })}
        </div>

        {/* Expanded content panel */}
        <AnimatePresence mode="wait">
          {hoveredIndex !== null && (
            <motion.div
              key={hoveredIndex}
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 10, height: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="mt-8 md:mt-12 overflow-hidden"
            >
              <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 md:p-8 max-w-3xl mx-auto border border-white/10">
                <div className="flex items-center gap-4 mb-4">
                  {(() => {
                    const Icon = cards[hoveredIndex].icon;
                    return (
                      <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    );
                  })()}
                  <h3 className="text-xl md:text-2xl font-serif font-bold text-white">
                    {cards[hoveredIndex].title}
                  </h3>
                </div>
                <div className="text-white/80 text-sm md:text-base leading-relaxed space-y-3 [&_ul]:space-y-1 [&_li]:text-white/70">
                  {cards[hoveredIndex].content}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hint when nothing is hovered */}
        <AnimatePresence>
          {hoveredIndex === null && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-white/40 text-sm text-center mt-8 md:mt-12"
            >
              Survolez un élément pour en savoir plus
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
