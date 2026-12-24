import type { Language } from '@/shared/i18n';

import { addDays, toUtcMidnight, type LocalDay } from '../domain/localDay';
import type { TranslatePractice } from '../strings';

function formatDate(day: LocalDay, language: Language, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' }).format(
    toUtcMidnight(day),
  );
}

export function formatWeekday(day: LocalDay, language: Language, width: 'short' | 'long'): string {
  return formatDate(day, language, { weekday: width });
}

/** `Today`, `Yesterday` or a date such as `24 December`. */
export function formatRelativeDay(
  t: TranslatePractice,
  day: LocalDay,
  today: LocalDay,
  language: Language,
): string {
  if (day === today) return t('today');
  if (day === addDays(today, -1)) return t('yesterday');
  return formatDate(day, language, { day: 'numeric', month: 'long' });
}
