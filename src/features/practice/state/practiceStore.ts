import { createPersistedStore } from '@/shared/storage';

import { EMPTY_PRACTICE_LOG, type PracticeLog } from '../domain/practiceLog';

const STORE_NAME = 'practice';
const STORE_VERSION = 1;

const usePracticeStore = createPersistedStore<PracticeLog>(
  STORE_NAME,
  STORE_VERSION,
  () => EMPTY_PRACTICE_LOG,
);

let lastOperation: Promise<unknown> = Promise.resolve();

/** Runs storage operations one after the other, so none starts from a half-loaded log. */
function enqueue<Result>(operation: () => Promise<Result>): Promise<Result> {
  const result = lastOperation.then(operation);
  lastOperation = result.catch(() => undefined);
  return result;
}

/** Settles even when storage is blocked; the log then lives in memory only. */
export function loadPracticeLog(): Promise<void> {
  return enqueue(async () => {
    await usePracticeStore.persist.rehydrate();
  });
}

/**
 * Applies `change` to the log and resolves with the log as it was just before. The log is read
 * from storage first: another frame may have changed it before this one heard about it.
 */
export function changePracticeLog(change: (log: PracticeLog) => PracticeLog): Promise<PracticeLog> {
  return enqueue(async () => {
    await usePracticeStore.persist.rehydrate();
    const previousLog = usePracticeStore.getState();
    const nextLog = change(previousLog);
    if (nextLog !== previousLog) usePracticeStore.setState(nextLog);
    return previousLog;
  });
}

export function usePracticeLog<Selected>(selector: (log: PracticeLog) => Selected): Selected {
  return usePracticeStore(selector);
}
