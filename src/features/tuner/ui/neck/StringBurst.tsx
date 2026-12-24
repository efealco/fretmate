import { useCallback, useRef } from 'react';
import { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { setPathData, useFrameLoop } from '@/shared/motion';
import { theme } from '@/shared/theme';

import { useFuseTime } from '../useFuseTime';
import { BURST_SECONDS, getCometPath, getFretFlashPath, getRingPath } from './burstPaths';
import { FADE } from './FretboardArt';
import { getPeg } from './neckGeometry';

interface StringBurstProps {
  index: number;
  length: number;
  isInTune: boolean;
}

const COMET_GRADIENT_ID = 'tuner-comet';

/** Light that shoots down a string at the moment it comes in tune. */
export function StringBurst({ index, length, isInTune }: StringBurstProps) {
  const rings = useRef<Path>(null);
  const cometGlow = useRef<Path>(null);
  const comet = useRef<Path>(null);
  const flash = useRef<Path>(null);
  const fusedAt = useFuseTime(isInTune);

  const drawFrame = useCallback(
    (seconds: number) => {
      const elapsed = seconds - fusedAt.current;
      const cometPath = getCometPath(index, elapsed, length);
      setPathData(comet.current, cometPath);
      setPathData(cometGlow.current, cometPath);
      setPathData(rings.current, getRingPath(getPeg(index).post, elapsed));
      setPathData(flash.current, getFretFlashPath(index, elapsed, length));
      return elapsed < BURST_SECONDS;
    },
    // `isInTune` is not read, but has to wake the loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, length, isInTune, fusedAt],
  );
  useFrameLoop(drawFrame);

  const cream = theme.colors.cream;
  return (
    <>
      <Defs>
        <LinearGradient
          id={COMET_GRADIENT_ID}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={0}
          x2={0}
          y2={length}
        >
          <Stop offset={FADE.start} stopColor={cream} />
          <Stop offset={FADE.end} stopColor={cream} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        ref={flash}
        d=""
        stroke={theme.colors.tuned}
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeOpacity={0.8}
      />
      <Path
        ref={rings}
        d=""
        fill="none"
        stroke={theme.colors.tuned}
        strokeWidth={1.8}
        strokeOpacity={0.75}
      />
      <Path
        ref={cometGlow}
        d=""
        fill={theme.colors.tuned}
        fillOpacity={0.3}
        stroke={theme.colors.tuned}
        strokeWidth={7}
        strokeLinejoin="round"
        strokeOpacity={0.2}
      />
      <Path ref={comet} d="" fill={`url(#${COMET_GRADIENT_ID})`} />
    </>
  );
}
