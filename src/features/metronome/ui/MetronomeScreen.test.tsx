import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { setLanguage } from '@/shared/i18n';

import { useMetronomeSettings } from '../state/useMetronomeSettings';
import { MetronomeScreen } from './MetronomeScreen';

jest.mock('@/shared/audio', () => ({
  createClickPlayer: () => ({
    currentTime: 0,
    resume: () => Promise.resolve(),
    schedule: () => {},
    cancelScheduled: () => {},
    suspend: () => {},
  }),
}));
jest.mock('expo-router', () => ({ useFocusEffect: () => {} }));

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(async () => {
  jest.useFakeTimers();
  await act(() => {
    setLanguage('en');
    useMetronomeSettings.setState({ tempo: 100, timeSignature: '4/4' });
  });
  await render(<MetronomeScreen />);
});

afterEach(() => jest.useRealTimers());

describe('MetronomeScreen', () => {
  it('changes the tempo in small and large steps', async () => {
    await press('Speed up by 5');
    await press('Speed up by 5');
    await press('Slow down by 1');

    expect(screen.getByLabelText('109 beats per minute, Moderato')).toBeOnTheScreen();
  });

  it('cannot leave the tempo range', async () => {
    await act(() => useMetronomeSettings.getState().setTempo(238));
    await press('Speed up by 5');

    expect(screen.getByLabelText('240 beats per minute, Prestissimo')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Speed up by 1' })).toBeDisabled();
  });

  it('sets the tempo from taps', async () => {
    await press('Tap tempo');
    await act(() => jest.advanceTimersByTime(400));
    await press('Tap tempo');

    expect(screen.getByLabelText('150 beats per minute, Allegro')).toBeOnTheScreen();
  });

  it('shows one indicator per beat and says what a beat is', async () => {
    await fireEvent.press(screen.getByRole('radio', { name: '6/8' }));

    expect(screen.getByLabelText('6 beats per bar')).toBeOnTheScreen();
    expect(screen.getByText('Each beat is an eighth note')).toBeOnTheScreen();
  });

  it('turns the start button into a stop button', async () => {
    await press('Start');
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();

    await press('Stop');
    expect(screen.getByRole('button', { name: 'Start' })).toBeOnTheScreen();
  });
});
