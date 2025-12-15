import { Instagram, Linkedin, Youtube, MapPin } from 'lucide-react';
import weidLogo from '@/assets/weid-logo.jpg';

const footerLinks = {
  formations: [
    { label: 'Prépa ECG', href: '#' },
    { label: 'Prépa MPSI/MP2I', href: '#' },
    { label: 'WeiD School Talents', href: '#' },
  ],
  about: [
    { label: 'Notre histoire', href: '#' },
    { label: 'Nos résultats', href: '#stats' },
    { label: 'Témoignages', href: '#testimonials' },
    { label: 'Publications', href: '#' },
  ],
  contact: [
    { label: 'Nous contacter', href: '#' },
    { label: 'Candidater', href: '#' },
    { label: 'Journées Portes Ouvertes', href: '#' },
    { label: 'Travailler avec nous', href: '#' },
  ],
};

export const Footer = () => {
  return (
    <footer className="bg-secondary/50 border-t border-border/50">
      <div className="container mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href="#" className="flex items-center gap-3 mb-6">
              <img 
                src={weidLogo} 
                alt="WeiD Logo" 
                className="w-12 h-12 rounded-full object-cover"
              />
              <span className="text-2xl font-serif font-bold text-foreground">
                Wei<span className="text-primary">D</span>
              </span>
            </a>
            <p className="text-foreground/60 mb-6 max-w-sm">
              Établissement d'enseignement supérieur. 
              Une éducation académiquement ambitieuse, humainement respectueuse, socialement responsable.
            </p>
            <div className="flex items-center gap-2 text-foreground/60 mb-4">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-sm">Île-de-France, France</span>
            </div>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-foreground/60 hover:text-primary hover:bg-primary/10 transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Formations */}
          <div>
            <h3 className="font-serif font-semibold text-foreground mb-6">Formations</h3>
            <ul className="space-y-3">
              {footerLinks.formations.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </a>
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
                  <a href={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </a>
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
                  <a href={link.href} className="text-foreground/60 hover:text-primary transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-border/50 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-foreground/50 text-sm">
            © {new Date().getFullYear()} WeiD Education. Tous droits réservés.
          </p>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-foreground/50 hover:text-primary transition-colors">
              Mentions légales
            </a>
            <a href="#" className="text-foreground/50 hover:text-primary transition-colors">
              Politique de confidentialité
            </a>
            <a href="#" className="text-foreground/50 hover:text-primary transition-colors">
              Cookies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
