import type { MicrophoneErrorReason } from '@/shared/audio';

import { formatNote } from '../domain/note';
import type { Tuner, TunerStatus } from '../state/useTuner';
import type { TunerTranslate } from '../strings';

export function isMicrophoneProblem(status: TunerStatus): status is MicrophoneErrorReason {
  return status === 'permission-denied' || status === 'unavailable';
}

export function describeHeadline(status: TunerStatus, t: TunerTranslate): string {
  if (isMicrophoneProblem(status)) return t(`${status}.title`);
  return t(`headline.${status}`);
}

/** What to do next while there is no reading. */
export function describePrompt(
  { status, lockedString }: Pick<Tuner, 'status' | 'lockedString'>,
  t: TunerTranslate,
): string {
  if (isMicrophoneProblem(status)) return t(`${status}.advice`);
  if (status === 'starting') return t('prompt.starting');
  if (status !== 'listening') return t('prompt.idle');
  return lockedString
    ? t('prompt.lockedString', { number: lockedString.number })
    : t('prompt.anyString');
}

/** The spoken summary leaves out numbers, because they change many times a second. */
export function describeForScreenReader(
  { status, reading }: Pick<Tuner, 'status' | 'reading'>,
  t: TunerTranslate,
): string {
  if (isMicrophoneProblem(status)) return `${t(`${status}.title`)}. ${t(`${status}.advice`)}`;
  if (!reading) return '';
  const { number, note } = reading.string;
  const stringName = t('stringName', { number, note: formatNote(note) });
  return `${stringName}. ${t(`tuning.${reading.tuning}`)}`;
}
