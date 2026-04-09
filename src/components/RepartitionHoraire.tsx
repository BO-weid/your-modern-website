import { motion } from 'framer-motion';

interface Subject {
  name: string;
  hours: number;
  color: string;
}

interface Filiere {
  name: string;
  subjects: Subject[];
  total: string;
}

const filieres: Filiere[] = [
  {
    name: 'MPI',
    total: '25h30',
    subjects: [
      { name: 'Maths', hours: 12, color: 'bg-blue-600' },
      { name: 'Physique-Chimie', hours: 7.5, color: 'bg-violet-500' },
      { name: 'Info', hours: 6, color: 'bg-slate-400' },
    ],
  },
  {
    name: 'MP',
    total: '25h',
    subjects: [
      { name: 'Maths', hours: 12, color: 'bg-blue-600' },
      { name: 'Physique', hours: 7, color: 'bg-violet-500' },
      { name: 'Chimie', hours: 2, color: 'bg-amber-400' },
      { name: 'Info', hours: 2, color: 'bg-slate-400' },
      { name: 'Option SI/Info', hours: 2, color: 'bg-primary' },
    ],
  },
  {
    name: 'PSI',
    total: '26h',
    subjects: [
      { name: 'Maths', hours: 10, color: 'bg-blue-600' },
      { name: 'Physique', hours: 7.5, color: 'bg-violet-500' },
      { name: 'Chimie', hours: 2.5, color: 'bg-amber-400' },
      { name: 'SI', hours: 4, color: 'bg-primary' },
      { name: 'Info', hours: 2, color: 'bg-slate-400' },
    ],
  },
  {
    name: 'PC',
    total: '25h30',
    subjects: [
      { name: 'Maths', hours: 9, color: 'bg-blue-600' },
      { name: 'Physique', hours: 9, color: 'bg-violet-500' },
      { name: 'Chimie', hours: 5.5, color: 'bg-amber-400' },
      { name: 'Info', hours: 2, color: 'bg-slate-400' },
    ],
  },
];

const maxHours = 26;

const legend = [
  { name: 'Mathématiques', color: 'bg-blue-600' },
  { name: 'Physique', color: 'bg-violet-500' },
  { name: 'Chimie', color: 'bg-amber-400' },
  { name: 'Informatique', color: 'bg-slate-400' },
  { name: 'Sciences de l\'Ingénieur', color: 'bg-primary' },
];

const RepartitionHoraire = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">
            Répartition horaire
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
            Les heures par matière en <span className="text-primary">2e année</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comparaison des volumes horaires hebdomadaires pour les quatre filières de deuxième année.
          </p>
        </motion.div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-4 mb-10 max-w-3xl mx-auto">
          {legend.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-sm ${item.color}`} />
              <span className="text-sm text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>

        {/* Bars */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <div className="grid grid-cols-4 gap-4 md:gap-8">
            {filieres.map((filiere, fi) => (
              <div key={filiere.name} className="flex flex-col items-center">
                {/* Stacked bar */}
                <div
                  className="w-full relative flex flex-col-reverse rounded-t-xl overflow-hidden bg-muted/50"
                  style={{ height: '320px' }}
                >
                  {filiere.subjects.map((subject, si) => {
                    const heightPct = (subject.hours / maxHours) * 100;
                    return (
                      <motion.div
                        key={subject.name}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${heightPct}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: fi * 0.1 + si * 0.05, duration: 0.5 }}
                        className={`${subject.color} relative group cursor-default`}
                        title={`${subject.name}: ${subject.hours}h`}
                      >
                        {subject.hours >= 4 && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-1">
                            <span className="text-xs font-medium leading-tight">{subject.name}</span>
                            <span className="text-[10px] opacity-80">{subject.hours}h</span>
                          </div>
                        )}
                        {subject.hours < 4 && subject.hours >= 2 && (
                          <div className="absolute inset-0 flex items-center justify-center text-white">
                            <span className="text-[10px] font-medium">{subject.hours}h</span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Label */}
                <div className="mt-3 text-center">
                  <div className="text-lg font-serif font-bold text-foreground">{filiere.name}</div>
                  <div className="text-sm text-muted-foreground">{filiere.total}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default RepartitionHoraire;
