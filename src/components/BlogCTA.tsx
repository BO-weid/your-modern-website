import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { getBrochureUrlByProgram } from '@/lib/brochureConfig';

interface BlogCTAProps {
  formationTags: string[];
}

const CTA_CONFIG: Record<string, { 
  title: string; 
  description: string; 
  link: string; 
  buttonText: string;
  brochureProgram?: string;
  programmeOfficielProgram?: string;
}> = {
  'prepa-ecg': {
    title: 'Intégrer la Prépa ECG WeiD',
    description: 'Découvrez notre prépa aux grandes écoles de commerce avec un accompagnement personnalisé.',
    link: '/candidature?program=ecg',
    buttonText: 'Candidater en ECG',
    brochureProgram: 'prepa-ecg',
    programmeOfficielProgram: 'programme-officiel-ecg',
  },
  'prepa-ecg-cube': {
    title: 'Rejoindre notre Khûbe ECG',
    description: 'Une troisième année pour maximiser vos chances aux concours des meilleures écoles.',
    link: '/candidature?program=ecg-cube',
    buttonText: 'Candidater en Khûbe',
    brochureProgram: 'prepa-ecg',
  },
  'prepa-mpsi': {
    title: 'Intégrer la Prépa MPSI WeiD',
    description: 'Une formation d\'excellence pour intégrer les meilleures écoles d\'ingénieurs.',
    link: '/candidature?program=mpsi',
    buttonText: 'Candidater en MPSI',
    brochureProgram: 'prepa-scientifique',
    programmeOfficielProgram: 'programme-officiel-mpsi',
  },
  'school-talents': {
    title: 'Découvrir School Talents',
    description: 'Le programme unique pour concilier études d\'excellence et passion sportive ou artistique.',
    link: '/candidature?program=talents',
    buttonText: 'Candidater à School Talents',
    brochureProgram: 'school-talents',
  },
};

const BlogCTA = ({ formationTags }: BlogCTAProps) => {
  const ctas = formationTags
    .filter(tag => CTA_CONFIG[tag])
    .map(tag => ({ tag, ...CTA_CONFIG[tag] }));

  if (ctas.length === 0) {
    return (
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-6 md:p-8">
        <h3 className="text-xl font-serif font-semibold text-foreground mb-3">
          Découvrez nos formations d'excellence
        </h3>
        <p className="text-muted-foreground mb-6">
          Prépas ECG, MPSI et School Talents : trouvez la formation qui vous correspond et construisez votre avenir.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/candidature">
              Candidater maintenant
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/brochure">
              <Download className="mr-2 h-4 w-4" />
              Télécharger une brochure
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {ctas.map(cta => {
        const programmeUrl = cta.programmeOfficielProgram
          ? getBrochureUrlByProgram(cta.programmeOfficielProgram)
          : null;

        return (
          <div 
            key={cta.tag}
            className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-6 md:p-8"
          >
            <h3 className="text-xl font-serif font-semibold text-foreground mb-3">
              {cta.title}
            </h3>
            <p className="text-muted-foreground mb-6">
              {cta.description}
            </p>
            
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to={cta.link}>
                  {cta.buttonText}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              {cta.brochureProgram && (
                <Button asChild variant="outline">
                  <Link to={`/brochure?program=${cta.brochureProgram}`}>
                    <Download className="mr-2 h-4 w-4" />
                    Télécharger la brochure
                  </Link>
                </Button>
              )}

              {programmeUrl && (
                <Button asChild variant="ghost" className="text-muted-foreground">
                  <a href={programmeUrl} target="_blank" rel="noopener noreferrer">
                    <FileText className="mr-2 h-4 w-4" />
                    Programme officiel
                  </a>
                </Button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default BlogCTA;
