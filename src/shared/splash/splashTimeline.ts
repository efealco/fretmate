import type { pathAlong, pluckEnvelope, smoothStep } from '@/shared/motion';

export interface SplashFrame {
  /** Path data per line of the bundle. */
  lines: string[];
  lineOpacity: number;
  lineWidth: number;
  /** Strength of the glow around the lines, 0 to 1. */
  haloOpacity: number;
  /** Brightness of the light behind the wave, 0 to 1. */
  light: number;
  mark: { opacity: number; scale: number };
  letters: { opacity: number; shift: number }[];
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SplashConfig {
  lineCount: number;
  letterCount: number;
  /** Bounds of the drawings, in their own units. */
  logoBox: Box;
  wordmarkBox: Box;
}

/** What the timeline takes from `shared/motion`. */
export interface SplashMaths {
  pathAlong: typeof pathAlong;
  pluckEnvelope: typeof pluckEnvelope;
  smoothStep: typeof smoothStep;
}

export type SplashTimeline = ReturnType<typeof createSplashTimeline>;

/**
 * The whole splash as a function of time: six still strings are strummed, swell into one flowing
 * wave and come to rest as the line under the name.
 *
 * The web runs it from an inline script, before any bundle has loaded, so its source is copied into
 * the page. It must not refer to anything outside its own body; that is why the maths is passed in.
 */
export function createSplashTimeline(
  { lineCount, letterCount, logoBox, wordmarkBox }: SplashConfig,
  { pathAlong, pluckEnvelope, smoothStep }: SplashMaths,
) {
  const STRING_COUNT = 6;
  const SEGMENT_COUNT = 44;
  const STRUM = { start: 0.12, stringGap: 0.05, swing: 16, hertz: 9 };
  const STRUM_PLUCK = { attackSeconds: 0.03, ringSeconds: 1.1 };
  const LINE_WIDTH = { flowing: 1.4, resting: 2.6 };
  const LAST_PLUCK = { start: 1.72, swing: 5, attackSeconds: 0.03, ringSeconds: 0.7 };
  const SWELL = { start: 0.4, end: 0.95 };
  const CALM = { start: 1.1, end: 1.72 };
  const NAME = { start: 1.12, letterGap: 0.04, duration: 0.5, rise: 34 };
  const MARK = { start: 1.05, end: 1.55, startScale: 0.6 };
  const FLOW = { radiansPerSecond: 5.2, lineLag: 0.09, overtone: 0.38 };

  function between(from: number, to: number, progress: number): number {
    return from + (to - from) * progress;
  }

  /** Places the logo, the name and its line as one group in the middle of the window. */
  function layOut(width: number, height: number) {
    const nameWidth = Math.min(width * 0.68, height * 0.7, 480);
    const nameScale = nameWidth / wordmarkBox.width;
    const nameHeight = wordmarkBox.height * nameScale;
    const markHeight = nameHeight * 1.5;
    const gap = nameHeight * 0.55;
    const top = (height - markHeight - nameHeight - 2 * gap) / 2;
    const nameTop = top + markHeight + gap;
    return {
      name: {
        x: (width - nameWidth) / 2 - wordmarkBox.x * nameScale,
        y: nameTop - wordmarkBox.y * nameScale,
        scale: nameScale,
      },
      mark: { x: width / 2, y: top + markHeight / 2, scale: markHeight / logoBox.height },
      line: {
        left: (width - nameWidth) / 2,
        right: (width + nameWidth) / 2,
        y: nameTop + nameHeight + gap,
      },
    };
  }

  /** The strings lie still, except for a strum that runs through them from the first to the last. */
  function strumOffset(stringIndex: number, progress: number, seconds: number): number {
    const elapsed = seconds - STRUM.start - stringIndex * STRUM.stringGap;
    const swing = STRUM.swing * pluckEnvelope(elapsed, STRUM_PLUCK);
    return swing * Math.sin(Math.PI * progress) * Math.cos(2 * Math.PI * STRUM.hertz * elapsed);
  }

  /** The lines cross over from one side of the wave to the other, like a ribbon that turns. */
  function flowOffset(
    lineIndex: number,
    progress: number,
    seconds: number,
    cycles: number,
  ): number {
    const turn = Math.cos((Math.PI * lineIndex) / (lineCount - 1) + seconds * 1.1);
    const phase = seconds * FLOW.radiansPerSecond - lineIndex * FLOW.lineLag;
    const wave = Math.sin(2 * Math.PI * cycles * progress - phase);
    const overtone = Math.sin(2 * Math.PI * cycles * 1.7 * progress - phase * 1.3);
    return Math.sin(Math.PI * progress) * turn * (wave + FLOW.overtone * overtone);
  }

  function getLines(seconds: number, width: number, height: number): string[] {
    const { line } = layOut(width, height);
    const swell = smoothStep(seconds, SWELL.start, SWELL.end);
    const calm = smoothStep(seconds, CALM.start, CALM.end);
    const wideness = smoothStep(width, 390, 1180);
    const stringGap = Math.min(30, height * 0.04);
    const waveHeight = between(Math.min(height * 0.19, 170), height * 0.24, wideness);
    const cycles = between(1.15, 2.1, wideness);
    const lastPluck = LAST_PLUCK.swing * pluckEnvelope(seconds - LAST_PLUCK.start, LAST_PLUCK);

    return Array.from({ length: lineCount }, (_, index) => {
      const stringIndex = Math.floor((index * STRING_COUNT) / lineCount);
      const stringY = height / 2 + (stringIndex - (STRING_COUNT - 1) / 2) * stringGap;
      const y = between(between(stringY, height / 2, swell), line.y, calm);
      const flow = waveHeight * swell * (1 - calm);
      const lastSwing = lastPluck * Math.cos(2 * Math.PI * STRUM.hertz * seconds);
      return pathAlong(
        { x: line.left * calm, y },
        { x: between(width, line.right, calm), y },
        (progress) =>
          strumOffset(stringIndex, progress, seconds) * (1 - swell) +
          flow * flowOffset(index, progress, seconds, cycles) +
          lastSwing * Math.sin(Math.PI * progress),
        SEGMENT_COUNT,
      );
    });
  }

  function getLetter(seconds: number, index: number) {
    const start = NAME.start + index * NAME.letterGap;
    const shown = smoothStep(seconds, start, start + NAME.duration);
    return { opacity: shown, shift: NAME.rise * (1 - shown) };
  }

  function getFrame(seconds: number, width: number, height: number): SplashFrame {
    const swell = smoothStep(seconds, SWELL.start, SWELL.end);
    const calm = smoothStep(seconds, CALM.start, CALM.end);
    const markShown = smoothStep(seconds, MARK.start, MARK.end);
    return {
      lines: getLines(seconds, width, height),
      lineOpacity: between(0.6, 0.9, swell),
      lineWidth: between(LINE_WIDTH.flowing, LINE_WIDTH.resting, calm),
      // A straight line would turn its glow into a visible tube.
      haloOpacity: between(0.5, 1, swell) * (1 - calm),
      light: smoothStep(seconds, STRUM.start, SWELL.end) * between(1, 0.5, calm),
      mark: { opacity: markShown, scale: between(MARK.startScale, 1, markShown) },
      letters: Array.from({ length: letterCount }, (_, index) => getLetter(seconds, index)),
    };
  }

  /** `restSeconds` is when everything has come to rest and the app may take over. */
  return { getFrame, layOut, restSeconds: 2 };
}
