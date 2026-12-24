import type { PropsWithChildren } from 'react';
import Svg, { G } from 'react-native-svg';

import { theme, type ColorName } from '@/shared/theme';

export interface IconProps {
  size?: number;
  color?: ColorName;
}

const VIEW_BOX_SIZE = 24;
const STROKE_WIDTH = 1.75;

/**
 * Base for line icons: put react-native-svg shapes drawn on a 24 x 24 grid inside it. Icons are
 * decorative; the control around them carries the accessible name.
 */
export function Icon({
  size = VIEW_BOX_SIZE,
  color = 'cream',
  children,
}: PropsWithChildren<IconProps>) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`} aria-hidden>
      <G
        fill="none"
        stroke={theme.colors[color]}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </G>
    </Svg>
  );
}
