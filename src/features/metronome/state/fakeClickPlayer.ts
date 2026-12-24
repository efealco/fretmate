import type { ClickPlayer } from '@/shared/audio';

interface ScheduledClick {
  time: number;
  accent: boolean;
}

const MS_PER_SECOND = 1000;

/**
 * Test double: its audio clock follows Jest's fake timers while it is not suspended, and it records
 * clicks.
 */
export function createFakeClickPlayer() {
  let clicks: ScheduledClick[] = [];
  let timeBeforeResume = 0;
  let resumedAt: number | null = null;

  const isRunning = () => resumedAt !== null;
  const getCurrentTime = () =>
    timeBeforeResume + (resumedAt === null ? 0 : (Date.now() - resumedAt) / MS_PER_SECOND);

  const player: ClickPlayer = {
    get currentTime() {
      return getCurrentTime();
    },
    resume() {
      resumedAt ??= Date.now();
      return Promise.resolve();
    },
    schedule(time, accent) {
      clicks.push({ time, accent });
    },
    cancelScheduled() {
      clicks = clicks.filter((click) => click.time <= getCurrentTime());
    },
    suspend() {
      timeBeforeResume = getCurrentTime();
      resumedAt = null;
    },
  };

  return { player, isRunning, getClicks: (): readonly ScheduledClick[] => clicks };
}
