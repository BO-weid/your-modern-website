import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BlogBrochureBannerProps {
  formationTags: string[];
}

const BROCHURE_CONFIG: Record<string, { 
  label: string; 
  brochureUrl: string;
}> = {
  'prepa-ecg': {
    label: 'Prépa ECG',
    brochureUrl: '/brochure?program=ecg',
  },
  'prepa-ecg-cube': {
    label: 'Khûbe ECG',
    brochureUrl: '/brochure?program=ecg',
  },
  'prepa-mpsi': {
    label: 'Prépa Scientifique',
    brochureUrl: '/brochure?program=mpsi',
  },
  'weid-school-talents': {
    label: 'WeiD School Talents',
    brochureUrl: '/brochure?program=talents',
  },
  'school-talents': {
    label: 'WeiD School Talents',
    brochureUrl: '/brochure?program=talents',
  },
};

const BlogBrochureBanner = ({ formationTags }: BlogBrochureBannerProps) => {
  // Get the first matching formation
  const matchingTag = formationTags.find(tag => BROCHURE_CONFIG[tag]);
  
  if (!matchingTag) return null;
  
  const config = BROCHURE_CONFIG[matchingTag];

  return (
    <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 mb-6 flex items-center justify-between flex-wrap gap-3">
      <span className="text-sm text-foreground">
        📚 Cet article concerne la formation <strong>{config.label}</strong>
      </span>
      <Button asChild size="sm" variant="default">
        <Link to={config.brochureUrl}>
          <Download className="mr-2 h-4 w-4" />
          Télécharger la brochure
        </Link>
      </Button>
    </div>
  );
};

export default BlogBrochureBanner;
