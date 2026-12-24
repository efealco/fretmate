import AsyncStorage from '@react-native-async-storage/async-storage';

import { EMPTY_PRACTICE_LOG, startPractice, type PracticeLog } from '../domain/practiceLog';
import { createLoggedSession } from '../domain/session';
import { minutes } from '../domain/testing';
import { finishPractice, logSession } from './practiceActions';

const STORAGE_KEY = 'fretmate:practice';

async function saveInAnotherFrame(log: PracticeLog) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ state: log, version: 1 }));
}

async function readSavedLog(): Promise<PracticeLog> {
  return JSON.parse((await AsyncStorage.getItem(STORAGE_KEY)) ?? '{}').state;
}

describe('practice actions', () => {
  beforeEach(() => saveInAnotherFrame(EMPTY_PRACTICE_LOG));

  it('keeps a session that another frame has just saved', async () => {
    const theirs = createLoggedSession('theirs', 'songs', 30, Date.now());
    await saveInAnotherFrame({ ...EMPTY_PRACTICE_LOG, sessions: [theirs] });

    await logSession(5);

    const { sessions } = await readSavedLog();
    expect(sessions).toHaveLength(2);
    expect(sessions).toContainEqual(theirs);
  });

  it('keeps every one of several quick changes', async () => {
    await Promise.all([logSession(5), logSession(10), logSession(15)]);
    expect((await readSavedLog()).sessions).toHaveLength(3);
  });

  it('saves a timer once when finished twice', async () => {
    const startedAt = Date.now() - minutes(10);
    await saveInAnotherFrame(startPractice(EMPTY_PRACTICE_LOG, 'timer', startedAt));

    const results = await Promise.all([finishPractice(), finishPractice()]);

    expect(results.map(({ outcome }) => outcome)).toEqual(['saved', 'alreadyEnded']);
    expect((await readSavedLog()).sessions).toHaveLength(1);
  });

  it('reports a practice that was too short', async () => {
    await saveInAnotherFrame(startPractice(EMPTY_PRACTICE_LOG, 'timer', Date.now()));
    expect(await finishPractice()).toEqual({ outcome: 'tooShort' });
    expect(await readSavedLog()).toEqual(EMPTY_PRACTICE_LOG);
  });
});
