import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const rankings = [
  { rank: 1, evolution: null, name: 'Lycée privé Sainte Geneviève (VERSAILLES)', score: 1299 },
  { rank: 2, evolution: null, name: 'Lycée Louis Le Grand (PARIS)', score: 1260 },
  { rank: 3, evolution: 2, name: 'Lycée Henri IV (PARIS)', score: 1236 },
  { rank: 4, evolution: -1, name: 'Centre Madeleine Daniélou (RUEIL-MALMAISON)', score: 1221 },
  { rank: 5, evolution: 2, name: 'Lycée Sainte-Marie (LYON)', score: 1088 },
  { rank: 6, evolution: null, name: 'Lycée Stanislas (PARIS)', score: 1087 },
  { rank: 7, evolution: -3, name: 'Lycée Notre Dame du Grandchamp (VERSAILLES)', score: 1002 },
  { rank: 8, evolution: null, name: 'Lycée Saint-Louis De Gonzague (PARIS)', score: 985 },
  { rank: 9, evolution: 6, name: 'WeiD Prépa (PARIS)', score: 958, highlight: true },
  { rank: 10, evolution: 2, name: 'Lycée Notre Dame de Sainte Croix (NEUILLY-SUR-SEINE)', score: 951 },
  { rank: 11, evolution: null, name: 'Lycée Saint-Louis (PARIS)', score: 949 },
  { rank: 12, evolution: -2, name: 'Lycée Hoche (VERSAILLES)', score: 830 },
  { rank: 13, evolution: 4, name: 'Institution des Chartreux (LYON)', score: 828 },
  { rank: 14, evolution: 10, name: 'Lycée Chateaubriand (RENNES)', score: 828 },
  { rank: 15, evolution: 14, name: 'Lycée Pierre de Fermat (TOULOUSE)', score: 807 },
  { rank: 16, evolution: 6, name: 'Lycée Notre Dame des Minimes (LYON)', score: 796 },
  { rank: 17, evolution: 19, name: 'Lycée Michelet (VANVES)', score: 775 },
  { rank: 18, evolution: 16, name: 'Lycée Joffre (MONTPELLIER)', score: 762 },
  { rank: 19, evolution: -3, name: 'Lycée du Parc (LYON)', score: 751 },
  { rank: 20, evolution: null, name: 'Lycée Ampère (LYON)', score: 742 },
];

interface RankingTableProps {
  compact?: boolean;
  showTitle?: boolean;
}

const EvolutionCell = ({ evolution }: { evolution: number | null }) => {
  if (evolution === null) {
    return <Minus className="w-4 h-4 text-muted-foreground mx-auto" />;
  }

  if (evolution > 0) {
    return (
      <span className="flex items-center justify-center gap-1 text-primary font-medium">
        <TrendingUp className="w-4 h-4" />
        <span>+ {evolution}</span>
      </span>
    );
  }

  return (
    <span className="flex items-center justify-center gap-1 text-destructive font-medium">
      <TrendingDown className="w-4 h-4" />
      <span>- {Math.abs(evolution)}</span>
    </span>
  );
};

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
            Classement ECG <span className="text-gradient">2023/2024</span>
          </h3>
          <p className="text-primary font-semibold text-lg">Score SIGEM</p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="rounded-2xl overflow-hidden border border-border bg-card shadow-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-3 md:px-4 py-4 text-center text-foreground font-semibold w-16">
                  Rang
                </th>
                <th className="px-3 md:px-4 py-4 text-center text-foreground font-semibold w-24">
                  Évolution
                </th>
                <th className="px-4 md:px-6 py-4 text-center text-foreground font-semibold">
                  Établissement
                </th>
                <th className="px-3 md:px-4 py-4 text-center text-foreground font-semibold w-24">
                  Score<br />SIGEM
                </th>
              </tr>
            </thead>
            <tbody>
              {displayedRankings.map((item, idx) => (
                <tr
                  key={`${item.rank}-${item.name}`}
                  className={`border-t border-border transition-colors ${
                    item.highlight
                      ? 'bg-primary/10 ring-2 ring-primary ring-inset'
                      : idx % 2 === 0
                        ? 'bg-card'
                        : 'bg-muted/20'
                  }`}
                >
                  <td className={`px-3 md:px-4 py-3 text-center ${item.highlight ? 'font-bold text-foreground' : 'text-foreground'}`}>
                    {item.rank}
                  </td>
                  <td className="px-3 md:px-4 py-3 text-center text-foreground">
                    <EvolutionCell evolution={item.evolution} />
                  </td>
                  <td className={`px-4 md:px-6 py-3 text-center ${item.highlight ? 'font-bold text-foreground' : 'text-foreground'}`}>
                    {item.name}
                  </td>
                  <td className={`px-3 md:px-4 py-3 text-center ${item.highlight ? 'font-bold text-primary text-lg' : 'text-foreground font-medium'}`}>
                    {item.score}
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
