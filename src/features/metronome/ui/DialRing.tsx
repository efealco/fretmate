import { useId } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import { theme, withAlpha } from '@/shared/theme';

import { scalePath } from './dialGeometry';
import { DialHandle } from './DialHandle';
import { DIAL } from './dialProportions';

interface DialRingProps {
  radius: number;
  tempo: number;
  isDragging: boolean;
}

/** The part of the dial that is turned: a raised ring with a tick per beat per minute. */
export function DialRing({ radius, tempo, isDragging }: DialRingProps) {
  const gradientId = useId();
  const ringWidth = radius * DIAL.ringWidth;
  const innerRadius = radius - ringWidth;
  const ticks = {
    outerRadius: radius * (1 - DIAL.tickInset),
    length: radius * DIAL.tickLength,
  };
  return (
    <Svg
      width={2 * radius}
      height={2 * radius}
      viewBox={`${-radius} ${-radius} ${2 * radius} ${2 * radius}`}
      fill="none"
      style={{ pointerEvents: 'none' }}
      aria-hidden
    >
      <Defs>
        <LinearGradient id={`${gradientId}ring`} x1="0.3" y1="0" x2="0.7" y2="1">
          <Stop offset={0} stopColor={theme.colors.cream} stopOpacity={0.12} />
          <Stop offset={0.5} stopColor={theme.colors.night} stopOpacity={0} />
          <Stop offset={1} stopColor={theme.colors.night} stopOpacity={0.5} />
        </LinearGradient>
        <RadialGradient id={`${gradientId}hole`} cx="50%" cy="50%" r="50%">
          <Stop offset={0.55} stopColor={theme.colors.night} stopOpacity={0.55} />
          <Stop offset={1} stopColor={theme.colors.night} />
        </RadialGradient>
      </Defs>
      <Circle r={innerRadius} fill={`url(#${gradientId}hole)`} />
      <Circle r={radius - ringWidth / 2} stroke={theme.colors.raised} strokeWidth={ringWidth} />
      <Circle
        r={radius - ringWidth / 2}
        stroke={`url(#${gradientId}ring)`}
        strokeWidth={ringWidth}
      />
      <Circle r={radius - 0.75} stroke={withAlpha('cream', 0.22)} strokeWidth={1.5} />
      <Circle r={innerRadius} stroke={withAlpha('night', 0.8)} strokeWidth={3} />
      <Path d={scalePath(ticks)} stroke={withAlpha('cream', 0.26)} strokeWidth={1.25} />
      <DialHandle radius={radius} ticks={ticks} tempo={tempo} isDragging={isDragging} />
    </Svg>
  );
}
