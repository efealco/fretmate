import { splashScript } from './splashScript';

const REST_MS = 2000;
const LEAVE_MS = 500;
const MAX_WAIT_MS = 3000;
const FRAME_MS = 20;

function createElement() {
  const attributes = new Map<string, string>();
  return {
    style: {},
    getAttribute: (name: string) => attributes.get(name),
    hasAttribute: (name: string) => attributes.has(name),
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
  };
}

/** A page with one element per drawn part, whose clock and frames are run by hand. */
function openPage({ isMotionReduced = false } = {}) {
  let now = 0;
  let nextFrame: ((milliseconds: number) => void) | null = null;
  const root = createElement();
  const parts = new Map<string, ReturnType<typeof createElement>>();
  const listeners = new Map<string, () => void>();
  const splash = { remove: jest.fn() };

  function getPart(selector: string) {
    const part = parts.get(selector) ?? createElement();
    parts.set(selector, part);
    return part;
  }

  const page = {
    innerWidth: 390,
    innerHeight: 751,
    performance: { now: () => now },
    matchMedia: () => ({ matches: isMotionReduced }),
    addEventListener: (type: string, listener: () => void) => listeners.set(type, listener),
    removeEventListener: (type: string) => listeners.delete(type),
    requestAnimationFrame: (callback: (milliseconds: number) => void) => (nextFrame = callback),
    document: {
      documentElement: root,
      getElementById: () => splash,
      querySelectorAll: (selector: string) => [getPart(selector)],
    },
  };

  // The way a browser runs it: with nothing but the page in reach.
  new Function('window', splashScript)(page);

  function runNextFrame() {
    const callback = nextFrame;
    nextFrame = null;
    callback?.(now);
  }

  return {
    root,
    splash,
    listeners,
    getLine: () => getPart('#splash [data-part="line"]').getAttribute('d'),
    /** Runs all frames up to and including the one at `milliseconds`. */
    playUntil(milliseconds: number) {
      for (; now <= milliseconds; now += FRAME_MS) runNextFrame();
    },
    stallFor(milliseconds: number) {
      now += milliseconds;
      runNextFrame();
    },
  };
}

describe('splashScript', () => {
  it('draws the strings before the first frame and moves them afterwards', () => {
    const page = openPage();
    const firstLine = page.getLine();

    page.playUntil(800);

    expect(firstLine).toMatch(/^M0\.00 /);
    expect(page.getLine()).not.toBe(firstLine);
  });

  it('gives way to the app once it has come to rest', () => {
    const page = openPage();
    page.root.setAttribute('data-app-ready', '');

    page.playUntil(REST_MS);
    expect(page.root.getAttribute('data-splash')).toBe('leaving');
    expect(page.splash.remove).not.toHaveBeenCalled();

    page.playUntil(REST_MS + LEAVE_MS);
    expect(page.splash.remove).toHaveBeenCalled();
    expect(page.root.hasAttribute('data-splash')).toBe(false);
  });

  it('carries on where it was after the page has stalled', () => {
    const page = openPage();
    page.root.setAttribute('data-app-ready', '');
    page.playUntil(500);

    page.stallFor(REST_MS);

    expect(page.root.hasAttribute('data-splash')).toBe(false);
  });

  it('waits for a slow app, but not for ever', () => {
    const page = openPage();

    page.playUntil(REST_MS + MAX_WAIT_MS);
    expect(page.root.hasAttribute('data-splash')).toBe(false);

    page.playUntil(REST_MS + MAX_WAIT_MS + FRAME_MS);
    expect(page.root.getAttribute('data-splash')).toBe('leaving');
  });

  it.each(['pointerdown', 'keydown'])('is skipped on %s', (type) => {
    const page = openPage();
    page.playUntil(0);

    page.listeners.get(type)?.();
    page.playUntil(LEAVE_MS + FRAME_MS);

    expect(page.splash.remove).toHaveBeenCalled();
    expect(page.listeners.size).toBe(0);
  });

  it('shows the finished picture without moving it under reduced motion', () => {
    const page = openPage({ isMotionReduced: true });
    page.root.setAttribute('data-app-ready', '');
    const line = page.getLine();

    page.playUntil(500);
    expect(page.getLine()).toBe(line);
    expect(line).not.toMatch(/^M0\.00 /);

    page.playUntil(800);
    expect(page.root.getAttribute('data-splash')).toBe('leaving');
  });
});
