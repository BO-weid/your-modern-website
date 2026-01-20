import logoZeneduc from "@/assets/partners/logo-zeneduc.png";
import logoPuf from "@/assets/partners/logo-puf.webp";
import logoYoufirst from "@/assets/partners/logo-youfirst.jpg";
import logoArticle1 from "@/assets/partners/logo-article1.png";
import logoAvekapeti from "@/assets/partners/logo-avekapeti.png";
import logoPourleco from "@/assets/partners/logo-pourleco.png";
import logoForbes from "@/assets/partners/logo-forbes.png";
import logoTonavenir from "@/assets/partners/logo-tonavenir.png";
import logoFigaroEtudiant from "@/assets/partners/logo-figaro-etudiant.png";
import logoAzimut from "@/assets/partners/logo-azimut.png";
import logoBernardins from "@/assets/partners/logo-bernardins.png";
import logoPianissimes from "@/assets/partners/logo-pianissimes.png";

const partners = [
  { name: "Collège des Bernardins", logo: logoBernardins },
  { name: "Les Pianissimes", logo: logoPianissimes },
  { name: "PUF", logo: logoPuf },
  { name: "Youfirst Campus", logo: logoYoufirst },
  { name: "Article 1", logo: logoArticle1 },
  { name: "Avekapeti", logo: logoAvekapeti },
  { name: "Pour l'Eco", logo: logoPourleco },
  { name: "Forbes", logo: logoForbes },
  { name: "Tonavenir", logo: logoTonavenir },
  { name: "Le Figaro Étudiant", logo: logoFigaroEtudiant },
  { name: "AZIMUT", logo: logoAzimut },
  { name: "Zeneduc", logo: logoZeneduc },
];

export const PartnersMarquee = () => {
  return (
    <section className="py-6 bg-navy-deep overflow-hidden">
      <div className="container mx-auto px-6 mb-4">
        <h3 className="text-center text-white/80 text-sm font-medium tracking-wide uppercase">
          Ils nous font confiance
        </h3>
      </div>
      
      <div className="relative">
        {/* Gradient overlays for smooth fade effect */}
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-navy-deep to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-navy-deep to-transparent z-10" />
        
        {/* Scrolling container */}
        <div className="flex animate-marquee-fast">
          {/* First set of logos */}
          {partners.map((partner, index) => (
            <div
              key={`first-${index}`}
              className="flex-shrink-0 mx-8 flex items-center justify-center h-10"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className="h-8 max-w-[120px] w-auto object-contain"
                style={{ 
                  filter: 'brightness(0) invert(1)',
                  opacity: 0.85
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {partners.map((partner, index) => (
            <div
              key={`second-${index}`}
              className="flex-shrink-0 mx-8 flex items-center justify-center h-10"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                className="h-8 max-w-[120px] w-auto object-contain"
                style={{ 
                  filter: 'brightness(0) invert(1)',
                  opacity: 0.85
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
