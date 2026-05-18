import { motion } from 'framer-motion';
import { Heart, Scale, Compass } from 'lucide-react';

const raisons = [
  {
    icon: Heart,
    title: 'Une philosophie, pas un business',
    text: "Évaluer un candidat ne doit pas être une source de profit. C'est un acte pédagogique, et non commercial.",
  },
  {
    icon: Scale,
    title: 'Une évaluation réciproque',
    text: "L'entretien est autant l'occasion pour nous de vous découvrir que pour vous de juger si WeiD vous correspond.",
  },
  {
    icon: Compass,
    title: 'Depuis le premier jour',
    text: "Depuis la création de WeiD Prépa, nous n'avons jamais facturé la candidature, et cela ne changera pas.",
  },
];

export const PourquoiGratuitCard = () => {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto glass-card rounded-3xl p-8 md:p-10 border border-primary/30"
        >
          <div className="text-center mb-8">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">
              Pourquoi
            </span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mt-3">
              Pourquoi la candidature est <span className="text-primary">gratuite</span> chez WeiD Prépa ?
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {raisons.map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/15 flex items-center justify-center">
                  <r.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-serif font-bold text-foreground mb-2">{r.title}</h3>
                <p className="text-sm text-foreground/70 leading-relaxed">{r.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PourquoiGratuitCard;
