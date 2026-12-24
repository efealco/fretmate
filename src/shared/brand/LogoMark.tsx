import Svg, { Path } from 'react-native-svg';

import { theme } from '@/shared/theme';

import { LOGO_BOX, LOGO_STRING_PATH, LOGO_STROKES, PICK_PATH } from './logo';

interface LogoMarkProps {
  height: number;
}

/** Decorative: it always stands next to the name. Meant for the night background. */
export function LogoMark({ height }: LogoMarkProps) {
  const { x, y, width: boxWidth, height: boxHeight } = LOGO_BOX;
  return (
    <Svg
      width={(height * boxWidth) / boxHeight}
      height={height}
      viewBox={`${x} ${y} ${boxWidth} ${boxHeight}`}
      fill="none"
      aria-hidden
    >
      <Path d={PICK_PATH} fill={theme.colors.amber} />
      <Path d={LOGO_STRING_PATH} stroke={theme.colors.night} strokeWidth={LOGO_STROKES.gap} />
      <Path
        d={LOGO_STRING_PATH}
        stroke={theme.colors.cream}
        strokeWidth={LOGO_STROKES.string}
        strokeLinecap="round"
      />
    </Svg>
  );
}
