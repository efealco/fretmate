import { Screen } from '@/shared/ui';

import { useMetronomeTranslation } from '../strings';

export function MetronomeScreen() {
  const t = useMetronomeTranslation();
  return <Screen title={t('title')} />;
}
