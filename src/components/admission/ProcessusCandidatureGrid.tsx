import { motion } from 'framer-motion';
import { FileText, Users, MessageSquare, CheckCircle } from 'lucide-react';

const etapes = [
  {
    numero: 1,
    icon: FileText,
    title: 'Dossier',
    description: 'Vous remplissez votre candidature en ligne et joignez vos bulletins.',
  },
  {
    numero: 2,
    icon: Users,
    title: 'Analyse',
    description: "Notre équipe pédagogique étudie votre dossier avec attention.",
  },
  {
    numero: 3,
    icon: MessageSquare,
    title: 'Entretien',
    description: "Un échange de 45 min à 1h pour mieux nous connaître mutuellement.",
  },
  {
    numero: 4,
    icon: CheckCircle,
    title: 'Décision',
    description: 'Réponse rapide sous quelques jours après votre entretien.',
  },
];

export const ProcessusCandidatureGrid = () => {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-10"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">
            Processus
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mt-3">
            Le <span className="text-primary">processus de candidature</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
          {etapes.map((e, i) => (
            <motion.div
              key={e.numero}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="relative glass-card rounded-2xl p-5 md:p-6 border border-primary/20 hover:border-primary/40 transition-colors"
            >
              <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                {e.numero}
              </div>
              <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center mb-3">
                <e.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-serif font-bold text-foreground mb-2">{e.title}</h3>
              <p className="text-sm text-foreground/70 leading-relaxed">{e.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessusCandidatureGrid;
