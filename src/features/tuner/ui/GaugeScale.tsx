import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';

import { theme } from '@/shared/theme';

import { IN_TUNE_TOLERANCE_CENTS } from '../domain/tuningReading';
import { formatCents } from './formatCents';
import {
  GAUGE_HEIGHT,
  GAUGE_RADIUS,
  GAUGE_RANGE_CENTS,
  GAUGE_WIDTH,
  pointOnGauge,
  scaleArc,
} from './gaugeGeometry';

const SCALE_WIDTH = 8;
const TICK_WIDTH = 1.5;
const TICK_OUTER_RADIUS = GAUGE_RADIUS - 10;
const TICK_INNER_RADIUS = GAUGE_RADIUS - 18;
const TICK_CENTS = [-40, -30, -20, -10, 0, 10, 20, 30, 40];

const LABEL_CENTS = [-GAUGE_RANGE_CENTS, GAUGE_RANGE_CENTS];
const LABEL_OFFSET_Y = 32;

/** The still part of the gauge: scale, in-tune zone, ticks and end labels. */
export function GaugeScale() {
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${GAUGE_WIDTH} ${GAUGE_HEIGHT}`} aria-hidden>
      <Path
        d={scaleArc(-GAUGE_RANGE_CENTS, GAUGE_RANGE_CENTS)}
        stroke={theme.colors.raised}
        strokeWidth={SCALE_WIDTH}
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d={scaleArc(-IN_TUNE_TOLERANCE_CENTS, IN_TUNE_TOLERANCE_CENTS)}
        stroke={theme.colors.tuned}
        strokeWidth={SCALE_WIDTH}
        fill="none"
      />
      {TICK_CENTS.map((cents) => (
        <Tick key={cents} cents={cents} />
      ))}
      {LABEL_CENTS.map((cents) => (
        <EndLabel key={cents} cents={cents} />
      ))}
    </Svg>
  );
}

function Tick({ cents }: { cents: number }) {
  const outer = pointOnGauge(cents, TICK_OUTER_RADIUS);
  const inner = pointOnGauge(cents, TICK_INNER_RADIUS);
  return (
    <Line
      x1={outer.x}
      y1={outer.y}
      x2={inner.x}
      y2={inner.y}
      stroke={theme.colors.line}
      strokeWidth={TICK_WIDTH}
    />
  );
}

function EndLabel({ cents }: { cents: number }) {
  const { x, y } = pointOnGauge(cents, GAUGE_RADIUS);
  return (
    <SvgText
      x={x}
      y={y + LABEL_OFFSET_Y}
      textAnchor="middle"
      fill={theme.colors.muted}
      fontFamily={theme.fonts.mono}
      fontSize={theme.fontSizes.xs}
    >
      {formatCents(cents)}
    </SvgText>
  );
}
