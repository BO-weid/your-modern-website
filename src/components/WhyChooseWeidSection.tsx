import { motion } from 'framer-motion';
import { CircularValueCards } from '@/components/CircularValueCards';
import { Sparkles, Target, Users, BookOpen, LucideIcon } from 'lucide-react';

interface CardData {
  icon: LucideIcon;
  title: string;
  content: React.ReactNode;
}

interface WhyChooseWeidSectionProps {
  variant?: 'ecg' | 'mpsi' | 'talents';
  subtitle?: string;
  title?: React.ReactNode;
  customCards?: CardData[];
}

// Default values cards shared across all formations
const defaultValeurs: CardData[] = [
  {
    icon: Sparkles,
    title: 'Notre état d\'esprit',
    content: (
      <>
        <p>Pour certains, la prépa c'est « marche ou crève », apprends par cœur et ne pose pas de questions, fonds-toi dans le moule.</p>
        <p>Nous ne confondons pas émulation et humiliation. Nous nous appuyons sur un environnement enthousiaste et stimulant, préférons l'artisanat à l'usine, résistons à la tendance de produire en série des étudiants en kit et nourris aux seuls « par cœur » et softskills.</p>
        <p className="font-medium text-foreground">Pour nous, la prépa c'est :</p>
        <ul className="list-disc list-inside space-y-1 pl-2">
          <li>Comprends ce que tu dis</li>
          <li>Maîtrise ta manière de l'écrire et de le dire</li>
          <li>Tes soft skills ne feront pas illusion longtemps</li>
          <li>La compétence fait l'éloquence et non l'inverse</li>
          <li>La confiance en soi n'est pas un moyen, c'est le résultat d'un travail</li>
          <li>Cultive tes intérêts artistiques, culturels, sportifs et ta singularité</li>
          <li>Prends ce que tu fais au sérieux sans te prendre au sérieux</li>
        </ul>
        <p>Un cours est là pour permettre de cadrer, développer et autonomiser une pensée, d'accroître l'agilité intellectuelle, de gagner en confiance pour aborder quelque sujet de concours que ce soit.</p>
        <p>Notre campus est pour cela un lieu de travail, de préparation à des concours mais aussi d'échanges interdisciplinaires.</p>
      </>
    )
  },
  {
    icon: Target,
    title: 'Notre recrutement',
    content: (
      <>
        <p>Nous ne recrutons pas uniquement les meilleurs dossiers pour nous targuer ensuite de taux d'intégration exceptionnels.</p>
        <p>Après examen minutieux du dossier, nous recrutons avec discernement des personnalités ambitieuses qui nous séduisent au terme d'un entretien (évidemment gratuit) de près d'une heure.</p>
        <p>Qui dit éducation dit aussi responsabilité vis-à-vis des familles et des étudiants : chez WeiD, aucun préparationnaire ne se voit dissimulé dans des « sous-marques » aux effectifs incertains, ne se voit contraint de dissimuler sa classe préparatoire ou interdire de passer le concours pour élever artificiellement les résultats.</p>
      </>
    )
  },
  {
    icon: Users,
    title: 'Nos effectifs',
    content: (
      <>
        <p>Pas de mauvaise surprise à la rentrée chez WeiD quant aux effectifs (limités à 28 par classe) et aux professeurs annoncés (puisque nous n'avons qu'une classe dans chaque filière.)</p>
        <p>À l'heure du déclin marqué du niveau des bacheliers, il nous paraît essentiel de limiter les effectifs de classe pour que chaque étudiant, ses faiblesses et ses forces, soit connu d'un professeur, bénéficie de corrections de copies attentives à chaque erreur, de préparations orales plus respectueuses d'une singularité.</p>
      </>
    )
  },
  {
    icon: BookOpen,
    title: 'Notre rapport au savoir',
    content: (
      <>
        <p>Chez WeiD, nous traitons un programme, pas uniquement des sujets ayant des chances de « tomber » à un concours : nous considérons avoir une responsabilité quant au niveau des étudiants qui seront diplômés d'une Grande École.</p>
        <p>Nous œuvrons à forger aux valeurs (capacités de travail, résilience, esprit critique, intégrité…) et aux compétences nécessaires pour relever les défis de demain.</p>
      </>
    )
  }
];

export const WhyChooseWeidSection = ({ 
  variant = 'ecg',
  subtitle = 'Exigeant, stimulant, enthousiasmant',
  title,
  customCards
}: WhyChooseWeidSectionProps) => {
  const cards = customCards || defaultValeurs;

  const defaultTitle = (
    <>Pourquoi choisir <span className="text-gradient">WeiD</span> ?</>
  );

  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <span className="section-subheading">{subtitle}</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
            {title || defaultTitle}
          </h2>
        </motion.div>

        <CircularValueCards cards={cards} />
      </div>
    </section>
  );
};
