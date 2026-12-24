import type { Path } from 'react-native-svg';

/** Redraws a path without a React render. */
export function setPathData(path: Path | null, data: string): void {
  path?.setNativeProps({ d: data });
}
