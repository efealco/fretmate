import { useState } from 'react';
import { View } from 'react-native';
import Svg from 'react-native-svg';

import { StringWave } from '@/shared/motion';

interface HorizontalStringProps {
  /** Plucks the string whenever it changes. */
  pluckKey: string | number;
  /** Lit share from the left, 0 to 1. */
  litShare?: number;
}

const HEIGHT = 22;
const EDGE = 2;

/** A string as wide as the space it is given. Decorative. */
export function HorizontalString({ pluckKey, litShare = 0 }: HorizontalStringProps) {
  const [width, setWidth] = useState(0);
  const y = HEIGHT / 2;
  const litEnd = EDGE + (width - 2 * EDGE) * litShare;
  return (
    <View
      aria-hidden
      style={{ height: HEIGHT }}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      {width > 0 && (
        <Svg width={width} height={HEIGHT}>
          {litShare < 1 && (
            <StringWave
              from={{ x: litEnd, y }}
              to={{ x: width - EDGE, y }}
              color="muted"
              strokeWidth={1}
              pluckKey={litShare > 0 ? undefined : pluckKey}
            />
          )}
          {litShare > 0 && (
            <StringWave
              from={{ x: EDGE, y }}
              to={{ x: litEnd, y }}
              color="amber"
              strokeWidth={3}
              pluckKey={pluckKey}
            />
          )}
        </Svg>
      )}
    </View>
  );
}
