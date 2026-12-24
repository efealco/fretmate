import { isDismissal } from './sheetDismissal';

describe('isDismissal', () => {
  it('lets go of a sheet that was pulled far or flicked', () => {
    expect(isDismissal({ distance: 120, velocity: 0 })).toBe(true);
    expect(isDismissal({ distance: 20, velocity: 0.9 })).toBe(true);
  });

  it('keeps a sheet that was nudged or pushed back', () => {
    expect(isDismissal({ distance: 40, velocity: 0.1 })).toBe(false);
    expect(isDismissal({ distance: -10, velocity: 2 })).toBe(false);
  });
});
