import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronDown, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import weidLogo from '@/assets/weid-logo.jpg';

const stages = [
  { label: 'Tous les stages', href: '/formations/prepa-ecg/stages' },
  { label: 'Stage Pré-rentrée', href: '/formations/prepa-ecg/stages/pre-rentree' },
  { label: 'Stage Maths Appliquées 2A', href: '/formations/prepa-ecg/stages/maths-appliquees-2a' },
  { label: 'WeiD Ascension', href: '/formations/prepa-ecg/stages/weid-ascension' },
  { label: 'Suivi Annuel', href: '/formations/prepa-ecg/stages/suivi-annuel' },
  { label: 'Summer School', href: '/formations/prepa-ecg/stages/summer-school' },
];

const formations = [
  {
    label: 'WeiD Prépa ECG',
    href: '/formations/prepa-ecg',
    description: 'Classe préparatoire aux Grandes Écoles de Commerce',
    badge: '8ème de France',
    subItems: [
      { label: 'Présentation', href: '/formations/prepa-ecg' },
      { label: 'Nos résultats', href: '/formations/prepa-ecg/resultats', highlight: true },
      { label: 'Corps professoral', href: '/formations/prepa-ecg/professeurs' },
    ],
    hasStages: true
  },
  {
    label: 'WeiD Prépa MPSI/MP2I',
    href: '/formations/prepa-mpsi',
    description: 'Classe préparatoire scientifique à effectifs réduits',
    subItems: [
      { label: 'Présentation', href: '/formations/prepa-mpsi' },
      { label: 'Équipe pédagogique', href: '/formations/prepa-mpsi/equipe' },
    ]
  },
  {
    label: 'WeiD School Talents',
    href: '/formations/school-talents',
    description: 'Bachelor pour artistes & sportifs de haut niveau',
    subItems: [
      { label: 'Présentation', href: '/formations/school-talents' },
      { label: 'Équipe pédagogique', href: '/formations/school-talents/equipe' },
      { label: 'Artistes', href: '/formations/school-talents/artistes' },
      { label: 'Sportifs', href: '/formations/school-talents/sportifs' },
    ]
  },
];

const navItems = [
  { label: 'Qui sommes-nous ?', href: '/#about' },
  { label: 'Notre Histoire', href: '/notre-histoire' },
  { label: 'Témoignages', href: '/temoignages' },
  { label: 'Actualités', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileExpandedFormation, setMobileExpandedFormation] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? 'bg-background/95 backdrop-blur-xl shadow-lg shadow-background/20' 
          : 'bg-transparent'
      }`}
    >
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img 
              src={weidLogo} 
              alt="WeiD Logo" 
              className="w-12 h-12 rounded-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="text-2xl font-serif font-bold text-foreground">
              Wei<span className="text-primary">D</span>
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
                            {formation.badge && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/20 text-primary">
                                <Trophy className="w-3 h-3" />
                                {formation.badge}
                              </span>
                            )}
                          </Link>
                          <p className="text-xs text-muted-foreground mb-2">{formation.description}</p>
                          <div className="pl-3 border-l-2 border-primary/30 space-y-1">
                            {formation.subItems.map((subItem) => (
                              <Link
                                key={subItem.href}
                                to={subItem.href}
                                className={`block text-sm transition-colors py-1 ${
                                  subItem.highlight 
                                    ? 'text-primary font-semibold hover:text-primary/80' 
                                    : 'text-muted-foreground hover:text-primary'
                                }`}
                              >
                                {subItem.highlight && <Trophy className="w-3 h-3 inline mr-1" />}
                                {subItem.label}
                              </Link>
                            ))}
                            {formation.hasStages && (
                              <div className="mt-2 pt-2 border-t border-border/50">
                                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Stages</p>
                                {stages.map((stage) => (
                                  <Link
                                    key={stage.href}
                                    to={stage.href}
                                    className="block text-sm text-muted-foreground hover:text-primary transition-colors py-1"
                                  >
                                    {stage.label}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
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
          <div className="hidden lg:flex items-center gap-4">
            <Button variant="outline" size="lg" asChild>
              <a href="https://tally.so/r/nW2oye" target="_blank" rel="noopener noreferrer">
                Nous contacter
              </a>
            </Button>
            <Button variant="nav" size="lg" asChild>
              <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                Candidater
              </a>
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
              {/* Mobile Formations */}
              <div className="border-b border-border/50 pb-4 mb-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Formations</p>
                {formations.map((formation) => (
                  <div key={formation.label} className="mb-2">
                    <button
                      onClick={() => setMobileExpandedFormation(
                        mobileExpandedFormation === formation.label ? null : formation.label
                      )}
                      className="flex items-center justify-between w-full text-foreground hover:text-primary transition-colors py-2 text-lg font-medium"
                    >
                      {formation.label}
                      <ChevronDown 
                        size={20} 
                        className={`transition-transform ${mobileExpandedFormation === formation.label ? 'rotate-180' : ''}`} 
                      />
                    </button>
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
                            <div className="mt-2 pt-2 border-t border-border/30">
                              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Stages</p>
                              {stages.map((stage) => (
                                <Link
                                  key={stage.href}
                                  to={stage.href}
                                  className="block text-muted-foreground hover:text-primary transition-colors py-2 pl-2"
                                  onClick={() => setIsMobileMenuOpen(false)}
                                >
                                  {stage.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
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
              
              <div className="flex flex-col gap-3 pt-4">
                <Button variant="outline" size="lg" className="w-full" asChild>
                  <a href="https://tally.so/r/nW2oye" target="_blank" rel="noopener noreferrer">
                    Nous contacter
                  </a>
                </Button>
                <Button variant="nav" size="lg" className="w-full" asChild>
                  <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                    Candidater
                  </a>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
