import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';

const StageSummerSchool = () => {
  const stage = getStageById('summer-camp');
  
  if (!stage) {
    return <div>Stage non trouvé</div>;
  }
  
  return <StageLandingPage stage={stage} />;
};

export default StageSummerSchool;
