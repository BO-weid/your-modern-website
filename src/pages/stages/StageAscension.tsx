import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';

const StageAscension = () => {
  const stage = getStageById('weid-ascension');
  
  if (!stage) {
    return <div>Stage non trouvé</div>;
  }
  
  return <StageLandingPage stage={stage} />;
};

export default StageAscension;
