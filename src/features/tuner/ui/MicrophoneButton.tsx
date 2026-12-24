import { Button } from '@/shared/ui';

import type { Tuner } from '../state/useTuner';
import { useTunerTranslation } from '../strings';
import { MicrophoneIcon, StopIcon } from './tunerIcons';

type MicrophoneButtonProps = Pick<Tuner, 'status' | 'start' | 'stop'>;

export function MicrophoneButton({ status, start, stop }: MicrophoneButtonProps) {
  const t = useTunerTranslation();
  const isOn = status === 'starting' || status === 'listening';
  if (isOn) return <Button label={t('stop')} icon={StopIcon} variant="secondary" onPress={stop} />;
  return (
    <Button
      label={t(status === 'idle' ? 'start' : 'retry')}
      icon={MicrophoneIcon}
      onPress={start}
    />
  );
}
