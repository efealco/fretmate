import { Screen } from '@/shared/ui';

import { useIsPracticeLogLoaded } from '../state/useIsPracticeLogLoaded';
import { usePracticeTranslation } from '../strings';
import { PracticeDashboard } from './PracticeDashboard';

export function PracticeScreen() {
  const t = usePracticeTranslation();
  const isLoaded = useIsPracticeLogLoaded();
  return <Screen title={t('title')}>{isLoaded && <PracticeDashboard />}</Screen>;
}
