import { useCallback, useId, useRef } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { theme, type ColorName } from '@/shared/theme';

import { approach } from './easing';
import { wavePath } from './paths';
import { setPathData } from './setPathData';
import { useFrameLoop } from './useFrameLoop';

export interface WaveBundleProps {
  width: number;
  height: number;
  /** Colours from left to right. */
  colors?: readonly [ColorName, ...ColorName[]];
  lineCount?: number;
  /** 0 is a single still line, 1 fills the height. Changes are smoothed. */
  level?: number;
  /** Full waves across the width. */
  cycles?: number;
  /** Waves passing per second; negative ones run to the left. */
  speed?: number;
}

const LEVEL_SETTLE_SECONDS = 0.18;
const STILL_LEVEL = 0.004;
const LINE_WIDTH = 1.25;
const LEAD_LINE_WIDTH = 2.5;
const LINE_OPACITY = 0.55;
const HALO = { width: 9, opacity: 0.14 };
/** How far each line runs ahead of the one before it, in radians. */
const PHASE_STEP = 0.14;

/** The lead line swings fully; each following one a little less, down to the opposite side. */
function getLineAmplitude(index: number, lineCount: number): number {
  return Math.cos((Math.PI * index) / Math.max(1, lineCount));
}

/** A bundle of thin lines that carries the sound. Decorative: say what it means next to it. */
export function WaveBundle({
  width,
  height,
  colors = ['flat', 'cream', 'amber'],
  lineCount = 7,
  level = 1,
  cycles = 1.6,
  speed = 0.5,
}: WaveBundleProps) {
  const gradientId = useId();
  const halo = useRef<Path>(null);
  const lines = useRef<(Path | null)[]>([]);
  const motion = useRef({ level, phase: 0 });

  const getLinePath = useCallback(
    (index: number, lineLevel: number, phase: number) =>
      wavePath({
        from: { x: 0, y: height / 2 },
        to: { x: width, y: height / 2 },
        amplitude: ((height - HALO.width) / 2) * lineLevel * getLineAmplitude(index, lineCount),
        cycles,
        phase: phase + index * PHASE_STEP,
      }),
    [width, height, lineCount, cycles],
  );

  const drawFrame = useCallback(
    (_seconds: number, deltaSeconds: number) => {
      const smoothed = approach(motion.current.level, level, deltaSeconds, LEVEL_SETTLE_SECONDS);
      const isStill = level === 0 && smoothed < STILL_LEVEL;
      const phase = motion.current.phase + 2 * Math.PI * speed * deltaSeconds;
      motion.current = { level: isStill ? 0 : smoothed, phase };

      lines.current.forEach((line, index) =>
        setPathData(line, getLinePath(index, motion.current.level, phase)),
      );
      setPathData(halo.current, getLinePath(0, motion.current.level, phase));
      return !isStill;
    },
    [level, speed, getLinePath],
  );
  useFrameLoop(drawFrame);

  const stroke = `url(#${gradientId})`;
  return (
    <Svg width={width} height={height} fill="none" aria-hidden>
      <Defs>
        {/* In user space, because a still line has no height for a gradient of its own. */}
        <LinearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={0}
          x2={width}
          y2={0}
        >
          {colors.map((color, index) => (
            <Stop
              key={index}
              offset={index / Math.max(1, colors.length - 1)}
              stopColor={theme.colors[color]}
            />
          ))}
        </LinearGradient>
      </Defs>
      <Path
        ref={halo}
        d={getLinePath(0, level, 0)}
        stroke={stroke}
        strokeWidth={HALO.width}
        strokeOpacity={HALO.opacity}
      />
      {Array.from({ length: lineCount }, (_, index) => (
        <Path
          key={index}
          ref={(line) => {
            lines.current[index] = line;
          }}
          d={getLinePath(index, level, 0)}
          stroke={stroke}
          strokeWidth={index === 0 ? LEAD_LINE_WIDTH : LINE_WIDTH}
          strokeOpacity={index === 0 ? 1 : LINE_OPACITY}
        />
      ))}
    </Svg>
  );
}
