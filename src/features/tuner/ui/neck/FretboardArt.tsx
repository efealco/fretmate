import { useId } from 'react';
import { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { PICK_PATH } from '@/shared/brand';
import { theme } from '@/shared/theme';

import { artColors } from './artColors';
import {
  getFretY,
  getStringX,
  magnificationAt,
  NECK_EDGE,
  neckHalfWidthAt,
  NUT_HALF_WIDTH,
  STRING_INDEXES,
} from './neckGeometry';
import { getRibbonPath } from './stringRibbon';

/** Frets beyond this lie outside the largest drawing. */
const FRETS = [1, 2, 3, 4, 5, 6, 7] as const;
const MARKED_FRETS: readonly number[] = [3, 5, 7];

/**
 * Not from `useId`: the static page and the app get different ids from it, so frets that appear
 * later on a longer neck would look for a gradient that is not there.
 */
const FRET_GRADIENT_ID = 'tuner-fret';

const NUT_HEIGHT = 7;
const PICK_CENTER = { x: 50, y: 48 } as const;
/** The inlays lie on the fretboard and are seen at a flat angle. */
const INLAY_SCALE = { x: 0.13, y: 0.09 } as const;

/** 1 near the nut, 0 where the neck has faded into the stage. */
export const FADE = { start: 0.34, end: 0.94 } as const;

function getOpacityAt(y: number, length: number): number {
  const share = (y / length - FADE.start) / (FADE.end - FADE.start);
  return 1 - Math.min(1, Math.max(0, share));
}

function getStrip(length: number, innerShare: number, outerShare: number): string {
  const top = NUT_HALF_WIDTH;
  const bottom = neckHalfWidthAt(length);
  return (
    `M${top * innerShare} 0L${top * outerShare} 0` +
    `L${bottom * outerShare} ${length}L${bottom * innerShare} ${length}Z`
  );
}

/** Shadow of a string, which lies further from the string the closer it is to the viewer. */
function getShadowPath(index: number, length: number): string {
  const width = 2.2;
  const offset = 2.4;
  const magnification = magnificationAt(length);
  const ribbon = {
    from: { x: getStringX(index, 0) + offset / 2, y: 0 },
    to: { x: getStringX(index, length) + offset * magnification, y: length },
    widthFrom: width,
    widthTo: width * magnification,
  };
  return getRibbonPath(ribbon, 0, 0);
}

/** Fretboard and nut without strings, inside an `Svg`. */
export function FretboardArt({ length }: { length: number }) {
  const id = useId();
  const visibleFrets = FRETS.filter((fret) => getFretY(fret) < length);
  const fadeBox = { gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: length } as const;
  return (
    <G>
      <Defs>
        <LinearGradient id={`${id}-board`} {...fadeBox}>
          <Stop offset={0} stopColor={artColors.ebonyShade} />
          <Stop offset={FADE.start} stopColor={artColors.ebony} />
          <Stop offset={FADE.end} stopColor={artColors.ebony} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}-cold`} {...fadeBox}>
          <Stop offset={0} stopColor={artColors.woodShade} />
          <Stop offset={FADE.start} stopColor={theme.colors.deepBlue} stopOpacity={0.75} />
          <Stop offset={FADE.end} stopColor={theme.colors.deepBlue} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}-warm`} {...fadeBox}>
          <Stop offset={0} stopColor={artColors.wood} />
          <Stop offset={FADE.start} stopColor={artColors.woodLit} />
          <Stop offset={FADE.end} stopColor={artColors.woodLit} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={`${id}-shadow`} {...fadeBox}>
          <Stop offset={FADE.start} stopColor={theme.colors.night} />
          <Stop offset={FADE.end} stopColor={theme.colors.night} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={FRET_GRADIENT_ID} x1="0" y1="0" x2="1" y2="0">
          <Stop offset={0} stopColor={theme.colors.flat} />
          <Stop offset={0.3} stopColor={artColors.steel} />
          <Stop offset={0.7} stopColor={artColors.bone} />
          <Stop offset={1} stopColor={theme.colors.amber} />
        </LinearGradient>
        <LinearGradient id={`${id}-nut`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={0} stopColor={artColors.bone} />
          <Stop offset={1} stopColor={artColors.boneShade} />
        </LinearGradient>
      </Defs>
      <Path d={getStrip(length, -1, -1 - NECK_EDGE)} fill={`url(#${id}-cold)`} />
      <Path d={getStrip(length, 1, 1 + NECK_EDGE)} fill={`url(#${id}-warm)`} />
      <Path d={getStrip(length, -1, 1)} fill={`url(#${id}-board)`} />
      {visibleFrets
        .filter((fret) => MARKED_FRETS.includes(fret))
        .map((fret) => (
          <Inlay key={fret} fret={fret} length={length} />
        ))}
      {visibleFrets.map((fret) => (
        <Fret key={fret} y={getFretY(fret)} length={length} paint={`url(#${FRET_GRADIENT_ID})`} />
      ))}
      {STRING_INDEXES.map((index) => (
        <Path
          key={index}
          d={getShadowPath(index, length)}
          fill={`url(#${id}-shadow)`}
          fillOpacity={0.55}
        />
      ))}
      <Rect
        x={-NUT_HALF_WIDTH - 2}
        y={-NUT_HEIGHT / 2}
        width={2 * NUT_HALF_WIDTH + 4}
        height={NUT_HEIGHT}
        rx={2}
        fill={`url(#${id}-nut)`}
      />
    </G>
  );
}

function Inlay({ fret, length }: { fret: number; length: number }) {
  const y = (getFretY(fret) + getFretY(fret - 1)) / 2;
  const size = magnificationAt(y);
  return (
    <Path
      d={PICK_PATH}
      fill={theme.colors.amber}
      fillOpacity={0.62 * getOpacityAt(y, length)}
      transform={
        `translate(0 ${y}) scale(${INLAY_SCALE.x * size} ${INLAY_SCALE.y * size}) ` +
        `translate(${-PICK_CENTER.x} ${-PICK_CENTER.y})`
      }
    />
  );
}

/** Rects, because a level line has no height for its gradient. */
function Fret({ y, length, paint }: { y: number; length: number; paint: string }) {
  const halfWidth = neckHalfWidthAt(y);
  const height = 1.5 * magnificationAt(y);
  const opacity = getOpacityAt(y, length);
  return (
    <>
      <Rect
        x={-halfWidth}
        y={y + height / 2}
        width={2 * halfWidth}
        height={1.8 * height}
        fill={theme.colors.night}
        fillOpacity={0.6 * opacity}
      />
      <Rect
        x={-halfWidth}
        y={y - height / 2}
        width={2 * halfWidth}
        height={height}
        rx={height / 2}
        fill={paint}
        fillOpacity={0.85 * opacity}
      />
    </>
  );
}
