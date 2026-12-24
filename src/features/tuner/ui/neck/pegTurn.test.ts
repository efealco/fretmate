import { getPeg, getStringX, STRING_INDEXES } from './neckGeometry';
import { getPostTurn } from './pegTurn';

/** Screen coordinates: y grows downwards, so a clockwise turn moves the right side down. */
const verticalSpeedOnSide = (turn: number, sideX: number) => turn * Math.sign(sideX);

describe('getPostTurn', () => {
  it.each(STRING_INDEXES)(
    'pulls string index %i up when it is flat, and lets it down when it is sharp',
    (index) => {
      const { side, post } = getPeg(index);
      const innerSide = getStringX(index, 0) - post.x;
      expect(verticalSpeedOnSide(getPostTurn(side, 'flat')!, innerSide)).toBe(-1);
      expect(verticalSpeedOnSide(getPostTurn(side, 'sharp')!, innerSide)).toBe(1);
    },
  );

  it('turns nothing when the string is in tune', () => {
    expect(getPostTurn('left', 'in-tune')).toBeNull();
  });
});
