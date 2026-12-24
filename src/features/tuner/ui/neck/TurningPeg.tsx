import { Circle, G, Path } from 'react-native-svg';

import { AnimatedPath, type Point } from '@/shared/motion';
import { theme, type ColorName } from '@/shared/theme';

import { getPeg } from './neckGeometry';
import { getButtonPath, mirrorFor, POST_RADIUS } from './PegArt';
import type { TurnDirection } from './pegTurn';

interface TurningPegProps {
  index: number;
  turn: TurnDirection;
  color: ColorName;
}

const TURNS_PER_SECOND = 0.45;
const ARROW = { radius: 14.5, sweep: 1.5 * Math.PI, headLength: 6, headHalfWidth: 4.6 } as const;
/** The thinnest the button gets while its edge faces the viewer. */
const EDGE_HEIGHT = 0.42;

function pointAt(center: Point, radius: number, angle: number): Point {
  return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
}

const format = ({ x, y }: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;

/** An arc around the post with an arrowhead at its end; `angle` is where it starts. */
function getArrowPath(center: Point, angle: number, turn: TurnDirection): string {
  const { radius, sweep, headLength, headHalfWidth } = ARROW;
  const end = angle + turn * sweep;
  const tip = pointAt(center, radius, end + (turn * headLength) / radius);
  const arc = `M${format(pointAt(center, radius, angle))}A${radius} ${radius} 0 1 ${turn === 1 ? 1 : 0} ${format(pointAt(center, radius, end))}`;
  const head =
    `M${format(pointAt(center, radius - headHalfWidth, end))}L${format(tip)}` +
    `L${format(pointAt(center, radius + headHalfWidth, end))}`;
  return arc + head;
}

/** Slot in the top of the post, which makes its turning visible. */
function getSlotPath(center: Point, angle: number): string {
  const reach = POST_RADIUS - 1;
  return `M${format(pointAt(center, reach, angle))}L${format(pointAt(center, reach, angle + Math.PI))}`;
}

/** Lights the peg of an off-pitch string and turns its post the way it has to go. */
export function TurningPeg({ index, turn, color }: TurningPegProps) {
  const peg = getPeg(index);
  const { x, y } = peg.post;
  const getAngle = (seconds: number) => turn * 2 * Math.PI * TURNS_PER_SECOND * seconds;

  const getArrow = (seconds: number) => getArrowPath({ x, y }, getAngle(seconds), turn);
  const getSlot = (seconds: number) => getSlotPath({ x, y }, getAngle(seconds));
  const getButton = (seconds: number) =>
    getButtonPath(EDGE_HEIGHT + (1 - EDGE_HEIGHT) * Math.abs(Math.cos(getAngle(seconds))));

  const paint = theme.colors[color];
  return (
    <G>
      <G transform={`translate(0 ${y}) scale(${mirrorFor(peg)} 1)`}>
        <Path d={getButtonPath(1.5)} fill={paint} fillOpacity={0.16} />
        <Path d={getButtonPath(1.24)} fill={paint} fillOpacity={0.22} />
        <AnimatedPath getPath={getButton} fill={paint} />
      </G>
      <Circle cx={x} cy={y} r={20} fill={theme.colors.night} fillOpacity={0.45} />
      <Circle cx={x} cy={y} r={POST_RADIUS} fill={paint} />
      <AnimatedPath getPath={getSlot} stroke={theme.colors.night} strokeWidth={1.8} />
      <AnimatedPath
        getPath={getArrow}
        fill="none"
        stroke={paint}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
  );
}
