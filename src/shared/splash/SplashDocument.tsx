import {
  LOGO_BOX,
  LOGO_STRING_PATH,
  LOGO_STROKES,
  PICK_PATH,
  WORDMARK_LETTERS,
} from '@/shared/brand';
import { LIGHT_FALLOFF } from '@/shared/stage';
import { theme, withAlpha, type ColorName } from '@/shared/theme';

import { splashColors, HALO_COUNT } from './splashColors';
import { splashConfig } from './splashConfig';
import { splashPlayback, splashScript } from './splashScript';

const { colors } = theme;
const leaveTime = `${splashPlayback.leaveSeconds}s`;

/** Removes the splash by itself if the script below should ever fail. */
const GIVE_UP_AFTER = '7s';

/** Fades like the lights of the stage that takes over from the splash. */
function lightGradient(color: ColorName, strength: number): string {
  const stops = LIGHT_FALLOFF.map(
    ({ offset, share }) => `${withAlpha(color, strength * share)} ${100 * offset}%`,
  );
  return `radial-gradient(closest-side, ${stops.join(', ')})`;
}

const splashStyles = `
#splash { position: fixed; inset: 0; z-index: 10; overflow: hidden; background: ${colors.night};
  touch-action: none; animation: splash-give-up 0.3s ${GIVE_UP_AFTER} forwards; }
#splash svg { position: absolute; inset: 0; width: 100%; height: 100%; }
#splash [data-part="light"] { position: absolute; border-radius: 50%; opacity: 0; }
#splash .cold { width: 110vmax; height: 80vmax; left: -45vmax; top: -30vmax;
  background: ${lightGradient('deepBlue', 0.42)};
  animation: splash-drift 3s ease-in-out infinite alternate; }
#splash .warm { width: 90vmax; height: 70vmax; right: -40vmax; bottom: -30vmax;
  background: ${lightGradient('amber', 0.2)};
  animation: splash-drift 3.4s ease-in-out infinite alternate-reverse; }
html[data-splash="leaving"] #splash { opacity: 0; transform: scale(1.08);
  transition: opacity ${leaveTime} ease-in, transform ${leaveTime} ease-in; }
html[data-splash="leaving"] #root { animation: app-rise ${leaveTime} cubic-bezier(0.2, 0.8, 0.2, 1); }
@keyframes splash-give-up { to { opacity: 0; visibility: hidden; } }
@keyframes splash-drift { to { transform: translate(9vmax, 6vmax) scale(1.12); } }
@keyframes app-rise { from { transform: translateY(40px) scale(0.96); } }
@media (prefers-reduced-motion: reduce) {
  #splash [data-part="light"], html[data-splash="leaving"] #root { animation: none; }
  html[data-splash="leaving"] #splash { transform: none; }
}
`;

/**
 * The splash as part of the static page, in front of the app. It is the first thing painted and
 * needs neither React nor fonts. Screen readers skip it and read the page behind.
 */
export function SplashDocument() {
  return (
    <>
      <style>{splashStyles}</style>
      <noscript>
        <style>{'#splash { display: none; }'}</style>
      </noscript>
      <div id="splash" aria-hidden>
        <div data-part="light" className="cold" />
        <div data-part="light" className="warm" />
        <svg fill="none" strokeLinecap="round">
          <defs>
            <linearGradient id="splash-string" gradientUnits="userSpaceOnUse" x1="0" x2="100%">
              {splashColors.map(({ offset, color }) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
          </defs>
          <g data-part="halos" stroke="url(#splash-string)" strokeWidth={12} strokeOpacity={0.12}>
            {Array.from({ length: HALO_COUNT }, (_, index) => (
              <path key={index} data-part="halo" />
            ))}
          </g>
          <g data-part="lines" stroke="url(#splash-string)" strokeOpacity={0.75}>
            {Array.from({ length: splashConfig.lineCount }, (_, index) => (
              <path key={index} data-part="line" />
            ))}
          </g>
          <g data-part="mark" opacity={0}>
            <g transform={`translate(${-centreOf('x', 'width')} ${-centreOf('y', 'height')})`}>
              <path d={PICK_PATH} fill={colors.amber} />
              <path d={LOGO_STRING_PATH} stroke={colors.night} strokeWidth={LOGO_STROKES.gap} />
              <path d={LOGO_STRING_PATH} stroke={colors.cream} strokeWidth={LOGO_STROKES.string} />
            </g>
          </g>
          <g data-part="name" fill={colors.cream}>
            {WORDMARK_LETTERS.map((letter, index) => (
              <path key={index} data-part="letter" d={letter} opacity={0} />
            ))}
          </g>
        </svg>
      </div>
      <script dangerouslySetInnerHTML={{ __html: splashScript }} />
    </>
  );
}

function centreOf(start: 'x' | 'y', size: 'width' | 'height'): number {
  return LOGO_BOX[start] + LOGO_BOX[size] / 2;
}
