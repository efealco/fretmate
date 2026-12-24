import { useCallback, useRef } from 'react';
import { Path } from 'react-native-svg';

import { approach, setPathData, useFrameLoop } from '@/shared/motion';
import { theme } from '@/shared/theme';

import { plectrumPath, trailPaths } from './dialGeometry';
import { DIAL } from './dialProportions';

interface DialHandleProps {
  radius: number;
  ticks: { outerRadius: number; length: number };
  tempo: number;
  isDragging: boolean;
}

/** Under a finger the handle clicks from tick to tick; otherwise it glides to the new tempo. */
const DRAG_SETTLE_SECONDS = 0.03;
const GLIDE_SETTLE_SECONDS = 0.13;
const SETTLED_DISTANCE = 0.02;

const TRAIL_OPACITIES = [1, 0.8, 0.62, 0.46, 0.32, 0.2, 0.1, 0.04];
const GRABBED_SCALE = 1.14;

/** The plectrum on the ring, and the lit ticks behind it. */
export function DialHandle({ radius, ticks, tempo, isDragging }: DialHandleProps) {
  const handle = useRef<Path>(null);
  const trail = useRef<(Path | null)[]>([]);
  const shownTempo = useRef(tempo);
  const size = radius * DIAL.handleSize * (isDragging ? GRABBED_SCALE : 1);
  const { outerRadius, length } = ticks;

  const getHandlePath = useCallback(
    (atTempo: number) => plectrumPath(atTempo, radius * DIAL.handleRadius, size),
    [radius, size],
  );
  const getTrailPaths = useCallback(
    (atTempo: number) => trailPaths(atTempo, TRAIL_OPACITIES.length, { outerRadius, length }),
    [outerRadius, length],
  );

  const drawFrame = useCallback(
    (_seconds: number, deltaSeconds: number) => {
      const settleSeconds = isDragging ? DRAG_SETTLE_SECONDS : GLIDE_SETTLE_SECONDS;
      const next = approach(shownTempo.current, tempo, deltaSeconds, settleSeconds);
      const isSettled = Math.abs(next - tempo) < SETTLED_DISTANCE;
      shownTempo.current = isSettled ? tempo : next;
      setPathData(handle.current, getHandlePath(shownTempo.current));
      getTrailPaths(shownTempo.current).forEach((path, band) =>
        setPathData(trail.current[band] ?? null, path),
      );
      return !isSettled;
    },
    [tempo, isDragging, getHandlePath, getTrailPaths],
  );
  useFrameLoop(drawFrame);

  return (
    <>
      {getTrailPaths(tempo).map((path, band) => (
        <Path
          key={band}
          ref={(element) => {
            trail.current[band] = element;
          }}
          d={path}
          stroke={theme.colors.amber}
          strokeOpacity={TRAIL_OPACITIES[band]}
          strokeWidth={1.75}
        />
      ))}
      <Path
        ref={handle}
        d={getHandlePath(tempo)}
        fill={theme.colors.amber}
        stroke={theme.colors.raised}
        strokeWidth={3}
      />
    </>
  );
}
