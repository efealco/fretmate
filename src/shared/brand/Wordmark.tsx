import Svg, { Path } from 'react-native-svg';

import { theme } from '@/shared/theme';

import { WORDMARK_BOX, WORDMARK_LETTERS } from './wordmark';

interface WordmarkProps {
  height: number;
}

export function Wordmark({ height }: WordmarkProps) {
  const { x, y, width: boxWidth, height: boxHeight } = WORDMARK_BOX;
  return (
    <Svg
      role="img"
      aria-label="Fretmate"
      width={(height * boxWidth) / boxHeight}
      height={height}
      viewBox={`${x} ${y} ${boxWidth} ${boxHeight}`}
    >
      {WORDMARK_LETTERS.map((letter, index) => (
        <Path key={index} d={letter} fill={theme.colors.cream} />
      ))}
    </Svg>
  );
}
