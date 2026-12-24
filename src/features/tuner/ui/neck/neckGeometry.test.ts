import { STANDARD_TUNING } from '../../domain/guitarTunings';
import {
  findStringIndexAt,
  fitNeck,
  getFretY,
  getPeg,
  getStringX,
  HALF_WIDTH,
  STRING_INDEXES,
} from './neckGeometry';

const letterOf = (index: number) => STANDARD_TUNING.strings[index]!.note.letter;
const lettersUpwards = (side: string) =>
  STRING_INDEXES.filter((index) => getPeg(index).side === side)
    .sort((a, b) => getPeg(b).post.y - getPeg(a).post.y)
    .map(letterOf);

describe('neck geometry', () => {
  it('puts the pegs where a three-a-side headstock has them', () => {
    expect(lettersUpwards('left')).toEqual(['E', 'A', 'D']);
    expect(lettersUpwards('right')).toEqual(['E', 'B', 'G']);
  });

  it('lets no string cross another on the way to its peg', () => {
    for (const y of [0, -40]) {
      const positions = STRING_INDEXES.map((index) => {
        const { post } = getPeg(index);
        const nutX = getStringX(index, 0);
        return nutX + (post.x - nutX) * (y / post.y);
      });
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
    }
  });

  it('finds the string under a finger, and the outer ones beside the neck', () => {
    for (const index of STRING_INDEXES) {
      expect(findStringIndexAt({ x: getStringX(index, 90) + 4, y: 90 })).toBe(index);
    }
    expect(findStringIndexAt({ x: -300, y: 50 })).toBe(0);
    expect(findStringIndexAt({ x: 300, y: 50 })).toBe(5);
  });

  it('moves the frets apart towards the viewer', () => {
    const [first, second, third] = [1, 2, 3].map(getFretY) as [number, number, number];
    expect(second - first).toBeGreaterThan(first);
    expect(third - second).toBeGreaterThan(second - first);
  });

  it.each([
    [320, 300],
    [390, 345],
    [480, 462],
    [640, 560],
  ])('fits all notes into %i x %i', (width, height) => {
    const { scale, neckLength } = fitNeck(width, height);
    expect(2 * HALF_WIDTH * scale).toBeLessThanOrEqual(width);
    expect(neckLength).toBeGreaterThan(80);
  });
});
