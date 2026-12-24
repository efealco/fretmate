import { useId } from 'react';
import { Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { pathAlong } from '@/shared/motion';
import { theme } from '@/shared/theme';

import { artColors } from './artColors';

/** A waist above the nut, straight cheeks for the pegs, and a crown that dips to a pick's tip. */
const OUTLINE =
  'M-53 2C-53 -12 -70 -14 -71 -32L-66 -138C-65 -156 -77 -162 -75 -178C-73 -194 -46 -199 -27 -195' +
  'C-14 -192 -6 -197 0 -204C6 -197 14 -192 27 -195C46 -199 73 -194 75 -178C77 -162 65 -156 66 -138' +
  'L71 -32C70 -14 53 -12 53 2Z';

/** The same outline a little further in, for the inlaid line along the edge. */
const INLAY =
  'M-48 0C-49 -14 -65 -18 -65.5 -33L-60.5 -138C-60 -155 -71 -163 -69.5 -177C-67 -189 -45 -193 -27 -189.5' +
  'C-14 -187 -6 -191 0 -196.5C6 -191 14 -187 27 -189.5C45 -193 67 -189 69.5 -177C71 -163 60 -155 60.5 -138' +
  'L65.5 -33C65 -18 49 -14 48 0';

/** How far the back of the headstock shows below its face. */
const THICKNESS = 6;

const GRAIN_LINE_COUNT = 30;
const GRAIN_HALF_WIDTH = 58;

/** Year rings: closer to each other in some places, all bent by the same growth of the tree. */
const GRAIN_LINES = Array.from({ length: GRAIN_LINE_COUNT }, (_, index) => {
  const position = (2 * index) / (GRAIN_LINE_COUNT - 1) - 1;
  const x = GRAIN_HALF_WIDTH * (position + 0.09 * Math.sin(9 * position));
  const bend = (progress: number) =>
    7 * Math.sin(2.6 * progress + 1.2 * position) + 2.2 * Math.sin(7 * progress + 5 * position);
  return {
    path: pathAlong({ x: x * 0.86, y: -4 }, { x, y: -186 }, bend, 16),
    width: 0.5 + 0.7 * Math.abs(Math.sin(4.7 * index)),
  };
});

/** Light that falls across the lacquer. */
const SHEEN = 'M6 -194C-14 -140 -22 -90 -10 -12L16 -12C8 -80 22 -140 42 -194Z';

/** The headstock without its pegs, inside an `Svg`. */
export function HeadstockArt() {
  const id = useId();
  return (
    <G>
      <Defs>
        <RadialGradient id={`${id}-halo`} gradientUnits="userSpaceOnUse" cx={0} cy={-85} r={150}>
          <Stop offset={0} stopColor={theme.colors.amber} stopOpacity={0.3} />
          <Stop offset={0.55} stopColor={theme.colors.amber} stopOpacity={0.09} />
          <Stop offset={1} stopColor={theme.colors.amber} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="0.35">
          <Stop offset={0} stopColor={artColors.woodShade} />
          <Stop offset={0.42} stopColor={artColors.wood} />
          <Stop offset={0.72} stopColor={artColors.woodLit} />
          <Stop offset={1} stopColor={artColors.wood} />
        </LinearGradient>
        <LinearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={artColors.woodEdge} stopOpacity={0.62} />
          <Stop offset={0.35} stopColor={artColors.woodEdge} stopOpacity={0} />
          <Stop offset={0.8} stopColor={artColors.woodEdge} stopOpacity={0} />
          <Stop offset={1} stopColor={artColors.woodEdge} stopOpacity={0.7} />
        </LinearGradient>
        <LinearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={artColors.bone} stopOpacity={0} />
          <Stop offset={0.4} stopColor={artColors.bone} stopOpacity={0.17} />
          <Stop offset={1} stopColor={artColors.bone} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset={0} stopColor={theme.colors.flat} stopOpacity={0.85} />
          <Stop offset={0.3} stopColor={theme.colors.flat} stopOpacity={0.12} />
          <Stop offset={0.6} stopColor={theme.colors.amber} stopOpacity={0.25} />
          <Stop offset={1} stopColor={theme.colors.amber} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect x={-165} y={-220} width={330} height={250} fill={`url(#${id}-halo)`} />
      <Path d={OUTLINE} fill={artColors.woodEdge} transform={`translate(0 ${THICKNESS})`} />
      <Path d={OUTLINE} fill={`url(#${id}-wood)`} />
      {GRAIN_LINES.map(({ path, width }) => (
        <Path
          key={path}
          d={path}
          fill="none"
          stroke={artColors.grain}
          strokeOpacity={0.36}
          strokeWidth={width}
        />
      ))}
      <Path d={SHEEN} fill={`url(#${id}-sheen)`} />
      <Path
        d={OUTLINE}
        fill="none"
        stroke={artColors.woodEdge}
        strokeOpacity={0.34}
        strokeWidth={13}
        strokeLinejoin="round"
      />
      <Path d={OUTLINE} fill={`url(#${id}-shade)`} />
      <Path d={INLAY} fill="none" stroke={artColors.bone} strokeOpacity={0.34} strokeWidth={0.8} />
      <Path d={OUTLINE} fill="none" stroke={`url(#${id}-rim)`} strokeWidth={1.4} />
    </G>
  );
}
