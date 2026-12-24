import { useCallback, useId, useLayoutEffect, useRef } from 'react';
import { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  approach,
  pluckEnvelope,
  readFrameClock,
  setPathData,
  STRING_PLUCK,
  useFrameLoop,
} from '@/shared/motion';

import { FADE } from './FretboardArt';
import { getPeg, getStringX, magnificationAt } from './neckGeometry';
import { POST_RADIUS } from './PegArt';
import { getRibbonPath, type StringRibbon } from './stringRibbon';

export interface NeckStringProps {
  index: number;
  /** Visible length of the neck. */
  length: number;
  color: string;
  opacity: number;
  /** Keeps the string sounding, 0 (still) to 1. */
  level: number;
  /** Plucks the string when it changes. */
  pitch: number;
  /** Plucks the string when it becomes true. */
  isLocked: boolean;
}

/** At the nut, thickest string first. */
const GAUGES = [2.5, 2.1, 1.75, 1.35, 1.1, 0.9] as const;
/** The string is fixed at a bridge further down than the neck is visible. */
const END_OF_STRING = 1.3;
const AMPLITUDE = 6.5;
const SWINGS_PER_SECOND = 11;
const LEVEL_SETTLE_SECONDS = 0.14;
const STILL_STRENGTH = 0.01;
const BLUR_OPACITY = 0.3;

function getRibbon(index: number, length: number): StringRibbon {
  const end = length * END_OF_STRING;
  const gauge = GAUGES[index]!;
  return {
    from: { x: getStringX(index, 0), y: 0 },
    to: { x: getStringX(index, end), y: end },
    widthFrom: gauge,
    widthTo: gauge * magnificationAt(end),
  };
}

/** From the nut to the side of the post that faces the middle. */
function getHeadPath(index: number): string {
  const { side, post } = getPeg(index);
  const innerX = post.x + (side === 'left' ? POST_RADIUS : -POST_RADIUS);
  return `M${getStringX(index, 0)} 0L${innerX} ${post.y}`;
}

/** Clock time of the latest pluck; strings start at rest. */
function usePluckTime(pitch: number, isLocked: boolean) {
  const pluckedAt = useRef(-Infinity);
  const previous = useRef({ pitch, isLocked });
  useLayoutEffect(() => {
    const hasNewPitch = previous.current.pitch !== pitch;
    const hasBeenLocked = isLocked && !previous.current.isLocked;
    previous.current = { pitch, isLocked };
    if (hasNewPitch || hasBeenLocked) pluckedAt.current = readFrameClock();
  }, [pitch, isLocked]);
  return pluckedAt;
}

/** One string from its post down the neck, inside an `Svg`. It vibrates while it is heard. */
export function NeckString({
  index,
  length,
  color,
  opacity,
  level,
  pitch,
  isLocked,
}: NeckStringProps) {
  const id = useId();
  const core = useRef<Path>(null);
  const blur = useRef<Path>(null);
  const smoothedLevel = useRef(0);
  const pluckedAt = usePluckTime(pitch, isLocked);

  const drawFrame = useCallback(
    (seconds: number, deltaSeconds: number) => {
      const ribbon = getRibbon(index, length);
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
      const swing = isStill ? 0 : AMPLITUDE * strength;
      const displacement = swing * Math.cos(2 * Math.PI * SWINGS_PER_SECOND * seconds);
      setPathData(core.current, getRibbonPath(ribbon, displacement, displacement));
      setPathData(blur.current, getRibbonPath(ribbon, -swing, swing));
      return !isStill;
    },
    // `pitch` and `isLocked` are not read, but a change has to wake a string that came to rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, length, level, pitch, isLocked, pluckedAt],
  );
  useFrameLoop(drawFrame);

  const restingPath = getRibbonPath(getRibbon(index, length), 0, 0);
  const paint = `url(#${id})`;
  return (
    <>
      <Defs>
        <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={length}>
          <Stop offset={FADE.start} stopColor={color} />
          <Stop offset={FADE.end} stopColor={color} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path
        d={getHeadPath(index)}
        stroke={color}
        strokeWidth={GAUGES[index]! * 0.85}
        strokeOpacity={opacity}
      />
      <Path ref={blur} d={restingPath} fill={paint} fillOpacity={BLUR_OPACITY * opacity} />
      <Path ref={core} d={restingPath} fill={paint} fillOpacity={opacity} />
    </>
  );
}
