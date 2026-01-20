import { motion } from 'framer-motion';
import { Calendar, CheckCircle, Mountain, BookOpen, Users, MessageSquare, Briefcase } from 'lucide-react';

interface SeriousYearSectionProps {
  variant?: 'ecg' | 'mpsi';
}

const SeriousYearSection = ({ variant = 'ecg' }: SeriousYearSectionProps) => {
  const ecgHighlights = [
    { icon: Calendar, value: '28', label: 'semaines de cours réellement assurés' },
    { icon: Mountain, value: '1', label: 'semaine hybride « ski/montagne-étude »' },
    { icon: BookOpen, value: '5', label: 'concours blancs (précédés d\'une semaine « blanche » de révision assistée)' },
    { icon: Users, value: '+1', label: 'semaine de séminaire d\'intégration et cours de méthodologie' },
    { icon: Briefcase, value: '2', label: 'semaines de stage minimum obligatoire durant l\'été vers la 2e année' },
  ];

  const mpsiHighlights = [
    { icon: Calendar, value: '32', label: 'semaines de cours réellement assurés' },
    { icon: Mountain, value: '1', label: 'semaine hybride « ski/montagne-étude »' },
    { icon: BookOpen, value: '2', label: 'concours blancs (précédés d\'une semaine « blanche » de révision assistée)' },
    { icon: MessageSquare, value: '2', label: 'khôlles par semaine en moyenne' },
    { icon: Users, value: '+1', label: 'semaine de séminaire d\'intégration et cours de méthodologie' },
  ];

  const highlights = variant === 'mpsi' ? mpsiHighlights : ecgHighlights;

  return (
    <section className="py-20 md:py-28 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">
              Notre engagement
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
              Une première année est une <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-400">affaire sérieuse</span>
            </h2>
          </div>

          {/* Main content */}
          <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 md:p-10 border border-white/10">
            <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-8">
              Nous ne transigeons pas sur notre première année pour céder aux sirènes des{' '}
              <em className="text-primary font-medium">fast education</em> et{' '}
              <em className="text-primary font-medium">low cost</em>.
            </p>

            <p className="text-slate-300 mb-10">
              Une première année de classe préparatoire chez WeiD, c'est :
            </p>

            {/* Highlights grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              {highlights.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-amber-500/20 flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <span className="text-2xl md:text-3xl font-serif font-bold text-navy-deep">
                      {item.value}
                    </span>
                    <p className="text-slate-600 text-sm mt-1">
                      {item.label}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
};

export { SeriousYearSection };
