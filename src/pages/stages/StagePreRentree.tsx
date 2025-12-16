import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';

const StagePreRentree = () => {
  const stage = getStageById('pre-rentree');
  
  if (!stage) {
    return <div>Stage non trouvé</div>;
  }
  
  return <StageLandingPage stage={stage} />;
};

export default StagePreRentree;
