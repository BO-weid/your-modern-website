import { motion } from 'framer-motion';
import { ShieldCheck, GraduationCap, CheckCircle } from 'lucide-react';

const transparencyPoints = [
  'Certaines structures présentent des résultats obtenus en prépa ECG (commerce) comme s\'il s\'agissait de résultats en prépa scientifique.',
  'D\'autres comptent comme « intégrés à Polytechnique » des admissions à des programmes moins sélectifs que le concours du cycle ingénieur.',
  'Chez WeiD, nous publierons nos résultats dès la première session de concours de nos étudiants, en toute transparence.',
];

const partnershipPoints = [
  'Crédits ECTS et équivalences en fin de 1re et de 2e année',
  'Passerelle sécurisée vers la licence en cas de réorientation',
  'Le même filet de sécurité que dans les CPGE conventionnées',
];

/**
 * Double encart « nos engagements » des pages prépa scientifique :
 * transparence sur les résultats aux concours + inscription universitaire
 * en parallèle (partenariat en cours de finalisation).
 */
export const TransparencyPartnershipSection = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-primary/20 bg-background p-8 md:p-10 shadow-sm flex flex-col"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <ShieldCheck className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
              Transparence sur les <span className="text-primary">résultats</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Notre première promotion scientifique passera les concours au printemps 2027.
              D'ici là, personne ne peut afficher honnêtement des « résultats » en prépa
              scientifique — et nous préférons l'assumer plutôt que d'entretenir la confusion.
            </p>
            <ul className="space-y-3 mt-auto">
              {transparencyPoints.map((point, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-primary/20 bg-background p-8 md:p-10 shadow-sm flex flex-col"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                <GraduationCap className="w-7 h-7 text-primary" />
              </div>
              <span className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full">
                À venir
              </span>
            </div>
            <h2 className="text-2xl font-serif font-bold text-foreground mb-4">
              Une inscription <span className="text-primary">universitaire</span> en parallèle
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Un partenariat universitaire est en cours de finalisation pour que nos étudiants
              de prépa scientifique soient également inscrits à l'université pendant leur
              scolarité chez WeiD.
            </p>
            <ul className="space-y-3 mt-auto">
              {partnershipPoints.map((point, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default TransparencyPartnershipSection;
