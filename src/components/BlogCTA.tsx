import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface BlogCTAProps {
  formationTags: string[];
}

const CTA_CONFIG: Record<string, { title: string; description: string; link: string; buttonText: string }> = {
  'prepa-ecg': {
    title: 'Intégrer la Prépa ECG WeiD',
    description: 'Découvrez notre prépa aux grandes écoles de commerce avec un accompagnement personnalisé.',
    link: '/candidature?program=ecg',
    buttonText: 'Candidater en ECG',
  },
  'prepa-ecg-cube': {
    title: 'Rejoindre notre Khûbe ECG',
    description: 'Une troisième année pour maximiser vos chances aux concours des meilleures écoles.',
    link: '/candidature?program=ecg-cube',
    buttonText: 'Candidater en Khûbe',
  },
  'prepa-mpsi': {
    title: 'Intégrer la Prépa MPSI WeiD',
    description: 'Une formation d\'excellence pour intégrer les meilleures écoles d\'ingénieurs.',
    link: '/candidature?program=mpsi',
    buttonText: 'Candidater en MPSI',
  },
  'school-talents': {
    title: 'Découvrir School Talents',
    description: 'Le programme unique pour concilier études d\'excellence et passion sportive ou artistique.',
    link: '/candidature?program=talents',
    buttonText: 'Candidater à School Talents',
  },
};

const BlogCTA = ({ formationTags }: BlogCTAProps) => {
  // Get unique CTAs based on tags
  const ctas = formationTags
    .filter(tag => CTA_CONFIG[tag])
    .map(tag => ({ tag, ...CTA_CONFIG[tag] }));

  // If no specific CTAs, show generic one
  if (ctas.length === 0) {
    return (
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Découvrez nos formations
        </h3>
        <p className="text-muted-foreground mb-4">
          Prépas ECG, MPSI et School Talents : trouvez la formation qui vous correspond.
        </p>
        <Button asChild>
          <Link to="/candidature">
            Candidater maintenant
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  // Show specific CTAs
  return (
    <div className="space-y-4">
      {ctas.map(cta => (
        <div 
          key={cta.tag}
          className="bg-primary/5 border border-primary/20 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-foreground mb-2">
            {cta.title}
          </h3>
          <p className="text-muted-foreground mb-4">
            {cta.description}
          </p>
          <Button asChild>
            <Link to={cta.link}>
              {cta.buttonText}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      ))}
    </div>
  );
};

export default BlogCTA;
