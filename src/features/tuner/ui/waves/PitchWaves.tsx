import { useCallback, useRef } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { setPathData, useFrameLoop } from '@/shared/motion';
import { theme, type ColorName } from '@/shared/theme';

import { useFuseTime } from '../useFuseTime';
import {
  advanceMotion,
  getGlintPath,
  getPlayerPath,
  getRestingMotion,
  getTargetPath,
  isStill,
  type PitchWaveTarget,
} from './pitchWaves';

interface PitchWavesProps extends PitchWaveTarget {
  width: number;
  height: number;
  /** Colour of the player's wave. */
  color: ColorName;
}

const LINES = [0, 1, 2] as const;
const LEAD_WIDTH = 2.6;
const LINE_WIDTH = 1.1;
const LINE_OPACITIES = [1, 0.6, 0.4] as const;
const HALOS = [
  { width: 30, opacity: 0.06 },
  { width: 17, opacity: 0.1 },
  { width: 8, opacity: 0.2 },
] as const;
/** Two waves in one place shine brighter than each alone. */
const FUSED_GLOW = 1.8;
/**
 * Not from `useId`: the static page and the app get different ids from it, so paths that appear
 * later would look for a gradient that is not there.
 */
const GRADIENT_IDS = { player: 'tuner-player-wave', target: 'tuner-target-wave' } as const;
/** The waves come out of the dark at the edges of the screen. */
const EDGE_FADE = 0.16;

/** The target's wave and the player's: apart while the string is off, one line when it is in tune. */
export function PitchWaves({
  width,
  height,
  color,
  cents,
  isInTune,
  targetLevel,
  playerLevel,
}: PitchWavesProps) {
  const glint = useRef<Path>(null);
  const core = useRef<Path>(null);
  const halos = useRef<(Path | null)[]>([]);
  const targetLines = useRef<(Path | null)[]>([]);
  const playerLines = useRef<(Path | null)[]>([]);
  const fusedAt = useFuseTime(isInTune);

  const resting = getRestingMotion({ cents, isInTune, targetLevel, playerLevel });
  const motion = useRef(resting);

  const drawFrame = useCallback(
    (seconds: number, deltaSeconds: number) => {
      const target = { cents, isInTune, targetLevel, playerLevel };
      const area = { width, height };
      const next = advanceMotion(motion.current, target, deltaSeconds);
      motion.current = next;
      const playerPath = getPlayerPath(area, next, 0);
      setPathData(core.current, playerPath);
      halos.current.forEach((halo) => setPathData(halo, playerPath));
      LINES.forEach((line) => {
        setPathData(targetLines.current[line] ?? null, getTargetPath(area, next, line));
        setPathData(playerLines.current[line] ?? null, getPlayerPath(area, next, line));
      });
      setPathData(glint.current, getGlintPath(area, next, seconds - fusedAt.current));
      return !isStill(next, target);
    },
    [width, height, cents, isInTune, targetLevel, playerLevel, fusedAt],
  );
  useFrameLoop(drawFrame);

  const area = { width, height };
  const playerPaint = `url(#${GRADIENT_IDS.player})`;
  const targetPaint = `url(#${GRADIENT_IDS.target})`;
  return (
    <Svg width={width} height={height} fill="none" aria-hidden>
      <Defs>
        <EdgeFade id={GRADIENT_IDS.player} width={width} color={color} />
        <EdgeFade id={GRADIENT_IDS.target} width={width} color="cream" />
      </Defs>
      {LINES.map((line) => (
        <Path
          key={line}
          ref={(path) => {
            targetLines.current[line] = path;
          }}
          d={getTargetPath(area, resting, line)}
          stroke={targetPaint}
          strokeWidth={line === 0 ? LEAD_WIDTH : LINE_WIDTH}
          strokeOpacity={LINE_OPACITIES[line]}
        />
      ))}
      {cents !== null &&
        HALOS.map((halo, index) => (
          <Path
            key={halo.width}
            ref={(path) => {
              halos.current[index] = path;
            }}
            d={getPlayerPath(area, resting, 0)}
            stroke={playerPaint}
            strokeWidth={halo.width}
            strokeOpacity={halo.opacity * (isInTune ? FUSED_GLOW : 1)}
          />
        ))}
      {LINES.map((line) => (
        <Path
          key={line}
          ref={(path) => {
            playerLines.current[line] = path;
          }}
          d={getPlayerPath(area, resting, line)}
          stroke={playerPaint}
          strokeWidth={line === 0 ? LEAD_WIDTH : LINE_WIDTH}
          strokeOpacity={LINE_OPACITIES[line]}
        />
      ))}
      {isInTune && (
        <Path
          ref={core}
          d={getPlayerPath(area, resting, 0)}
          stroke={targetPaint}
          strokeWidth={1.2}
        />
      )}
      <Path
        ref={glint}
        d=""
        stroke={theme.colors.cream}
        strokeWidth={5}
        strokeLinecap="round"
        strokeOpacity={0.9}
      />
    </Svg>
  );
}

/** In user space, because a still line has no height for a gradient of its own. */
function EdgeFade({ id, width, color }: { id: string; width: number; color: ColorName }) {
  const stopColor = theme.colors[color];
  return (
    <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={width} y2={0}>
      <Stop offset={0} stopColor={stopColor} stopOpacity={0} />
      <Stop offset={EDGE_FADE} stopColor={stopColor} />
      <Stop offset={1 - EDGE_FADE} stopColor={stopColor} />
      <Stop offset={1} stopColor={stopColor} stopOpacity={0} />
    </LinearGradient>
  );
}
