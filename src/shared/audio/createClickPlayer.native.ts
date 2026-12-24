import { AudioContext } from 'react-native-audio-api';

import { createOscillatorClickPlayer } from './oscillatorClickPlayer';
import type { ClickPlayer } from './types';

export function createClickPlayer(): ClickPlayer {
  return createOscillatorClickPlayer(() => new AudioContext());
}
