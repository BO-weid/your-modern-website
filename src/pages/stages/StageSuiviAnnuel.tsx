import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';

const StageSuiviAnnuel = () => {
  const stage = getStageById('suivi-annuel');
  
  if (!stage) {
    return <div>Stage non trouvé</div>;
  }
  
  return <StageLandingPage stage={stage} />;
};

export default StageSuiviAnnuel;
