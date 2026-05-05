import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Award, User as UserIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { useProfessors, type Professor } from "@/hooks/useProfessors";

import catherineVelay from "@/assets/professors/catherine-velay.png";
import pauletteLaigroz from "@/assets/professors/paulette-laigroz.webp";
import danielSaadoun from "@/assets/professors/daniel-saadoun.png";
import francoisRatte from "@/assets/professors/francois-ratte.png";
import jaimeAvila from "@/assets/professors/jaime-avila-martinez.png";
import benedicteOurbak from "@/assets/professors/benedicte-ourbak.png";
import auroreBoni from "@/assets/professors/aurore-boni.png";
import samySissaid from "@/assets/professors/samy-sissaid.png";
import danSarfati from "@/assets/professors/dan-sarfati.png";
import wenqi from "@/assets/professors/kang-wang.png";
import axelDelmotte from "@/assets/professors/axel-delmotte.png";
import marinaBurke from "@/assets/professors/charlotte-audiard.png"; // fallback
import jbChaniot from "@/assets/professors/jean-baptiste-chaniot.png";
import albanMoreau from "@/assets/professors/teo-dagher.png"; // fallback
import pierreRizkallah from "@/assets/professors/pierre-rizkallah.png";
import anneGaelle from "@/assets/professors/anne-gaelle.png";
import antoineDesj from "@/assets/professors/antoine-desjonqueres.png";

const photoBySlug: Record<string, string> = {
  "catherine-velay": catherineVelay,
  "Paulette Laigroz": pauletteLaigroz,
  "paulette-laigroz": pauletteLaigroz,
  "daniel-saadoun": danielSaadoun,
  "francois-ratte": francoisRatte,
  "jaime-avila-martinez": jaimeAvila,
  "benedicte-ourbak": benedicteOurbak,
  "aurore-boni": auroreBoni,
  "samy-sissaid": samySissaid,
  "dan-sarfati": danSarfati,
  "axel-delmotte": axelDelmotte,
  "jean-baptiste-chaniot": jbChaniot,
  "pierre-rizkallah": pierreRizkallah,
  "anne-gaelle-delhaye": anneGaelle,
  "antoine-desjonqueres": antoineDesj,
};

// Manual prestige tags for the highlighted teachers
const PRESTIGE_TAGS: Record<string, string[]> = {
  "catherine-velay": ["Louis-le-Grand", "ENS Lyon"],
  "Paulette Laigroz": ["Louis-le-Grand", "ENS"],
  "paulette-laigroz": ["Louis-le-Grand", "ENS"],
  "philippe-gallic": ["Henri IV"],
  "jacques-malet": ["Saint-Louis"],
  "daniel-saadoun": ["Saint-Louis", "Sciences Po"],
  "francois-ratte": ["Louis-le-Grand", "ENS"],
  "jaime-avila-martinez": ["Stanislas", "ENS Lyon"],
  "benedicte-ourbak": ["Saint-Louis", "HEC Paris"],
  "samy-sissaid": ["Polytechnique", "Mines Paris"],
  "dan-sarfati": ["Polytechnique", "ENS"],
  "wenqi-shu-quartier-dit-maire": ["Louis-le-Grand", "ENS"],
};

// Priority order: prestige profs first
const PRIORITY_SLUGS = [
  "catherine-velay",
  "Paulette Laigroz",
  "paulette-laigroz",
  "philippe-gallic",
  "jacques-malet",
  "daniel-saadoun",
  "francois-ratte",
  "jaime-avila-martinez",
  "benedicte-ourbak",
];

const cleanBio = (bio: string | null) => {
  if (!bio) return "";
  return bio.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("");

export const PrepaTeamCarousel = () => {
  const { data: ecg } = useProfessors("prepa-ecg");
  const { data: mpsi } = useProfessors("prepa-mpsi");
  const [scroll, setScroll] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // Merge & dedupe
  const merged: Professor[] = [];
  const seen = new Set<string>();
  for (const list of [ecg ?? [], mpsi ?? []]) {
    for (const p of list) {
      if (seen.has(p.id)) continue;
      seen.add(p.id);
      merged.push(p);
    }
  }

  // Sort: priority slugs first, then by sort_order
  const professors = merged.sort((a, b) => {
    const ai = PRIORITY_SLUGS.indexOf(a.slug);
    const bi = PRIORITY_SLUGS.indexOf(b.slug);
    const aRank = ai === -1 ? 999 : ai;
    const bRank = bi === -1 ? 999 : bi;
    if (aRank !== bRank) return aRank - bRank;
    return (a.sort_order ?? 999) - (b.sort_order ?? 999);
  });

  const CARD_WIDTH = 240; // largeur card + gap approx
  const CARD_STEP = CARD_WIDTH + 24; // gap-6 = 24px

  useEffect(() => {
    if (!professors.length || paused) return;
    const total = professors.length * CARD_STEP;
    const id = setInterval(() => {
      setScroll((p) => (p + 0.6 >= total ? 0 : p + 0.6));
    }, 30);
    return () => clearInterval(id);
  }, [professors.length, paused]);

  if (!professors.length) return null;

  const display = [...professors, ...professors];
  const totalWidth = professors.length * CARD_STEP;

  const goPrev = () => {
    setScroll((p) => {
      const next = p - CARD_STEP;
      return next < 0 ? totalWidth + next : next;
    });
  };
  const goNext = () => {
    setScroll((p) => {
      const next = p + CARD_STEP;
      return next >= totalWidth ? next - totalWidth : next;
    });
  };

  return (
    <section className="py-20 md:py-28 bg-section-light-bg overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 max-w-3xl mx-auto"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">
            Équipe pédagogique
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-semibold text-navy-deep mt-4 mb-5">
            Des professeurs <span className="text-primary">d'exception</span>
          </h2>
          <p className="text-navy-deep/70 leading-relaxed">
            Agrégés, normaliens, polytechniciens — venus de Louis-le-Grand, Henri IV,
            Saint-Louis, Stanislas. Ils ont choisi WeiD pour transmettre dans des
            classes à taille humaine.
          </p>
        </motion.div>

        <div
          className="relative"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="absolute left-0 top-0 bottom-0 w-16 md:w-24 bg-gradient-to-r from-section-light-bg to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-16 md:w-24 bg-gradient-to-l from-section-light-bg to-transparent z-10 pointer-events-none" />

          {/* Flèches de navigation */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Professeur précédent"
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white shadow-lg border border-border/40 flex items-center justify-center text-navy-deep hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Professeur suivant"
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-11 md:h-11 rounded-full bg-white shadow-lg border border-border/40 flex items-center justify-center text-navy-deep hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="overflow-hidden">
            <div
              ref={trackRef}
              className="flex gap-6"
              style={{ transform: `translateX(-${scroll}px)`, transition: paused ? 'transform 0.4s ease' : undefined }}
            >
              {display.map((prof, idx) => {
                const photo = photoBySlug[prof.slug];
                const tags = PRESTIGE_TAGS[prof.slug] || [];
                const cardKey = `${prof.id}-${idx}`;
                const expanded = expandedKey === cardKey;
                const bio = cleanBio(prof.bio);
                return (
                  <article
                    key={cardKey}
                    className="w-[240px] flex-shrink-0 bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-border/30 flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-gradient-to-b from-navy-deep/5 to-navy-deep/10 flex items-end justify-center overflow-hidden relative">
                      {photo ? (
                        <img
                          src={photo}
                          alt={prof.name}
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full">
                          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                            <span className="text-lg font-serif font-bold text-primary">
                              {getInitials(prof.name)}
                            </span>
                          </div>
                          <UserIcon className="w-5 h-5 text-primary/40" />
                        </div>
                      )}
                      {tags.length > 0 && (
                        <div className="absolute top-2 left-2 right-2 flex flex-wrap gap-1">
                          {tags.map((t) => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full shadow-md"
                            >
                              <Award className="w-2.5 h-2.5" />
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="p-4 flex flex-col flex-1">
                      <h3 className="text-base font-serif font-semibold text-navy-deep">
                        {prof.name}
                      </h3>
                      <p className="text-sm text-primary font-medium mb-2">
                        {prof.subject}
                      </p>
                      {prof.qualifications && (
                        <p className="text-xs text-navy-deep/60 italic mb-2 line-clamp-2">
                          {prof.qualifications}
                        </p>
                      )}
                      <p className={`text-xs text-navy-deep/70 leading-relaxed flex-1 ${expanded ? '' : 'line-clamp-3'}`}>
                        {bio}
                      </p>
                      {bio.length > 140 && (
                        <button
                          type="button"
                          onClick={() => setExpandedKey(expanded ? null : cardKey)}
                          className="mt-2 self-start text-xs font-semibold text-primary hover:underline"
                        >
                          {expanded ? 'Voir moins' : 'Voir plus'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
