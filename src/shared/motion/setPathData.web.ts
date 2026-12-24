import type { Path } from 'react-native-svg';

/** react-native-svg keeps the DOM element here, but its shared types only describe native. */
interface WebPath {
  elementRef: { current: SVGPathElement | null };
}

/** Redraws a path without a React render. */
export function setPathData(path: Path | null, data: string): void {
  const element = (path as unknown as WebPath | null)?.elementRef.current;
  element?.setAttribute('d', data);
}
