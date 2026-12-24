import type { SplashTimeline } from './splashTimeline';

export interface SplashPlayback {
  /** Longest wait, after the splash has come to rest, for an app that is still loading. */
  maxWaitSeconds: number;
  leaveSeconds: number;
  /** How long the finished picture stays under reduced motion. */
  reducedMotionSeconds: number;
  /** While the app starts up behind it, the splash falls behind instead of skipping ahead. */
  maxFrameSeconds: number;
}

/**
 * Draws the splash of the static page and removes it. Copied into the page like the timeline, so it
 * must not refer to anything outside its own body. It never waits for the app beyond a limit: the
 * page behind it is readable even when the app cannot start.
 */
export function playSplash(
  page: Window,
  timeline: SplashTimeline,
  { maxWaitSeconds, leaveSeconds, reducedMotionSeconds, maxFrameSeconds }: SplashPlayback,
): void {
  const root = page.document.documentElement;
  const splash = page.document.getElementById('splash');
  if (!splash) return;

  const isMotionReduced = page.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const restSeconds = isMotionReduced ? reducedMotionSeconds : timeline.restSeconds;
  let elapsedSeconds = 0;
  let previousFrameAt: number | null = null;
  let leavingAt: number | null = null;

  function findParts(name: string): SVGElement[] {
    return Array.from(page.document.querySelectorAll<SVGElement>(`#splash [data-part="${name}"]`));
  }

  const lines = findParts('line');
  const halos = findParts('halo');
  const letters = findParts('letter');
  const lineGroup = findParts('lines');
  const haloGroup = findParts('halos');
  const mark = findParts('mark');
  const name = findParts('name');
  const light = findParts('light');

  function draw(seconds: number): void {
    const { innerWidth: width, innerHeight: height } = page;
    const frame = timeline.getFrame(seconds, width, height);
    const layout = timeline.layOut(width, height);

    // Each halo glows around its share of the lines.
    const linesPerHalo = lines.length / halos.length;
    lines.forEach((line, index) => line.setAttribute('d', frame.lines[index] ?? ''));
    halos.forEach((halo, index) =>
      halo.setAttribute('d', frame.lines[Math.floor(index * linesPerHalo)] ?? ''),
    );
    haloGroup.forEach((group) => group.setAttribute('opacity', String(frame.haloOpacity)));
    lineGroup.forEach((group) => {
      group.setAttribute('opacity', String(frame.lineOpacity));
      group.setAttribute('stroke-width', String(frame.lineWidth));
    });
    light.forEach((glow) => (glow.style.opacity = String(frame.light)));

    const { mark: markPlace, name: namePlace } = layout;
    const markScale = markPlace.scale * frame.mark.scale;
    mark.forEach((group) => {
      group.setAttribute('opacity', String(frame.mark.opacity));
      group.setAttribute(
        'transform',
        `translate(${markPlace.x} ${markPlace.y}) scale(${markScale})`,
      );
    });
    name.forEach((group) =>
      group.setAttribute(
        'transform',
        `translate(${namePlace.x} ${namePlace.y}) scale(${namePlace.scale})`,
      ),
    );
    letters.forEach((letter, index) => {
      const { opacity, shift } = frame.letters[index] ?? { opacity: 1, shift: 0 };
      letter.setAttribute('opacity', String(opacity));
      letter.setAttribute('transform', `translate(0 ${shift})`);
    });
  }

  function leave(): void {
    if (leavingAt !== null) return;
    leavingAt = page.performance.now();
    root.setAttribute('data-splash', 'leaving');
  }

  function finish(): void {
    page.removeEventListener('pointerdown', leave);
    page.removeEventListener('keydown', leave);
    root.removeAttribute('data-splash');
    splash?.remove();
  }

  function shouldLeave(): boolean {
    if (elapsedSeconds < restSeconds) return false;
    return root.hasAttribute('data-app-ready') || elapsedSeconds > restSeconds + maxWaitSeconds;
  }

  function runFrame(milliseconds: number): void {
    const frameSeconds = previousFrameAt === null ? 0 : (milliseconds - previousFrameAt) / 1000;
    previousFrameAt = milliseconds;
    elapsedSeconds += Math.min(frameSeconds, maxFrameSeconds);
    if (shouldLeave()) leave();
    if (leavingAt !== null && milliseconds - leavingAt >= leaveSeconds * 1000) {
      finish();
      return;
    }
    if (!isMotionReduced) draw(elapsedSeconds);
    page.requestAnimationFrame(runFrame);
  }

  page.addEventListener('pointerdown', leave);
  page.addEventListener('keydown', leave);
  draw(isMotionReduced ? timeline.restSeconds * 2 : 0);
  page.requestAnimationFrame(runFrame);
}
