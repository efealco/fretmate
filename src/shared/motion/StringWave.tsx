import { useCallback, useLayoutEffect, useRef } from 'react';
import { Path } from 'react-native-svg';

import { theme, type ColorName } from '@/shared/theme';

import { approach } from './easing';
import { readFrameClock } from './frameLoop';
import { stringBlurPath, stringPath, type Point } from './paths';
import { pluckEnvelope, STRING_PLUCK } from './pluck';
import { setPathData } from './setPathData';
import { useFrameLoop } from './useFrameLoop';

export interface StringWaveProps {
  from: Point;
  to: Point;
  color?: ColorName;
  strokeWidth?: number;
  /** Greatest swing to either side. */
  amplitude?: number;
  /** Plucks the string whenever it changes. */
  pluckKey?: string | number;
  /** Keeps the string sounding, 0 (still) to 1. */
  level?: number;
}

/** Slow enough to see, fast enough to read as a vibration. */
const SWINGS_PER_SECOND = 11;
const LEVEL_SETTLE_SECONDS = 0.12;
const STILL_STRENGTH = 0.01;
const BLUR_OPACITY = 0.16;

/** Clock time of the latest pluck; never for the value the string started with. */
export function usePluckTime(pluckKey: string | number | undefined) {
  const pluckedAt = useRef(-Infinity);
  const previousKey = useRef(pluckKey);
  useLayoutEffect(() => {
    if (previousKey.current === pluckKey) return;
    previousKey.current = pluckKey;
    pluckedAt.current = readFrameClock();
  }, [pluckKey]);
  return pluckedAt;
}

/** One guitar string, inside an `Svg`. It rests until it is plucked or given a level. */
export function StringWave({
  from,
  to,
  color = 'cream',
  strokeWidth = 1.5,
  amplitude = 8,
  pluckKey,
  level = 0,
}: StringWaveProps) {
  const core = useRef<Path>(null);
  const blur = useRef<Path>(null);
  const smoothedLevel = useRef(0);
  const pluckedAt = usePluckTime(pluckKey);
  const { x: fromX, y: fromY } = from;
  const { x: toX, y: toY } = to;

  const drawFrame = useCallback(
    (seconds: number, deltaSeconds: number) => {
      const start = { x: fromX, y: fromY };
      const end = { x: toX, y: toY };
      smoothedLevel.current = approach(
        smoothedLevel.current,
        level,
        deltaSeconds,
        LEVEL_SETTLE_SECONDS,
      );
      const elapsed = seconds - pluckedAt.current;
      const strength = Math.max(smoothedLevel.current, pluckEnvelope(elapsed, STRING_PLUCK));
      const isStill =
        level === 0 && strength < STILL_STRENGTH && elapsed > STRING_PLUCK.attackSeconds;
      const swing = isStill ? 0 : amplitude * strength;

      const displacement = swing * Math.cos(2 * Math.PI * SWINGS_PER_SECOND * seconds);
      setPathData(core.current, stringPath(start, end, displacement));
      setPathData(blur.current, stringBlurPath(start, end, swing));
      return !isStill;
    },
    // `pluckKey` is not read, but a new one has to wake a string that has come to rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fromX, fromY, toX, toY, level, amplitude, pluckKey, pluckedAt],
  );
  useFrameLoop(drawFrame);

  return (
    <>
      <Path
        ref={blur}
        d={stringBlurPath(from, to, 0)}
        fill={theme.colors[color]}
        fillOpacity={BLUR_OPACITY}
      />
      <Path
        ref={core}
        d={stringPath(from, to, 0)}
        fill="none"
        stroke={theme.colors[color]}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </>
  );
}
