import { motion } from 'framer-motion';
import { FileText, Users, ClipboardCheck, MessageSquare, CheckCircle } from 'lucide-react';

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
    icon: ClipboardCheck,
    title: 'Test / Échange préalable',
    description: "Selon la filière, test écrit ou premier échange pour préciser votre projet.",
  },
  {
    numero: 4,
    icon: MessageSquare,
    title: 'Entretien',
    description: "Un échange de 45 min à 1h pour mieux nous connaître mutuellement.",
  },
  {
    numero: 5,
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
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">
            Processus
          </span>
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mt-3">
            Le <span className="text-primary">processus de candidature</span>
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto space-y-6">
          {etapes.map((etape, index) => (
            <motion.div
              key={etape.numero}
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex gap-6 items-start"
            >
              <div className="flex-shrink-0">
                <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl">
                  {etape.numero}
                </div>
                {index < etapes.length - 1 && (
                  <div className="w-0.5 h-16 bg-primary/20 mx-auto mt-2" />
                )}
              </div>
              <div className="flex-1 glass-card rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <etape.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-foreground">{etape.title}</h3>
                </div>
                <p className="text-foreground/70">{etape.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProcessusCandidatureGrid;
