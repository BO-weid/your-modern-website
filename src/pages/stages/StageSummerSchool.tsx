import { StageLandingPage } from '@/components/StageLandingPage';
import { getStageById } from '@/data/stages';
import { useStageBySlug } from '@/hooks/useStages';

const StageSummerSchool = () => {
  const stage = getStageById('summer-camp');
  const { data: dbStage } = useStageBySlug('summer-camp');

  if (!stage) {
    return <div>Stage non trouvé</div>;
  }

  return <StageLandingPage stage={stage} dbStage={dbStage} />;
};

export default StageSummerSchool;
