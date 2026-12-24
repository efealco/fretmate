import { fireEvent, render, screen } from '@testing-library/react-native';

import { createMicrophoneSource, MicrophoneError, type FrameListener } from '@/shared/audio';
import { setLanguage } from '@/shared/i18n';

import { TunerScreen } from './TunerScreen';

jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('@/shared/audio', () => ({
  createMicrophoneSource: jest.fn(),
  MicrophoneError: jest.requireActual('@/shared/audio/MicrophoneError').MicrophoneError,
}));

const SAMPLE_RATE = 48000;
const FRAMES_UNTIL_READING = 3;

const flatLowE = Float32Array.from(
  { length: 4096 },
  (_, index) => 0.3 * Math.sin((2 * Math.PI * 81 * index) / SAMPLE_RATE),
);

function installMicrophone(start: (onFrame: FrameListener) => Promise<void>) {
  jest.mocked(createMicrophoneSource).mockReturnValue({ start, stop: jest.fn() });
}

describe('TunerScreen', () => {
  beforeEach(() => setLanguage('en'));

  it('shows the string, its pitch and which way to turn', async () => {
    installMicrophone(async (onFrame) => {
      for (let frame = 0; frame < FRAMES_UNTIL_READING; frame += 1) onFrame(flatLowE, SAMPLE_RATE);
    });
    await render(<TunerScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Start tuning' }));

    expect(screen.getByText('Hearing E2')).toBeTruthy();
    expect(screen.getByText('81.0 Hz')).toBeTruthy();
    expect(screen.getByText('−30')).toBeTruthy();
    expect(screen.getByText('cents flat')).toBeTruthy();
    expect(screen.getByText('Tighten the string')).toBeTruthy();
  });

  it('explains a refused microphone and offers a retry', async () => {
    installMicrophone(() => Promise.reject(new MicrophoneError('permission-denied')));
    await render(<TunerScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Start tuning' }));

    expect(screen.getByText('No microphone access')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });

  it('asks for the string the user locked onto', async () => {
    installMicrophone(async (onFrame) => onFrame(new Float32Array(4096), SAMPLE_RATE));
    await render(<TunerScreen />);

    await fireEvent.press(screen.getByRole('radio', { name: 'String 4, D3' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Start tuning' }));

    expect(screen.getByRole('radio', { name: 'String 4, D3', checked: true })).toBeTruthy();
    expect(screen.getByText('Play string 4')).toBeTruthy();
  });

  it('tunes to the chosen tuning', async () => {
    installMicrophone(() => Promise.resolve());
    await render(<TunerScreen />);

    await fireEvent.press(
      screen.getByRole('button', { name: 'Tuning: Standard, E A D G B E. Change' }),
    );
    await fireEvent.press(screen.getByRole('radio', { name: 'Open G, D G D G B D' }));

    expect(
      screen.getByRole('button', {
        name: 'Tuning: Open G, D G D G B D. Change',
        includeHiddenElements: true,
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('radio', { name: 'String 5, G2', includeHiddenElements: true }),
    ).toBeTruthy();
  });
});
