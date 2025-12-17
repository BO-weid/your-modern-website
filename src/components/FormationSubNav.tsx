import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface SubNavItem {
  label: string;
  href: string;
  isDropdown?: boolean;
  dropdownItems?: { label: string; href: string }[];
}

interface FormationSubNavProps {
  title: string;
  backLink: string;
  items: SubNavItem[];
}

export const FormationSubNav = ({ title, backLink, items }: FormationSubNavProps) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const location = useLocation();

  const isActive = (href: string) => location.pathname === href;

  return (
    <div className="bg-background/95 backdrop-blur-xl border-b border-border sticky top-[72px] z-40">
      <div className="container mx-auto px-6">
        {/* Title row */}
        <div className="flex items-center gap-4 py-3 border-b border-border/50">
          <Link 
            to={backLink} 
            className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <span className="text-sm font-semibold uppercase tracking-wider text-foreground">
            {title}
          </span>
        </div>
        
        {/* Navigation row */}
        <nav className="flex items-center gap-1 py-2 overflow-x-auto scrollbar-hide">
          {items.map((item) => (
            <div 
              key={item.label}
              className="relative group"
              onMouseEnter={() => item.isDropdown && setActiveDropdown(item.label)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              {item.isDropdown ? (
                <>
                  <button 
                    className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                      activeDropdown === item.label 
                        ? 'text-primary bg-primary/10' 
                        : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                  </button>
                  
                  <AnimatePresence>
                    {activeDropdown === item.label && item.dropdownItems && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 z-50"
                      >
                        {/* Bridge element to prevent gap */}
                        <div className="h-2" />
                        <div className="bg-background rounded-xl shadow-xl border border-border p-2 min-w-[200px]">
                          {item.dropdownItems.map((dropdownItem) => (
                            <Link
                              key={dropdownItem.href}
                              to={dropdownItem.href}
                              className={`block px-4 py-2 text-sm rounded-lg transition-colors ${
                                isActive(dropdownItem.href)
                                  ? 'text-primary bg-primary/10 font-medium'
                                  : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                              }`}
                            >
                              {dropdownItem.label}
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <Link
                  to={item.href}
                  className={`block px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    isActive(item.href)
                      ? 'text-primary bg-primary/10'
                      : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                  }`}
                >
                  {item.label}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
};

// Pre-configured sub-navs for each formation
export const PrepaECGSubNav = () => (
  <FormationSubNav
    title="WeiD Prépa ECG"
    backLink="/#formations"
    items={[
      { label: 'Notre Prépa ECG', href: '/formations/prepa-ecg' },
      { 
        label: 'Nos Stages', 
        href: '/formations/prepa-ecg/stages',
        isDropdown: true,
        dropdownItems: [
          { label: 'Tous les stages', href: '/formations/prepa-ecg/stages' },
          { label: 'Stage Pré-rentrée', href: '/formations/prepa-ecg/stages/pre-rentree' },
          { label: 'WeiD Ascension', href: '/formations/prepa-ecg/stages/weid-ascension' },
          { label: 'Summer School', href: '/formations/prepa-ecg/stages/summer-school' },
        ]
      },
      { label: 'Nos résultats', href: '/formations/prepa-ecg/resultats' },
      { label: 'Nos professeurs', href: '/formations/prepa-ecg/professeurs' },
      { label: 'Classe Cube', href: '/formations/prepa-ecg/cube' },
      { 
        label: 'Autres', 
        href: '#',
        isDropdown: true,
        dropdownItems: [
          { label: 'Le système des Majeures', href: '/formations/prepa-ecg/majeures' },
        ]
      },
    ]}
  />
);

export const PrepaMPSISubNav = () => (
  <FormationSubNav
    title="WeiD Prépa MPSI"
    backLink="/#formations"
    items={[
      { label: 'Notre Prépa MPSI', href: '/formations/prepa-mpsi' },
      { label: 'Équipe pédagogique', href: '/formations/prepa-mpsi/equipe' },
    ]}
  />
);

export const SchoolTalentsSubNav = () => (
  <FormationSubNav
    title="WeiD School Talents"
    backLink="/#formations"
    items={[
      { label: 'Présentation', href: '/formations/school-talents' },
      { label: 'Équipe pédagogique', href: '/formations/school-talents/equipe' },
    ]}
  />
);
