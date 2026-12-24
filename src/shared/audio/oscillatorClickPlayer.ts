import type { ClickPlayer } from './types';

/**
 * The part of the Web Audio API a click needs. Browsers and react-native-audio-api both satisfy
 * it, so the two platforms share one implementation.
 */
interface ClickAudioParam {
  setValueAtTime(value: number, atTime: number): unknown;
  exponentialRampToValueAtTime(value: number, atTime: number): unknown;
}

interface ClickAudioNode {
  connect(destination: ClickAudioNode): unknown;
  disconnect(): void;
}

interface ClickOscillator extends ClickAudioNode {
  readonly frequency: ClickAudioParam;
  start(atTime: number): void;
  stop(atTime: number): void;
}

interface ClickGain extends ClickAudioNode {
  readonly gain: ClickAudioParam;
}

export interface ClickAudioContext {
  readonly currentTime: number;
  readonly destination: ClickAudioNode;
  resume(): Promise<void>;
  suspend(): Promise<void>;
  createOscillator(): ClickOscillator;
  createGain(): ClickGain;
}

interface ScheduledClick {
  readonly startTime: number;
  silence(): void;
}

interface ClickSound {
  readonly frequency: number;
  readonly volume: number;
}

const ACCENT_SOUND: ClickSound = { frequency: 1600, volume: 1 };
const REGULAR_SOUND: ClickSound = { frequency: 1000, volume: 0.6 };
const CLICK_DURATION_S = 0.05;
/** Longer than a click, so that stopping never cuts one off with a pop. */
const SUSPEND_DELAY_MS = 100;
/** An exponential ramp cannot reach zero; this is quiet enough to end without a pop. */
const SILENT_VOLUME = 0.001;

function playClick(
  context: ClickAudioContext,
  startTime: number,
  sound: ClickSound,
): ScheduledClick {
  const endTime = startTime + CLICK_DURATION_S;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.frequency.setValueAtTime(sound.frequency, startTime);
  envelope.gain.setValueAtTime(sound.volume, startTime);
  envelope.gain.exponentialRampToValueAtTime(SILENT_VOLUME, endTime);

  oscillator.connect(envelope);
  envelope.connect(context.destination);
  oscillator.start(startTime);
  oscillator.stop(endTime);

  return { startTime, silence: () => envelope.disconnect() };
}

/** The context is created on first use, because browsers block one made before a user gesture. */
export function createOscillatorClickPlayer(createContext: () => ClickAudioContext): ClickPlayer {
  let context: ClickAudioContext | null = null;
  let scheduledClicks: ScheduledClick[] = [];
  let suspendTimer: ReturnType<typeof setTimeout> | undefined;

  function getContext(): ClickAudioContext {
    context ??= createContext();
    return context;
  }

  function getCurrentTime(): number {
    return context?.currentTime ?? 0;
  }

  function getPendingClicks(): ScheduledClick[] {
    const now = getCurrentTime();
    return scheduledClicks.filter((click) => click.startTime > now);
  }

  return {
    get currentTime() {
      return getCurrentTime();
    },
    resume() {
      clearTimeout(suspendTimer);
      return getContext().resume();
    },
    schedule(atTime, accent) {
      const startTime = Math.max(atTime, getCurrentTime());
      const click = playClick(getContext(), startTime, accent ? ACCENT_SOUND : REGULAR_SOUND);
      scheduledClicks = [...getPendingClicks(), click];
    },
    cancelScheduled() {
      getPendingClicks().forEach((click) => click.silence());
      scheduledClicks = [];
    },
    suspend() {
      clearTimeout(suspendTimer);
      suspendTimer = setTimeout(() => void context?.suspend(), SUSPEND_DELAY_MS);
    },
  };
}
