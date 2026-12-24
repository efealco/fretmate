import { pluckEnvelope } from './pluck';

const timing = { attackSeconds: 0.1, ringSeconds: 1 };

describe('pluckEnvelope', () => {
  it('is silent before the pluck', () => {
    expect(pluckEnvelope(-1, timing)).toBe(0);
    expect(pluckEnvelope(0, timing)).toBe(0);
  });

  it('rises quickly to full strength', () => {
    expect(pluckEnvelope(0.05, timing)).toBeCloseTo(0.5);
    expect(pluckEnvelope(0.1, timing)).toBe(1);
  });

  it('rings out to a hundredth', () => {
    expect(pluckEnvelope(0.6, timing)).toBeCloseTo(0.1);
    expect(pluckEnvelope(1.1, timing)).toBeCloseTo(0.01);
  });
});
