import { ChevronDown, ChevronLeft } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (href: string) => location.pathname === href;

  return (
    <motion.div 
      initial={{ y: -10, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`border-b border-border sticky top-[calc(var(--jpo-banner-offset,0px)+var(--navbar-height,72px))] z-30 transition-all duration-300 bg-background ${
        isScrolled ? 'shadow-md' : ''
      }`}
    >
      <div className="container mx-auto px-4 md:px-6">
        {/* Navigation row with horizontal scroll on mobile */}
        <nav className="flex items-center gap-1 py-3 overflow-x-auto scrollbar-hide">
          <Link
            to={backLink}
            className="flex-shrink-0 flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mr-2 md:mr-4"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          
          {items.map((item, index) => {
            const active = item.isDropdown
              ? item.dropdownItems?.some((d) => isActive(d.href))
              : isActive(item.href);

            if (item.isDropdown) {
              return (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className="flex-shrink-0"
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                          active
                            ? 'text-primary bg-primary/10'
                            : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                        }`}
                      >
                        {item.label}
                        <ChevronDown className="w-4 h-4" />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      align="start"
                      sideOffset={8}
                      className="z-[100] min-w-[220px]"
                    >
                      {item.dropdownItems?.map((dropdownItem) => (
                        <DropdownMenuItem key={dropdownItem.href} asChild>
                          <Link
                            to={dropdownItem.href}
                            className={`w-full ${
                              isActive(dropdownItem.href)
                                ? 'text-primary font-medium'
                                : 'text-foreground/80'
                            }`}
                          >
                            {dropdownItem.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </motion.div>
              );
            }

            return (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.2 }}
                className="flex-shrink-0"
              >
                <Link
                  to={item.href}
                  className={`block px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                    active
                      ? 'text-primary bg-primary/10'
                      : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
                  }`}
                >
                  {item.label}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </div>
    </motion.div>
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
      { label: 'Classe Khûbe', href: '/formations/prepa-ecg/khube' },
      { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
      { 
        label: 'Autres', 
        href: '#',
        isDropdown: true,
        dropdownItems: [
          { label: 'Le système des Majeures', href: '/formations/prepa-ecg/majeures' },
          { label: 'Boursiers', href: '/boursiers?program=ecg' },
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
      { label: 'Objectifs & Écoles', href: '/formations/prepa-mpsi/objectifs' },
      { label: 'Programme', href: '/formations/prepa-mpsi/programme' },
      { label: 'Nos professeurs', href: '/formations/prepa-mpsi/professeurs' },
      { label: 'Admission', href: '/formations/prepa-mpsi/admission' },
      { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
      { label: 'Boursiers', href: '/boursiers?program=mpsi' },
    ]}
  />
);

export const SchoolTalentsSubNav = () => (
  <FormationSubNav
    title="WeiD School Talents"
    backLink="/#formations"
    items={[
      { label: 'Présentation', href: '/formations/school-talents' },
      { label: 'Notre Philosophie', href: '/formations/school-talents/philosophie' },
      { label: 'Les Cours', href: '/formations/school-talents/cours' },
      { label: 'Équipe pédagogique', href: '/formations/school-talents/equipe' },
      { label: 'Témoignages', href: '/formations/school-talents/temoignages' },
      { label: 'Admission', href: '/formations/school-talents/admission' },
      { label: 'Boursiers', href: '/boursiers?program=talents' },
    ]}
  />
);
