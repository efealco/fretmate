import { useCallback, useRef } from 'react';
import Svg, { Path } from 'react-native-svg';

import {
  pluckEnvelope,
  setPathData,
  STRING_PLUCK,
  useFrameLoop,
  usePluckTime,
} from '@/shared/motion';
import { theme, type ColorName } from '@/shared/theme';

import type { PracticeFocus } from '../domain/session';
import { FIGURE_SIZE, focusFigures } from './focusFigures';

interface FocusFigureProps {
  focus: PracticeFocus;
  color: ColorName;
  /** Width in points. */
  size?: number;
  /** Rings when it becomes true. */
  isPlucked?: boolean;
}

const SWINGS_PER_SECOND = 9;
const STROKE_WIDTH = 1.75;
const NOTE_SIZE = 6.5;

/** Decorative: the name of the focus stands next to it. */
export function FocusFigure({
  focus,
  color,
  size = FIGURE_SIZE.width,
  isPlucked = false,
}: FocusFigureProps) {
  const strings = useRef<Path>(null);
  const pluckedAtRef = usePluckTime(isPlucked ? 'plucked' : 'still');
  const { strings: getStrings, notes } = focusFigures[focus];

  const drawFrame = useCallback(
    (seconds: number) => {
      const elapsed = seconds - pluckedAtRef.current;
      const isStill = !isPlucked || elapsed > STRING_PLUCK.ringSeconds;
      const swing = Math.cos(2 * Math.PI * SWINGS_PER_SECOND * seconds);
      setPathData(
        strings.current,
        getStrings(isStill ? 0 : swing * pluckEnvelope(elapsed, STRING_PLUCK)),
      );
      return !isStill;
    },
    [getStrings, isPlucked, pluckedAtRef],
  );
  useFrameLoop(drawFrame);

  return (
    <Svg
      width={size}
      height={(size * FIGURE_SIZE.height) / FIGURE_SIZE.width}
      viewBox={`0 0 ${FIGURE_SIZE.width} ${FIGURE_SIZE.height}`}
      fill="none"
      stroke={theme.colors[color]}
      strokeLinecap="round"
      aria-hidden
    >
      <Path ref={strings} d={getStrings(0)} strokeWidth={STROKE_WIDTH} />
      <Path d={notes.map(({ x, y }) => `M${x} ${y}h0.01`).join('')} strokeWidth={NOTE_SIZE} />
    </Svg>
  );
}
