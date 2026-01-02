import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const valueAddedRankings = [
  { rank: 1, name: 'WeiD Prépa (PARIS)', note: 98.8, rmi: 4335, rmf: 1347, bmBoursiers: 104, highlight: true },
  { rank: 2, name: 'Lycée Jacques Decour (PARIS)', note: 97.6, rmi: 5341, rmf: 3956, bmBoursiers: 465 },
  { rank: 3, name: 'Lycée Teilhard De Chardin (SAINT-MAUR-DES-FOSSES)', note: 96.8, rmi: 5247, rmf: 3743, bmBoursiers: 205 },
  { rank: 4, name: 'Lycée Claude Monet (PARIS)', note: 95.4, rmi: 4342, rmf: 3367, bmBoursiers: 538 },
  { rank: 5, name: 'Lycée Pontus De Tyard (CHALON-SUR-SAÔNE)', note: 93.6, rmi: 4771, rmf: 3408, bmBoursiers: -20 },
  { rank: 6, name: 'Lycée Louis Pergaud (BESANÇON)', note: 93.5, rmi: 4171, rmf: 3082, bmBoursiers: 244 },
  { rank: 7, name: "Lycée Jeanne D'Albret (SAINT-GERMAIN-EN-LAYE)", note: 93, rmi: 4822, rmf: 3474, bmBoursiers: -54 },
  { rank: 8, name: 'Lycée Hector Berlioz (VINCENNES)', note: 92.8, rmi: 5021, rmf: 4267, bmBoursiers: 526 },
  { rank: 9, name: 'Lycée Dupuy De Lôme (LORIENT)', note: 91.3, rmi: 4987, rmf: 4043, bmBoursiers: 234 },
  { rank: 10, name: 'Lycée La Folie Saint-James (NEUILLY-SUR-SEINE)', note: 90.1, rmi: 4286, rmf: 3719, bmBoursiers: 538 },
  { rank: 11, name: 'Lycée Descartes (ANTONY)', note: 90.1, rmi: 5313, rmf: 4093, bmBoursiers: -117 },
  { rank: 12, name: 'Lycée Gustave Courbet (BELFORT)', note: 89.8, rmi: 5317, rmf: 4330, bmBoursiers: 102 },
];

interface ValueAddedRankingTableProps {
  compact?: boolean;
  showTitle?: boolean;
}

const BoursiersCell = ({ value }: { value: number }) => {
  if (value > 0) {
    return (
      <span className="inline-flex items-center gap-1 text-green-600">
        <TrendingUp className="w-4 h-4" />
        +{value}
      </span>
    );
  } else if (value < 0) {
    return (
      <span className="inline-flex items-center gap-1 text-red-500">
        <TrendingDown className="w-4 h-4" />
        {value}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      <Minus className="w-4 h-4" />
      0
    </span>
  );
};

export const ValueAddedRankingTable = ({ compact = false, showTitle = true }: ValueAddedRankingTableProps) => {
  const displayedRankings = compact ? valueAddedRankings.slice(0, 10) : valueAddedRankings;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="w-full"
    >
      {showTitle && (
        <h3 className="text-xl font-semibold text-foreground mb-4">
          Top 12 des prépas ECG selon la valeur ajoutée
        </h3>
      )}
      
      <div className="rounded-2xl border border-border overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-16 text-center font-semibold">Rang</TableHead>
                <TableHead className="font-semibold">Établissement</TableHead>
                <TableHead className="w-24 text-center font-semibold">Note</TableHead>
                <TableHead className="w-20 text-center font-semibold hidden md:table-cell">RMI</TableHead>
                <TableHead className="w-20 text-center font-semibold hidden md:table-cell">RMF</TableHead>
                <TableHead className="w-28 text-center font-semibold hidden sm:table-cell">B/M Boursiers</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedRankings.map((row, index) => (
                <motion.tr
                  key={row.rank}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.03 }}
                  className={`
                    border-b border-border last:border-0 transition-colors
                    ${row.highlight 
                      ? 'bg-gradient-to-r from-primary/15 via-primary/10 to-gold/10 hover:from-primary/20 hover:via-primary/15 hover:to-gold/15' 
                      : 'hover:bg-muted/50'
                    }
                  `}
                >
                  <TableCell className="text-center">
                    <span className={`
                      inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold
                      ${row.highlight 
                        ? 'bg-primary text-primary-foreground' 
                        : row.rank <= 3 
                          ? 'bg-gold/20 text-gold' 
                          : 'bg-muted text-muted-foreground'
                      }
                    `}>
                      {row.rank}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`font-medium ${row.highlight ? 'text-primary font-semibold' : 'text-foreground'}`}>
                      {row.name}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`font-bold ${row.highlight ? 'text-primary text-lg' : 'text-foreground'}`}>
                      {row.note.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground text-xs">/100</span>
                  </TableCell>
                  <TableCell className="text-center hidden md:table-cell text-muted-foreground">
                    {row.rmi.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center hidden md:table-cell">
                    <span className={row.highlight ? 'font-semibold text-primary' : 'text-muted-foreground'}>
                      {row.rmf.toLocaleString()}
                    </span>
                  </TableCell>
                  <TableCell className="text-center hidden sm:table-cell">
                    <BoursiersCell value={row.bmBoursiers} />
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </motion.div>
  );
};
