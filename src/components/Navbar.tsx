import { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import logoColor from '@/assets/weid-logo-symbol-color.png';
import logoWhiteTransparent from '@/assets/weid-logo-symbol-transparent-white.png';


const formations = [
  {
    label: 'WeiD Prépa ECG',
    href: '/formations/prepa-ecg',
    description: 'Classe préparatoire aux Grandes Écoles de Commerce',
    subItems: [
      { label: 'Présentation', href: '/formations/prepa-ecg' },
      { label: 'Équipe pédagogique', href: '/formations/prepa-ecg/professeurs' },
      { label: 'Nos résultats', href: '/formations/prepa-ecg/resultats' },
      { label: 'FAQ', href: '/faq' },
    ],
    hasStages: true,
    hasCoursParticuliers: true
  },
  {
    label: 'WeiD Prépa Scientifique',
    href: '/formations/prepa-scientifique',
    description: 'Classes préparatoires MPSI/MP et PCSI/PSI-PC à effectifs réduits (28 élèves par classe)',
    subItems: [
      { label: 'Présentation', href: '/formations/prepa-scientifique' },
      { label: 'Équipe pédagogique', href: '/formations/prepa-scientifique/equipe' },
      { label: 'Programme', href: '/formations/prepa-scientifique/programme' },
      { label: 'Classe 5/2 MP', href: '/formations/prepa-scientifique/mp-52' },
    ]
  },
  {
    label: 'WeiD School Talents',
    href: '/formations/weid-school-talents',
    description: 'Bachelor pour artistes & sportifs de haut niveau',
    subItems: [
      { label: 'Présentation', href: '/formations/weid-school-talents' },
      { label: 'Équipe pédagogique', href: '/formations/weid-school-talents/equipe' },
    ]
  },
];

const quiSommesNous = [
  { label: 'Notre Histoire', href: '/notre-histoire' },
  { label: 'Notre vision pédagogique', href: '/vision-pedagogique' },
  { label: 'Le campus WeiD', href: '/campus' },
  { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
  { label: 'Les partenaires', href: '/partenaires' },
  { label: 'Galerie photo', href: '/galerie' },
];

const navItems = [
  { label: 'Témoignages', href: '/temoignages' },
  { label: 'Actualités', href: '/actualites' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export const Navbar = () => {
  const headerRef = useRef<HTMLElement | null>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpandedFormation, setMobileExpandedFormation] = useState<string | null>(null);

  useLayoutEffect(() => {
    const setOffset = () => {
      const height = headerRef.current?.offsetHeight ?? 72;
      document.documentElement.style.setProperty('--navbar-height', `${height}px`);
    };

    setOffset();
    window.addEventListener('resize', setOffset);

    return () => {
      window.removeEventListener('resize', setOffset);
      document.documentElement.style.removeProperty('--navbar-height');
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      ref={headerRef}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-[var(--jpo-banner-offset,0px)] left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-background/95 backdrop-blur-xl shadow-lg shadow-background/20' 
          : 'bg-gradient-to-b from-black/50 to-transparent'
      }`}
    >
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2 md:gap-3">
            <img 
              src={isScrolled ? logoWhiteTransparent : logoColor} 
              alt="WeiD" 
              className="h-8 w-8 md:h-10 md:w-10 transition-transform duration-300 group-hover:scale-110"
            />
            <span className="hidden md:inline text-xl md:text-2xl font-serif font-bold text-foreground transition-colors duration-300 group-hover:text-primary group-hover:drop-shadow-[0_0_12px_rgba(224,121,43,0.3)]">
              WeiD
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6">
            {/* Formations Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('formations')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="nav-link text-sm font-medium py-2 flex items-center gap-1">
                Nos formations
                <ChevronDown size={16} className={`transition-transform ${activeDropdown === 'formations' ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {activeDropdown === 'formations' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 pt-2"
                  >
                    <div className="bg-background rounded-xl shadow-xl border border-border p-4 min-w-[360px]">
                      {formations.map((formation) => (
                        <div key={formation.label} className="mb-4 last:mb-0">
                          <Link
                            to={formation.href}
                            className="flex items-center gap-2 font-semibold text-foreground hover:text-primary transition-colors mb-1"
                          >
                            {formation.label}
                          </Link>
                          <p className="text-xs text-muted-foreground mb-2">{formation.description}</p>
                          <div className="pl-3 border-l-2 border-primary/30 space-y-1">
                            {formation.subItems.map((subItem) => (
                              <Link
                                key={subItem.href}
                                to={subItem.href}
                                className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1"
                              >
                                {subItem.label}
                              </Link>
                            ))}
                            {formation.hasStages && (
                              <Link
                                to="/formations/prepa-ecg/stages"
                                className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1 mt-2 pt-2 border-t border-border/50"
                              >
                                Tous les stages
                              </Link>
                            )}
                            {formation.hasCoursParticuliers && (
                              <Link
                                to="/cours-particuliers"
                                className="flex items-center gap-2 text-sm font-semibold text-[#c87533] hover:text-[#c87533]/80 transition-colors py-1 mt-3 pt-3 border-t-2 border-[#c87533]/20"
                              >
                                Cours particuliers
                                <span className="text-[10px] uppercase tracking-wider bg-[#c87533] text-white px-1.5 py-0.5 rounded-full">
                                  Nouveau
                                </span>
                              </Link>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Qui sommes-nous Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('quiSommesNous')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="nav-link text-sm font-medium py-2 flex items-center gap-1">
                Qui sommes-nous ?
                <ChevronDown size={16} className={`transition-transform ${activeDropdown === 'quiSommesNous' ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {activeDropdown === 'quiSommesNous' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 pt-2"
                  >
                    <div className="bg-background rounded-xl shadow-xl border border-border p-3 min-w-[220px]">
                      {quiSommesNous.map((item) => (
                        <Link
                          key={item.href}
                          to={item.href}
                          className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className="nav-link text-sm font-medium py-2"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Button variant="secondary" size="lg" className="gap-2" asChild>
              <Link to="/portes-ouvertes">
                <Calendar className="w-4 h-4" />
                Nous rencontrer
              </Link>
            </Button>
            <Button variant="nav" size="lg" asChild>
              <Link to="/candidature">
                Candidater
              </Link>
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-foreground p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-t border-border max-h-[80vh] overflow-y-auto"
          >
            <div className="container mx-auto px-6 py-6 flex flex-col gap-2">
              {/* CTA Buttons - En haut du menu mobile */}
              <div className="flex flex-col gap-3 pb-4 mb-2 border-b border-border/50">
                <Button variant="secondary" size="lg" className="w-full gap-2" asChild>
                  <Link to="/portes-ouvertes" onClick={() => setIsMobileMenuOpen(false)}>
                    <Calendar className="w-4 h-4" />
                    Nous rencontrer
                  </Link>
                </Button>
                <Button variant="nav" size="lg" className="w-full" asChild>
                  <Link to="/candidature" onClick={() => setIsMobileMenuOpen(false)}>
                    Candidater
                  </Link>
                </Button>
              </div>

              {/* Mobile Formations */}
              <div className="border-b border-border/50 pb-4 mb-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Formations</p>
                {formations.map((formation) => (
                  <div key={formation.label} className="mb-2">
                    <div className="flex items-center justify-between py-2">
                      <Link
                        to={formation.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-foreground hover:text-primary transition-colors text-lg font-medium"
                      >
                        {formation.label}
                      </Link>
                      <button
                        onClick={() => setMobileExpandedFormation(
                          mobileExpandedFormation === formation.label ? null : formation.label
                        )}
                        className="p-2 text-foreground hover:text-primary transition-colors"
                        aria-label={`Afficher les sous-menus de ${formation.label}`}
                      >
                        <ChevronDown 
                          size={20} 
                          className={`transition-transform ${mobileExpandedFormation === formation.label ? 'rotate-180' : ''}`} 
                        />
                      </button>
                    </div>
                    <AnimatePresence>
                      {mobileExpandedFormation === formation.label && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="pl-4 overflow-hidden"
                        >
                          {formation.subItems.map((subItem) => (
                            <Link
                              key={subItem.href}
                              to={subItem.href}
                              className="block text-muted-foreground hover:text-primary transition-colors py-2"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {subItem.label}
                            </Link>
                          ))}
                          {formation.hasStages && (
                            <Link
                              to="/formations/prepa-ecg/stages"
                              className="block text-muted-foreground hover:text-primary transition-colors py-2 mt-2 pt-2 border-t border-border/30"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              Tous les stages
                            </Link>
                          )}
                          {formation.hasCoursParticuliers && (
                            <Link
                              to="/cours-particuliers"
                              className="flex items-center gap-2 text-[#c87533] font-semibold transition-colors py-2 mt-3 pt-3 border-t-2 border-[#c87533]/20"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              Cours particuliers
                              <span className="text-[10px] uppercase tracking-wider bg-[#c87533] text-white px-1.5 py-0.5 rounded-full">
                                Nouveau
                              </span>
                            </Link>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>

              {/* Qui sommes-nous - Mobile */}
              <div className="border-b border-border/50 pb-4 mb-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">À propos</p>
                {quiSommesNous.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    className="block text-foreground/80 hover:text-primary transition-colors py-2 text-lg font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              {/* Other Nav Items */}
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="text-foreground/80 hover:text-primary transition-colors py-3 text-lg font-medium border-b border-border/50"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
