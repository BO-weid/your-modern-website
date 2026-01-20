import partnersBanner from "@/assets/partners/partners-banner.png";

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
          {/* First set of banner */}
          <img
            src={partnersBanner}
            alt="Nos partenaires"
            className="h-12 w-auto object-contain flex-shrink-0"
          />
          {/* Duplicate for seamless loop */}
          <img
            src={partnersBanner}
            alt="Nos partenaires"
            className="h-12 w-auto object-contain flex-shrink-0 ml-16"
          />
        </div>
      </div>
    </section>
  );
};
