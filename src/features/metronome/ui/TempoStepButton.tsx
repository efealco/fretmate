import type { ComponentType } from 'react';

import { IconButton, type IconProps } from '@/shared/ui';

import { clampTempo } from '../domain/tempo';
import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { useMetronomeTranslation } from '../strings';

interface TempoStepButtonProps {
  /** Beats per minute to add; negative slows down. */
  step: number;
  icon: ComponentType<IconProps>;
}

export function TempoStepButton({ step, icon }: TempoStepButtonProps) {
  const t = useMetronomeTranslation();
  const { tempo, adjustTempo } = useMetronomeSettings();
  const isAtLimit = clampTempo(tempo + step) === tempo;
  return (
    <IconButton
      icon={icon}
      accessibilityLabel={t(step < 0 ? 'slowDown' : 'speedUp', { step: Math.abs(step) })}
      onPress={() => adjustTempo(step)}
      disabled={isAtLimit}
    />
  );
}
