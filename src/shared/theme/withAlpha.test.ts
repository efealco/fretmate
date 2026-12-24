import { withAlpha } from './withAlpha';

describe('withAlpha', () => {
  it('makes a theme colour translucent', () => {
    expect(withAlpha('amber', 0.5)).toBe('rgba(255, 180, 84, 0.5)');
  });

  it('leaves the hairline colour alone', () => {
    expect(withAlpha('line', 0.5)).toBe('rgba(243, 237, 226, 0.10)');
  });
});
