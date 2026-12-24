import { MAX_TEMPO, MIN_TEMPO } from './tempo';
import { getTempoName } from './tempoName';

describe('getTempoName', () => {
  it.each([
    [MIN_TEMPO, 'Largo'],
    [59, 'Largo'],
    [60, 'Larghetto'],
    [66, 'Adagio'],
    [76, 'Andante'],
    [107, 'Andante'],
    [108, 'Moderato'],
    [120, 'Allegro'],
    [168, 'Presto'],
    [200, 'Prestissimo'],
    [MAX_TEMPO, 'Prestissimo'],
  ])('calls %d BPM %s', (tempo, expectedName) => {
    expect(getTempoName(tempo)).toBe(expectedName);
  });
});
