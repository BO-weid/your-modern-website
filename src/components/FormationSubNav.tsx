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
  highlighted?: boolean;
  hideOnSmallScreen?: boolean;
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

  const isActive = (href: string) => location.pathname === href || location.pathname + location.search === href;

  // Separate items that should be hidden on small screens
  const visibleItems = items.filter(item => !item.hideOnSmallScreen);
  const hiddenOnSmallItems = items.filter(item => item.hideOnSmallScreen);

  // Check if we have an "Autres" dropdown in the visible items
  const autresItemIndex = visibleItems.findIndex(item => item.label === 'Autres' && item.isDropdown);
  
  // Build the final items list with responsive behavior
  const buildResponsiveItems = () => {
    // On large screens, show all items including the hiddenOnSmallScreen ones
    // On small screens, merge hiddenOnSmallScreen items into "Autres" dropdown
    
    if (hiddenOnSmallItems.length === 0) {
      return { largeScreenItems: visibleItems, smallScreenItems: visibleItems };
    }

    // Large screen: insert highlighted items before "Autres"
    const largeScreenItems = [...items.filter(i => !i.isDropdown || i.label !== 'Autres')];
    const autresItem = items.find(i => i.label === 'Autres' && i.isDropdown);
    
    // Remove the "Autres" if it would be empty after moving items out
    const remainingAutresItems = autresItem?.dropdownItems?.filter(
      di => !hiddenOnSmallItems.some(hsi => hsi.href === di.href)
    );
    
    if (autresItem && remainingAutresItems && remainingAutresItems.length > 0) {
      largeScreenItems.push({
        ...autresItem,
        dropdownItems: remainingAutresItems
      });
    }

    // Small screen: keep original structure with items in "Autres"
    const smallScreenItems = visibleItems.map(item => {
      if (item.label === 'Autres' && item.isDropdown) {
        // Add the hidden items to the Autres dropdown
        const additionalItems = hiddenOnSmallItems.map(hi => ({
          label: hi.label,
          href: hi.href
        }));
        return {
          ...item,
          dropdownItems: [...additionalItems, ...(item.dropdownItems || [])]
        };
      }
      return item;
    });

    return { largeScreenItems, smallScreenItems };
  };

  const { largeScreenItems, smallScreenItems } = buildResponsiveItems();

  const renderItem = (item: SubNavItem, index: number, hideOnLarge = false, hideOnSmall = false) => {
    const active = item.isDropdown
      ? item.dropdownItems?.some((d) => isActive(d.href))
      : isActive(item.href);

    const baseClasses = hideOnLarge 
      ? 'hidden lg:hidden' 
      : hideOnSmall 
        ? 'hidden xl:flex' 
        : 'flex';

    if (item.isDropdown) {
      return (
        <motion.div
          key={`${item.label}-${hideOnSmall ? 'large' : 'small'}`}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.2 }}
          className={`flex-shrink-0 ${baseClasses}`}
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
        key={`${item.label}-${hideOnSmall ? 'large' : 'small'}`}
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.2 }}
        className={`flex-shrink-0 ${baseClasses}`}
      >
        <Link
          to={item.href}
          className={`block px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
            item.highlighted
              ? active
                ? 'text-primary bg-primary/10 font-semibold'
                : 'text-primary hover:text-primary/80 hover:bg-primary/5'
              : active
                ? 'text-primary bg-primary/10'
                : 'text-foreground/70 hover:text-primary hover:bg-primary/5'
          }`}
        >
          {item.label}
        </Link>
      </motion.div>
    );
  };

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
          
          {/* Small screen version - hiddenOnSmallScreen items go in Autres */}
          <div className="flex xl:hidden items-center gap-1">
            {smallScreenItems.map((item, index) => renderItem(item, index))}
          </div>

          {/* Large screen version - hiddenOnSmallScreen items shown directly */}
          <div className="hidden xl:flex items-center gap-1">
            {largeScreenItems.map((item, index) => renderItem(item, index))}
          </div>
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
          { label: 'Summer Camp', href: '/formations/prepa-ecg/stages/summer-camp' },
        ]
      },
      { label: 'Nos professeurs', href: '/formations/prepa-ecg/professeurs' },
      { label: 'Nos résultats', href: '/formations/prepa-ecg/resultats' },
      { label: 'Admission', href: '/formations/prepa-ecg/admission' },
      { label: 'La khûbe sur-mesure', href: '/formations/prepa-ecg/khube' },
      { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
      { label: 'Majeures', href: '/formations/prepa-ecg/majeures', highlighted: true, hideOnSmallScreen: true },
      { label: 'Boursiers', href: '/boursiers?program=ecg', highlighted: true, hideOnSmallScreen: true },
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

export const PrepaSciSubNav = () => (
  <FormationSubNav
    title="WeiD Prépa Scientifique"
    backLink="/#formations"
    items={[
      { label: 'Prépa Scientifique', href: '/formations/prepa-scientifique' },
      { label: 'Filière MPSI', href: '/formations/prepa-scientifique/mpsi' },
      { label: 'Filière PCSI', href: '/formations/prepa-scientifique/pcsi' },
      { label: 'Classe 5/2 MP', href: '/formations/prepa-scientifique/mp-52' },
      { label: 'Objectifs & Écoles', href: '/formations/prepa-scientifique/objectifs' },
      { label: 'Programme', href: '/formations/prepa-scientifique/programme' },
      { label: 'Nos professeurs', href: '/formations/prepa-scientifique/professeurs' },
      { label: 'Admission', href: '/formations/prepa-scientifique/admission' },
      { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
      { label: 'Candidatures 5/2', href: '/formations/prepa-scientifique#candidatures-52', highlighted: true },
      { label: 'Boursiers', href: '/boursiers?program=mpsi', highlighted: true },
    ]}
  />
);

export const SchoolTalentsSubNav = () => (
  <FormationSubNav
    title="WeiD School Talents"
    backLink="/#formations"
    items={[
      { label: 'Présentation', href: '/formations/weid-school-talents' },
      { label: 'Philosophie', href: '/formations/weid-school-talents/philosophie' },
      { label: 'Cursus', href: '/formations/weid-school-talents/cursus' },
      { label: 'Équipe pédagogique', href: '/formations/weid-school-talents/equipe' },
      { label: 'Témoignages', href: '/formations/weid-school-talents/temoignages' },
      { label: 'Admission', href: '/formations/weid-school-talents/admission' },
    ]}
  />
);
