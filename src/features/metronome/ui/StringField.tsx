import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { readFrameClock, setPathData, useFrameLoop } from '@/shared/motion';
import { theme, type ColorName } from '@/shared/theme';

import { isAccented } from '../domain/timeSignature';
import { getBeatAngle } from './dialGeometry';
import { FIELD_REACH, stringFieldPaths, WAVE_SECONDS, type BeatWave } from './beatWaves';

interface StringFieldProps {
  dialRadius: number;
  /** Space around the centre of the dial that the strings may use. */
  top: number;
  bottom: number;
  side: number;
  beatsPerBar: number;
  currentBeat: number | null;
}

/** At the fastest tempo no more than these are still ringing. */
const MAX_WAVES = 6;
const LAYERS = { strings: 'cream', accents: 'amber' } as const satisfies Record<string, ColorName>;

function useBeatWaves(currentBeat: number | null, beatsPerBar: number) {
  const waves = useRef<readonly BeatWave[]>([]);
  const previousBeat = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (previousBeat.current === currentBeat) return;
    previousBeat.current = currentBeat;
    if (currentBeat === null) return;
    const wave: BeatWave = {
      startedAt: readFrameClock(),
      isAccented: isAccented(currentBeat),
      angle: getBeatAngle(currentBeat, beatsPerBar),
    };
    waves.current = [...waves.current, wave].slice(-MAX_WAVES);
  }, [currentBeat, beatsPerBar]);
  return waves;
}

/** The strings around the dial: still until a beat runs through them. Decorative. */
export function StringField({
  dialRadius,
  top,
  bottom,
  side,
  beatsPerBar,
  currentBeat,
}: StringFieldProps) {
  const gradientId = useId();
  const strings = useRef<Path>(null);
  const accents = useRef<Path>(null);
  const waves = useBeatWaves(currentBeat, beatsPerBar);

  const drawFrame = useCallback(
    (seconds: number) => {
      const shape = { dialRadius, top, bottom, side };
      const paths = stringFieldPaths(shape, waves.current, seconds);
      setPathData(strings.current, paths.strings);
      setPathData(accents.current, paths.accents);
      return waves.current.some(({ startedAt }) => seconds - startedAt < WAVE_SECONDS);
    },
    // `currentBeat` is not read, but a new one has to wake strings that have come to rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dialRadius, top, bottom, side, waves, currentBeat],
  );
  useFrameLoop(drawFrame);

  const reach = dialRadius * FIELD_REACH;
  const atRest = stringFieldPaths({ dialRadius, top, bottom, side }, [], 0);
  return (
    <Svg
      width={2 * reach}
      height={top + bottom}
      viewBox={`${-reach} ${-top} ${2 * reach} ${top + bottom}`}
      style={[styles.field, { marginLeft: -reach, marginTop: -top }]}
      aria-hidden
    >
      <Defs>
        {Object.entries(LAYERS).map(([layer, color]) => (
          <RadialGradient
            key={layer}
            id={`${gradientId}${layer}`}
            gradientUnits="userSpaceOnUse"
            cx={0}
            cy={0}
            r={reach}
          >
            <Stop offset={1 / FIELD_REACH} stopColor={theme.colors[color]} stopOpacity={0.95} />
            <Stop offset={1} stopColor={theme.colors[color]} stopOpacity={0.1} />
          </RadialGradient>
        ))}
      </Defs>
      <Path
        ref={strings}
        d={atRest.strings}
        fill={`url(#${gradientId}strings)`}
        fillRule="evenodd"
      />
      <Path
        ref={accents}
        d={atRest.accents}
        fill={`url(#${gradientId}accents)`}
        fillRule="evenodd"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  field: { position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none' },
});
