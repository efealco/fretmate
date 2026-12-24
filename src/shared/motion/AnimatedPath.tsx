import { useCallback, useRef } from 'react';
import { Path, type PathProps } from 'react-native-svg';

import { setPathData } from './setPathData';
import { useFrameLoop } from './useFrameLoop';

export interface AnimatedPathProps extends Omit<PathProps, 'd'> {
  /** Path data for a time in seconds. Must be pure: `getPath(0)` is shown while nothing moves. */
  getPath: (seconds: number) => string;
  isRunning?: boolean;
}

/** An SVG path, inside an `Svg`, that is redrawn every frame without rendering React. */
export function AnimatedPath({ getPath, isRunning = true, ...pathProps }: AnimatedPathProps) {
  const path = useRef<Path>(null);
  const draw = useCallback(
    (seconds: number) => setPathData(path.current, getPath(seconds)),
    [getPath],
  );
  useFrameLoop(draw, isRunning);

  return <Path {...pathProps} ref={path} d={getPath(0)} />;
}
