import { useCallback, useId, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import {
  approach,
  pluckEnvelope,
  setPathData,
  useFrameLoop,
  usePluckTime,
  type PluckTiming,
} from '@/shared/motion';
import { theme } from '@/shared/theme';

import { MS_PER_MINUTE } from '../domain/duration';
import {
  burstPath,
  pointOnRing,
  radialStrokes,
  ringOffset,
  ringPath,
  type RingWave,
} from './ringPaths';

interface StringRingProps {
  size: number;
  /** Share of the daily goal, 0 to 1. */
  progress: number;
  /** Frets round the ring: the steps the goal consists of. */
  fretCount: number;
  isSounding: boolean;
  /** Plucks the whole ring whenever it changes. */
  pluckKey: number;
  /** Time on the clock; the string swings widest where its second hand would be. */
  getElapsedMs: () => number;
}

/** Room around the ring for sparks, outside the layout. */
const BLEED = 44;
const EDGE = 14;
const FRETS = { gap: 12, length: 6 };

const SOUNDING_AMPLITUDE = 9;
const PLUCK_AMPLITUDE = 15;
const RING_PLUCK: PluckTiming = { attackSeconds: 0.04, ringSeconds: 1.8 };
const RADIANS_PER_SECOND = 7;

const FILL_SETTLE_SECONDS = 0.35;
const RISE_SECONDS = 0.2;
const CALM_SECONDS = 0.55;
const STILL_AMPLITUDE = 0.05;
const STILL_FILL = 0.0005;
const BURST_TAIL_SECONDS = 1.2;

/** Share of the swing and lead in radians of each strand; the first carries the light. */
const LIT_STRANDS = [
  { swing: 1, lead: 0, width: 3, opacity: 1 },
  { swing: 0.55, lead: 0.7, width: 1.25, opacity: 0.7 },
  { swing: -0.35, lead: 0.3, width: 1.25, opacity: 0.55 },
  { swing: -0.9, lead: 0.5, width: 1, opacity: 0.45 },
] as const;
const HALOS = [
  { width: 24, opacity: 0.035 },
  { width: 16, opacity: 0.06 },
  { width: 9, opacity: 0.13 },
] as const;
const DARK_STRANDS = [
  { swing: 1, lead: 0, width: 1.5, opacity: 0.3 },
  { swing: -0.7, lead: 0.5, width: 1, opacity: 0.18 },
] as const;

type Strand = (typeof LIT_STRANDS | typeof DARK_STRANDS)[number];

function strandWave(wave: RingWave, { swing, lead }: Pick<Strand, 'swing' | 'lead'>): RingWave {
  return { ...wave, amplitude: wave.amplitude * swing, phase: wave.phase + lead };
}

/** The session as one closed string. Its light fills clockwise towards the daily goal. */
export function StringRing({
  size,
  progress,
  fretCount,
  isSounding,
  pluckKey,
  getElapsedMs,
}: StringRingProps) {
  const lightId = useId();
  const glowId = useId();
  const darkStrands = useRef<(Path | null)[]>([]);
  const litStrands = useRef<(Path | null)[]>([]);
  const halos = useRef<(Path | null)[]>([]);
  const head = useRef<Path>(null);
  const burst = useRef<Path>(null);
  const motion = useRef({ fill: 0, amplitude: 0 });

  const isFull = progress >= 1;
  const pluckedAt = usePluckTime(pluckKey);
  const fullAt = usePluckTime(isFull ? 'full' : 'filling');

  const canvas = size + 2 * BLEED;
  const center = canvas / 2;
  const radius = size / 2 - EDGE;

  const drawFrame = useCallback(
    (seconds: number, deltaSeconds: number) => {
      const ring = { center, radius };
      const state = motion.current;
      const targetAmplitude = isSounding ? SOUNDING_AMPLITUDE : 0;
      const settleSeconds = targetAmplitude > state.amplitude ? RISE_SECONDS : CALM_SECONDS;
      state.amplitude = approach(state.amplitude, targetAmplitude, deltaSeconds, settleSeconds);
      state.fill = approach(state.fill, progress, deltaSeconds, FILL_SETTLE_SECONDS);

      const lastEvent = Math.max(pluckedAt.current, isFull ? fullAt.current : -Infinity);
      const pluck = PLUCK_AMPLITUDE * pluckEnvelope(seconds - lastEvent, RING_PLUCK);
      const isStill =
        !isSounding &&
        state.amplitude + pluck < STILL_AMPLITUDE &&
        Math.abs(state.fill - progress) < STILL_FILL &&
        seconds - lastEvent > BURST_TAIL_SECONDS;
      if (isStill) motion.current = { fill: progress, amplitude: 0 };

      const { fill } = motion.current;
      const wave: RingWave = {
        amplitude: isStill ? 0 : Math.max(state.amplitude, pluck),
        phase: seconds * RADIANS_PER_SECOND,
        swellAt: getElapsedMs() / MS_PER_MINUTE,
      };
      DARK_STRANDS.forEach((strand, index) =>
        setPathData(
          darkStrands.current[index] ?? null,
          ringPath(ring, 1, strandWave(wave, strand)),
        ),
      );
      LIT_STRANDS.forEach((strand, index) =>
        setPathData(
          litStrands.current[index] ?? null,
          ringPath(ring, fill, strandWave(wave, strand)),
        ),
      );
      const leadPath = ringPath(ring, fill, wave);
      halos.current.forEach((halo) => setPathData(halo, leadPath));
      setPathData(head.current, headPath(ring, fill, wave));
      setPathData(burst.current, burstPath(ring, seconds - lastEvent, BLEED));
      return !isStill;
    },
    // `pluckKey` is not read, but a new one has to wake a ring that has come to rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [center, radius, progress, isFull, isSounding, getElapsedMs, pluckKey, pluckedAt, fullAt],
  );
  useFrameLoop(drawFrame);

  // What is shown where motion is reduced: the same light on a string caught in mid-swing.
  const ring = { center, radius };
  const restingWave = { amplitude: isSounding ? SOUNDING_AMPLITUDE : 0, phase: 0, swellAt: 0 };
  const light = isFull ? theme.colors.tuned : `url(#${lightId})`;
  const lightColor = isFull ? theme.colors.tuned : theme.colors.amber;

  const fretTurns = Array.from({ length: fretCount }, (_, index) => (index + 1) / fretCount);
  const isPassed = (turn: number) => turn <= progress;
  const fretSpan = () => ({
    from: radius + FRETS.gap,
    to: radius + FRETS.gap + FRETS.length,
  });

  return (
    <View style={[styles.canvas, { width: canvas, height: canvas }]}>
      <Svg width={canvas} height={canvas} fill="none" strokeLinecap="round" aria-hidden>
        <Defs>
          <LinearGradient
            id={lightId}
            gradientUnits="userSpaceOnUse"
            x1={canvas}
            y1={0}
            x2={0}
            y2={canvas}
          >
            <Stop offset={0.2} stopColor={theme.colors.cream} />
            <Stop offset={0.55} stopColor={theme.colors.amber} />
          </LinearGradient>
          <RadialGradient id={glowId}>
            <Stop offset={0} stopColor={lightColor} stopOpacity={0.16} />
            <Stop offset={0.7} stopColor={lightColor} stopOpacity={0.07} />
            <Stop offset={1} stopColor={lightColor} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={center}
          cy={center}
          r={size / 2}
          fill={`url(#${glowId})`}
          opacity={isSounding || isFull ? 1 : 0.45}
        />
        <Path
          d={radialStrokes(
            ring,
            fretTurns.filter((turn) => !isPassed(turn)),
            fretSpan,
          )}
          stroke={theme.colors.cream}
          strokeOpacity={0.28}
          strokeWidth={1.5}
        />
        <Path
          d={radialStrokes(ring, fretTurns.filter(isPassed), fretSpan)}
          stroke={lightColor}
          strokeWidth={2}
        />
        {DARK_STRANDS.map((strand, index) => (
          <Path
            key={index}
            ref={(path) => {
              darkStrands.current[index] = path;
            }}
            d={ringPath(ring, 1, strandWave(restingWave, strand))}
            stroke={theme.colors.cream}
            strokeWidth={strand.width}
            strokeOpacity={strand.opacity}
          />
        ))}
        {HALOS.map((halo, index) => (
          <Path
            key={index}
            ref={(path) => {
              halos.current[index] = path;
            }}
            d={ringPath(ring, progress, restingWave)}
            stroke={light}
            strokeWidth={halo.width}
            strokeOpacity={halo.opacity}
          />
        ))}
        {LIT_STRANDS.map((strand, index) => (
          <Path
            key={index}
            ref={(path) => {
              litStrands.current[index] = path;
            }}
            d={ringPath(ring, progress, strandWave(restingWave, strand))}
            stroke={light}
            strokeWidth={strand.width}
            strokeOpacity={strand.opacity}
          />
        ))}
        <Path
          ref={head}
          d={headPath(ring, progress, restingWave)}
          stroke={theme.colors.cream}
          strokeWidth={9}
        />
        <Path ref={burst} d="" stroke={lightColor} strokeWidth={2} />
      </Svg>
    </View>
  );
}

/** A dot where the light ends, or none on a ring that is empty or full. */
function headPath(ring: { center: number; radius: number }, fill: number, wave: RingWave): string {
  if (fill < STILL_FILL || fill > 1 - STILL_FILL) return '';
  const { x, y } = pointOnRing(
    { center: ring.center, radius: ring.radius + ringOffset(fill, wave) },
    fill,
  );
  return `M${x.toFixed(2)} ${y.toFixed(2)}h0.01`;
}

const styles = StyleSheet.create({
  canvas: { position: 'absolute', top: -BLEED, left: -BLEED, pointerEvents: 'none' },
});
