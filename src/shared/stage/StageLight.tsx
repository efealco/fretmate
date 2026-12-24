import { useId } from 'react';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { theme, type ColorName } from '@/shared/theme';

/** Steep at first and flat towards the end, so that a light has no visible edge. */
export const LIGHT_FALLOFF = [
  { offset: 0, share: 1 },
  { offset: 0.25, share: 0.68 },
  { offset: 0.5, share: 0.32 },
  { offset: 0.75, share: 0.08 },
  { offset: 1, share: 0 },
] as const;

interface StageLightProps {
  color: ColorName;
  /** Opacity in the middle of the light. */
  strength: number;
}

/** A soft pool of light that fills its container. */
export function StageLight({ color, strength }: StageLightProps) {
  const gradientId = useId();
  const stopColor = theme.colors[color];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden>
      <Defs>
        <RadialGradient id={gradientId} cx="50%" cy="50%" r="50%">
          {LIGHT_FALLOFF.map(({ offset, share }) => (
            <Stop
              key={offset}
              offset={offset}
              stopColor={stopColor}
              stopOpacity={strength * share}
            />
          ))}
        </RadialGradient>
      </Defs>
      <Rect width={1} height={1} fill={`url(#${gradientId})`} />
    </Svg>
  );
}
