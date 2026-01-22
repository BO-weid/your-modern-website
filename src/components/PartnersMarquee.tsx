import logoMisterPrepa from "@/assets/partners/logo-mister-prepa.png";
import logoPge from "@/assets/partners/logo-pge.png";
import logoForbes from "@/assets/partners/logo-forbes-white.png";
import logoArticle1 from "@/assets/partners/logo-article1-white.png";
import logoPolytechnique from "@/assets/partners/logo-polytechnique.png";
import logoTonavenir from "@/assets/partners/logo-tonavenir-white.png";
import logoBusinessCool from "@/assets/partners/logo-business-cool.png";
import logoPourleco from "@/assets/partners/logo-pourleco-white.png";
import logoHecParis from "@/assets/partners/logo-hec-paris.png";
import logoPuf from "@/assets/partners/logo-puf-white.png";
import logoEliteAthletes from "@/assets/partners/logo-elite-athletes.png";

const partners = [
  { name: "Mister Prépa", logo: logoMisterPrepa },
  { name: "Planète Grandes Écoles", logo: logoPge },
  { name: "Forbes", logo: logoForbes },
  { name: "Article 1", logo: logoArticle1 },
  { name: "École Polytechnique", logo: logoPolytechnique },
  { name: "Tonavenir", logo: logoTonavenir },
  { name: "Business Cool", logo: logoBusinessCool },
  { name: "Pour l'Éco", logo: logoPourleco },
  { name: "HEC Paris", logo: logoHecParis },
  { name: "PUF", logo: logoPuf },
  { name: "Elite Athletes", logo: logoEliteAthletes },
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
              className="flex-shrink-0 mx-6 flex items-center justify-center h-12"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                decoding="async"
                className="h-10 w-auto object-contain"
              />
            </div>
          ))}
          {/* Duplicate set for seamless loop */}
          {partners.map((partner, index) => (
            <div
              key={`second-${index}`}
              className="flex-shrink-0 mx-6 flex items-center justify-center h-12"
            >
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                decoding="async"
                className="h-10 w-auto object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
