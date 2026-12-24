import { createOscillatorClickPlayer } from './oscillatorClickPlayer';
import type { ClickPlayer } from './types';

export function createClickPlayer(): ClickPlayer {
  return createOscillatorClickPlayer(() => new AudioContext());
}
