import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import { artColors } from './artColors';
import type { Peg } from './neckGeometry';

export const POST_RADIUS = 5.2;
/** Middle of a left button; the right ones mirror it. */
export const BUTTON_X = -91;
const BUTTON_HALF_HEIGHT = 13;

/** The button of a left peg. `height` below 1 shows it turned about its shaft. */
export function getButtonPath(height = 1): string {
  const y = BUTTON_HALF_HEIGHT * height;
  return (
    `M-79 ${-0.32 * y}C-82 ${-0.95 * y} -90 ${-1.05 * y} -98 ${-y}` +
    `C-107 ${-0.85 * y} -107 ${0.85 * y} -98 ${y}` +
    `C-90 ${1.05 * y} -82 ${0.95 * y} -79 ${0.32 * y}Z`
  );
}

/** Draws a left peg on either side. */
export function mirrorFor({ side }: Peg): number {
  return side === 'left' ? 1 : -1;
}

/** Every peg defines its own, as gradients are found by their id. */
function getGradientId(material: string, { side, post }: Peg): string {
  return `tuner-${material}-${side}-${-post.y}`;
}

/** The part of a peg that sticks out behind the headstock. */
export function PegButtonArt({ peg, isTurning }: { peg: Peg; isTurning: boolean }) {
  const shaftId = getGradientId('shaft', peg);
  const pearlId = getGradientId('pearl', peg);
  return (
    <G transform={`translate(0 ${peg.post.y}) scale(${mirrorFor(peg)} 1)`}>
      <Defs>
        <LinearGradient id={shaftId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={artColors.steelShade} />
          <Stop offset={0.35} stopColor={artColors.steel} />
          <Stop offset={1} stopColor={artColors.steelShade} />
        </LinearGradient>
        <LinearGradient id={pearlId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={artColors.pearlShade} />
          <Stop offset={0.3} stopColor={artColors.pearl} />
          <Stop offset={0.62} stopColor={artColors.boneShade} />
          <Stop offset={1} stopColor={artColors.woodShade} />
        </LinearGradient>
      </Defs>
      <Rect x={-82} y={-2.6} width={24} height={5.2} fill={`url(#${shaftId})`} />
      <Rect x={-75} y={-4.4} width={4} height={8.8} rx={1.4} fill={`url(#${shaftId})`} />
      {!isTurning && <Path d={getButtonPath()} fill={`url(#${pearlId})`} />}
    </G>
  );
}

/** The metal bushing on the face of the headstock and the post that rises from it. */
export function PegPostArt({ peg }: { peg: Peg }) {
  const postId = getGradientId('post', peg);
  const { x, y } = peg.post;
  return (
    <G>
      <Defs>
        <RadialGradient id={postId} cx="38%" cy="32%" r="75%">
          <Stop offset={0} stopColor={artColors.steel} />
          <Stop offset={0.5} stopColor={artColors.boneShade} />
          <Stop offset={1} stopColor={artColors.steelShade} />
        </RadialGradient>
      </Defs>
      <Circle cx={x + 1} cy={y + 3} r={9.5} fill={artColors.woodEdge} fillOpacity={0.6} />
      <Circle cx={x} cy={y} r={8.6} fill={artColors.steelShade} />
      <Circle
        cx={x}
        cy={y}
        r={8.2}
        fill="none"
        stroke={artColors.steel}
        strokeOpacity={0.7}
        strokeWidth={0.8}
      />
      <Circle cx={x} cy={y} r={POST_RADIUS} fill={`url(#${postId})`} />
    </G>
  );
}
