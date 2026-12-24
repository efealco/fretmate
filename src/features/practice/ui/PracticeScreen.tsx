import { Screen } from '@/shared/ui';

import { usePracticeTranslation } from '../strings';

export function PracticeScreen() {
  const t = usePracticeTranslation();
  return <Screen title={t('title')} />;
}
