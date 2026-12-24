import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { setLanguage } from '@/shared/i18n';

import { EMPTY_PRACTICE_LOG } from '../domain/practiceLog';
import { createLoggedSession } from '../domain/session';
import { startTimer } from '../domain/timer';
import { minutes } from '../domain/testing';
import { PracticeScreen } from './PracticeScreen';

const PHONE = {
  frame: { x: 0, y: 0, width: 390, height: 751 },
  insets: { top: 0, right: 0, bottom: 0, left: 0 },
};

async function openWith(log: Partial<typeof EMPTY_PRACTICE_LOG>) {
  const state = { ...EMPTY_PRACTICE_LOG, ...log };
  await AsyncStorage.setItem('fretmate:practice', JSON.stringify({ state, version: 1 }));
  await act(() => setLanguage('en'));
  await render(
    <SafeAreaProvider initialMetrics={PHONE}>
      <PracticeScreen />
    </SafeAreaProvider>,
  );
  await screen.findByRole('timer');
}

describe('PracticeScreen', () => {
  it('invites to a first practice while nothing is saved', async () => {
    await openWith({});
    expect(screen.getByText('The strings are waiting')).toBeTruthy();
  });

  it('counts the practice under way towards the goal and the day', async () => {
    await openWith({
      sessions: [createLoggedSession('saved', 'songs', 10, Date.now())],
      timer: { ...startTimer('timer', 0), finishedSpans: justPractised(5), runningSince: null },
    });
    expect(screen.getByRole('progressbar').props['aria-valuetext']).toBe('15 min of 20 min');
    expect(screen.getByRole('radio', { name: /^Today, .*: 15 min$/ })).toBeTruthy();
  });

  it('adds a quick log to the list and offers to bring back what is deleted', async () => {
    await openWith({});
    await fireEvent.press(screen.getByRole('button', { name: 'Quick log' }));
    await fireEvent.press(screen.getByRole('button', { name: '30 min' }));

    await fireEvent.press(
      await screen.findByRole('button', { name: 'Delete practice: Chords, 30 min, Today' }),
    );
    expect(await screen.findByText('Practice deleted.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Undo' }));
    expect(await screen.findByRole('button', { name: /^Delete practice: Chords/ })).toBeTruthy();
  });
});

function justPractised(count: number) {
  const endedAt = Date.now();
  return [{ startedAt: endedAt - minutes(count), endedAt }];
}
