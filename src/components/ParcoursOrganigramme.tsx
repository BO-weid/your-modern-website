import { motion } from 'framer-motion';

const ParcoursOrganigramme = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">
            Parcours
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
            Les filières en <span className="text-primary">2 ans</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Chaque filière de 1re année offre deux options en 2e année.
            Toutes mènent aux mêmes grandes écoles d'excellence.
            La filière PSI, accessible depuis la MPSI comme depuis la PCSI, ouvrira chez WeiD à la rentrée 2028.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto"
        >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 md:gap-16">
            {/* MPSI Branch */}
            <div className="flex flex-col items-center">
              {/* 1re année */}
              <div className="bg-navy-deep text-white rounded-2xl px-8 py-5 text-center shadow-lg w-full max-w-xs">
                <div className="text-xs text-white/60 uppercase tracking-wider mb-1">1re année</div>
                <div className="text-2xl font-serif font-bold">MPSI</div>
                <div className="text-sm text-white/70 mt-1">Maths, Physique, Sciences de l'Ingénieur</div>
              </div>

              {/* Arrow split */}
              <div className="relative w-full max-w-xs h-16 flex items-center justify-center">
                <div className="absolute left-1/2 top-0 w-0.5 h-4 bg-border" />
                <div className="absolute top-4 left-[25%] right-[25%] h-0.5 bg-border" />
                <div className="absolute left-[25%] top-4 w-0.5 h-12 bg-border" />
                <div className="absolute right-[25%] top-4 w-0.5 h-12 bg-border" />
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Option Info ou SI</div>
                  <div className="bg-primary/10 border-2 border-primary rounded-xl px-4 py-3">
                    <div className="text-lg font-serif font-bold text-primary">MP</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">MP*</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Option SI</div>
                  <div className="bg-primary/10 border-2 border-primary border-dashed rounded-xl px-4 py-3">
                    <div className="text-lg font-serif font-bold text-primary">PSI</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">PSI*</div>
                    <div className="mt-1 inline-block bg-primary text-primary-foreground text-[9px] font-semibold px-2 py-0.5 rounded-full">Rentrée 2028</div>
                  </div>
                </div>
              </div>
            </div>

            {/* PCSI Branch */}
            <div className="flex flex-col items-center">
              {/* 1re année */}
              <div className="bg-navy-deep text-white rounded-2xl px-8 py-5 text-center shadow-lg w-full max-w-xs">
                <div className="text-xs text-white/60 uppercase tracking-wider mb-1">1re année</div>
                <div className="text-2xl font-serif font-bold">PCSI</div>
                <div className="text-sm text-white/70 mt-1">Physique, Chimie, Sciences de l'Ingénieur</div>
              </div>

              {/* Arrow split */}
              <div className="relative w-full max-w-xs h-16 flex items-center justify-center">
                <div className="absolute left-1/2 top-0 w-0.5 h-4 bg-border" />
                <div className="absolute top-4 left-[25%] right-[25%] h-0.5 bg-border" />
                <div className="absolute left-[25%] top-4 w-0.5 h-12 bg-border" />
                <div className="absolute right-[25%] top-4 w-0.5 h-12 bg-border" />
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Option SI</div>
                  <div className="bg-primary/10 border-2 border-primary border-dashed rounded-xl px-4 py-3">
                    <div className="text-lg font-serif font-bold text-primary">PSI</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">PSI*</div>
                    <div className="mt-1 inline-block bg-primary text-primary-foreground text-[9px] font-semibold px-2 py-0.5 rounded-full">Rentrée 2028</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-muted-foreground mb-2 font-medium">Option Chimie</div>
                  <div className="bg-primary/10 border-2 border-primary rounded-xl px-4 py-3">
                    <div className="text-lg font-serif font-bold text-primary">PC</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">PC*</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* PSI 2028 note */}
          <p className="mt-8 text-center text-sm text-muted-foreground max-w-2xl mx-auto">
            <strong className="text-foreground">Filière PSI :</strong> ouverture chez WeiD à la rentrée 2028.
            Elle concernera les étudiants qui entrent en MPSI ou en PCSI en septembre 2027,
            et sera accessible depuis les deux filières de 1re année (option SI).
          </p>

          {/* Common destination */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-12 text-center"
          >
            <div className="w-0.5 h-8 bg-border mx-auto mb-4" />
            <div className="inline-block bg-gradient-to-r from-navy-deep to-navy-deep/90 text-white rounded-2xl px-10 py-5 shadow-lg">
              <div className="text-xs text-white/60 uppercase tracking-wider mb-1">Concours 2e année</div>
              <div className="text-lg font-serif font-bold">
                Polytechnique · ENS · Centrale · Mines-Ponts · CCINP · E3A
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ParcoursOrganigramme;
