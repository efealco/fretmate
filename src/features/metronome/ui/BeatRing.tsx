import { useCallback, useLayoutEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import {
  pluckEnvelope,
  readFrameClock,
  setPathData,
  useFrameLoop,
  type PluckTiming,
} from '@/shared/motion';
import { theme, withAlpha } from '@/shared/theme';

import { isAccented } from '../domain/timeSignature';
import { useMetronomeTranslation } from '../strings';
import { beatPath } from './dialGeometry';
import { DIAL } from './dialProportions';

interface BeatRingProps {
  dialRadius: number;
  beatsPerBar: number;
  currentBeat: number | null;
}

/**
 * The bar as a ring of beats. Read as one image. It is not a live region: a screen reader
 * announcing every beat would talk over the clicks.
 */
export function BeatRing({ dialRadius, beatsPerBar, currentBeat }: BeatRingProps) {
  const t = useMetronomeTranslation();
  const label =
    currentBeat === null
      ? t('beatsPerBar', { total: beatsPerBar })
      : t('currentBeat', { current: currentBeat + 1, total: beatsPerBar });
  const radius = dialRadius * DIAL.beatRadius;

  return (
    <View accessible role="img" aria-label={label} style={styles.ring}>
      <Svg
        width={2 * dialRadius}
        height={2 * dialRadius}
        viewBox={`${-dialRadius} ${-dialRadius} ${2 * dialRadius} ${2 * dialRadius}`}
        aria-hidden
      >
        {Array.from({ length: beatsPerBar }, (_, index) => (
          <Path
            key={index}
            d={beatPath(index, beatsPerBar, { radius, thickness: getThickness(index, dialRadius) })}
            fill={isAccented(index) ? withAlpha('amber', 0.3) : withAlpha('cream', 0.17)}
          />
        ))}
        {currentBeat !== null && (
          <SoundingBeat
            key={currentBeat}
            index={currentBeat}
            beatsPerBar={beatsPerBar}
            dialRadius={dialRadius}
          />
        )}
      </Svg>
    </View>
  );
}

/** The accent is thicker, so it stands out without relying on colour. */
function getThickness(index: number, dialRadius: number): number {
  return dialRadius * (isAccented(index) ? DIAL.accentThickness : DIAL.beatThickness);
}

interface SoundingBeatProps {
  index: number;
  beatsPerBar: number;
  dialRadius: number;
}

/** Shorter than a beat at the fastest tempo. */
const SWELL: PluckTiming = { attackSeconds: 0.01, ringSeconds: 0.5 };
const HALO_SPREAD = 0.07;

/** Lit as long as the beat lasts; it swells at the click. */
function SoundingBeat({ index, beatsPerBar, dialRadius }: SoundingBeatProps) {
  const core = useRef<Path>(null);
  const halo = useRef<Path>(null);
  const startedAt = useRef(0);
  const color = isAccented(index) ? 'amber' : 'cream';
  const thickness = getThickness(index, dialRadius);

  const getPath = useCallback(
    (extraThickness: number) =>
      beatPath(index, beatsPerBar, {
        radius: dialRadius * DIAL.beatRadius,
        thickness: thickness + dialRadius * extraThickness,
      }),
    [index, beatsPerBar, dialRadius, thickness],
  );

  useLayoutEffect(() => {
    startedAt.current = readFrameClock();
  }, []);

  const drawFrame = useCallback(
    (seconds: number) => {
      const elapsed = seconds - startedAt.current;
      const swell = DIAL.beatSwell * pluckEnvelope(elapsed, SWELL);
      setPathData(core.current, getPath(swell));
      setPathData(halo.current, getPath(HALO_SPREAD + swell));
      return elapsed < SWELL.ringSeconds;
    },
    [getPath],
  );
  useFrameLoop(drawFrame);

  return (
    <>
      <Path ref={halo} d={getPath(HALO_SPREAD)} fill={withAlpha(color, 0.18)} />
      <Path ref={core} d={getPath(0)} fill={theme.colors[color]} />
    </>
  );
}

const styles = StyleSheet.create({
  ring: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
});
