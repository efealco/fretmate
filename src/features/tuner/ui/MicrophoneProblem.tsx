import type { MicrophoneErrorReason } from '@/shared/audio';
import { Panel, Text } from '@/shared/ui';

import { useTunerTranslation } from '../strings';

export function MicrophoneProblem({ reason }: { reason: MicrophoneErrorReason }) {
  const t = useTunerTranslation();
  return (
    <Panel>
      <Text variant="heading">{t(`${reason}.title`)}</Text>
      <Text color="muted">{t(`${reason}.advice`)}</Text>
    </Panel>
  );
}
