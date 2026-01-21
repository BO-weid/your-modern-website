import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LucideIcon, ChevronDown } from 'lucide-react';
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

  // Circle dimensions for desktop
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

  // Target coordinates for the icon in text panel (centered on the 36px icon)
  // The text panel starts at containerSize + gap (approx 64px gap from grid)
  // Icon is 36px (w-9), positioned at start of text panel
  const textPanelGap = 64; // gap-16 = 64px
  const textPanelIconSize = 36;
  const endX = containerSize + textPanelGap + textPanelIconSize / 2; // Center of the target icon
  const endY = center - 65; // Aligned with title icon vertical position

  // Corner radius for rounded corners
  const cornerRadius = 12;

  // Generate right-angle path with rounded corners from orbital icon to text panel icon
  const getConnectionPath = (index: number) => {
    const pos = positions[index];
    
    // All paths end at the same point: the text panel icon
    // Use right-angle segments with rounded corners (arcs)
    
    switch (index) {
      case 0: // North - go right, then down to target
        // Path: from icon → right → down to target
        const north_turnX = endX;
        const north_turnY = pos.y;
        return `M ${pos.x} ${pos.y} 
                L ${north_turnX - cornerRadius} ${pos.y}
                Q ${north_turnX} ${pos.y} ${north_turnX} ${pos.y + cornerRadius}
                L ${endX} ${endY}`;
      
      case 1: // East - go right, then up to target
        // Path: from icon → right → up to target
        const east_midX = pos.x + 40;
        return `M ${pos.x} ${pos.y} 
                L ${east_midX - cornerRadius} ${pos.y}
                Q ${east_midX} ${pos.y} ${east_midX} ${pos.y - cornerRadius}
                L ${east_midX} ${endY + cornerRadius}
                Q ${east_midX} ${endY} ${east_midX + cornerRadius} ${endY}
                L ${endX} ${endY}`;
      
      case 2: // South - go down, then right around bottom, then up, then right to target
        // Path: from icon → down → right → up → right to target
        const south_bottomY = pos.y + 50;
        const south_rightX = center + orbitRadius + 70;
        return `M ${pos.x} ${pos.y} 
                L ${pos.x} ${south_bottomY - cornerRadius}
                Q ${pos.x} ${south_bottomY} ${pos.x + cornerRadius} ${south_bottomY}
                L ${south_rightX - cornerRadius} ${south_bottomY}
                Q ${south_rightX} ${south_bottomY} ${south_rightX} ${south_bottomY - cornerRadius}
                L ${south_rightX} ${endY + cornerRadius}
                Q ${south_rightX} ${endY} ${south_rightX + cornerRadius} ${endY}
                L ${endX} ${endY}`;
      
      case 3: // West - go left, then up around top, then right to target
        // Path: from icon → left → up → right across top → down → right to target
        const west_leftX = pos.x - 50;
        const west_topY = center - orbitRadius - 60;
        const west_rightX = center + orbitRadius + 70;
        return `M ${pos.x} ${pos.y} 
                L ${west_leftX + cornerRadius} ${pos.y}
                Q ${west_leftX} ${pos.y} ${west_leftX} ${pos.y - cornerRadius}
                L ${west_leftX} ${west_topY + cornerRadius}
                Q ${west_leftX} ${west_topY} ${west_leftX + cornerRadius} ${west_topY}
                L ${west_rightX - cornerRadius} ${west_topY}
                Q ${west_rightX} ${west_topY} ${west_rightX} ${west_topY + cornerRadius}
                L ${west_rightX} ${endY + cornerRadius}
                Q ${west_rightX} ${endY} ${west_rightX + cornerRadius} ${endY}
                L ${endX} ${endY}`;
      
      default:
        return `M ${pos.x} ${pos.y} L ${endX} ${endY}`;
    }
  };

  // Mobile accordion toggle
  const handleMobileToggle = (index: number) => {
    setActiveIndex(activeIndex === index ? index : index);
  };

  return (
    <div className="relative bg-navy-deep rounded-3xl py-10 md:py-16">
      <div className="container mx-auto px-4 md:px-6">
        
        {/* Mobile Version - Accordion Cards */}
        <div className="lg:hidden space-y-3">
          {/* Header with logo */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full border border-white/20 bg-navy-deep flex items-center justify-center">
              <img src={logoWeidWhite} alt="WeiD" className="w-7 h-auto opacity-85" />
            </div>
            <span className="text-white/60 text-sm font-serif">Nos valeurs</span>
          </div>

          {/* Accordion cards */}
          {cards.slice(0, 4).map((card, index) => {
            const Icon = card.icon;
            const isActive = activeIndex === index;

            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <button
                  onClick={() => handleMobileToggle(index)}
                  className={`w-full text-left rounded-2xl transition-all duration-300 ${
                    isActive 
                      ? 'bg-primary/10 border-primary/30' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  } border p-4`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div 
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 ${
                          isActive ? 'bg-primary' : 'bg-white/10'
                        }`}
                      >
                        <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />
                      </div>
                      <span className={`font-serif font-medium transition-colors duration-300 ${
                        isActive ? 'text-primary' : 'text-white/90'
                      }`}>
                        {card.title}
                      </span>
                    </div>
                    <motion.div
                      animate={{ rotate: isActive ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown className={`w-5 h-5 transition-colors duration-300 ${
                        isActive ? 'text-primary' : 'text-white/50'
                      }`} />
                    </motion.div>
                  </div>
                </button>

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 pb-2 px-2">
                        <div className="text-white/70 text-sm leading-relaxed space-y-3 [&_ul]:space-y-1.5 [&_ul]:pl-4 [&_ul]:list-disc [&_li]:text-white/65 [&_li]:text-sm">
                          {card.content}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Desktop Version - Circular Layout */}
        <div className="hidden lg:grid grid-cols-2 gap-16 items-center max-w-5xl mx-auto">
          {/* Circular layout */}
          <div className="flex justify-center">
            <div 
              className="relative"
              style={{ width: containerSize, height: containerSize }}
            >
              {/* Outer orbit ring */}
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

              {/* Connection path SVG - extended viewBox to contain all paths */}
              <svg 
                className="absolute pointer-events-none"
                style={{ 
                  width: containerSize + 180, 
                  height: containerSize + 140,
                  top: -70,
                  left: -60,
                  zIndex: 5 
                }}
                viewBox={`-60 -70 ${containerSize + 180} ${containerSize + 140}`}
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
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.8 }}
                      exit={{ pathLength: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    />
                  )}
                </AnimatePresence>
              </svg>

              {/* Orbital items at N, E, S, W */}
              {cards.slice(0, 4).map((card, index) => {
                const Icon = card.icon;
                const pos = positions[index];
                const isActive = activeIndex === index;

                const getTitleStyle = () => {
                  switch (index) {
                    case 0:
                      return { bottom: iconSize + 12, left: '50%', transform: 'translateX(-50%)' };
                    case 1:
                      return { top: '50%', left: iconSize + 12, transform: 'translateY(-50%)' };
                    case 2:
                      return { top: iconSize + 12, left: '50%', transform: 'translateX(-50%)' };
                    case 3:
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
