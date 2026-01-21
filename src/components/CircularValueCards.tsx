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

  return (
    <div className="relative bg-navy-deep rounded-3xl py-12 md:py-16">
      <div className="container mx-auto px-6">
        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center max-w-5xl mx-auto">
          
          {/* Circular layout */}
          <div className="flex justify-center">
            <div className="relative" style={{ width: '320px', height: '320px' }}>
              {/* Outer orbit ring */}
              <div 
                className="absolute rounded-full border border-white/15"
                style={{ 
                  top: '24px', 
                  left: '24px', 
                  right: '24px', 
                  bottom: '24px' 
                }}
              />
              
              {/* Inner circle with logo - perfectly centered */}
              <motion.div 
                className="absolute rounded-full border border-white/20 bg-navy-deep flex items-center justify-center z-10"
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '100px',
                  height: '100px',
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <img 
                  src={logoWeidWhite} 
                  alt="WeiD" 
                  className="w-14 h-auto opacity-85"
                />
              </motion.div>

              {/* Top item */}
              <OrbitalItem
                card={cards[0]}
                index={0}
                isHovered={hoveredIndex === 0}
                onHover={setHoveredIndex}
                style={{ top: '0', left: '50%', transform: 'translateX(-50%)' }}
              />

              {/* Right item */}
              <OrbitalItem
                card={cards[1]}
                index={1}
                isHovered={hoveredIndex === 1}
                onHover={setHoveredIndex}
                style={{ top: '50%', right: '0', transform: 'translateY(-50%)' }}
              />

              {/* Bottom item */}
              <OrbitalItem
                card={cards[2]}
                index={2}
                isHovered={hoveredIndex === 2}
                onHover={setHoveredIndex}
                style={{ bottom: '0', left: '50%', transform: 'translateX(-50%)' }}
              />

              {/* Left item */}
              <OrbitalItem
                card={cards[3]}
                index={3}
                isHovered={hoveredIndex === 3}
                onHover={setHoveredIndex}
                style={{ top: '50%', left: '0', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          {/* Text panel - right column */}
          <div className="min-h-[180px] flex items-start">
            <AnimatePresence mode="wait">
              {hoveredIndex !== null && cards[hoveredIndex] ? (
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
                  key="placeholder"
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

// Separate component for orbital items
interface OrbitalItemProps {
  card: CardData;
  index: number;
  isHovered: boolean;
  onHover: (index: number | null) => void;
  style: React.CSSProperties;
}

const OrbitalItem = ({ card, index, isHovered, onHover, style }: OrbitalItemProps) => {
  const Icon = card.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
      className="absolute z-20 flex flex-col items-center cursor-pointer"
      style={style}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
    >
      {/* Icon button */}
      <motion.div
        animate={{
          scale: isHovered ? 1.15 : 1,
          backgroundColor: isHovered ? 'hsl(var(--primary))' : 'hsl(220 20% 25%)',
        }}
        transition={{ duration: 0.2 }}
        className="w-12 h-12 rounded-full flex items-center justify-center border border-white/20 shadow-lg"
      >
        <Icon className="w-5 h-5 text-white/90" strokeWidth={1.5} />
      </motion.div>
      
      {/* Title */}
      <motion.p
        className="text-white/80 font-serif text-xs text-center mt-2 whitespace-nowrap font-medium"
        animate={{ color: isHovered ? 'hsl(var(--primary))' : 'rgba(255,255,255,0.8)' }}
        transition={{ duration: 0.2 }}
      >
        {card.title}
      </motion.p>
    </motion.div>
  );
};
