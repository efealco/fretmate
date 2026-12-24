import { useState } from 'react';

import { Panel, Text } from '@/shared/ui';

import type { PracticeTimer } from '../domain/timer';
import {
  discardPractice,
  finishPractice,
  restorePractice,
  startPractice,
} from '../state/practiceActions';
import { usePracticeLog } from '../state/practiceStore';
import { usePracticeTranslation } from '../strings';
import { FocusPicker } from './FocusPicker';
import { TimerClock } from './TimerClock';
import { TimerControls } from './TimerControls';
import { TimerStatus, type TimerEnding } from './TimerStatus';

export function TimerCard() {
  const t = usePracticeTranslation();
  const timer = usePracticeLog((log) => log.timer);
  const [lastEnding, setLastEnding] = useState<TimerEnding | null>(null);

  const start = () => {
    setLastEnding(null);
    startPractice();
  };
  const finish = async () => setLastEnding(await finishPractice());
  const discard = async () => {
    const discardedTimer = await discardPractice();
    if (discardedTimer) setLastEnding({ outcome: 'discarded', timer: discardedTimer });
  };
  const restore = (discardedTimer: PracticeTimer) => {
    setLastEnding(null);
    restorePractice(discardedTimer);
  };

  return (
    <Panel>
      <Text variant="heading">{t('focusHeading')}</Text>
      <FocusPicker />
      <TimerClock timer={timer} />
      <TimerStatus timer={timer} lastEnding={lastEnding} onRestore={restore} />
      <TimerControls timer={timer} onStart={start} onFinish={finish} onDiscard={discard} />
    </Panel>
  );
}
