import { Instagram, Linkedin, MapPin, Facebook, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import weidLogoWhite from '@/assets/weid-logo-symbol-transparent-white.png';

const footerLinks = {
  formations: [
    { label: 'Prépa ECG', href: '/formations/prepa-ecg' },
    { label: 'Prépa Scientifique', href: '/formations/prepa-mpsi' },
    { label: 'WeiD School Talents', href: '/formations/school-talents' },
  ],
  about: [
    { label: 'Notre histoire', href: '/notre-histoire' },
    { label: 'Nos résultats', href: '/formations/prepa-ecg/resultats' },
    { label: 'Témoignages', href: '/temoignages' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Hébergement & Restauration', href: '/hebergement-restauration' },
    { label: 'Actualités', href: '/blog' },
    { label: 'Actionnaires', href: '/actionnaires' },
  ],
  contact: [
    { label: 'Nous contacter', href: '/contact' },
    { label: 'Candidater', href: '/candidature' },
    { label: 'Journées Portes Ouvertes', href: '/portes-ouvertes' },
    { label: 'Travailler avec nous', href: '/recrutement' },
  ],
};

export const Footer = () => {
  return (
    <footer className="bg-secondary/50 border-t border-border/50">
      <div className="container mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="group flex items-center gap-3 mb-6">
              <img 
                src={weidLogoWhite} 
                alt="WeiD — Enseignement supérieur privé"
                className="h-10 w-10 transition-transform duration-300 group-hover:scale-110"
              />
              <span className="hidden md:inline text-2xl font-serif font-bold text-foreground transition-colors duration-300 group-hover:text-primary group-hover:drop-shadow-[0_0_12px_rgba(224,121,43,0.3)]">
                WeiD
              </span>
            </Link>
            <p className="text-foreground/60 mb-6 max-w-sm">
              Établissement d'enseignement supérieur privé.
              Une éducation académiquement ambitieuse, humainement respectueuse, socialement responsable.
            </p>
            <div className="flex items-center gap-2 text-foreground/60 mb-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-sm">67, avenue Raymond Poincaré, 75116 Paris</span>
            </div>
            <a href="tel:+33756846757" className="flex items-center gap-2 text-foreground/60 hover:text-primary transition-colors mb-4">
              <Phone className="w-4 h-4 text-primary" />
              <span className="text-sm">+33 (0) 7 56 84 67 57</span>
            </a>
            <div className="flex gap-4">
              <a href="https://www.instagram.com/weid.education/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.facebook.com/WeiDone?locale=fr_FR" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://linkedin.com/school/weidschool" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Formations */}
          <div>
            <h3 className="font-serif font-semibold text-foreground mb-6">Formations</h3>
            <ul className="space-y-3">
              {footerLinks.formations.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* À propos */}
          <div>
            <h3 className="font-serif font-semibold text-foreground mb-6">À propos</h3>
            <ul className="space-y-3">
              {footerLinks.about.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-serif font-semibold text-foreground mb-6">Contact</h3>
            <ul className="space-y-3">
              {footerLinks.contact.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border/50 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-foreground/50 text-sm">
            © {new Date().getFullYear()} WeiD Education, établissement d'enseignement supérieur privé. Tous droits réservés.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/mentions-legales" className="text-foreground/50 hover:text-primary transition-colors">
              Mentions légales
            </Link>
            <Link to="/politique-confidentialite" className="text-foreground/50 hover:text-primary transition-colors">
              Politique de confidentialité
            </Link>
            <Link to="/cookies" className="text-foreground/50 hover:text-primary transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
