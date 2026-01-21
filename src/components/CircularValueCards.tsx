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
  // Default to first item (Notre état d'esprit) visible on load
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Circle dimensions
  const containerSize = 380;
  const orbitRadius = 130;
  const iconSize = 48;
  const centerLogoSize = 90;
  
  // Calculate center point
  const center = containerSize / 2;

  // Positions: North, East, South, West
  const positions = [
    { x: center, y: center - orbitRadius }, // North (top)
    { x: center + orbitRadius, y: center }, // East (right)
    { x: center, y: center + orbitRadius }, // South (bottom)
    { x: center - orbitRadius, y: center }, // West (left)
  ];

  // Target coordinates for the icon in text panel (relative to SVG viewBox)
  // The text panel icon is at the start of the right column
  const textPanelIconX = containerSize + 80; // Gap + some padding to reach the icon
  const textPanelIconY = center - 10; // Vertically centered with the icon

  // Generate curved path from icon to text panel icon (following the orbit)
  const getConnectionPath = (index: number) => {
    const pos = positions[index];
    const endX = textPanelIconX;
    const endY = textPanelIconY;
    
    // Different paths for each cardinal position
    switch (index) {
      case 0: // North - curve smoothly right to the icon
        return `M ${pos.x} ${pos.y} 
                C ${pos.x + 80} ${pos.y}, ${endX - 60} ${endY - 40}, ${endX} ${endY}`;
      case 1: // East - gentle curve to the icon
        return `M ${pos.x} ${pos.y} 
                C ${pos.x + 60} ${pos.y}, ${endX - 40} ${endY + 20}, ${endX} ${endY}`;
      case 2: // South - follow arc right then curve up to icon
        return `M ${pos.x} ${pos.y} 
                A ${orbitRadius} ${orbitRadius} 0 0 0 ${center + orbitRadius} ${center}
                C ${containerSize + 20} ${center}, ${endX - 30} ${endY + 30}, ${endX} ${endY}`;
      case 3: // West - follow arc up, then curve right to icon
        return `M ${pos.x} ${pos.y} 
                A ${orbitRadius} ${orbitRadius} 0 0 1 ${center} ${center - orbitRadius}
                C ${center + 80} ${center - orbitRadius}, ${endX - 60} ${endY - 30}, ${endX} ${endY}`;
      default:
        return `M ${pos.x} ${pos.y} L ${endX} ${endY}`;
    }
  };

  return (
    <div className="relative bg-navy-deep rounded-3xl py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center max-w-5xl mx-auto">
          
          {/* Circular layout */}
          <div className="flex justify-center">
            <div 
              className="relative"
              style={{ width: containerSize, height: containerSize }}
            >
              {/* Outer orbit ring - centered, passing through icons */}
              <div 
                className="absolute rounded-full border border-white/15"
                style={{
                  top: center - orbitRadius,
                  left: center - orbitRadius,
                  width: orbitRadius * 2,
                  height: orbitRadius * 2,
                }}
              />
              
              {/* Center logo */}
              <motion.div 
                className="absolute rounded-full border border-white/20 bg-navy-deep flex items-center justify-center z-10"
                style={{
                  top: center - centerLogoSize / 2,
                  left: center - centerLogoSize / 2,
                  width: centerLogoSize,
                  height: centerLogoSize,
                }}
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <img 
                  src={logoWeidWhite} 
                  alt="WeiD" 
                  className="w-12 h-auto opacity-85"
                />
              </motion.div>

              {/* Connection path SVG - curved line following the orbit */}
              <svg 
                className="absolute inset-0 pointer-events-none"
                style={{ width: containerSize + 120, height: containerSize, zIndex: 5 }}
                overflow="visible"
              >
                <AnimatePresence>
                  {activeIndex !== null && (
                    <motion.path
                      key={activeIndex}
                      d={getConnectionPath(activeIndex)}
                      fill="none"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.7 }}
                      exit={{ pathLength: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                  )}
                </AnimatePresence>
              </svg>

              {/* Orbital items at N, E, S, W */}
              {cards.slice(0, 4).map((card, index) => {
                const Icon = card.icon;
                const pos = positions[index];
                const isActive = activeIndex === index;

                // Title positioning based on cardinal direction
                const getTitleStyle = () => {
                  switch (index) {
                    case 0: // North - title above
                      return { bottom: iconSize + 12, left: '50%', transform: 'translateX(-50%)' };
                    case 1: // East - title to the right
                      return { top: '50%', left: iconSize + 12, transform: 'translateY(-50%)' };
                    case 2: // South - title below
                      return { top: iconSize + 12, left: '50%', transform: 'translateX(-50%)' };
                    case 3: // West - title to the left
                      return { top: '50%', right: iconSize + 12, transform: 'translateY(-50%)' };
                    default:
                      return {};
                  }
                };

                return (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + index * 0.1, duration: 0.4 }}
                    className="absolute z-20 flex items-center justify-center cursor-pointer"
                    style={{
                      top: pos.y - iconSize / 2,
                      left: pos.x - iconSize / 2,
                      width: iconSize,
                      height: iconSize,
                    }}
                    onMouseEnter={() => setActiveIndex(index)}
                  >
                    {/* Icon button */}
                    <motion.div
                      animate={{
                        scale: isActive ? 1.15 : 1,
                        backgroundColor: isActive ? 'hsl(var(--primary))' : 'hsl(220 20% 25%)',
                      }}
                      transition={{ duration: 0.2 }}
                      className="rounded-full flex items-center justify-center border border-white/20 shadow-lg"
                      style={{ width: iconSize, height: iconSize }}
                    >
                      <Icon className="w-5 h-5 text-white/90" strokeWidth={1.5} />
                    </motion.div>
                    
                    {/* Title positioned outside the orbit */}
                    <motion.p
                      className="text-white/80 font-serif text-xs text-center whitespace-nowrap font-medium absolute"
                      style={getTitleStyle()}
                      animate={{ color: isActive ? 'hsl(var(--primary))' : 'rgba(255,255,255,0.8)' }}
                      transition={{ duration: 0.2 }}
                    >
                      {card.title}
                    </motion.p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Text panel */}
          <div className="min-h-[180px] flex items-start">
            <AnimatePresence mode="wait">
              {activeIndex !== null && cards[activeIndex] ? (
                <motion.div
                  key={activeIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="w-full"
                >
                  <div className="flex items-center gap-3 mb-4">
                    {(() => {
                      const Icon = cards[activeIndex].icon;
                      return (
                        <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-4 h-4 text-primary" strokeWidth={1.5} />
                        </div>
                      );
                    })()}
                    <h3 className="text-lg font-serif font-semibold text-white">
                      {cards[activeIndex].title}
                    </h3>
                  </div>
                  <div className="text-white/70 text-sm leading-relaxed space-y-3 [&_ul]:space-y-1.5 [&_ul]:pl-4 [&_ul]:list-disc [&_li]:text-white/65 [&_li]:text-sm">
                    {cards[activeIndex].content}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
