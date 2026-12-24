const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const STRING_COUNT = 6;
const SEGMENT_COUNT = 16;

const STRUM_GAP_SECONDS = 0.05;
const SWINGS_PER_SECOND = 9;
const ATTACK_SECONDS = 0.03;
const RING_SECONDS = 1.6;
const MAX_SWING = 14;
/** Greatest swing as a share of the length, so that a short string still looks tense. */
const MAX_SWING_SHARE = 0.12;

/** Fast attack, then an exponential decay to a hundredth: how every string in the app rings. */
function pluckEnvelope(seconds) {
  if (seconds <= 0) return 0;
  if (seconds < ATTACK_SECONDS) return seconds / ATTACK_SECONDS;
  return 0.01 ** ((seconds - ATTACK_SECONDS) / RING_SECONDS);
}

function stringPath({ from, to }, deflection) {
  const swing = deflection * Math.min(MAX_SWING, (to.x - from.x) * MAX_SWING_SHARE);
  const points = Array.from({ length: SEGMENT_COUNT + 1 }, (_, index) => {
    const progress = index / SEGMENT_COUNT;
    const x = from.x + (to.x - from.x) * progress;
    const y = from.y + (to.y - from.y) * progress + swing * Math.sin(Math.PI * progress);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  });
  return `M${points.join('L')}`;
}

function createPath(className) {
  const path = document.createElementNS(SVG_NAMESPACE, 'path');
  path.classList.add(className);
  return path;
}

/**
 * Six strings that run across the page behind the devices. They lie still until they are plucked,
 * and only then cost a frame loop.
 */
export function createGuitarStrings(svg) {
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const strings = Array.from({ length: STRING_COUNT }, () => ({
    glow: createPath('strings__glow'),
    line: createPath('strings__line'),
    spans: [],
    pluckedAt: -Infinity,
  }));
  svg.append(...strings.map(({ glow }) => glow), ...strings.map(({ line }) => line));
  let isDrawing = false;

  function draw(now) {
    for (const { glow, line, spans, pluckedAt } of strings) {
      const seconds = (now - pluckedAt) / 1000;
      const strength = pluckEnvelope(seconds);
      const swing = Math.cos(2 * Math.PI * SWINGS_PER_SECOND * seconds);
      const deflection = strength === 0 ? 0 : strength * swing; // The swing of a still string is NaN.
      const data = spans.map((span) => stringPath(span, deflection)).join('');
      glow.setAttribute('d', data);
      line.setAttribute('d', data);
      line.style.setProperty('--ringing', strength);
      glow.style.setProperty('--ringing', strength);
    }
  }

  function isRinging(now) {
    return strings.some(
      ({ pluckedAt }) => now - pluckedAt < (ATTACK_SECONDS + RING_SECONDS) * 1000,
    );
  }

  function runFrame(now) {
    isDrawing = isRinging(now);
    if (isDrawing) requestAnimationFrame(runFrame);
    else for (const string of strings) string.pluckedAt = -Infinity;
    draw(now);
  }

  function pluck(index, delaySeconds = 0) {
    if (motionPreference.matches) return;
    strings[index].pluckedAt = performance.now() + delaySeconds * 1000;
    if (isDrawing) return;
    isDrawing = true;
    requestAnimationFrame(runFrame);
  }

  function strum() {
    strings.forEach((_, index) => pluck(index, index * STRUM_GAP_SECONDS));
  }

  /** Each post is an x position with the heights of all six strings there. */
  function stretch(posts) {
    strings.forEach((string, index) => {
      string.spans = posts.slice(1).map((post, postIndex) => {
        const previous = posts[postIndex];
        return {
          from: { x: previous.x, y: previous.heights[index] },
          to: { x: post.x, y: post.heights[index] },
        };
      });
    });
    draw(performance.now());
  }

  /** Plucks the strings that a pointer crossed on its way from one place to the next. */
  function pluckBetween(before, after) {
    strings.forEach(({ spans }, index) => {
      const span = spans.find(({ from, to }) => after.x >= from.x && after.x <= to.x);
      if (!span) return;
      const progress = (after.x - span.from.x) / (span.to.x - span.from.x);
      const height = span.from.y + (span.to.y - span.from.y) * progress;
      if (before.y < height !== after.y < height) pluck(index);
    });
  }

  return { stretch, strum, pluckBetween };
}

/** Heights of the strings when they are spread evenly around `middle`. */
export function spreadStrings(middle, gap) {
  return Array.from(
    { length: STRING_COUNT },
    (_, index) => middle + (index - (STRING_COUNT - 1) / 2) * gap,
  );
}
