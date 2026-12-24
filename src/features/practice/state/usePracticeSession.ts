import { useState } from 'react';

import { MS_PER_MINUTE } from '../domain/duration';
import type { PracticeTimer } from '../domain/timer';
import {
  discardPractice,
  finishPractice,
  logSession,
  restorePractice,
  startPractice,
  type FinishResult,
} from './practiceActions';

/** What the player's last action led to; shown until the next practice starts. */
export type PracticeNotice =
  | FinishResult
  | { outcome: 'logged'; durationMs: number }
  | { outcome: 'discarded'; timer: PracticeTimer };

export interface PracticeSessionControls {
  notice: PracticeNotice | null;
  /** Grows with every saved session, which plucks the strings of the screen. */
  saveCount: number;
  start: () => void;
  finish: () => Promise<void>;
  discard: () => Promise<void>;
  restore: (timer: PracticeTimer) => void;
  log: (minutes: number) => Promise<void>;
}

export function usePracticeSession(): PracticeSessionControls {
  const [notice, setNotice] = useState<PracticeNotice | null>(null);
  const [saveCount, setSaveCount] = useState(0);

  const announceSaved = (savedNotice: PracticeNotice) => {
    setNotice(savedNotice);
    setSaveCount((count) => count + 1);
  };

  return {
    notice,
    saveCount,
    start: () => {
      setNotice(null);
      startPractice();
    },
    finish: async () => {
      const result = await finishPractice();
      if (result.outcome === 'saved') announceSaved(result);
      else setNotice(result);
    },
    discard: async () => {
      const timer = await discardPractice();
      if (timer) setNotice({ outcome: 'discarded', timer });
    },
    restore: (timer) => {
      setNotice(null);
      restorePractice(timer);
    },
    log: async (minutes) => {
      await logSession(minutes);
      announceSaved({ outcome: 'logged', durationMs: minutes * MS_PER_MINUTE });
    },
  };
}
