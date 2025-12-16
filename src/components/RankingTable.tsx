import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';

const rankings = [
  { rank: 1, name: 'Sainte-Geneviève (Versailles)', rate: 86.21 },
  { rank: 2, name: 'Lycée M.Daniélou (Rueil-Malmaison)', rate: 80.95 },
  { rank: 3, name: 'Lycée Louis le Grand', rate: 77.78 },
  { rank: 4, name: 'Lycée Henri IV', rate: 76.19 },
  { rank: 5, name: 'Stanislas', rate: 64.04 },
  { rank: 6, name: 'Sainte-Marie Lyon (Lyon)', rate: 61.50 },
  { rank: 7, name: 'Lycée Saint-Louis de Gonzague', rate: 52.44 },
  { rank: 8, name: 'WeiD Prépa', rate: 50.00, highlight: true },
  { rank: 8, name: 'N.-D. du Grandchamp (Versailles)', rate: 50.00 },
  { rank: 10, name: 'Lycée Saint-Louis', rate: 44.68 },
  { rank: 11, name: 'N.-D. de Sainte-Croix (Neuilly-sur-Seine)', rate: 40.79 },
  { rank: 12, name: 'Prépa Autrement', rate: 40.63 },
  { rank: 13, name: 'Lycée Hoche (Versailles)', rate: 35.71 },
  { rank: 14, name: 'IPESUP', rate: 30.48 },
  { rank: 15, name: 'Institution Les Chartreux (Lyon)', rate: 26.15 },
];

interface RankingTableProps {
  compact?: boolean;
  showTitle?: boolean;
}

export const RankingTable = ({ compact = false, showTitle = true }: RankingTableProps) => {
  const displayedRankings = compact ? rankings.slice(0, 10) : rankings;

  return (
    <div className="w-full">
      {showTitle && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <h3 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
            Classement ECG <span className="text-gradient">2025</span>
          </h3>
          <p className="text-primary font-semibold text-lg">Critère Top 3</p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="bg-cream rounded-2xl overflow-hidden shadow-xl"
      >
        <div className="p-4 md:p-6 bg-cream-muted/50 border-b border-border/10">
          <p className="text-foreground/80 text-sm md:text-base text-center font-medium">
            Palmarès des 15 meilleures classes préparatoires en voie ECG<br />
            en fonction de leur taux d'intégration
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-cream-muted/30">
                <th className="px-4 md:px-6 py-4 text-left text-foreground font-semibold">
                  Établissements
                </th>
                <th className="px-4 md:px-6 py-4 text-center text-foreground font-semibold whitespace-nowrap">
                  Taux d'intégration<br />en %
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedRankings.map((item, index) => (
                <tr
                  key={`${item.rank}-${item.name}`}
                  className={`
                    border-t border-border/10 transition-colors
                    ${item.highlight 
                      ? 'bg-primary/10 border-2 border-primary relative' 
                      : 'hover:bg-cream-muted/20'
                    }
                  `}
                >
                  <td className={`px-4 md:px-6 py-3 ${item.highlight ? 'font-bold text-navy-deep' : 'text-foreground/90'}`}>
                    <div className="flex items-center gap-2">
                      {item.highlight && (
                        <Trophy className="w-5 h-5 text-primary flex-shrink-0" />
                      )}
                      <span>{item.rank}. {item.name}</span>
                    </div>
                  </td>
                  <td className={`px-4 md:px-6 py-3 text-center ${item.highlight ? 'font-bold text-primary text-lg' : 'text-foreground/80'}`}>
                    {item.rate.toFixed(2).replace('.', ',')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};
