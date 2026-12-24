import { resolveLayoutMode, SIDEBAR_MIN_WIDTH } from './layoutMode';

describe('resolveLayoutMode', () => {
  it.each([
    [0, 'tabs'],
    [SIDEBAR_MIN_WIDTH - 1, 'tabs'],
    [SIDEBAR_MIN_WIDTH, 'sidebar'],
    [1920, 'sidebar'],
  ])('shows navigation for a %i px window as %s', (windowWidth, expectedMode) => {
    expect(resolveLayoutMode(windowWidth)).toBe(expectedMode);
  });
});
