import { MAX_TEMPO, MIN_TEMPO } from './tempo';
import { getTempoForKey } from './tempoKeys';

describe('getTempoForKey', () => {
  it.each([
    ['ArrowUp', 101],
    ['ArrowRight', 101],
    ['ArrowDown', 99],
    ['ArrowLeft', 99],
    ['PageUp', 110],
    ['PageDown', 90],
    ['Home', MIN_TEMPO],
    ['End', MAX_TEMPO],
    ['Tab', null],
  ])('%s turns 100 BPM into %s', (key, tempo) => {
    expect(getTempoForKey(key, 100)).toBe(tempo);
  });

  it('stays in range', () => {
    expect(getTempoForKey('PageUp', 235)).toBe(MAX_TEMPO);
    expect(getTempoForKey('ArrowDown', MIN_TEMPO)).toBe(MIN_TEMPO);
  });
});
