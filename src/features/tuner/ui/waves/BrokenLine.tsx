import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { MicrophoneErrorReason } from '@/shared/audio';
import { theme } from '@/shared/theme';

interface BrokenLineProps {
  reason: MicrophoneErrorReason;
  width: number;
  height: number;
}

/** The pictures are drawn for a line of this height and shrink with it. */
const PICTURE_HEIGHT = 86;
/** Half the gap in the line, which holds the picture. */
const HALF_GAP = 44;

/** The line that carries the sound, interrupted: the microphone is shut, or nothing is plugged in. */
export function BrokenLine({ reason, width, height }: BrokenLineProps) {
  const id = useId();
  const reach = width / 2;
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`${-reach} ${-height / 2} ${width} ${height}`}
      fill="none"
      aria-hidden
    >
      <Defs>
        <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={-reach} y1={0} x2={reach} y2={0}>
          <Stop offset={0} stopColor={theme.colors.muted} stopOpacity={0} />
          <Stop offset={0.25} stopColor={theme.colors.muted} />
          <Stop offset={0.75} stopColor={theme.colors.muted} />
          <Stop offset={1} stopColor={theme.colors.muted} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d={`M${-reach} 0H${-HALF_GAP}M${HALF_GAP} 0H${reach}`}
        stroke={`url(#${id})`}
        strokeWidth={2}
      />
      <G transform={`scale(${Math.min(1, height / PICTURE_HEIGHT)})`}>
        {reason === 'permission-denied' ? <ShutMicrophone /> : <PulledPlug />}
      </G>
    </Svg>
  );
}

function ShutMicrophone() {
  const { sharp, cream } = theme.colors;
  return (
    <>
      <Circle r={36} stroke={sharp} strokeOpacity={0.25} strokeWidth={10} />
      <Circle r={31} stroke={sharp} strokeWidth={2.5} />
      <G stroke={cream} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        <Path d="M0 -17a5.5 5.5 0 0 1 5.5 5.5v8a5.5 5.5 0 0 1 -11 0v-8a5.5 5.5 0 0 1 5.5 -5.5ZM-11 -3a11 11 0 0 0 22 0M0 8.5v7" />
      </G>
      <Path d="M-22 -22L22 22" stroke={sharp} strokeWidth={2.5} />
    </>
  );
}

function PulledPlug() {
  const { amber, cream, raised } = theme.colors;
  return (
    <>
      <Path d="M8 -9l4 -7M8 9l4 7M7 0h6" stroke={amber} strokeWidth={2.4} strokeLinecap="round" />
      <G stroke={cream} strokeWidth={2.2} strokeLinejoin="round">
        <Rect x={-HALF_GAP} y={-9} width={24} height={18} rx={5} fill={raised} />
        <Path d="M-20 -4.5H-6L-1 0L-6 4.5H-20Z" fill={cream} />
        <Path d="M-11 -4.5V4.5" stroke={raised} />
        <Path d="M22 -12H36a8 8 0 0 1 8 8V4a8 8 0 0 1 -8 8H22Z" fill={raised} />
        <Path d="M22 -5H31V5H22" />
      </G>
    </>
  );
}
