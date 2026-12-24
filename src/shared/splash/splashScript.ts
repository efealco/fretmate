import { pathAlong, pluckEnvelope, smoothPath, smoothStep } from '@/shared/motion';

import { playSplash, type SplashPlayback } from './playSplash';
import { splashConfig } from './splashConfig';
import { createSplashTimeline } from './splashTimeline';

/** Seconds; the leaving time matches the transitions in `SplashDocument`. */
export const splashPlayback: SplashPlayback = {
  maxWaitSeconds: 3,
  leaveSeconds: 0.5,
  reducedMotionSeconds: 0.8,
  maxFrameSeconds: 0.05,
};

/**
 * Runs the splash before, and without, the app's bundles. `smoothPath` is declared by name because
 * `pathAlong` calls it.
 */
export const splashScript = `(() => {
${smoothPath}
const maths = { pathAlong: ${pathAlong}, pluckEnvelope: ${pluckEnvelope}, smoothStep: ${smoothStep} };
const timeline = (${createSplashTimeline})(${JSON.stringify(splashConfig)}, maths);
(${playSplash})(window, timeline, ${JSON.stringify(splashPlayback)});
})();`;
