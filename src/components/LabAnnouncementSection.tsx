import { motion } from 'framer-motion';
import { FlaskConical, CheckCircle, Sparkles } from 'lucide-react';
import tpElectricite2 from '@/assets/tp-electricite-2.jpg';
import tpElectricite3 from '@/assets/tp-electricite-3.jpg';
import tpElectricite5 from '@/assets/tp-electricite-5.jpg';

interface LabAnnouncementSectionProps {
  /** Variante compacte sans photos (pour les pages qui affichent déjà les photos de TP) */
  compact?: boolean;
}

const labPoints = [
  'Manipulations de physique et de chimie réalisées sur place',
  'TIPE menés au laboratoire avec l\'accompagnement des professeurs',
  'Préparation concrète aux épreuves expérimentales des concours',
];

export const LabAnnouncementSection = ({ compact = false }: LabAnnouncementSectionProps) => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto rounded-3xl overflow-hidden border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-muted/40 shadow-sm"
        >
          <div className={compact ? '' : 'grid md:grid-cols-2'}>
            <div className="p-8 md:p-10 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6 self-start">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Nouveau — Rentrée 2026</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-4">
                Notre propre <span className="text-primary">laboratoire</span> sur le campus
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                À partir de la rentrée 2026, WeiD dispose de son propre laboratoire de sciences.
                Nos étudiants réalisent leurs manipulations de physique-chimie directement sur place,
                dans les conditions des concours, et y mènent également leurs TIPE.
              </p>
              <ul className="space-y-3">
                {labPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            {!compact && (
              <div className="grid grid-rows-2 gap-2 p-2 min-h-[320px]">
                <div className="rounded-2xl overflow-hidden">
                  <img
                    src={tpElectricite3}
                    alt="Étudiants WeiD manipulant un circuit électrique en TP"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl overflow-hidden">
                    <img
                      src={tpElectricite2}
                      alt="Mesures à l'oscilloscope en travaux pratiques d'électricité"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="rounded-2xl overflow-hidden">
                    <img
                      src={tpElectricite5}
                      alt="Câblage d'un montage électrique par des étudiants en prépa"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
          {compact && (
            <div className="px-8 md:px-10 pb-8 flex items-center gap-3 text-sm text-muted-foreground">
              <FlaskConical className="w-4 h-4 text-primary flex-shrink-0" />
              <span>Les photos de nos travaux pratiques ci-dessus donnent un aperçu des manipulations réalisées par nos étudiants.</span>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default LabAnnouncementSection;
