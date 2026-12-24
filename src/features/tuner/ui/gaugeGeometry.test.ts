import {
  centsToAngle,
  GAUGE_CENTER,
  GAUGE_RADIUS,
  GAUGE_RANGE_CENTS,
  pointOnGauge,
} from './gaugeGeometry';

describe('gauge geometry', () => {
  it('points straight up when in tune', () => {
    expect(centsToAngle(0)).toBe(0);
    expect(pointOnGauge(0, GAUGE_RADIUS)).toEqual({
      x: GAUGE_CENTER.x,
      y: GAUGE_CENTER.y - GAUGE_RADIUS,
    });
  });

  it('leans left for flat and right for sharp', () => {
    expect(pointOnGauge(-20, GAUGE_RADIUS).x).toBeLessThan(GAUGE_CENTER.x);
    expect(pointOnGauge(20, GAUGE_RADIUS).x).toBeGreaterThan(GAUGE_CENTER.x);
  });

  it('rests at the end of the scale for pitches beyond it', () => {
    expect(centsToAngle(500)).toBe(centsToAngle(GAUGE_RANGE_CENTS));
    expect(centsToAngle(-500)).toBe(centsToAngle(-GAUGE_RANGE_CENTS));
  });
});
