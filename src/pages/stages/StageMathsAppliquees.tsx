import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';

const StageMathsAppliquees = () => {
  const stage = getStageById('maths-appliquees-2a');
  
  if (!stage) {
    return <div>Stage non trouvé</div>;
  }
  
  return <StageLandingPage stage={stage} />;
};

export default StageMathsAppliquees;
