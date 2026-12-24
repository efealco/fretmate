import { BURST_SECONDS, getCometPath, getFretFlashPath, getRingPath } from './burstPaths';

const NECK_LENGTH = 140;
const headOf = (path: string) => Number(/Q\S+ \S+ \S+ ([\d.]+)/.exec(path)![1]);

describe('burst down the string', () => {
  it('runs from the nut towards the viewer', () => {
    const positions = [0.2, 0.5, 0.8].map((seconds) =>
      headOf(getCometPath(2, seconds, NECK_LENGTH)),
    );
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it('flashes only the frets it passes', () => {
    const countFlashes = (seconds: number) =>
      getFretFlashPath(2, seconds, NECK_LENGTH).split('M').length - 1;
    expect(countFlashes(0.01)).toBeGreaterThan(0);
    expect(countFlashes(0.5)).toBeLessThan(5);
  });

  it('leaves nothing behind', () => {
    expect(getCometPath(2, BURST_SECONDS, NECK_LENGTH)).toBe('');
    expect(getFretFlashPath(2, BURST_SECONDS, NECK_LENGTH)).toBe('');
    expect(getRingPath({ x: 0, y: 0 }, BURST_SECONDS)).toBe('');
  });
});
