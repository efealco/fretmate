import type { MicrophoneErrorReason } from '@/shared/audio';
import { Card, Text } from '@/shared/ui';

import { useTunerTranslation } from '../strings';

export function MicrophoneProblem({ reason }: { reason: MicrophoneErrorReason }) {
  const t = useTunerTranslation();
  return (
    <Card>
      <Text variant="heading">{t(`${reason}.title`)}</Text>
      <Text color="inkSoft">{t(`${reason}.advice`)}</Text>
    </Card>
  );
}
