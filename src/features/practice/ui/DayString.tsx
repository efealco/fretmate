import { useCallback, useRef } from 'react';
import Svg, { Path } from 'react-native-svg';

import {
  approach,
  pluckEnvelope,
  setPathData,
  STRING_PLUCK,
  stringBlurPath,
  stringPath,
  useFrameLoop,
  usePluckTime,
} from '@/shared/motion';
import { theme } from '@/shared/theme';

interface DayStringProps {
  height: number;
  /** Lit share of the string, 0 to 1. */
  length: number;
  isGoalReached: boolean;
  /** Plucks the string whenever it changes. */
  pluckKey: string;
}

export const DAY_STRING_WIDTH = 32;
/** Free space at both ends, for the round end and its glow. */
export const DAY_STRING_EDGE = 8;

const SWINGS_PER_SECOND = 10;
const SWING = { lit: 8, unlit: 5 };
const LENGTH_SETTLE_SECONDS = 0.28;
const STILL_LENGTH = 0.001;
const HALOS = [
  { width: 16, opacity: 0.12 },
  { width: 8, opacity: 0.24 },
] as const;

/** One day of the week. The practised part is lit, held by a finger where it ends. */
export function DayString({ height, length, isGoalReached, pluckKey }: DayStringProps) {
  const rest = useRef<Path>(null);
  const blur = useRef<Path>(null);
  const core = useRef<Path>(null);
  const finger = useRef<Path>(null);
  const halos = useRef<(Path | null)[]>([]);
  const shownLength = useRef(0);
  const pluckedAt = usePluckTime(pluckKey);

  const getPaths = useCallback(
    (litLength: number, displacement: number, swing: number) => {
      const x = DAY_STRING_WIDTH / 2;
      const bottom = height - DAY_STRING_EDGE;
      const top = { x, y: DAY_STRING_EDGE };
      const bridge = { x, y: bottom };
      const end = { x, y: bottom - (bottom - DAY_STRING_EDGE) * litLength };
      if (litLength < STILL_LENGTH) {
        return { rest: stringPath(top, bridge, displacement), blur: '', core: '', finger: '' };
      }
      return {
        rest: stringPath(top, end, 0),
        blur: stringBlurPath(end, bridge, swing),
        core: stringPath(end, bridge, displacement),
        finger: `M${end.x} ${end.y.toFixed(2)}h0.01`,
      };
    },
    [height],
  );

  const drawFrame = useCallback(
    (seconds: number, deltaSeconds: number) => {
      const elapsed = seconds - pluckedAt.current;
      shownLength.current = approach(
        shownLength.current,
        length,
        deltaSeconds,
        LENGTH_SETTLE_SECONDS,
      );
      const isStill =
        elapsed > STRING_PLUCK.ringSeconds && Math.abs(shownLength.current - length) < STILL_LENGTH;
      if (isStill) shownLength.current = length;

      const fullSwing = length > 0 ? SWING.lit : SWING.unlit;
      const swing = isStill ? 0 : fullSwing * pluckEnvelope(elapsed, STRING_PLUCK);
      const displacement = swing * Math.cos(2 * Math.PI * SWINGS_PER_SECOND * seconds);
      const paths = getPaths(shownLength.current, isStill ? 0 : displacement, swing);
      setPathData(rest.current, paths.rest);
      setPathData(blur.current, paths.blur);
      setPathData(core.current, paths.core);
      setPathData(finger.current, paths.finger);
      halos.current.forEach((halo) => setPathData(halo, paths.core));
      return !isStill;
    },
    // `pluckKey` is not read, but a new one has to wake a string that has come to rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [length, getPaths, pluckKey, pluckedAt],
  );
  useFrameLoop(drawFrame);

  const settled = getPaths(length, 0, 0);
  const light = isGoalReached ? theme.colors.tuned : theme.colors.amber;
  return (
    <Svg width={DAY_STRING_WIDTH} height={height} fill="none" strokeLinecap="round" aria-hidden>
      <Path
        ref={rest}
        d={settled.rest}
        stroke={theme.colors.cream}
        strokeOpacity={0.26}
        strokeWidth={1.25}
      />
      {HALOS.map((halo, index) => (
        <Path
          key={index}
          ref={(path) => {
            halos.current[index] = path;
          }}
          d={settled.core}
          stroke={light}
          strokeWidth={halo.width}
          strokeOpacity={halo.opacity * length}
        />
      ))}
      <Path ref={blur} d={settled.blur} fill={light} fillOpacity={0.2} />
      <Path ref={core} d={settled.core} stroke={light} strokeWidth={3} />
      <Path ref={finger} d={settled.finger} stroke={theme.colors.cream} strokeWidth={8} />
    </Svg>
  );
}
