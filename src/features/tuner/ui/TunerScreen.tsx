import { Screen } from '@/shared/ui';

import { useTunerTranslation } from '../strings';

export function TunerScreen() {
  const t = useTunerTranslation();
  return <Screen title={t('title')} />;
}
