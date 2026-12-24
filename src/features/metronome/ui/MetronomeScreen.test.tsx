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

/** The dial itself takes nine tenths of this, which gives it a radius of 180. */
const DIAL_SIZE = 400;

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

beforeEach(async () => {
  jest.useFakeTimers();
  await act(() => {
    setLanguage('en');
    useMetronomeSettings.setState({ tempo: 100, timeSignature: '4/4' });
  });
  await render(<MetronomeScreen />);
  // The dial waits for its size, which only a real layout pass reports.
  await fireEvent(screen.getByTestId('dial-area'), 'layout', {
    nativeEvent: { layout: { x: 0, y: 0, width: DIAL_SIZE, height: DIAL_SIZE } },
  });
});

afterEach(() => jest.useRealTimers());

describe('MetronomeScreen', () => {
  it('changes the tempo in small and large steps', async () => {
    await press('Speed up by 5');
    await press('Speed up by 5');
    await press('Slow down by 1');

    expect(screen.getByLabelText('109 beats per minute, Moderato')).toBeOnTheScreen();
  });

  it('is a slider for assistive technology', async () => {
    const dial = screen.getByRole('slider', { name: 'Tempo' });
    expect(dial).toHaveAccessibilityValue({
      min: 40,
      max: 240,
      now: 100,
      text: '100 beats per minute, Andante',
    });

    await fireEvent(dial, 'accessibilityAction', { nativeEvent: { actionName: 'increment' } });
    expect(useMetronomeSettings.getState().tempo).toBe(101);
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

  it('shows the beats of the bar and says what a beat is', async () => {
    await fireEvent.press(screen.getByRole('radio', { name: '6/8, each beat is an eighth note' }));

    expect(screen.getByLabelText('6 beats per bar')).toBeOnTheScreen();
  });

  it('turns the start button into a stop button', async () => {
    await press('Start');
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();

    await press('Stop');
    expect(screen.getByRole('button', { name: 'Start' })).toBeOnTheScreen();
  });
});
